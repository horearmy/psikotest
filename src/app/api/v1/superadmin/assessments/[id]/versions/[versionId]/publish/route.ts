import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const assessmentId = params?.id;
  const versionId = params?.versionId;
  if (!assessmentId || !versionId) return NextResponse.json({ error: "id wajib" }, { status: 400 });

  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId }, include: { questions: true, sections: true } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });

  if (version.status !== "APPROVED") {
    return NextResponse.json({ error: `Tidak bisa publish dari status ${version.status}. Harus APPROVED (alur DRAFT→REVIEW→APPROVED→PUBLISHED)` }, { status: 400 });
  }
  const approvedReview = await prisma.assessmentReview.findFirst({ where: { versionId, decision: "APPROVED" } });
  if (!approvedReview) {
    return NextResponse.json({ error: "Harus ada review APPROVED sebelum publish" }, { status: 400 });
  }

  if (version.questions.length === 0) return NextResponse.json({ error: "Tidak bisa publish: belum ada soal" }, { status: 400 });
  if (version.sections.length === 0) return NextResponse.json({ error: "Tidak bisa publish: belum ada section" }, { status: 400 });

  const duplicateSeq = await prisma.question.groupBy({ by: ["sectionId", "sequence"], where: { versionId }, _count: { id: true }, having: { id: { _count: { gt: 1 } } } });
  if (duplicateSeq.length > 0) return NextResponse.json({ error: "Validasi gagal: duplicate sequence" }, { status: 400 });

  await prisma.$transaction(async (tx) => {
    await tx.assessmentVersion.update({ where: { id: versionId }, data: { status: "PUBLISHED", effectiveFrom: new Date(), effectiveUntil: null } });
    await tx.assessment.update({ where: { id: assessmentId }, data: { status: "PUBLISHED", currentVersionId: versionId } });
    // Archive other published versions + set effectiveUntil
    await tx.assessmentVersion.updateMany({ where: { assessmentId, id: { not: versionId }, status: "PUBLISHED" }, data: { status: "ARCHIVED", effectiveUntil: new Date() } });
  });

  await logAudit(session, "VERSION_PUBLISHED", "ASSESSMENT", { newData: { versionId, assessmentId } }, req as NextRequest);
  return NextResponse.json({ success: true });
});

export const DELETE = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const assessmentId = params?.id;
  const versionId = params?.versionId;
  if (!assessmentId || !versionId) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.status === "PUBLISHED") return NextResponse.json({ error: "Tidak bisa archive versi PUBLISHED yang aktif" }, { status: 400 });
  await prisma.assessmentVersion.update({ where: { id: versionId }, data: { status: "ARCHIVED" } });
  await logAudit(session, "VERSION_ARCHIVED", "ASSESSMENT", { newData: { versionId } }, req as NextRequest);
  return NextResponse.json({ success: true });
});
