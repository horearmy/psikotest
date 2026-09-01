import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth()(async (req, session) => {
  const results = await prisma.result.findMany({
    where: { userId: session.id },
    include: { assessmentVersion: { include: { assessment: true } }, dimensions: { include: { dimension: true } } },
    orderBy: { generatedAt: "desc" },
  });
  return NextResponse.json(results);
});
