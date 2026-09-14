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

  // Validasi scoringReference completeness — jangan publish dengan kunci 0 poin
  for (const q of version.questions) {
    const ref = q.scoringReference as { correctValue?: unknown; rubric?: unknown; rubricMap?: unknown; status?: string } | null;
    const meta = q.metadata as { group?: string; scoringMode?: string } | null;
    const isGE = meta?.group === "GE" || meta?.scoringMode === "ge_semantic" || q.responseType === "TEXT";
    if (isGE) {
      if (!ref?.rubric && !ref?.rubricMap) return NextResponse.json({ error: `GE question ${q.sequence} butuh rubric sebelum publish` }, { status: 400 });
    } else {
      if (ref?.correctValue == null || String(ref.correctValue).trim() === "") {
        return NextResponse.json({ error: `Question ${q.sequence} (${q.responseType}) belum punya correctValue — isi kunci sebelum publish` }, { status: 400 });
      }
    }
    if (ref?.status === "REVIEW_REQUIRED") {
      return NextResponse.json({ error: `Question ${q.sequence} masih REVIEW_REQUIRED — selesaikan review sebelum publish` }, { status: 400 });
    }
  }

  const assessmentCode = (await prisma.assessment.findUnique({ where: { id: assessmentId }, select: { code: true } }))?.code;
  if (assessmentCode === "IST_AMTHAUER") {
    const faWuMissing = version.questions.filter((q) => {
      const meta = q.metadata as { group?: string } | null;
      return (meta?.group === "FA" || meta?.group === "WU") && !q.stimulusAssetId && !q.stimulusText;
    });
    if (faWuMissing.length > 0) {
      return NextResponse.json({ error: `FA/WU butuh stimulus visual — ${faWuMissing.length} soal belum ada asset/teks` }, { status: 400 });
    }
  }
  if (assessmentCode === "EPPS") {
    const verWithKey = version as unknown as { scoringKey?: unknown };
    if (!verWithKey.scoringKey) {
      const hasFallback = version.questions.some((q) => {
        const ref = q.scoringReference as { status?: string } | null;
        return ref?.status === "REVIEW_REQUIRED";
      });
      if (hasFallback) return NextResponse.json({ error: "EPPS scoring key belum lengkap — lengkapi SCORING_KEY_V1 override sebelum publish" }, { status: 400 });
    }
  }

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
