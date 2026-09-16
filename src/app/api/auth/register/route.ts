import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { name, username, email, password, organizationName, plan } = await req.json();
  if (!name || !username || !password) return NextResponse.json({ error: "Nama, username, password wajib" }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password minimal 8 karakter" }, { status: 400 });
  const requestedPlan = (plan as string)?.toUpperCase() === "PRO" || (plan as string)?.toUpperCase() === "ENTERPRISE" ? (plan as string).toUpperCase() : "FREE";

  const exists = await prisma.user.findFirst({ where: { OR: [{ username }, ...(email ? [{ email }] : [])] } });
  if (exists) return NextResponse.json({ error: "Username/email sudah dipakai" }, { status: 409 });

  const slugBase = (organizationName as string) || name;
  const slug = slugBase.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) + "-" + crypto.randomUUID().slice(0, 8);

  let tenant: Awaited<ReturnType<typeof prisma.tenant.create>>;
  try {
    tenant = await prisma.$transaction(async (tx) => {
      if (requestedPlan === "FREE") {
        const freeCount = await tx.tenant.count({ where: { plan: "FREE" } });
        if (freeCount >= 500) throw new Error("FREE_QUOTA_FULL");
      }
      const existingSlug = await tx.tenant.findUnique({ where: { slug } });
      if (existingSlug) throw new Error("SLUG_COLLISION");
      return tx.tenant.create({
        data: {
          name: (organizationName as string) || `${name}'s Workspace`,
          slug,
          plan: requestedPlan,
          status: "PENDING",
          active: false,
          billingEmail: (email as string) || null,
          limits: requestedPlan === "FREE" ? ({ trial: true, istMaxQuestions: 45, maxUsers: 3, maxSessions: 20 } as unknown as never) : undefined,
        },
      });
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg === "FREE_QUOTA_FULL") return NextResponse.json({ error: "Kuota FREE penuh (500 tenant) — upgrade PRO" }, { status: 429 });
    if (msg === "SLUG_COLLISION") return NextResponse.json({ error: "Slug collision — coba lagi" }, { status: 409 });
    throw e;
  }
  await prisma.verificationRequest.create({
    data: { tenantId: tenant.id, plan: requestedPlan, status: "PENDING", notes: "Menunggu verifikasi superadmin" },
  });
  // Email notifikasi
  try {
    const { sendEmail, verificationEmailTemplate, superadminNotifyTemplate } = await import("@/lib/email");
    const userTpl = verificationEmailTemplate(tenant.name, requestedPlan, "PENDING");
    if (tenant.billingEmail) await sendEmail({ to: tenant.billingEmail, subject: userTpl.subject, html: userTpl.html });
    if (process.env.SUPERADMIN_EMAIL) {
      const admTpl = superadminNotifyTemplate(tenant.name, requestedPlan, tenant.billingEmail);
      await sendEmail({ to: process.env.SUPERADMIN_EMAIL, subject: admTpl.subject, html: admTpl.html });
    }
  } catch {}

const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.create({
     data: { name, username, email: email || null, passwordHash, role: "PARTICIPANT", tenantId: tenant.id, status: "PENDING" },
   });

  // Email notifikasi sudah di atas, sekarang kembalikan pending untuk semua
  return NextResponse.json({ success: true, pending: true, message: "Pendaftaran menunggu verifikasi superadmin. Cek email. FREE akan auto 45 trial setelah disetujui, PRO 176/225 penuh." }, { status: 201 });
}
