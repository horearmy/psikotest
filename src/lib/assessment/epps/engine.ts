import { prisma } from "@/lib/prisma";
import { EPPS_CONFIG, EPPS_DERIVED } from "./config";
import { SCORING_KEY_V1, CONSISTENCY_PAIRS } from "./scoring-key";
import { percentileCategory } from "./norm";

export type EPPSResult = {
  raw: Record<string, number>;
  r: Record<string, number>;
  c: Record<string, number>;
  percentile: Record<string, number | null>;
  category: Record<string, string | null>;
  profile: Record<string, "+" | "-" | "0">;
  consistency: number;
  consistencyDetails: Array<{ pair: [number, number]; consistent: boolean | null }>;
  validity: "DAPAT_DIINTERPRETASI" | "MERAGUKAN";
  total: number;
  needsReview: boolean;
};

type AnswerInput = { sequence: number; response: unknown };
type NormInput = { population?: string | null; rawScore: number; percentile: number | null };
export type EPPSScoringKey = Record<number, { A: string | null; B: string | null }>;

export type EPPSRedLine = {
  redLineNumbers: readonly number[];
  consistencyPairs: readonly (readonly [number, number])[];
  threshold: number;
  totalS: number;
  maxS: number;
  meanS: number;
};

export type ComputeEPPSInput = {
  answers: AnswerInput[];
  normTables?: NormInput[];
  scoringKey?: EPPSScoringKey;
  redLine?: EPPSRedLine;
};

export function computeEPPS(input: ComputeEPPSInput): EPPSResult {
  const usingFallback = !input.scoringKey;
  const key = (input.scoringKey ?? SCORING_KEY_V1) as EPPSScoringKey;
  const red = input.redLine ?? {
    redLineNumbers: EPPS_CONFIG.redLineNumbers,
    consistencyPairs: CONSISTENCY_PAIRS,
    threshold: EPPS_CONFIG.threshold,
    totalS: EPPS_DERIVED.scoredTotal,
    maxS: EPPS_CONFIG.maxS,
    meanS: EPPS_CONFIG.meanS,
  };
  const redLineNumbers = red.redLineNumbers as readonly number[];
  const consistencyPairs = red.consistencyPairs as readonly (readonly [number, number])[];
  const raw: Record<string, number> = {};
  for (const s of EPPS_CONFIG.scales) raw[s.code] = 0;
  let needsReview = usingFallback;

  if (input.answers.length !== 225) needsReview = true;

  const answerMap = new Map<number, "A" | "B">();
  const rCount: Record<string, number> = {};
  const cCount: Record<string, number> = {};
  for (const s of EPPS_CONFIG.scales) {
    rCount[s.code] = 0;
    cCount[s.code] = 0;
  }
  for (const ans of input.answers) {
    const seq = ans.sequence;
    const val = typeof ans.response === "string" ? ans.response : (ans.response as { value?: string })?.value;
    if (val !== "A" && val !== "B") {
      needsReview = true;
      continue;
    }
    answerMap.set(seq, val as "A" | "B");
    if (redLineNumbers.includes(seq)) continue;
    const entry = key[seq];
    const scale = entry?.[val as "A" | "B"];
    if (!scale) {
      needsReview = true;
      continue;
    }
    if (val === "A") rCount[scale] = (rCount[scale] ?? 0) + 1;
    else cCount[scale] = (cCount[scale] ?? 0) + 1;
    raw[scale] = (raw[scale] ?? 0) + 1;
  }

  for (let i = 1; i <= 225; i++) {
    const e = key[i];
    if (!e?.A || !e?.B) {
      needsReview = true;
      break;
    }
  }

  const total = Object.values(raw).reduce((a, b) => a + b, 0);
  if (total !== red.totalS && answerMap.size === 225) needsReview = true;
  if (answerMap.size < 225) needsReview = true;

  const consistencyDetails: EPPSResult["consistencyDetails"] = [];
  let consistentCount = 0;
  for (const [a, b] of consistencyPairs) {
    const av = answerMap.get(a);
    const bv = answerMap.get(b);
    if (!av || !bv) {
      consistencyDetails.push({ pair: [a, b], consistent: null });
      continue;
    }
    const consistent = av === bv;
    consistencyDetails.push({ pair: [a, b], consistent });
    if (consistent) consistentCount++;
  }

  const validity: EPPSResult["validity"] = consistentCount < red.threshold ? "MERAGUKAN" : "DAPAT_DIINTERPRETASI";

  const profile: Record<string, "+" | "-" | "0"> = {};
  for (const code of Object.keys(raw)) {
    const s = raw[code] ?? 0;
    if (s > red.meanS) profile[code] = "+";
    else if (s < red.meanS) profile[code] = "-";
    else profile[code] = "0";
  }

  const normTables = input.normTables ?? [];
  const percentile: Record<string, number | null> = {};
  const category: Record<string, string | null> = {};
  for (const scale of EPPS_CONFIG.scales.map((s) => s.code)) {
    const r = raw[scale] ?? 0;
    const norm = normTables
      .filter((n) => n.population === scale)
      .sort((a, b) => Math.abs(a.rawScore - r) - Math.abs(b.rawScore - r))[0];
    if (norm?.percentile != null) {
      percentile[scale] = norm.percentile;
      category[scale] = percentileCategory(norm.percentile);
    } else {
      percentile[scale] = null;
      category[scale] = null;
    }
  }

  return { raw, r: rCount, c: cCount, percentile, category, profile, consistency: consistentCount, consistencyDetails, validity, total, needsReview };
}

export async function scoreEPPS(sessionId: string, scoringKeyOverride?: EPPSScoringKey): Promise<EPPSResult> {
  const session = await prisma.assessmentSession.findUnique({
    where: { id: sessionId },
    include: {
      assessmentVersion: { include: { dimensions: true, normTables: true } },
      answers: { include: { question: true } },
    },
  });
  if (!session) throw new Error("Session not found");
  const version = session.assessmentVersion as unknown as {
    scoringKey?: EPPSScoringKey;
    redLine?: EPPSRedLine | null;
  };
  // Jangan bunyikan fallback diam-diam: bila kunci DB/override tidak lengkap, biarkan
  // undefined → computeEPPS memakai SCORING_KEY_V1 untuk aritmetika TAPI menandai needsReview.
  const key = (scoringKeyOverride as EPPSScoringKey | undefined) ?? version.scoringKey ?? undefined;
  return computeEPPS({
    answers: session.answers.map((a) => ({ sequence: (a.question as unknown as { sequence: number }).sequence, response: a.response })),
    normTables: session.assessmentVersion.normTables as unknown as NormInput[],
    scoringKey: key,
    redLine: version.redLine ?? undefined,
  });
}

export function validateTotal(total: number): boolean {
  return total === EPPS_DERIVED.scoredTotal;
}
