export const EPPS_CONFIG = {
  code: "EPPS",
  name: "EPPS — Edwards Personal Preference Schedule",
  version: "1.0",
  fullName: "Edwards Personal Preference Schedule",
  source: "EBOOK_TES_EPPS (1).pdf",
  itemCount: 225,
  scales: [
    { code: "ACH", name: "Achievement", description: "Kebutuhan untuk berprestasi" },
    { code: "DEF", name: "Deference", description: "Kebutuhan untuk menerima arahan/menyesuaikan diri" },
    { code: "ORD", name: "Order", description: "Kebutuhan untuk bekerja secara teratur dan terencana" },
    { code: "EXH", name: "Exhibition", description: "Kebutuhan untuk menonjolkan diri/pusat perhatian" },
    { code: "AUT", name: "Autonomy", description: "Kebutuhan untuk berdiri sendiri" },
    { code: "AFF", name: "Affiliation", description: "Kebutuhan untuk bersekutu dengan orang lain" },
    { code: "INT", name: "Intraception", description: "Kebutuhan untuk memahami motif dan perasaan" },
    { code: "SUC", name: "Succorance", description: "Kebutuhan untuk mendapatkan bantuan/dukungan" },
    { code: "DOM", name: "Dominance", description: "Kebutuhan untuk memimpin/mempengaruhi" },
    { code: "ABA", name: "Abasement", description: "Kebutuhan untuk mengalah/menerima kesalahan" },
    { code: "NUR", name: "Nurturance", description: "Kebutuhan untuk menolong/merawat orang lain" },
    { code: "CHG", name: "Change", description: "Kebutuhan untuk perubahan/hal baru" },
    { code: "END", name: "Endurance", description: "Kebutuhan untuk bertahan dan menyelesaikan tugas" },
    { code: "HET", name: "Heterosexuality", description: "Kebutuhan terkait interaksi dengan lawan jenis" },
    { code: "AGG", name: "Aggression", description: "Kebutuhan untuk menyerang/menentang" },
  ],
  consistencyPairs: [
    [1, 151],
    [26, 101],
    [51, 201],
    [7, 157],
    [32, 107],
    [57, 207],
    [13, 163],
    [38, 113],
    [63, 213],
    [19, 169],
    [44, 119],
    [69, 219],
    [25, 175],
    [50, 125],
    [75, 225],
  ] as const,
  durationMin: 40,
  durationMax: 60,
  timeLimitSeconds: 50 * 60,
  totalS: 216,
  maxS: 28,
  threshold: 10,
  redLineNumbers: [7, 13, 19, 107, 113, 119, 207, 213, 219] as const,
  blueLineNumbers: [32, 38, 44, 57, 63, 69, 157, 163, 169] as const,
  // blueLineNumbers currently unused — reserved for future consistency check
  meanS: 14,
  percentileCategories: [
    { min: 95, max: 100, label: "Sangat tinggi" },
    { min: 90, max: 94, label: "Tinggi" },
    { min: 16, max: 89, label: "Rata-rata" },
    { min: 5, max: 15, label: "Rendah" },
    { min: 0, max: 4, label: "Sangat Rendah" },
  ] as const,
  versioning: {
    scoringKeyVersion: "pending",
    normVersion: "pending",
  },
} as const;

export type EPPS_SCALE = (typeof EPPS_CONFIG.scales)[number]["code"];
export const EPPS_SCALES = EPPS_CONFIG.scales.map((s) => s.code) as EPPS_SCALE[];

export const EPPS_DERIVED = {
  redExcludedCount: EPPS_CONFIG.redLineNumbers.length,
  scoredTotal: EPPS_CONFIG.itemCount - EPPS_CONFIG.redLineNumbers.length,
} as const;

if (EPPS_DERIVED.scoredTotal !== EPPS_CONFIG.totalS) {
  throw new Error(
    `EPPS config mismatch: totalS harus ${EPPS_DERIVED.scoredTotal} (225 - ${EPPS_DERIVED.redExcludedCount}) tapi dikonfigurasi ${EPPS_CONFIG.totalS}`
  );
}
