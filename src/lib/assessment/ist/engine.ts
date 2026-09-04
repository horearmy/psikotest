import { prisma } from "@/lib/prisma";
import { IST_CONFIG } from "./config";

// Skor GE: 0/1/2 perlu rubrik, 8 subtes lain 0/1 dikotomis
export async function scoreIST(sessionId: string) {
  const session = await prisma.assessmentSession.findUnique({
    where: { id: sessionId },
    include: { assessmentVersion: { include: { dimensions: true, normTables: true } }, answers: { include: { question: true } } },
  });
  if (!session) throw new Error("Session not found");
  const dims = new Map<string, number>();
  for (const d of session.assessmentVersion.dimensions) dims.set(d.code, 0);
  let rawTotal = 0;
  let needsReview = false;
  const subtestRaw: Record<string, number> = {};
  for (const c of IST_CONFIG.subtests) subtestRaw[c.code] = 0;

  for (const ans of session.answers) {
    const q = ans.question;
    const meta = q.metadata as { group?: string; scoringMode?: string } | null;
    const group = meta?.group ?? "UNKNOWN";
    const scoringRef = q.scoringReference as { correctValue?: string; rubric?: string; maxScore?: number } | null;
    let pts = 0;
    if (group === "GE") {
      // GE: 0/1/2 — butuh rubrik, jika belum ada → flag review
      if (scoringRef?.rubric) {
        // placeholder: jika jawaban cocok dengan correctValue → 2, sebagian → 1
        const val = typeof ans.response === "string" ? ans.response : (ans.response as { value?: string })?.value;
        if (val === scoringRef.correctValue) pts = 2;
        else if (val) needsReview = true;
      } else {
        needsReview = true;
        pts = 0;
      }
      subtestRaw["GE"] = (subtestRaw["GE"] ?? 0) + pts;
    } else {
      const isCorrect = (ans.response as string) === (q.scoringReference as { correctValue?: string } | null)?.correctValue;
      pts = isCorrect ? 1 : 0;
      if (group && subtestRaw[group] !== undefined) subtestRaw[group] += pts;
    }
    rawTotal += pts;
    if (group && dims.has(group)) dims.set(group, (dims.get(group) ?? 0) + pts);
    if (dims.has("TOTAL")) dims.set("TOTAL", (dims.get("TOTAL") ?? 0) + pts);
  }

  // SW konversi: RW → SW via NormTable (mean 100 SD 10) — jika tabel belum ada, SW null + status NOT_AVAILABLE
  const normAvailable = session.assessmentVersion.normTables.length > 0;

  // Hitung D = (GE+RA) - (AN+ZR) untuk Festigung/Flexibilität
  const swGe = subtestRaw["GE"] ?? 0; // placeholder: seharusnya SW setelah konversi, tapi pakai RW untuk sekarang
  const swRa = subtestRaw["RA"] ?? 0;
  const swAn = subtestRaw["AN"] ?? 0;
  const swZr = subtestRaw["ZR"] ?? 0;
  const D = (swGe + swRa) - (swAn + swZr);
  let festigung: "Festigung" | "Flexibilität" | "Equilibrium" = "Equilibrium";
  if (D > 10) festigung = "Festigung";
  else if (D < -10) festigung = "Flexibilität";

  // Profil M/W: WA & GE > SE & AN → M (Verbal-Teoretis), sebaliknya W
  const wa = subtestRaw["WA"] ?? 0, ge = subtestRaw["GE"] ?? 0, se = subtestRaw["SE"] ?? 0, an = subtestRaw["AN"] ?? 0;
  let profileMW: "M" | "W" | null = null;
  if (wa + ge > se + an) profileMW = "M";
  else if (se + an > wa + ge) profileMW = "W";

  // SEM, RCI placeholder (butuh reliability per subtes, belum ada di DB)
  const sem = null; // SEM = 10 * sqrt(1 - r_xx)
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
