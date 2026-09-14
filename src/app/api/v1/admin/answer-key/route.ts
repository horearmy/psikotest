import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

function canManageAssessment(assessment: { tenantId: string | null }, session: { role: string; tenantId: string | null }): boolean {
  if (assessment.tenantId == null) return session.role === "SUPER_ADMIN";
  return assessment.tenantId === session.tenantId;
}

export const GET = requireAuth("ADMIN", "MANAGER", "SUPER_ADMIN")(async (req, session) => {
  const assessmentId = new URL(req.url).searchParams.get("assessmentId");
  if (!assessmentId) return NextResponse.json({ error: "assessmentId wajib" }, { status: 400 });
  const assessment = await prisma.assessment.findUnique({ where: { id: assessmentId } });
  if (!assessment) return NextResponse.json({ error: "Assessment tidak ditemukan" }, { status: 404 });
  if (!(await canManageAssessment(assessment, session))) return NextResponse.json({ error: "Assessment global hanya untuk SUPER_ADMIN" }, { status: 403 });

  const versions = await prisma.assessmentVersion.findMany({
    where: { assessmentId },
    include: { _count: { select: { questions: true } } },
    orderBy: { createdAt: "desc" },
  });

  const status = await Promise.all(
    versions.map(async (v) => {
      const questions = await prisma.question.findMany({ where: { versionId: v.id }, select: { id: true, sequence: true, variant: true, scoringReference: true } });
      const withKey = questions.filter((q) => {
        const ref = (q.scoringReference as { correctValue?: unknown } | null) ?? null;
        return ref?.correctValue != null && String(ref.correctValue) !== "";
      }).length;
      return {
        id: v.id,
        version: v.version,
        status: v.status,
        total: v._count.questions,
        withKey,
        missing: v._count.questions - withKey,
      };
    }),
  );
  return NextResponse.json({ data: status });
});

type Entry = { sequence?: number; questionId?: string; correctValue: string; points?: number };

export const POST = requireAuth("ADMIN", "SUPER_ADMIN")(async (req, session) => {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "body wajib" }, { status: 400 });
  const { assessmentId, versionId, bySequence, entries } = body as { assessmentId?: string; versionId?: string; bySequence?: Entry[]; entries?: Entry[] };
  if (!assessmentId || !versionId) return NextResponse.json({ error: "assessmentId & versionId wajib" }, { status: 400 });
  const assessment = await prisma.assessment.findUnique({ where: { id: assessmentId } });
  if (!assessment) return NextResponse.json({ error: "Assessment tidak ditemukan" }, { status: 404 });
  if (!(await canManageAssessment(assessment, session))) return NextResponse.json({ error: "Assessment global hanya untuk SUPER_ADMIN" }, { status: 403 });
  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.status === "PUBLISHED") return NextResponse.json({ error: "Version sudah PUBLISHED — buat draft baru untuk ubah kunci" }, { status: 400 });

  const list = (bySequence ?? entries ?? []) as Entry[];
  if (list.length === 0) return NextResponse.json({ error: "Tidak ada entry kunci" }, { status: 400 });
  if (list.length > 400) return NextResponse.json({ error: "Maksimal 400 entry per import" }, { status: 400 });

  const applied: number[] = [];
  const skipped: Array<{ seq?: number; qid?: string; reason: string }> = [];
  for (const e of list) {
    if (e.correctValue == null) continue;
    const question = e.questionId
      ? await prisma.question.findFirst({ where: { id: e.questionId, versionId } })
      : e.sequence != null
        ? await prisma.question.findFirst({ where: { versionId, sequence: e.sequence, variant: null } })
        : null;
    if (!question) {
      skipped.push({ seq: e.sequence, qid: e.questionId, reason: "soal tidak ditemukan" });
      continue;
    }
    const prev = (question.scoringReference as { correctValue?: unknown; points?: number } | null) ?? {};
    await prisma.question.update({
      where: { id: question.id },
      data: {
        scoringReference: {
          ...(prev as object),
          correctValue: e.correctValue,
          ...(typeof e.points === "number" ? { points: e.points } : {}),
        } as unknown as never,
      },
    });
    if (question.responseType === "SINGLE_CHOICE" || question.responseType === "TRUE_FALSE" || question.responseType === "IMAGE_CHOICE") {
      const matches = await prisma.questionOption.findMany({ where: { questionId: question.id, value: e.correctValue } });
      await prisma.questionOption.updateMany({
        where: { questionId: question.id },
        data: { isCorrect: false },
      });
      if (matches.length > 0) {
        await prisma.questionOption.updateMany({ where: { id: { in: matches.map((m) => m.id) } }, data: { isCorrect: true } });
      }
    }
    applied.push(question.sequence);
  }

  await logAudit(session, "ANSWER_KEY_IMPORTED", "QUESTION", { newData: { assessmentId, versionId, applied: applied.length, skipped } }, req as NextRequest);
  return NextResponse.json({ ok: true, applied: applied.length, skipped });
});