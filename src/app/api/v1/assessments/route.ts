import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth()(async (req, session) => {
  const assessments = await prisma.assessment.findMany({
    where: { status: "PUBLISHED", OR: [{ tenantId: null }, { tenantId: session.tenantId }] },
    include: {
      category: true,
      versions: { where: { status: "PUBLISHED" }, include: { sections: true, _count: { select: { questions: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });
  const mapped = assessments.map((a) => ({
    id: a.id,
    code: a.code,
    slug: a.slug,
    name: a.name,
    domain: a.domain,
    description: a.description,
    category: a.category?.name ?? null,
    versions: a.versions.map((v) => ({
      id: v.id,
      version: v.version,
      questionCount: v._count.questions,
      sectionCount: v.sections.length,
    })),
  }));
  return NextResponse.json(mapped);
});
