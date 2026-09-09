import { EPPS_CONFIG } from "./config";

export function percentileCategory(percentile: number): string {
  for (const cat of EPPS_CONFIG.percentileCategories) {
    if (percentile >= cat.min && percentile <= cat.max) return cat.label;
  }
  return "Rata-rata";
}

// Norma persentil disimpan sebagai NormTable (population, rawScore -> percentile)
// Placeholder: mapping raw 0-28 -> percentile via tabel, per skala
export function rawToPercentile(_raw: number, _scale: string): number | null {
  // Placeholder — isi via superadmin NormTable
  return null;
}
