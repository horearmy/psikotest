import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

const PRICE_MAP: Record<string, number> = { PRO: 19900000, ENTERPRISE: 29900000 }; // dalam sen (Rp 199k)

export const GET = requireAuth()(async (req) => {
  await Promise.resolve();
  const accept = req.headers.get("accept") || "";
  if (accept.includes("text/html")) {
    return NextResponse.redirect(new URL("/dashboard/billing/checkout", req.url));
  }
  return NextResponse.json(
    {
      message: "Gunakan POST {plan: PRO|ENTERPRISE} atau buka /dashboard/billing/checkout untuk UI profesional",
      checkoutUrl: "/dashboard/billing/checkout",
      plans: { PRO: { price: "Rp 199.000", amount: PRICE_MAP.PRO }, ENTERPRISE: { price: "Rp 299.000", amount: PRICE_MAP.ENTERPRISE } },
      docs: "POST /api/v1/billing/checkout {plan} → 201 PENDING → superadmin verifikasi di /superadmin/billing",
    },
    { status: 200 }
  );
});

export const POST = requireAuth()(async (req, session) => {
  let rawPlan: string | null = null;
  const ct = req.headers.get("content-type") || "";
  const urlPlan = new URL(req.url).searchParams.get("plan");
  if (urlPlan) rawPlan = urlPlan;
  if (!rawPlan) {
    if (ct.includes("application/json")) {
      const body = (await req.json().catch(() => null)) as { plan?: string } | null;
      rawPlan = body?.plan ?? null;
    } else if (ct.includes("multipart/form-data") || ct.includes("application/x-www-form-urlencoded")) {
      const form = await req.formData().catch(() => null);
      rawPlan = (form?.get("plan") as string | null) ?? null;
    } else {
      // fallback: try json, then formData via clone
      try {
        const body = (await req.clone().json().catch(() => null)) as { plan?: string } | null;
        rawPlan = body?.plan ?? null;
      } catch {}
      if (!rawPlan) {
        try {
          const form = await req.clone().formData().catch(() => null);
          rawPlan = (form?.get("plan") as string | null) ?? null;
        } catch {}
      }
    }
  }
  const plan = rawPlan?.trim().toUpperCase() || null;
  if (!plan || !["PRO", "ENTERPRISE"].includes(plan)) {
    return NextResponse.json({ error: "plan PRO/ENTERPRISE wajib", received: rawPlan, hint: "Kirim JSON {plan:\"PRO\"} atau formData plan=PRO atau ?plan=PRO" }, { status: 400 });
  }
  if (!session.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const tenant = await prisma.tenant.findUnique({ where: { id: session.tenantId } });
  if (tenant?.plan === plan) {
    return NextResponse.json({ error: `Tenant sudah pada paket ${plan} — tidak perlu upgrade lagi`, code: "ALREADY_ON_PLAN", currentPlan: tenant.plan }, { status: 409 });
  }
  // Cegah duplikasi: hanya 1 PENDING per tenant (idempoten)
  const existingPending = await prisma.order.findFirst({ where: { tenantId: session.tenantId, status: "PENDING" } });
  if (existingPending) {
    return NextResponse.json(
      {
        error: `Masih ada order PENDING (${existingPending.plan ?? "PRO"} — ${existingPending.id.slice(0, 8)}…) menunggu verifikasi superadmin. Selesaikan atau batalkan dahulu sebelum buat order baru.`,
        code: "PENDING_EXISTS",
        orderId: existingPending.id,
        plan: existingPending.plan,
        createdAt: existingPending.createdAt,
      },
      { status: 409 }
    );
  }
  const amount = PRICE_MAP[plan];
  // Atomic create dengan double-check untuk cegah race 3x klik
  let order: Awaited<ReturnType<typeof prisma.order.create>>;
  try {
    const tenantId = session.tenantId as string;
    order = await prisma.$transaction(async (tx) => {
      const dup = await tx.order.findFirst({ where: { tenantId, status: "PENDING" } });
      if (dup) throw new Error(`PENDING_EXISTS:${dup.id}`);
      return tx.order.create({ data: { userId: session.id, tenantId, plan, amount, status: "PENDING" } });
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.startsWith("PENDING_EXISTS")) {
      const dupId = msg.split(":")[1];
      return NextResponse.json({ error: "Order PENDING sudah ada (race terdeteksi) — muat ulang halaman", code: "PENDING_EXISTS", orderId: dupId }, { status: 409 });
    }
    throw e;
  }
  await prisma.payment.create({ data: { orderId: order.id, provider: "MANUAL", status: "PENDING" } });
  await logAudit(session, "BILLING_CHECKOUT", "BILLING", { newData: { orderId: order.id, plan, amount } }, req as NextRequest);
  // Notifikasi calm — user & superadmin
  try {
    const { createBillingNotification, notifySuperadmins } = await import("@/lib/notifications");
    await createBillingNotification(session.id, session.tenantId, plan, "PENDING", order.id);
    await notifySuperadmins(`Order ${plan} baru — ${session.name}`, `Tenant ${order.tenantId} order ${order.id.slice(0, 8)} menunggu verifikasi superadmin di /superadmin/billing`, { orderId: order.id, plan, tenantId: order.tenantId }, "BILLING");
  } catch {}
  // Untuk MANUAL PENDING, superadmin akan approve via /superadmin/billing
  if (req.headers.get("content-type")?.includes("application/x-www-form-urlencoded") || req.headers.get("accept")?.includes("text/html")) {
    return NextResponse.redirect(new URL("/dashboard/billing", req.url));
  }
  return NextResponse.json({ success: true, orderId: order.id, plan, amount, status: "PENDING", message: "Order PENDING — superadmin akan verifikasi" }, { status: 201 });
});
