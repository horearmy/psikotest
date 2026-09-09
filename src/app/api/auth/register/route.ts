import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { name, username, email, password, organizationName, plan } = await req.json();
  if (!name || !username || !password) return NextResponse.json({ error: "Nama, username, password wajib" }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password minimal 8 karakter" }, { status: 400 });
  const requestedPlan = (plan as string)?.toUpperCase() === "PRO" || (plan as string)?.toUpperCase() === "ENTERPRISE" ? (plan as string).toUpperCase() : "FREE";

  const exists = await prisma.user.findFirst({ where: { OR: [{ username }, ...(email ? [{ email }] : [])] } });
  if (exists) return NextResponse.json({ error: "Username/email sudah dipakai" }, { status: 409 });

  // Batasi FREE global maksimal 500 tenant
  if (requestedPlan === "FREE") {
    const freeCount = await prisma.tenant.count({ where: { plan: "FREE" } });
    if (freeCount >= 500) return NextResponse.json({ error: "Kuota FREE penuh (500 tenant) — upgrade PRO" }, { status: 429 });
  }

  // Buat tenant baru per pendaftar
  const slugBase = (organizationName as string) || name;
  const slug = slugBase.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) + "-" + Math.random().toString(36).slice(2, 6);
  const tenant = await prisma.tenant.create({
    data: {
      name: (organizationName as string) || `${name}'s Workspace`,
      slug,
      plan: requestedPlan,
      status: "PENDING",
      active: false,
      billingEmail: (email as string) || null,
      limits: requestedPlan === "FREE" ? ({ trial: true, istMaxQuestions: 45 } as unknown as never) : undefined,
    },
  });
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
