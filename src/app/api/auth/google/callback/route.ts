import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signOauthHandoff } from "@/lib/auth";
import crypto from "crypto";
import { decodeOAuthState, exchangeGoogleCode, fetchGoogleProfile, getGoogleConfig } from "@/lib/google-auth";

function errRedirect(req: NextRequest, code: string) {
  return NextResponse.redirect(new URL(`/login?error=${code}`, req.url));
}

function pendingRedirect(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/auth/pending", req.url));
  res.cookies.set("oauth_state", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return res;
}

async function provisionGoogleUser(email: string, nameRaw: string | undefined, googleId: string) {
  const name = nameRaw || email.split("@")[0];
  const baseSlug = (name || "user").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "user";
  let slug = baseSlug;
  let slugAttempts = 0;
  while (slugAttempts < 5) {
    try {
      const existingSlug = await prisma.tenant.findUnique({ where: { slug } });
      if (!existingSlug) break;
      slugAttempts++;
      slug = baseSlug + "-" + crypto.randomUUID().slice(0, 8);
    } catch {
      break;
    }
  }

  const usernameBase = email.split("@")[0].toLowerCase().replace(/[^a-z0-9._-]+/g, ".").replace(/^[.\-_]+|[.\-_]+$/g, "").slice(0, 24) || "user";
  let username = usernameBase;
  let usernameAttempts = 0;
  while (usernameAttempts < 10) {
    try {
      const existingUsername = await prisma.user.findFirst({ where: { username } });
      if (!existingUsername) break;
      usernameAttempts++;
      username = usernameBase.slice(0, 22) + "." + crypto.randomUUID().slice(0, 6);
    } catch {
      break;
    }
  }

  const tenant = await prisma.$transaction(async (tx) => {
    const t = await tx.tenant.create({
      data: {
        name: `${name}'s Workspace`,
        slug,
        plan: "FREE",
        status: "PENDING",
        active: false,
        billingEmail: email,
        limits: ({ trial: true, istMaxQuestions: 45, maxUsers: 3, maxSessions: 20 } as Record<string, unknown>) as never,
      },
    });
    await tx.verificationRequest.create({
      data: { tenantId: t.id, plan: "FREE", status: "PENDING", notes: "Pendaftaran Google OAuth — email terverifikasi oleh Google" },
    });
    return t;
  });

  const user = await prisma.user.create({
    data: {
      name,
      username,
      email,
      passwordHash: "!oauth-" + googleId,
      role: "PARTICIPANT",
      tenantId: tenant.id,
      status: "PENDING",
    },
  });

  try {
    const { sendEmail, superadminNotifyTemplate } = await import("@/lib/email");
    if (process.env.SUPERADMIN_EMAIL) {
      const admTpl = superadminNotifyTemplate(tenant.name, "FREE", email);
      await sendEmail({ to: process.env.SUPERADMIN_EMAIL, subject: admTpl.subject, html: admTpl.html });
    }
  } catch {}

  return user;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const stateEnc = req.nextUrl.searchParams.get("state");
  const errParam = req.nextUrl.searchParams.get("error");
  const storedState = req.cookies.get("oauth_state")?.value;

  const res = NextResponse.redirect(new URL("/login", req.url));
  res.cookies.set("oauth_state", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });

  if (errParam === "access_denied" || errParam) return errRedirect(req, "google_denied");

  const decoded = stateEnc ? decodeOAuthState(stateEnc) : null;
  if (!code || !decoded || !storedState || decoded.state !== storedState) {
    return errRedirect(req, "oauth_state");
  }

  const baseUrl = new URL(req.url).origin;
  const config = getGoogleConfig(baseUrl);
  if (!config) return errRedirect(req, "google_not_configured");

  let tokens;
  try {
    tokens = await exchangeGoogleCode(config, code);
  } catch {
    return errRedirect(req, "oauth_token");
  }
  if (!tokens?.access_token) return errRedirect(req, "oauth_token");

  let profile;
  try {
    profile = await fetchGoogleProfile(tokens.access_token);
  } catch {
    return errRedirect(req, "profile_fetch");
  }

  const email = (profile.email || "").toLowerCase().trim();
  const googleId = (profile.id || "").trim();
  if (!email || !googleId) return errRedirect(req, "google_email");
  if (profile.verified_email !== true) return errRedirect(req, "google_unverified");

  let user = await prisma.user.findUnique({ where: { email } }).catch(() => null);

  if (!user) {
    try {
      user = await provisionGoogleUser(email, profile.name, googleId);
    } catch {
      return errRedirect(req, "provision_failed");
    }
  }

  if (!user) return errRedirect(req, "user_not_found");
  if (user.status === "PENDING") return pendingRedirect(req);

  if (user.tenantId) {
    const tenant = await prisma.tenant.findUnique({ where: { id: user.tenantId } }).catch(() => null);
    if (tenant) {
      if (tenant.status === "PENDING") return pendingRedirect(req);
      if (tenant.status === "SUSPENDED") return errRedirect(req, "tenant_suspended");
      if (tenant.status === "REJECTED") return errRedirect(req, "tenant_rejected");
    }
  }

  const handoff = await signOauthHandoff({ id: user.id, name: user.name, username: user.username, role: user.role, tenantId: user.tenantId });
  const connectUrl = new URL("/auth/connect", req.url);
  connectUrl.searchParams.set("next", decoded.next);
  connectUrl.searchParams.set("sh", handoff);
  const authRes = NextResponse.redirect(connectUrl);
  authRes.cookies.set("oauth_state", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return authRes;
}