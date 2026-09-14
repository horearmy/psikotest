import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import { sendEmail, verificationEmailTemplate } from "@/lib/email";

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const body = await req.json().catch(() => ({}));
  const reason = (body as { reason?: string }).reason || "-";
  const ver = await prisma.verificationRequest.findUnique({ where: { id }, include: { tenant: true } });
  if (!ver) return NextResponse.json({ error: "Verifikasi tidak ditemukan" }, { status: 404 });
  if (ver.status !== "PENDING") return NextResponse.json({ error: `Sudah ${ver.status}` }, { status: 400 });
  await prisma.$transaction(async (tx) => {
    await tx.verificationRequest.update({ where: { id }, data: { status: "REJECTED", notes: reason } });
    await tx.tenant.update({ where: { id: ver.tenantId }, data: { status: "REJECTED", active: false, rejectionReason: reason } });
  });
  const tenant = await prisma.tenant.findUnique({ where: { id: ver.tenantId } });
  if (tenant?.billingEmail) {
    const tpl = verificationEmailTemplate(tenant.name, tenant.plan, "REJECTED", reason);
    await sendEmail({ to: tenant.billingEmail, subject: tpl.subject, html: tpl.html });
  }
  await logAudit(session, "TENANT_REJECTED", "TENANT", { newData: { tenantId: ver.tenantId, reason } }, req as NextRequest);
  try {
    const { notifyTenantUsers } = await import("@/lib/notifications");
    await notifyTenantUsers(ver.tenantId, "VERIFICATION", `Verifikasi ${tenant?.name} ditolak`, `Mohon maaf, verifikasi tenant ${tenant?.name} ditolak. Alasan: ${reason}`, { tenantId: ver.tenantId, reason });
  } catch {}
  return NextResponse.json({ success: true });
});
