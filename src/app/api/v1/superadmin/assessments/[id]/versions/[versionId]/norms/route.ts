import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const versionId = params?.versionId;
  const assessmentId = params?.id;
  if (!versionId || !assessmentId) return NextResponse.json({ error: "versionId wajib" }, { status: 400 });
  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.status !== "DRAFT" && version.status !== "REVISION_REQUESTED") return NextResponse.json({ error: "Hanya DRAFT bisa edit norm" }, { status: 400 });

  const { rawScore, standardScore, percentile, population, educationGroup, ageBand, sexGroup } = await req.json();
  if (rawScore === undefined || rawScore === null) return NextResponse.json({ error: "rawScore wajib" }, { status: 400 });

  const norm = await prisma.normTable.create({
    data: {
      versionId,
      rawScore: Number(rawScore),
      standardScore: standardScore !== undefined ? Number(standardScore) : null,
      percentile: percentile !== undefined ? Number(percentile) : null,
      population: population ? String(population) : null,
      educationGroup: educationGroup ? String(educationGroup) : null,
      ageBand: ageBand ? String(ageBand) : null,
      sexGroup: sexGroup ? String(sexGroup) : null,
    },
  });
  await logAudit(session, "NORM_CREATED", "ASSESSMENT", { newData: { normId: norm.id, versionId } }, req as NextRequest);
  return NextResponse.json(norm, { status: 201 });
});

export const GET = requireAuth("SUPER_ADMIN")(async (_req, _session, params) => {
  const versionId = params?.versionId;
  if (!versionId) return NextResponse.json({ error: "versionId wajib" }, { status: 400 });
  const norms = await prisma.normTable.findMany({ where: { versionId }, orderBy: { rawScore: "asc" } });
  return NextResponse.json(norms);
});
