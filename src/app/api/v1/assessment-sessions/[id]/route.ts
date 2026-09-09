import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const sess = await prisma.assessmentSession.findUnique({
    where: { id },
    include: {
      assessmentVersion: { include: { assessment: true, sections: { orderBy: { sequence: "asc" } }, questions: { include: { options: { orderBy: { sequence: "asc" } }, stimulusAsset: true }, orderBy: { sequence: "asc" } } } },
      answers: true,
    },
  });
  if (!sess || sess.userId !== session.id) return NextResponse.json({ error: "Session tidak ditemukan" }, { status: 404 });
  // never expose isCorrect/scoreValue; expose metadata for EPPS A/B text and imageUrl for WU
  const secOrder = new Map(sess.assessmentVersion.sections.map((s) => [s.id, s.sequence]));
  const sortedQs = [...sess.assessmentVersion.questions].sort((a, b) => {
    const sa = secOrder.get(a.sectionId) ?? 0;
    const sb = secOrder.get(b.sectionId) ?? 0;
    if (sa !== sb) return sa - sb;
    return a.sequence - b.sequence;
  });
  const sanitized = {
    ...sess,
    assessmentVersion: {
      ...sess.assessmentVersion,
      sections: [...sess.assessmentVersion.sections].sort((a, b) => a.sequence - b.sequence),
      questions: sortedQs.map((q) => ({
        id: q.id,
        sectionId: q.sectionId,
        sequence: q.sequence,
        prompt: q.prompt,
        responseType: q.responseType,
        stimulusType: q.stimulusType,
        stimulusAsset: q.stimulusAsset,
        stimulusText: q.stimulusText,
        required: q.required,
        metadata: (q as unknown as { metadata?: unknown }).metadata ?? null,
        options: q.options.map((o) => ({ id: o.id, label: o.label, value: o.value, sequence: o.sequence, imageUrl: (o as unknown as { imageUrl?: string | null }).imageUrl ?? null })),
      })),
    },
  };
  return NextResponse.json(sanitized);
});
