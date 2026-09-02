import { prisma } from "@/lib/prisma";

export type ScoringInput = {
  sessionId: string;
};

export async function scoreSession({ sessionId }: ScoringInput) {
  const session = await prisma.assessmentSession.findUnique({
    where: { id: sessionId },
    include: {
      assessmentVersion: {
        include: { scoringRules: true, interpretationRules: true, dimensions: true, normTables: true },
      },
      answers: { include: { question: { include: { options: true } } } },
    },
  });
  if (!session) throw new Error("Session not found");
  if (!session.assessmentVersion) throw new Error("Version not found");

  const version = session.assessmentVersion;

  let rawScore = 0;
  const dimensionScores = new Map<string, number>();
  for (const dim of version.dimensions) dimensionScores.set(dim.code, 0);

  for (const ans of session.answers) {
    const q = ans.question;
    const resp = ans.response as unknown;
    const scoringRef = q.scoringReference as { correctValue?: string; points?: number; rubric?: string; maxScore?: number; status?: string } | null;
    const meta = q.metadata as { group?: string; scoringMode?: string } | null;
    let points = 0;

    if (q.responseType === "SINGLE_CHOICE" || q.responseType === "TRUE_FALSE" || q.responseType === "IMAGE_CHOICE") {
      const val = typeof resp === "string" ? resp : (resp as { value?: string })?.value;
      const opt = q.options.find((o) => o.value === val);
      if (opt?.isCorrect) points = opt.scoreValue ?? scoringRef?.points ?? 1;
      else if (val === scoringRef?.correctValue) points = scoringRef?.points ?? 1;
    } else if (q.responseType === "MULTIPLE_CHOICE") {
      const vals = Array.isArray(resp) ? resp : [];
      for (const v of vals as string[]) {
        const opt = q.options.find((o) => o.value === v);
        if (opt?.isCorrect) points += opt.scoreValue ?? 1;
      }
    } else if (q.responseType === "LIKERT" || q.responseType === "RATING" || q.responseType === "NUMERIC") {
      const num = typeof resp === "number" ? resp : Number((resp as { value?: unknown })?.value ?? resp);
      if (!Number.isNaN(num)) {
        const clamped = Math.max(0, Math.min(100, num));
        const maxScore = scoringRef?.maxScore ? Number(scoringRef.maxScore) : 5;
        points = Math.min(clamped, maxScore);
      }
    } else if (q.responseType === "TEXT") {
      if (meta?.scoringMode === "ge_semantic" || scoringRef?.rubric) {
        points = 0;
      } else {
        points = 0;
      }
    }

    rawScore += points;
    const group = meta?.group;
    if (group && dimensionScores.has(group)) {
      dimensionScores.set(group, (dimensionScores.get(group) ?? 0) + points);
    }
    if (dimensionScores.has("TOTAL")) dimensionScores.set("TOTAL", (dimensionScores.get("TOTAL") ?? 0) + points);
  }

  // norm conversion (placeholder: lookup closest rawScore)
  let percentile: number | undefined;
  let standardScore: number | undefined;
  if (version.normTables.length > 0) {
    const closest = [...version.normTables].sort((a, b) => Math.abs(a.rawScore - rawScore) - Math.abs(b.rawScore - rawScore))[0];
    percentile = closest.percentile ?? undefined;
    standardScore = closest.standardScore ?? undefined;
  }

  // interpretation
  let classification: string | undefined;
  const dim = version.dimensions.find((d) => d.code === "TOTAL");
  if (dim) {
    const rule = version.interpretationRules.find((r) => r.dimensionId === dim.id && rawScore >= r.minScore && rawScore <= r.maxScore);
    classification = rule?.category;
  }

  const methodologySnapshot = {
    assessmentVersionId: version.id,
    scoringVersion: version.scoringVersion,
    normVersion: version.normVersion,
    interpretationVersion: version.interpretationVersion,
    generatedAt: new Date().toISOString(),
  };

  const existing = await prisma.result.findUnique({ where: { sessionId } });
  if (existing) {
    await prisma.resultDimension.deleteMany({ where: { resultId: existing.id } });
    const updated = await prisma.result.update({
      where: { sessionId },
      data: { rawScore, standardScore, percentile, classification, methodologySnapshot, assessmentVersionId: version.id, userId: session.userId },
    });
    for (const [code, score] of dimensionScores) {
      const dimension = version.dimensions.find((d) => d.code === code);
      if (!dimension) continue;
      const rule = version.interpretationRules.find((r) => r.dimensionId === dimension.id && score >= r.minScore && score <= r.maxScore);
      await prisma.resultDimension.create({
        data: {
          resultId: updated.id,
          dimensionId: dimension.id,
          rawScore: score,
          standardizedScore: code === "TOTAL" ? standardScore : undefined,
          percentile: code === "TOTAL" ? percentile : undefined,
          category: rule?.category,
          interpretation: rule?.summary,
        },
      });
    }
    await prisma.assessmentSession.update({ where: { id: sessionId }, data: { status: "SCORED", completedAt: new Date() } });
    return updated;
  }

  const result = await prisma.result.create({
    data: {
      sessionId,
      userId: session.userId,
      assessmentVersionId: version.id,
      rawScore,
      standardScore,
      percentile,
      classification,
      methodologySnapshot,
    },
  });

  if (dimensionScores.size > 0) {
    await prisma.resultDimension.createMany({
      data: Array.from(dimensionScores.entries())
        .map(([code, score]) => {
          const dimension = version.dimensions.find((d) => d.code === code);
          if (!dimension) return null;
          const rule = version.interpretationRules.find((r) => r.dimensionId === dimension.id && score >= r.minScore && score <= r.maxScore);
          return {
            resultId: result.id,
            dimensionId: dimension.id,
            rawScore: score,
            standardizedScore: code === "TOTAL" ? standardScore : undefined,
            percentile: code === "TOTAL" ? percentile : undefined,
            category: rule?.category,
            interpretation: rule?.summary,
          };
        })
        .filter(Boolean) as never[],
    });
  }

  await prisma.assessmentSession.update({ where: { id: sessionId }, data: { status: "SCORED", completedAt: new Date() } });

  return result;
}
