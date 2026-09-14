import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import { sendEmail, verificationEmailTemplate } from "@/lib/email";

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const ver = await prisma.verificationRequest.findUnique({ where: { id }, include: { tenant: true } });
  if (!ver) return NextResponse.json({ error: "Verifikasi tidak ditemukan" }, { status: 404 });
  if (ver.status !== "PENDING") return NextResponse.json({ error: `Sudah ${ver.status}` }, { status: 400 });
  await prisma.$transaction(async (tx) => {
    await tx.verificationRequest.update({ where: { id }, data: { status: "ACTIVE", notes: "Disetujui superadmin" } });
    await tx.tenant.update({ where: { id: ver.tenantId }, data: { status: "ACTIVE", active: true, verifiedAt: new Date(), verifiedBy: session.id } });
    await tx.user.updateMany({ where: { tenantId: ver.tenantId, status: "PENDING" }, data: { status: "ACTIVE" } });
  });
  const tenant = await prisma.tenant.findUnique({ where: { id: ver.tenantId } });
  if (tenant?.billingEmail) {
    const tpl = verificationEmailTemplate(tenant.name, tenant.plan, "ACTIVE");
    await sendEmail({ to: tenant.billingEmail, subject: tpl.subject, html: tpl.html });
  }
  await logAudit(session, "TENANT_VERIFIED", "TENANT", { newData: { tenantId: ver.tenantId, verId: id } }, req as NextRequest);
  try {
    const { notifyTenantUsers } = await import("@/lib/notifications");
    await notifyTenantUsers(ver.tenantId, "VERIFICATION", `Tenant ${tenant?.name} diverifikasi`, `Selamat! Tenant ${tenant?.name} plan ${tenant?.plan} telah disetujui superadmin.`, { tenantId: ver.tenantId, verId: id });
  } catch {}
  return NextResponse.json({ success: true });
});
