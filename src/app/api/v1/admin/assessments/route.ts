import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const GET = requireAuth("ADMIN", "SUPER_ADMIN")(async () => {
  const list = await prisma.assessment.findMany({
    include: { category: true, versions: { orderBy: { createdAt: "desc" } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(list);
});

export const POST = requireAuth("ADMIN", "SUPER_ADMIN")(async (req, session) => {
  const { code, slug, name, domain, categoryId, description } = await req.json();
  if (!code || !slug || !name || !domain) return NextResponse.json({ error: "code, slug, name, domain wajib" }, { status: 400 });

  const exists = await prisma.assessment.findFirst({ where: { OR: [{ code }, { slug }] } });
  if (exists) return NextResponse.json({ error: "code/slug sudah dipakai" }, { status: 409 });

  const assessment = await prisma.assessment.create({
    data: { code, slug, name, domain, categoryId: categoryId || null, description: description || null, tenantId: session.tenantId, status: "DRAFT" },
  });

  // create initial draft version
  const version = await prisma.assessmentVersion.create({
    data: { assessmentId: assessment.id, version: "1.0", status: "DRAFT" },
  });

  await logAudit(session, "ASSESSMENT_CREATED", "ASSESSMENT", { newData: assessment }, req as NextRequest);

  return NextResponse.json({ assessment, version }, { status: 201 });
});
