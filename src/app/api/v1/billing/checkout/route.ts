import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

const PRICE_MAP: Record<string, number> = { PRO: 19900000, ENTERPRISE: 29900000 }; // dalam sen (Rp 199k)

export const POST = requireAuth()(async (req, session) => {
  const body = await req.json().catch(async () => {
    const form = await req.formData().catch(() => null);
    if (form) {
      const plan = form.get("plan") as string | null;
      if (plan) return { plan };
    }
    return {};
  });
  const plan = (body as { plan?: string }).plan?.toUpperCase();
  if (!plan || !["PRO", "ENTERPRISE"].includes(plan)) return NextResponse.json({ error: "plan PRO/ENTERPRISE wajib" }, { status: 400 });
  if (!session.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const amount = PRICE_MAP[plan];
  const order = await prisma.order.create({ data: { userId: session.id, amount, status: "PENDING" } });
  await prisma.payment.create({ data: { orderId: order.id, provider: "MANUAL", status: "PENDING" } });
  await logAudit(session, "BILLING_CHECKOUT", "BILLING", { newData: { orderId: order.id, plan, amount } }, req as NextRequest);
  // Untuk MANUAL PENDING, superadmin akan approve via /superadmin/billing
  if (req.headers.get("content-type")?.includes("application/x-www-form-urlencoded") || req.headers.get("accept")?.includes("text/html")) {
    return NextResponse.redirect(new URL("/dashboard/billing", req.url));
  }
  return NextResponse.json({ success: true, orderId: order.id, plan, amount, status: "PENDING", message: "Order PENDING — superadmin akan verifikasi" }, { status: 201 });
});
