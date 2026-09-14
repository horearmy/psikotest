import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const body = await req.json().catch(() => ({})) as { notes?: string };
  const order = await prisma.order.findUnique({ where: { id }, include: { tenant: true, user: true } });
  if (!order) return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
  if (order.status !== "PENDING") return NextResponse.json({ error: `Order sudah ${order.status}, tidak bisa approve` }, { status: 400 });
  const plan = order.plan || (order.amount === 19900000 ? "PRO" : order.amount === 29900000 ? "ENTERPRISE" : null);
  if (!plan || !["PRO", "ENTERPRISE"].includes(plan)) return NextResponse.json({ error: "Plan order tidak valid" }, { status: 400 });
  if (!order.tenantId) return NextResponse.json({ error: "Order tidak punya tenant" }, { status: 400 });

  const tenant = await prisma.tenant.findUnique({ where: { id: order.tenantId } });
  if (!tenant) return NextResponse.json({ error: "Tenant tidak ditemukan" }, { status: 404 });

  // Tentukan limits per plan
  const limits = plan === "PRO" ? { trial: false, maxUsers: 25, maxSessions: 500, retentionDays: 365 } : { trial: false, maxUsers: 100, maxSessions: 2000, retentionDays: 730 };

  const tenantId = order.tenantId as string;
  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id }, data: { status: "PAID", notes: body.notes ?? null } });
    await tx.payment.updateMany({ where: { orderId: id }, data: { status: "PAID" } });
    await tx.tenant.update({ where: { id: tenantId }, data: { plan, limits: limits as never, status: "ACTIVE", active: true, planUpdatedAt: new Date() } });
  });

  await logAudit(session, "BILLING_APPROVED", "BILLING", { oldData: { orderId: id, status: "PENDING" }, newData: { orderId: id, status: "PAID", plan } }, req as NextRequest);

  // Notifikasi calm + Email
  try {
    const { createBillingNotification } = await import("@/lib/notifications");
    await createBillingNotification(order.userId, order.tenantId, plan, "PAID", id);
  } catch {}
  try {
    const tenantAfter = await prisma.tenant.findUnique({ where: { id: tenantId } });
    if (tenantAfter?.billingEmail) {
      const { sendEmail, verificationEmailTemplate } = await import("@/lib/email");
      const tpl = verificationEmailTemplate(tenantAfter.name, plan, "ACTIVE");
      await sendEmail({ to: tenantAfter.billingEmail, subject: tpl.subject, html: tpl.html });
    }
  } catch {}

  return NextResponse.json({ success: true, orderId: id, plan, status: "PAID" });
});
