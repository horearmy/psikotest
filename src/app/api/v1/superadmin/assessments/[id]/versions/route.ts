import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const assessmentId = params?.id;
  if (!assessmentId) return NextResponse.json({ error: "assessmentId wajib" }, { status: 400 });

  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      versions: {
        orderBy: { createdAt: "desc" },
        include: { sections: { orderBy: { sequence: "asc" }, include: { questions: { orderBy: { sequence: "asc" }, include: { options: { orderBy: { sequence: "asc" } } } } } } },
      },
    },
  });
  if (!assessment) return NextResponse.json({ error: "Assessment tidak ditemukan" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const source = assessment.versions.find((v) => v.id === body.sourceVersionId) ?? assessment.versions[0];
  if (!source) return NextResponse.json({ error: "Belum ada version sumber" }, { status: 400 });
  const draftExists = assessment.versions.find((v) => v.status === "DRAFT" || v.status === "REVISION_REQUESTED");
  if (draftExists) return NextResponse.json({ version: draftExists, reused: true });

  const requestedVersion = typeof body.version === "string" ? body.version.trim() : "";
  const version = requestedVersion || `${source.version.split(".")[0]}.${Number(source.version.split(".")[1] ?? 0) + 1}`;
  if (assessment.versions.some((v) => v.version === version)) return NextResponse.json({ error: `Version ${version} sudah ada` }, { status: 409 });

  const cloned = await prisma.$transaction(async (tx) => {
    const next = await tx.assessmentVersion.create({
      data: {
        assessmentId,
        version,
        methodologyVersion: source.methodologyVersion,
        scoringVersion: source.scoringVersion,
        normVersion: source.normVersion,
        interpretationVersion: source.interpretationVersion,
        status: "DRAFT",
        timeLimitMinutes: source.timeLimitMinutes,
        maxAttempts: source.maxAttempts,
        passScore: source.passScore,
        disclaimer: source.disclaimer,
        instructions: source.instructions,
      },
    });

    for (const oldSection of source.sections) {
      const section = await tx.assessmentSection.create({
        data: {
          versionId: next.id,
          name: oldSection.name,
          description: oldSection.description,
          sequence: oldSection.sequence,
          timeLimitSeconds: oldSection.timeLimitSeconds,
          navigationPolicy: oldSection.navigationPolicy,
          randomizeQuestions: oldSection.randomizeQuestions,
        },
      });
      for (const oldQuestion of oldSection.questions) {
        const question = await tx.question.create({
          data: {
            versionId: next.id,
            sectionId: section.id,
            sequence: oldQuestion.sequence,
            prompt: oldQuestion.prompt,
            stimulusType: oldQuestion.stimulusType,
            stimulusAssetId: oldQuestion.stimulusAssetId,
            stimulusText: oldQuestion.stimulusText,
            responseType: oldQuestion.responseType,
            required: oldQuestion.required,
            metadata: oldQuestion.metadata ?? undefined,
            scoringReference: oldQuestion.scoringReference ?? undefined,
          },
        });
        if (oldQuestion.options.length > 0) {
          await tx.questionOption.createMany({
            data: oldQuestion.options.map((option) => ({
              questionId: question.id,
              label: option.label,
              value: option.value,
              sequence: option.sequence,
              isCorrect: option.isCorrect,
              scoreValue: option.scoreValue,
            })),
          });
        }
      }
    }
    return next;
  });

  await logAudit(session, "ASSESSMENT_VERSION_CLONED", "ASSESSMENT", { newData: { assessmentId, sourceVersionId: source.id, versionId: cloned.id, version } }, req as NextRequest);
  return NextResponse.json({ version: cloned }, { status: 201 });
});
