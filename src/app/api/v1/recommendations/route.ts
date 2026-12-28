import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";
import { getRecommendations, explainResult } from "@/features/recommendation/engine";

export const GET = requireAuth()(async (req, session) => {
  const resultId = new URL(req.url).searchParams.get("resultId");
  if (!resultId) return NextResponse.json({ error: "resultId wajib" }, { status: 400 });
  const result = await prisma.result.findUnique({ where: { id: resultId }, include: { dimensions: { include: { dimension: true } }, session: true } });
  if (!result) return NextResponse.json({ error: "Result tidak ditemukan" }, { status: 404 });
  const isOwner = result.userId === session.id;
  const isSuperAdmin = session.role === "SUPER_ADMIN";
  const isTenantAdmin = ["ADMIN", "MANAGER"].includes(session.role) && !!session.tenantId && result.session?.tenantId === session.tenantId;
  if (!isOwner && !isSuperAdmin && !isTenantAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const recs = result.dimensions.map((d) => ({
    dimension: d.dimension.code,
    score: d.rawScore,
    category: d.category,
    recommendations: getRecommendations(d.dimension.code, d.rawScore, d.category),
    explanation: explainResult(d.rawScore, d.category ?? null),
  }));

  return NextResponse.json({ recommendations: recs });
});
