import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const body = await req.json().catch(() => ({})) as { reason?: string; notes?: string };
  const reason = (body.reason || body.notes || "").trim();
  if (!reason) return NextResponse.json({ error: "Alasan penolakan wajib" }, { status: 400 });
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
  if (order.status !== "PENDING") return NextResponse.json({ error: `Order sudah ${order.status}, tidak bisa reject` }, { status: 400 });

  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id }, data: { status: "CANCELLED", notes: reason } });
    await tx.payment.updateMany({ where: { orderId: id }, data: { status: "CANCELLED" } });
  });

  await logAudit(session, "BILLING_REJECTED", "BILLING", { oldData: { orderId: id, status: "PENDING" }, newData: { orderId: id, status: "CANCELLED", reason } }, req as NextRequest);

  try {
    const { createBillingNotification } = await import("@/lib/notifications");
    const plan = order.plan || "PRO";
    await createBillingNotification(order.userId, order.tenantId ?? null, plan, "CANCELLED", id);
  } catch {}
  try {
    const tenant = order.tenantId ? await prisma.tenant.findUnique({ where: { id: order.tenantId } }) : null;
    if (tenant?.billingEmail) {
      const { sendEmail, verificationEmailTemplate } = await import("@/lib/email");
      const plan = order.plan || "PRO";
      const tpl = verificationEmailTemplate(tenant.name, plan, "REJECTED", reason);
      await sendEmail({ to: tenant.billingEmail, subject: tpl.subject, html: tpl.html });
    }
  } catch {}

  return NextResponse.json({ success: true, orderId: id, status: "CANCELLED" });
});
