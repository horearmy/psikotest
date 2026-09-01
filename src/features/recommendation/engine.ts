type CatalogItem = { category: string; minScore: number; maxScore: number; recommendations: string[] };

const CATALOG: Record<string, CatalogItem[]> = {
  TOTAL: [
    { category: "Low", minScore: 0, maxScore: 2, recommendations: ["Latihan penalaran harian 15m", "Materi logika dasar", "Konsultasi mentor"] },
    { category: "Average-High", minScore: 3, maxScore: 5, recommendations: ["Tantangan lanjutan", "Proyek problem-solving", "Mentoring peer"] },
  ],
};

export function getRecommendations(dimensionCode: string, score: number, category?: string | null) {
  const items = CATALOG[dimensionCode] ?? CATALOG.TOTAL;
  const match = items.find((c) => score >= c.minScore && score <= c.maxScore) ?? items.find((c) => c.category === category);
  return match?.recommendations ?? [];
}

export function explainResult(score: number, category: string | null): string {
  if (category === "Low") return `Skor ${score} menunjukkan area pengembangan. Rekomendasi bersifat latihan terstruktur, bukan diagnosis.`;
  if (category === "Average-High") return `Skor ${score} capaian baik untuk sampel ini. Lanjutkan dengan tantangan yang konsisten.`;
  return `Skor ${score} tercatat. Gunakan interpretasi resmi sesuai manual instrumen.`;
}
