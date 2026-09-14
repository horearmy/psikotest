import { prisma } from "@/lib/prisma";
import { IST_CONFIG } from "./config";

// Skor GE: 0/1/2 perlu rubrik, 8 subtes lain 0/1 dikotomis
type ISTAnswer = {
  response: unknown;
  metadata?: { group?: string; scoringMode?: string } | null;
  scoringReference?: { correctValue?: string; rubric?: string; maxScore?: number; rubricMap?: Record<string, number> } | null;
};
type ISTDimension = { code: string };
type ISTNorm = { rawScore: number };

export type ComputeISTInput = {
  answers: ISTAnswer[];
  dimensions: ISTDimension[];
  normTables: ISTNorm[];
};

export function computeIST(input: ComputeISTInput) {
  const dims = new Map<string, number>();
  for (const d of input.dimensions) dims.set(d.code, 0);
  let rawTotal = 0;
  let needsReview = false;
  const subtestRaw: Record<string, number> = {};
  for (const c of IST_CONFIG.subtests) subtestRaw[c.code] = 0;

  for (const ans of input.answers) {
    const meta = ans.metadata as { group?: string; scoringMode?: string } | null;
    const group = meta?.group ?? "UNKNOWN";
    const scoringRef = ans.scoringReference;
    let pts = 0;
    if (group === "GE") {
      const rawVal = typeof ans.response === "string" ? ans.response : (ans.response as { value?: string })?.value;
      const val = rawVal != null ? String(rawVal).trim() : "";
      if (scoringRef?.rubricMap && typeof scoringRef.rubricMap === "object") {
        const norm = val.toLowerCase();
        const mapped = Object.entries(scoringRef.rubricMap).find(([k]) => k.toLowerCase().trim() === norm)?.[1];
        if (mapped != null && [0, 1, 2].includes(mapped)) pts = mapped;
        else if (val) needsReview = true;
      } else if (scoringRef?.correctValue) {
        const correctNorm = String(scoringRef.correctValue).trim().toLowerCase();
        if (val.toLowerCase() === correctNorm) pts = 2;
        else if (val) needsReview = true;
      } else {
        if (val) needsReview = true;
        pts = 0;
      }
      subtestRaw["GE"] = (subtestRaw["GE"] ?? 0) + pts;
    } else {
      // Coerce NUMERIC and string responses correctly
      const rawResp = typeof ans.response === "string" ? ans.response : (ans.response as { value?: unknown })?.value ?? ans.response;
      const respStr = rawResp != null ? String(rawResp).trim() : "";
      const correctStr = scoringRef?.correctValue != null ? String(scoringRef.correctValue).trim() : null;
      // Try numeric comparison if both are numeric
      const respNum = Number(respStr);
      const correctNum = correctStr != null ? Number(correctStr) : NaN;
      const isCorrect = correctStr != null && (respStr === correctStr || (!isNaN(respNum) && !isNaN(correctNum) && respNum === correctNum));
      pts = isCorrect ? 1 : 0;
      if (group && subtestRaw[group] !== undefined) subtestRaw[group] += pts;
    }
    rawTotal += pts;
    if (group && dims.has(group)) dims.set(group, (dims.get(group) ?? 0) + pts);
    if (dims.has("TOTAL")) dims.set("TOTAL", (dims.get("TOTAL") ?? 0) + pts);
  }

  const normAvailable = input.normTables.length > 0;

  const swGe = subtestRaw["GE"] ?? 0;
  const swRa = subtestRaw["RA"] ?? 0;
  const swAn = subtestRaw["AN"] ?? 0;
  const swZr = subtestRaw["ZR"] ?? 0;
  const D = (swGe + swRa) - (swAn + swZr);
  let festigung: "Festigung" | "Flexibilität" | "Equilibrium" = "Equilibrium";
  if (D > 10) festigung = "Festigung";
  else if (D < -10) festigung = "Flexibilität";

  const wa = subtestRaw["WA"] ?? 0, ge = subtestRaw["GE"] ?? 0, se = subtestRaw["SE"] ?? 0, an = subtestRaw["AN"] ?? 0;
  let profileMW: "M" | "W" | null = null;
  if (wa + ge > se + an) profileMW = "M";
  else if (se + an > wa + ge) profileMW = "W";

  const sem = null;
  const rci = null;

  return {
    rawScore: rawTotal,
    subtestRaw,
    dimensionScores: Object.fromEntries(dims),
    needsReview,
    normAvailable,
    festigung: { D, category: festigung },
    profileMW,
    psychometrics: { sem, rci },
  };
}

export async function scoreIST(sessionId: string) {
  const session = await prisma.assessmentSession.findUnique({
    where: { id: sessionId },
    include: { assessmentVersion: { include: { dimensions: true, normTables: true } }, answers: { include: { question: true } } },
  });
  if (!session) throw new Error("Session not found");
  return computeIST({
    answers: session.answers.map((a) => ({
      response: a.response,
      metadata: a.question.metadata as { group?: string; scoringMode?: string } | null,
      scoringReference: a.question.scoringReference as { correctValue?: string; rubric?: string; maxScore?: number } | null,
    })),
    dimensions: session.assessmentVersion.dimensions,
    normTables: session.assessmentVersion.normTables,
  });
}

// Klasifikasi SW per panduan IST Sec 26
export function classifySW(sw: number | null): string | null {
  if (sw == null) return null;
  if (sw >= 119) return "Sangat Tinggi";
  if (sw >= 105) return "Tinggi";
  if (sw >= 100) return "Cukup";
  if (sw >= 95) return "Sedang";
  if (sw >= 81) return "Rendah";
  return "Rendah Sekali";
}
