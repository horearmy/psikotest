import { EPPS_CONFIG } from "./config";

export function percentileCategory(percentile: number): string {
  for (const cat of EPPS_CONFIG.percentileCategories) {
    if (percentile >= cat.min && percentile <= cat.max) return cat.label;
  }
  return "Rata-rata";
}
