import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth()(async (req, session) => {
  const { assessmentSlug } = await req.json();
  if (!assessmentSlug) return NextResponse.json({ error: "assessmentSlug wajib" }, { status: 400 });
  const where = { slug: assessmentSlug, status: "PUBLISHED" as const };
  const assessment = session.tenantId
    ? await prisma.assessment.findFirst({ where: { ...where, OR: [{ tenantId: null }, { tenantId: session.tenantId }] } })
    : await prisma.assessment.findUnique({ where });
  if (!assessment) return NextResponse.json({ error: "Assessment tidak ditemukan / belum published" }, { status: 404 });

  const order = await prisma.order.create({ data: { userId: session.id, tenantId: session.tenantId ?? undefined, amount: 0, status: "PENDING" } });
  await prisma.payment.create({ data: { orderId: order.id, provider: "MANUAL", status: "PENDING" } });
  await logAudit(session, "ORDER_CREATED", "ORDER", { newData: { orderId: order.id, assessmentSlug } }, req as NextRequest);
  return NextResponse.json({ order }, { status: 201 });
});

export const GET = requireAuth()(async (_req, session) => {
  const orders = await prisma.order.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(orders);
});
