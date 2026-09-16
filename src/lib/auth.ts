import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const COOKIE_NAME = "__Host-app_token";
export const LEGACY_COOKIE_NAME = "app_token";

if (!process.env.AUTH_SECRET) {
  throw new Error("AUTH_SECRET environment variable is required");
}
if (process.env.AUTH_SECRET.length < 32 || !/[^a-zA-Z0-9]/.test(process.env.AUTH_SECRET)) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET lemah: harus >=32 chars dan mengandung non-alphanumeric. Production refused to start.");
  }
  if (process.env.DEBUG === "true") console.warn("AUTH_SECRET lemah (<32 chars atau hanya alnum). Tidak masalah untuk dev, wajib di-fix untuk production.");
}
const secret = new TextEncoder().encode(process.env.AUTH_SECRET);

export type SessionUser = {
  id: string;
  name: string;
  username: string;
  role: string;
  tenantId: string | null;
};

export async function signToken(user: SessionUser, opts?: { expiresIn?: string; audience?: string }): Promise<string> {
  const jti = crypto.randomUUID();
  const builder = new SignJWT({
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    tenantId: user.tenantId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setJti(jti)
    .setExpirationTime(opts?.expiresIn ?? "1h");
  if (opts?.audience) builder.setAudience(opts.audience);
  return builder.sign(secret);
}

export async function signImpersonateToken(user: SessionUser): Promise<string> {
  return signToken(user, { expiresIn: "15m", audience: "impersonate" });
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value ?? cookieStore.get(LEGACY_COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    const jti = payload.jti as string | undefined;
    if (jti) {
      const { denylistHas } = await import("./redis");
      if (await denylistHas(jti)) return null;
    }
    const userId = payload.id as string;
    const iat = payload.iat as number | undefined;
    if (userId && iat) {
      const { prisma } = await import("./prisma");
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { updatedAt: true } });
      if (!user) return null;
      if (user.updatedAt.getTime() / 1000 > iat) return null;
    }
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}

export async function verifyToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    const jti = payload.jti as string | undefined;
    if (jti) {
      const { denylistHas } = await import("./redis");
      if (await denylistHas(jti)) return null;
    }
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}

export async function signOauthHandoff(user: SessionUser): Promise<string> {
  return signToken(user, { expiresIn: "60s", audience: "oauth_handoff" });
}

export async function verifyOauthHandoff(token: string): Promise<{ id: string; jti: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret, { audience: "oauth_handoff" });
    const id = payload.id as string | undefined;
    const jti = payload.jti as string | undefined;
    if (!id || !jti) return null;
    return { id, jti };
  } catch {
    return null;
  }
}
