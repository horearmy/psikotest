import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const PATCH = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const { id: assessmentId, versionId, sectionId } = params as { id: string; versionId: string; sectionId: string };
  if (!assessmentId || !versionId || !sectionId) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.status !== "DRAFT" && version.status !== "REVISION_REQUESTED") return NextResponse.json({ error: "Hanya DRAFT bisa edit petunjuk" }, { status: 400 });
  const sec = await prisma.assessmentSection.findFirst({ where: { id: sectionId, versionId } });
  if (!sec) return NextResponse.json({ error: "Section tidak ditemukan" }, { status: 404 });
  const body = await req.json();
  const { instructions, examples, description, timeLimitSeconds } = body as { instructions?: string; examples?: unknown; description?: string; timeLimitSeconds?: number };
  const data: Record<string, unknown> = {};
  if (instructions !== undefined) data.instructions = instructions ? String(instructions) : null;
  if (examples !== undefined) data.examples = examples;
  if (description !== undefined) data.description = description ? String(description) : null;
  if (timeLimitSeconds !== undefined) data.timeLimitSeconds = timeLimitSeconds ? Number(timeLimitSeconds) : null;
  const updated = await prisma.assessmentSection.update({ where: { id: sectionId }, data });
  // Auto-sync ke Published agar peserta langsung lihat (petunjuk non-scoring, aman)
  const assessment = await prisma.assessment.findUnique({ where: { id: assessmentId } });
  if (assessment?.currentVersionId && assessment.currentVersionId !== versionId) {
    const pubSec = await prisma.assessmentSection.findFirst({ where: { versionId: assessment.currentVersionId, sequence: sec.sequence } });
    if (pubSec) {
      await prisma.assessmentSection.update({ where: { id: pubSec.id }, data });
      await logAudit(session, "SECTION_INSTRUCTIONS_SYNCED_PUBLISHED", "ASSESSMENT", { newData: { pubSectionId: pubSec.id, fromSectionId: sectionId } }, req as NextRequest);
    }
  }
  return NextResponse.json(updated);
});

export const GET = requireAuth("SUPER_ADMIN")(async (_req, _session, params) => {
  const { sectionId, versionId } = params as { sectionId: string; versionId: string };
  const sec = await prisma.assessmentSection.findFirst({ where: { id: sectionId, versionId } });
  if (!sec) return NextResponse.json({ error: "Section tidak ditemukan" }, { status: 404 });
  return NextResponse.json(sec);
});
