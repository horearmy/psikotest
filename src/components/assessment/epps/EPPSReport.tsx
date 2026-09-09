"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type ScaleData = { code: string; name: string; raw: number | null; percentile: number | null; category: string | null; r?: number | null; c?: number | null; profile?: "+" | "-" | "0" | null };

const SCALE_INTERPRETATION: Record<string, { high: string; low: string }> = {
  ACH: { high: "Ambisius, suka tantangan, berorientasi target, mandiri, ingin diakui", low: "Kurang dorongan maju, cepat menyerah, hindari tanggung jawab" },
  DEF: { high: "Patuh, konformis, loyal otoritas, suka instruksi jelas, dipimpin", low: "Sulit dipengaruhi, kritis, mandiri, kurang disiplin jika sangat rendah" },
  ORD: { high: "Rapi, sistematis, disiplin, detail, suka rutinitas", low: "Kurang terorganisir, tidak rapi, kurang sistematis" },
  EXH: { high: "Pusat perhatian, ekspresif, pandai bicara, spontan", low: "Pendiam, pemalu, enggan menonjol, kurang pede jika sangat rendah" },
  AUT: { high: "Independen, tidak suka batasan, berani menolak, kerja cara sendiri", low: "Tergantung orang lain, cemas tanpa arahan" },
  AFF: { high: "Hangat, setia kawan, mudah bersosialisasi, kolaboratif", low: "Individualistis, penyendiri, dingin" },
  INT: { high: "Empati tinggi, suka analisis motif, reflektif", low: "Kurang peka, pragmatis dari penampilan" },
  SUC: { high: "Harap simpati, manja, mudah mengeluh", low: "Tertutup, enggan minta tolong, rentan stres" },
  DOM: { high: "Suka memimpin, kompetitif, asertif", low: "Mengalah, pasif, enggan memimpin" },
  ABA: { high: "Toleran kritik, mengalah, rendah hati, rendah diri jika berlebih", low: "Keras kepala, sulit akui salah, konfrontatif" },
  NUR: { high: "Dermawan, penolong, hangat, take and give", low: "Acuh, egosentris, dingin" },
  CHG: { high: "Suka variasi, adaptif, fleksibel, mudah bosan rutin", low: "Konservatif, sulit adaptasi, kaku" },
  END: { high: "Ulet, pekerja keras, fokus, tidak mudah putus asa", low: "Mudah teralihkan, penunda, cepat bosan" },
  HET: { high: "Aktif bergaul lawan jenis, nyaman diskusi seks wajar", low: "Repressed libido, canggung heterogen" },
  AGG: { high: "Kritis, blak-blakan, berani debat, agresif jika tak terkontrol", low: "Hindari debat, pasif, pendam marah" },
};

export function EPPSReport({
  participant,
  instrument,
  consistency,
  scales,
  total,
}: {
  participant?: { name?: string; birthDate?: string; gender?: string; education?: string; testDate?: string; testId?: string };
  instrument?: { name: string; version: string; scoringKeyVersion?: string; normVersion?: string };
  consistency?: { score: number | null; status: string; pairsChecked: number; details?: Array<{ pair: [number, number]; consistent: boolean | null }> };
  scales: ScaleData[];
  total?: number | null;
}) {
const validity = consistency?.status === "valid" || (consistency?.score ?? 0) >= 10 ? "DAPAT_DIINTERPRETASI" : "MERAGUKAN";
  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-violet-700 to-indigo-600 px-4 py-3 text-white">
<div className="text-sm font-bold">LAPORAN HASIL TES EPPS</div>
        </div>
        <CardContent className="grid gap-2 p-4 text-xs sm:grid-cols-3">
          <div><span className="text-slate-500">Nama:</span> <span className="font-medium">{participant?.name ?? "-"}</span></div>
          <div><span className="text-slate-500">Tgl Lahir:</span> <span className="font-medium">{participant?.birthDate ?? "-"}</span></div>
          <div><span className="text-slate-500">Kelamin:</span> <span className="font-medium">{participant?.gender ?? "-"}</span></div>
          <div><span className="text-slate-500">Pendidikan:</span> <span className="font-medium">{participant?.education ?? "-"}</span></div>
          <div><span className="text-slate-500">Tgl Tes:</span> <span className="font-medium">{participant?.testDate ?? "-"}</span></div>
          <div><span className="text-slate-500">ID:</span> <span className="font-mono text-[11px]">{participant?.testId ?? "-"}</span></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Tabel Skor — r, c, s, Persentil, Kategori, Profil (Mean 14)</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-violet-50 text-left text-[11px] text-slate-600"><tr><th className="px-1.5 py-1.5">Kode</th><th className="px-1.5 py-1.5">Variabel</th><th className="px-1.5 py-1.5 text-center">r (A)</th><th className="px-1.5 py-1.5 text-center">c (B)</th><th className="px-1.5 py-1.5 text-center">s (Raw)</th><th className="px-1.5 py-1.5 text-center">Pctl</th><th className="px-1.5 py-1.5">Kategori</th><th className="px-1.5 py-1.5 text-center">Profil</th></tr></thead>
              <tbody>
                {scales.map((s) => (
                  <tr key={s.code} className="border-t">
                    <td className="px-1.5 py-1.5 font-mono font-medium">{s.code}</td>
                    <td className="px-1.5 py-1.5">{s.name}</td>
                    <td className="px-1.5 py-1.5 text-center font-mono">{s.r ?? "—"}</td>
                    <td className="px-1.5 py-1.5 text-center font-mono">{s.c ?? "—"}</td>
                    <td className="px-1.5 py-1.5 text-center font-mono font-bold">{s.raw ?? "—"}</td>
                    <td className="px-1.5 py-1.5 text-center font-mono">{s.percentile ?? "—"}</td>
                    <td className="px-1.5 py-1.5"><Badge variant="secondary" className="text-[11px]">{s.category ?? "—"}</Badge></td>
                    <td className="px-1.5 py-1.5 text-center"><Badge className={s.profile === "+" ? "bg-emerald-600 text-white" : s.profile === "-" ? "bg-red-500 text-white" : "bg-slate-200 text-slate-600"}>{s.profile ?? "—"}</Badge></td>
                  </tr>
                ))}
                <tr className="border-t bg-slate-50 font-bold">
                  <td className="px-1.5 py-1.5" colSpan={4}>Total S</td>
                  <td className="px-1.5 py-1.5 text-center">{total ?? "—"} <span className="text-[11px] font-normal text-slate-500">/210</span></td>
                  <td colSpan={3} className="px-1.5 py-1.5 text-[11px] font-normal">Mean 14 • + di atas mean, - di bawah, 0 wajar</td>
                </tr>
                <tr className="border-t bg-amber-50">
                  <td className="px-1.5 py-1.5 font-medium" colSpan={2}>Con (Consistency)</td>
                  <td className="px-1.5 py-1.5 text-center font-mono" colSpan={2}>{consistency?.score ?? "—"} <span className="text-[11px]">/15</span></td>
                  <td className="px-1.5 py-1.5 text-center" colSpan={2}><Badge className={validity === "DAPAT_DIINTERPRETASI" ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"}>{validity}</Badge></td>
                  <td className="px-1.5 py-1.5 text-[11px]">{consistency?.status ?? validity} {consistency?.score != null && consistency.score < 10 ? "(<10 meragukan)" : "(≥10 valid)"}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-2 text-[11px] leading-relaxed text-slate-500">Garis merah 7,13,19,107,113,119,207,213,219 tidak dihitung; biru 32,38,44,57,63,69,157,163,169 tetap dihitung. Maks s per variabel 28, total S harus 210.</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Grafik Profil — 15 Skala (Persentil / Raw)</CardTitle></CardHeader>
        <CardContent>
          {scales.every((s) => s.percentile == null && (s.raw == null || s.raw === 0)) ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs text-amber-800">Grafik menunggu scoring key & norma — raw 0 karena kunci belum terisi (pending). Setelah psikolog isi scoring key 225 via superadmin, grafik akan tampil persentil.</div>
          ) : (
            <div className="space-y-2">
              {scales.map((s) => {
                const pct = s.percentile ?? (s.raw != null ? Math.round((s.raw / 28) * 100) : 0);
                const w = Math.max(6, Math.min(100, pct));
                const displayPct = s.percentile ?? (s.raw != null ? Math.round((s.raw / 28) * 100) : null);
                return (
                  <div key={s.code} className="flex items-center gap-2 text-xs">
                    <span className="w-10 font-mono font-medium">{s.code}</span>
                    <div className="flex-1">
                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-3 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600" style={{ width: `${w}%` }} />
                      </div>
                    </div>
                    <span className="w-8 text-right font-mono">{s.raw ?? "—"}</span>
                    <span className="w-12 text-right text-[11px] text-slate-500">{displayPct != null ? `${displayPct}%` : "—"}</span>
                    <span className="w-6 text-center">{s.profile ?? "—"}</span>
                  </div>
                );
              })}
            </div>
          )}
          <div className="mt-2 text-[11px] text-slate-500">Mean 14 • + positif kuat, - negatif lemah, 0 wajar. Kategori: ≥95 Sangat tinggi, 90-94 Tinggi, 16-89 Rata-rata, 5-15 Rendah, ≤4 Sangat Rendah (A); alternatif 97/85-96/17-84/4-16/1-3 (B); skala C 1-10 ks ... 91-100 BS. Jika persentil null, grafik pakai raw/28.</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Interpretasi Kualitatif — 15 Aspek (Tinggi vs Rendah)</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {scales.map((s) => {
            const info = SCALE_INTERPRETATION[s.code];
            const isHigh = s.profile === "+";
            const isLow = s.profile === "-";
            return (
              <div key={s.code} className="rounded-xl border p-3">
                <div className="flex items-center gap-2 text-[13px] font-semibold">{s.code} — {s.name} <Badge variant="secondary" className="ml-auto text-[11px]">{s.category ?? "—"} {s.profile ?? ""}</Badge></div>
                <div className="mt-1.5 text-[13px] leading-relaxed text-slate-700">
                  <span className="font-medium">Tinggi:</span> {info?.high ?? "-"} {isHigh && <span className="text-emerald-600 font-medium">● dominan pada diri Anda</span>}
                </div>
                <div className="text-[13px] leading-relaxed text-slate-700">
                  <span className="font-medium">Rendah:</span> {info?.low ?? "-"} {isLow && <span className="text-red-600 font-medium">● cenderung rendah</span>}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card className="border-violet-200 bg-violet-50">
        <CardHeader><CardTitle className="text-sm">Kesimpulan Naratif — Mudah Dipahami</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-slate-700">
          {(() => {
            const highs = scales.filter((s) => s.profile === "+").map((s) => `${s.name} (${s.code})`);
            const lows = scales.filter((s) => s.profile === "-").map((s) => `${s.name} (${s.code})`);
            const valid = validity === "DAPAT_DIINTERPRETASI";
            return (
              <>
                <p>
                  {valid ? "Hasil tes Anda valid dan dapat diinterpretasikan." : "Hasil tes perlu review asesor karena validitas meragukan (Con <10 atau total ≠210)."} Anda
                  {highs.length ? (
                    <>
                      {" "}memiliki dorongan kuat pada <b>{highs.slice(0, 3).join(", ")}</b>
                      {highs.length > 3 ? ` dan ${highs.length - 3} aspek lain` : ""}.
                    </>
                  ) : (
                    " tidak menunjukkan dorongan yang sangat menonjol."
                  )}
                  {lows.length ? (
                    <>
                      {" "}Di sisi lain, dorongan untuk <b>{lows.slice(0, 3).join(", ")}</b> cenderung rendah.
                    </>
                  ) : (
                    " Dorongan lain berada pada rentang wajar."
                  )}
                </p>
                <p>
                  Skor rata-rata (mean) adalah 14. Aspek dengan tanda <span className="rounded bg-emerald-100 px-1 font-mono text-emerald-700">+</span> berada di atas rata-rata (kuat), <span className="rounded bg-red-100 px-1 font-mono text-red-700">-</span> di bawah (lemah), dan <span className="rounded bg-slate-200 px-1 font-mono">0</span> di sekitar rata-rata (wajar). Gunakan profil ini untuk memahami preferensi, bukan untuk label benar/salah.
                </p>
                {valid && highs.includes("Achievement (ACH)") && <p>Contoh: dorongan berprestasi (ACH) tinggi → Anda ambisius, suka tantangan, dan ingin diakui via usaha mandiri.</p>}
                <p className="text-xs text-slate-500">Total S {total ?? "-"} /210 • Con {consistency?.score ?? "-"} /15 • Kategori persentil: ≥95 Sangat tinggi, 90-94 Tinggi, 16-89 Rata-rata, 5-15 Rendah, ≤4 Sangat Rendah.</p>
              </>
            );
          })()}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Versi Instrumen</CardTitle></CardHeader>
        <CardContent className="grid gap-2 text-xs sm:grid-cols-3">
          <div><span className="text-slate-500">Instrumen:</span> <span className="font-medium">{instrument?.name ?? "EPPS"}</span></div>
          <div><span className="text-slate-500">Versi:</span> <span className="font-medium">{instrument?.version ?? "1.0"}</span></div>
          <div><span className="text-slate-500">Scoring Key:</span> <span className="font-medium">{instrument?.scoringKeyVersion ?? "pending"}</span></div>
          <div><span className="text-slate-500">Norma:</span> <span className="font-medium">{instrument?.normVersion ?? "pending"}</span></div>
          <div className="sm:col-span-2 text-[11px] text-amber-700">Hasil immutable terhadap versi — scoring key & norma versioned (PRD 27). Garis merah tidak dihitung, biru tetap.</div>
        </CardContent>
      </Card>

      {validity === "MERAGUKAN" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center text-sm font-medium text-amber-800">HASIL MEMERLUKAN REVIEW ASSESSOR — validitas meragukan (Con &lt;10) atau total ≠210</div>
      )}
    </div>
  );
}
