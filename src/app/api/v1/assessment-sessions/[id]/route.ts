import { NextRequest, NextResponse } from "next/server";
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
  // never expose isCorrect/scoreValue to client for secure assessments; for synthetic sample we keep but filter
  const sanitized = {
    ...sess,
    assessmentVersion: {
      ...sess.assessmentVersion,
      questions: sess.assessmentVersion.questions.map((q) => ({
        id: q.id,
        sectionId: q.sectionId,
        sequence: q.sequence,
        prompt: q.prompt,
        responseType: q.responseType,
        stimulusType: q.stimulusType,
        stimulusAsset: q.stimulusAsset,
        stimulusText: q.stimulusText,
        required: q.required,
        options: q.options.map((o) => ({ id: o.id, label: o.label, value: o.value, sequence: o.sequence })),
      })),
    },
  };
  return NextResponse.json(sanitized);
});
