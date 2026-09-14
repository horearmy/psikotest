export const IST_CONFIG = {
  code: "IST",
  name: "IST — Amthauer (1953, UNPAD 1971)",
  version: "IST-70",
  subtests: [
    { code: "SE", name: "Satzergänzung", items: 20, durationSeconds: 360, scoring: "binary" as const },
    { code: "WA", name: "Wortauswahl", items: 20, durationSeconds: 360, scoring: "binary" as const },
    { code: "AN", name: "Analogien", items: 20, durationSeconds: 420, scoring: "binary" as const },
    { code: "GE", name: "Gemeinsamkeiten", items: 16, durationSeconds: 480, scoring: "rubric_0_1_2" as const, maxScore: 32 },
    { code: "RA", name: "Rechenaufgaben", items: 20, durationSeconds: 600, scoring: "binary" as const },
    { code: "ZR", name: "Zahlenreihen", items: 20, durationSeconds: 600, scoring: "binary" as const },
    { code: "FA", name: "Figurenauswahl", items: 20, durationSeconds: 420, scoring: "binary" as const },
    { code: "WU", name: "Würfelaufgaben", items: 20, durationSeconds: 540, scoring: "binary" as const },
    { code: "ME", name: "Merkaufgaben", items: 20, durationSeconds: 540, scoring: "binary" as const, memorizationSeconds: 180, questionSeconds: 360 },
  ],
  totalDurationSeconds: 4320, // 72 menit bersih
  totalAdministrationMinutes: 90,
} as const;
export type ISTSubtestCode = (typeof IST_CONFIG)["subtests"][number]["code"];
export const IST_SUBTEST_CODES = IST_CONFIG.subtests.map((s) => s.code) as ISTSubtestCode[];
