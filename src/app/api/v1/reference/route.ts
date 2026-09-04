import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-guard";
import { prisma } from "@/lib/prisma";

export const GET = requireAuth("SUPER_ADMIN", "ADMIN", "EXAMINER")(async () => {
  const doc = await prisma.referenceDocument.findFirst({
    where: { code: "PEDOMAN-ASMINAT-v1.0" },
    include: {
      constructs: { include: { domains: { include: { templates: true } } } },
      instruments: { include: { subtests: true } },
    },
  });
  if (!doc) return NextResponse.json({ error: "Pedoman belum di-seed. Jalankan npm run db:seed" }, { status: 404 });
  const observations = await prisma.observationDomain.findMany();
  const recRules = await prisma.recommendationRule.findMany();
  return NextResponse.json({ document: doc, observations, recommendationRules: recRules });
});
