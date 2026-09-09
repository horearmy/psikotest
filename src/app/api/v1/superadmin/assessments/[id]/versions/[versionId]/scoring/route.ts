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
  if (version.status !== "DRAFT" && version.status !== "REVISION_REQUESTED") return NextResponse.json({ error: "Hanya DRAFT bisa edit scoring" }, { status: 400 });

  const { scope, dimensionCode, config, priority } = await req.json();
  if (!scope || !config) return NextResponse.json({ error: "scope dan config wajib" }, { status: 400 });

  const rule = await prisma.scoringRule.create({
    data: { versionId, scope: String(scope), dimensionCode: dimensionCode ? String(dimensionCode) : null, config, priority: priority ? Number(priority) : 0 },
  });
  await logAudit(session, "SCORING_CREATED", "ASSESSMENT", { newData: { ruleId: rule.id, versionId } }, req as NextRequest);
  return NextResponse.json(rule, { status: 201 });
});

export const GET = requireAuth("SUPER_ADMIN")(async (_req, _session, params) => {
  const versionId = params?.versionId;
  if (!versionId) return NextResponse.json({ error: "versionId wajib" }, { status: 400 });
  const rules = await prisma.scoringRule.findMany({ where: { versionId }, orderBy: { priority: "asc" } });
  return NextResponse.json(rules);
});
