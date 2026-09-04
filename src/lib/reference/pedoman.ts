// Adapter untuk Pedoman Acuan — Sec 42-41
// Prinsip: Skor → Norma → Kategori → Template Level 1/2/3 → Rekomendasi (probabilistik, tidak diagnosis)
import { prisma } from "@/lib/prisma";

// ── Types ──
export type InterpretationLevel = 1 | 2 | 3; // Sec 4.3

export interface ResolveInterpretationParams {
  domainCode: string; // e.g. MINAT_OUTDOOR, BAKAT_NUMERICAL, KINERJA_KECEPATAN
  rawScore: number;
  derivedScore?: number | null;
  percentile?: number | null;
  category?: string | null; // jika sudah dari NormTable
  level?: InterpretationLevel;
  version?: string;
}

// ── Fetch helpers (server-side, cached lewat prisma) ──
export async function getReferenceDocument(code = "PEDOMAN-ASMINAT-v1.0") {
  return prisma.referenceDocument.findUnique({ where: { code }, include: { constructs: { include: { domains: true } }, instruments: true } });
}

export async function getDomainByCode(code: string) {
  return prisma.referenceDomain.findFirst({ where: { code }, include: { construct: true, templates: true } });
}

export async function getInstrumentByCode(code: string) {
  return prisma.referenceInstrument.findFirst({ where: { code }, include: { subtests: true } });
}

export async function getTemplate(domainCode: string, level: InterpretationLevel, version?: string) {
  const domain = await prisma.referenceDomain.findFirst({ where: { code: domainCode } });
  if (!domain) return null;
  return prisma.interpretationTemplate.findFirst({
    where: { domainId: domain.id, level, ...(version ? { version } : {}) },
    orderBy: { createdAt: "desc" },
  });
}

// ── Resolve interpretation probabilistik Sec 4.2-4.3 ──
/**
 * Tidak hard-code "tinggi/sedang/rendah" universal.
 * Alur: cari NormTable/InterpretationRule (per AssessmentVersion) dulu → baru template pedoman.
 * Jika norma belum ada → kembalikan template level 1 (Data) saja.
 */
export async function resolveInterpretation(params: ResolveInterpretationParams): Promise<{ text: string; provenance: string[] } | null> {
  const { domainCode, rawScore, category, level = 2 } = params;
  const provenance: string[] = [`domain:${domainCode}`, `raw:${rawScore}`, `category:${category ?? "—"}`];

  const domain = await getDomainByCode(domainCode);
  if (!domain) return { text: `Skor mentah ${rawScore} pada domain ${domainCode} tercatat.`, provenance };

  // Pilih template sesuai level
  const tmpl = await getTemplate(domainCode, level);
  if (!tmpl) {
    // fallback level 1
    const fallback = await getTemplate(domainCode, 1);
    if (fallback) {
      provenance.push(`template:fallback-l1`);
      return { text: fallback.template.replace("{score}", String(rawScore)).replace("{category}", category ?? "—"), provenance };
    }
    return null;
  }
  provenance.push(`template:v${tmpl.version}-L${level}`);

  // Ganti placeholder secara aman (probabilistik)
  let text = tmpl.template;
  text = text.replaceAll("{score}", String(rawScore));
  text = text.replaceAll("{category}", category ?? "belum ada norma resmi");
  text = text.replaceAll("{domain}", domain.name);

  return { text, provenance };
}

/**
 * Rekomendasi berbasis kombinasi Minat+Bakat Sec 34
 * Tidak: skor tertinggi = pekerjaan pasti
 */
export async function resolveRecommendation(interestDomainCode: string, aptitudeDomainCode: string): Promise<{ title: string; body: string } | null> {
  // Normalisasi ke 4 kuadran Sec 34
  // Untuk v1: lookup RecommendationRule yang matching conditions
  const rules = await prisma.recommendationRule.findMany({ orderBy: { createdAt: "asc" } });
  for (const r of rules) {
    const c = r.conditions as Record<string, unknown>;
    // c = { interest: "TINGGI", aptitude: "TINGGI", interestDomain:"...", aptitudeDomain:"..." } — longgar untuk demo
    const matchInterest = !c.interestDomain || c.interestDomain === interestDomainCode;
    const matchApt = !c.aptitudeDomain || c.aptitudeDomain === aptitudeDomainCode;
    if (matchInterest && matchApt) {
      const res = r.result as { interpretation?: string; recommendation?: string };
      return { title: r.title, body: `${res.interpretation ?? ""} ${res.recommendation ?? ""}`.trim() };
    }
  }
  return null;
}

// ── Mapping Question → Domain (per modul soal) ──
// Question.metadata = { construct:"BAKAT", domainCode:"BAKAT_NUMERICAL", instrumentCode:"DAT" }
// Question.scoringReference bisa override
export function questionToDomainCode(question: { metadata?: unknown; scoringReference?: unknown }): string | null {
  const meta = question.metadata as Record<string, unknown> | null;
  if (meta?.domainCode && typeof meta.domainCode === "string") return meta.domainCode;
  if (meta?.domain && typeof meta.domain === "string") return `BAKAT_${String(meta.domain).toUpperCase()}`;
  // fallback via dimensionCode di scoringReference
  const ref = question.scoringReference as Record<string, unknown> | null;
  if (ref?.dimensionCode && typeof ref.dimensionCode === "string") return ref.dimensionCode;
  return null;
}

// ── Observasi / Integration helper Sec 25.3-25.5 ──
export async function listObservationDomains() {
  return prisma.observationDomain.findMany({ orderBy: { sequence: "asc" } });
}
