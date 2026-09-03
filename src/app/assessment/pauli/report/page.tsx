import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function bar(value: number, max: number) {
  const w = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
      <div className="h-3 bg-gradient-to-r from-violet-600 to-indigo-600" style={{ width: `${w}%` }} />
    </div>
  );
}

function LineChart({ data, color = "#6d28d9" }: { data: number[]; color?: string }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const points = data
    .map((v, i) => {
      const x = (i / Math.max(1, data.length - 1)) * 100;
      const y = 100 - ((v - min) / range) * 80 - 10;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 100 100" className="h-32 w-full">
      <polyline fill="none" stroke={color} strokeWidth="2" points={points} />
      {data.map((v, i) => {
        const x = (i / Math.max(1, data.length - 1)) * 100;
        const y = 100 - ((v - min) / range) * 80 - 10;
        return <circle key={i} cx={x} cy={y} r="1.5" fill={color} />;
      })}
    </svg>
  );
}

export default async function PauliReportPage({ searchParams }: { searchParams: Promise<{ correct?: string; attempt?: string; corrections?: string; intervals?: string; demo?: string }> }) {
  const { correct, attempt, corrections, intervals, demo } = await searchParams;
  const totalCorrect = Number(correct || 0);
  const totalAttempt = Number(attempt || 0);
  const totalCorrections = Number(corrections || 0);
  const totalIncorrect = Math.max(0, totalAttempt - totalCorrect);
  const totalOmission = 0;
  const accuracy = totalAttempt ? (totalCorrect / totalAttempt) * 100 : null;
  const errorRate = totalAttempt ? (totalIncorrect / totalAttempt) * 100 : null;

  let intervalData: Array<{ attempt: number; correct: number }> = [];
  try {
    if (intervals) intervalData = JSON.parse(decodeURIComponent(intervals));
  } catch {}

  // 60 menit = 20 interval × 3 menit — satu grafik utama, contoh acak jika demo=1 atau tanpa data
  const isDemoMode = demo === "1" || (intervalData.length === 0 && totalAttempt === 0);
  if (isDemoMode) {
    // Generate 20 interval acak realistis untuk 60 menit demo
    const baseTotal = 620 + Math.floor(Math.random() * 80);
    const baseCorrect = Math.round(baseTotal * (0.88 + Math.random() * 0.08));
    for (let i = 0; i < 20; i++) {
      const progress = i / 19;
      const wave = Math.sin(progress * Math.PI * 1.5) * 6;
      const trend = progress < 0.5 ? progress * 8 : (1 - progress) * -6;
      const noise = (Math.random() - 0.5) * 8;
      const base = baseTotal / 20;
      const att = Math.max(12, Math.round(base + wave + trend + noise));
      const corr = Math.round((baseCorrect / baseTotal) * att * (0.92 + Math.random() * 0.16));
      intervalData.push({ attempt: att, correct: Math.min(att, corr) });
    }
  } else if (intervalData.length === 0 && totalAttempt > 0) {
    const perInterval = Math.ceil(totalAttempt / 20) || 3;
    for (let i = 0; i < 20; i++) {
      const att = Math.min(perInterval, Math.max(0, totalAttempt - i * perInterval));
      const corr = totalAttempt ? Math.round((totalCorrect / totalAttempt) * att) : 0;
      intervalData.push({ attempt: att, correct: corr });
    }
  }
  const displayTotalAttempt = isDemoMode ? intervalData.reduce((a, d) => a + d.attempt, 0) : totalAttempt;
  const displayTotalCorrect = isDemoMode ? intervalData.reduce((a, d) => a + d.correct, 0) : totalCorrect;
  const displayAccuracy = displayTotalAttempt ? (displayTotalCorrect / displayTotalAttempt) * 100 : accuracy;
  const displayIncorrect = Math.max(0, displayTotalAttempt - displayTotalCorrect);

  const maxAttempt = Math.max(...intervalData.map((d) => d.attempt), 10);
  const minAttempt = Math.min(...intervalData.map((d) => d.attempt), 0);
  const tinggiGrafik = maxAttempt - minAttempt;
  const hasParit = intervalData.some((d) => d.attempt === 0);
  const meanOutput = intervalData.length ? intervalData.reduce((a, d) => a + d.attempt, 0) / intervalData.length : 0;
  const sd = (() => {
    if (!intervalData.length) return 0;
    const mean = meanOutput;
    const vari = intervalData.reduce((a, d) => a + Math.pow(d.attempt - mean, 2), 0) / intervalData.length;
    return Math.sqrt(vari);
  })();
  const cv = meanOutput ? (sd / meanOutput) * 100 : 0;
  const consistencyIndex = Math.max(0, 100 - cv);
  const early = intervalData.slice(0, Math.ceil(intervalData.length * 0.25));
  const late = intervalData.slice(Math.floor(intervalData.length * 0.75));
  const earlyMean = early.length ? early.reduce((a, d) => a + d.attempt, 0) / early.length : 0;
  const lateMean = late.length ? late.reduce((a, d) => a + d.attempt, 0) / late.length : 0;
  const enduranceIndex = earlyMean ? (lateMean / earlyMean) * 100 : null;

  const displayEnergi = displayTotalAttempt < 300 ? "Rendah" : displayTotalAttempt < 500 ? "Sedang" : "Tinggi";
  const displayAccuracyForKepribadian = displayAccuracy;
  const ketelitian = displayAccuracyForKepribadian !== null && displayAccuracyForKepribadian >= 95 ? "Tinggi" : displayAccuracyForKepribadian !== null && displayAccuracyForKepribadian >= 85 ? "Sedang" : "Perlu perhatian";
  const kehati = totalCorrections < 5 ? "Mantap" : totalCorrections < 15 ? "Cukup" : "Ragu-ragu";
  const pengendalian = cv < 15 ? "Stabil" : cv < 25 ? "Cukup stabil" : "Labil";
  const dorongan = displayTotalAttempt > 400 && (displayAccuracyForKepribadian ?? 0) > 90 ? "Tinggi" : "Sedang";
  const vitalitas = enduranceIndex !== null && enduranceIndex > 95 ? "Baik" : enduranceIndex !== null && enduranceIndex > 85 ? "Cukup" : "Menurun";
  const energi = displayEnergi;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div className="rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 p-8 text-white shadow-xl">
        <div className="text-xs tracking-widest">CONFIDENTIAL • PAULI 1.0.0 • DESCRIPTIVE_ONLY • Garis per 3 menit</div>
        <h1 className="mt-2 text-3xl font-bold">Laporan Hasil Tes Pauli</h1>
        <p className="text-sm text-violet-100">Profil performa kerja sepanjang waktu — reproducible via scoringVersion</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-white/20 px-3 py-1">Tinggi Grafik: {tinggiGrafik}</span>
          <span className={`rounded-full px-3 py-1 ${hasParit ? "bg-red-500" : "bg-white/20"}`}>Parit: {hasParit ? "Ada kolom terlewat" : "Tidak ada"}</span>
          <span className="rounded-full bg-white/20 px-3 py-1">Interval: {intervalData.length} Garis</span>
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-4">
        <div className="flex flex-wrap gap-2 text-xs">
          <a href="#ringkasan" className="rounded-full bg-violet-600 px-3 py-1.5 text-white">Ringkasan</a>
          <a href="#kpi" className="rounded-full border px-3 py-1.5 hover:bg-violet-50">KPI</a>
          <a href="#kepribadian" className="rounded-full border px-3 py-1.5 hover:bg-violet-50">Kepribadian</a>
          <a href="#pauligram" className="rounded-full border px-3 py-1.5 hover:bg-violet-50">Pauligram</a>
        </div>
      </div>

      <section id="kpi" className="grid gap-4 sm:grid-cols-4">
        <Card><CardHeader><CardTitle className="text-xs">Total Attempt</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{displayTotalAttempt}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-xs">Total Correct</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{displayTotalCorrect}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-xs">Accuracy</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{displayAccuracy !== null ? `${displayAccuracy.toFixed(1)}%` : "-"}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-xs">Omission</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{totalOmission}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-xs">Error Rate</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{displayAccuracy !== null ? `${(100 - displayAccuracy).toFixed(1)}%` : "-"}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-xs">Koreksi</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{totalCorrections}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-xs">Consistency</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{consistencyIndex.toFixed(1)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-xs">Endurance</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{enduranceIndex !== null ? `${enduranceIndex.toFixed(1)}%` : "-"}</CardContent></Card>
      </section>

      <section id="kepribadian" className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-bold">1. Aspek Kepribadian & Karakter Kerja</h2>
        <p className="mt-1 text-xs text-slate-500">Otomatis dianalisis — deskriptif teknis, bukan diagnosis. Threshold normatif menunggu validasi.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Card className="border-violet-100"><CardHeader><CardTitle className="text-sm">Energi Psikis (Jumlah: {displayTotalAttempt})</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Kapasitas energi kerja {energi.toLowerCase()} — total angka {displayTotalAttempt}. {displayTotalAttempt > 500 ? "Potensi tinggi saat tekanan." : "Perlu manajemen energi."}</CardContent></Card>
          <Card className="border-emerald-100"><CardHeader><CardTitle className="text-sm">Ketelitian & Tanggung Jawab (Salah: {displayIncorrect})</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Ketelitian {ketelitian.toLowerCase()} — error {displayAccuracy !== null ? (100 - displayAccuracy).toFixed(1) : "-"}%. {ketelitian === "Tinggi" ? "Cermat & bertanggung jawab." : "Perlu perhatian pada detail."}</CardContent></Card>
          <Card className="border-amber-100"><CardHeader><CardTitle className="text-sm">Kehati-hatian (Dibetulkan: {totalCorrections})</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Kesiagaan {kehati.toLowerCase()} — {totalCorrections} koreksi. {kehati === "Mantap" ? "Mantap melangkah." : "Cenderung ragu."}</CardContent></Card>
          <Card className="border-blue-100"><CardHeader><CardTitle className="text-sm">Pengendalian Perasaan (CV: {cv.toFixed(1)}%)</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Stabilitas {pengendalian.toLowerCase()} — fluktuasi {cv.toFixed(1)}%. {pengendalian === "Stabil" ? "Tenang saat lelah." : "Perlu regulasi emosi."}</CardContent></Card>
          <Card className="border-indigo-100"><CardHeader><CardTitle className="text-sm">Dorongan Berprestasi</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Motivasi {dorongan.toLowerCase()} — attempt {displayTotalAttempt} + accuracy {displayAccuracy?.toFixed(1) ?? "-"}%.</CardContent></Card>
          <Card className="border-violet-100"><CardHeader><CardTitle className="text-sm">Vitalitas & Perencanaan</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Daya tahan {vitalitas.toLowerCase()} — early {earlyMean.toFixed(1)} → late {lateMean.toFixed(1)} (index {enduranceIndex?.toFixed(1) ?? "-"}%).</CardContent></Card>
        </div>
      </section>

      <section id="pauligram" className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-bold">2. Parameter Teknis Skoring (Pauligram)</h2>
        <div className="mt-3 grid gap-3 text-sm">
          <div className="flex justify-between border-b py-2"><span className="text-slate-500">Jumlah Total Angka</span><span className="font-semibold">{displayTotalAttempt} (produktivitas)</span></div>
          <div className="flex justify-between border-b py-2"><span className="text-slate-500">Kesalahan (Error)</span><span className="font-semibold">{displayTotalAttempt - displayTotalCorrect} • {displayAccuracy !== null ? (100 - displayAccuracy).toFixed(1) : "-"}%</span></div>
          <div className="flex justify-between border-b py-2"><span className="text-slate-500">Pembetulan (Koreksi)</span><span className="font-semibold">{totalCorrections}</span></div>
          <div className="flex justify-between border-b py-2"><span className="text-slate-500">Garis (Interval 3 Menit)</span><span className="font-semibold">{intervalData.length} garis</span></div>
          <div className="flex justify-between border-b py-2"><span className="text-slate-500">Tinggi Grafik</span><span className="font-semibold">{tinggiGrafik} (max-min)</span></div>
          <div className="flex justify-between py-2"><span className="text-slate-500">Parit (Kolom Terlewat)</span><span className={`font-semibold ${hasParit ? "text-red-600" : "text-emerald-600"}`}>{hasParit ? "Ada — gangguan konsentrasi" : "Tidak ada"}</span></div>
        </div>
      </section>

      <section className="rounded-2xl border bg-white p-6">
        <h3 className="font-semibold">Grafik Kurva Kerja — 60 menit (20 × 3 menit) — Satu Grafik Utama</h3>
        <p className="mt-1 text-xs text-slate-500">Pola terlihat dalam satu grafik 20 interval — sumbu X = waktu (menit), Y = output. Mudah dilihat naik/turun/fluktuasi.</p>
        <div className="mt-4 rounded-xl border bg-slate-50 p-3 sm:p-4">
          <LineChart data={intervalData.map((d) => d.attempt)} color="#6d28d9" />
          <div className="mt-2 flex justify-between text-[10px] text-slate-500">
            <span>0′</span><span>15′</span><span>30′</span><span>45′</span><span>60′</span>
          </div>
          <div className="mt-1 flex justify-between text-[10px] font-medium text-slate-600">
            <span>Garis 1</span><span>Garis 10</span><span>Garis 20</span>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-10 gap-1">
          {intervalData.map((d, i) => (
            <div key={i} className="text-center">
              <div className="mx-auto h-16 w-full rounded bg-slate-100 flex items-end justify-center overflow-hidden">
                <div className="w-full bg-gradient-to-t from-violet-600 to-indigo-400" style={{ height: `${Math.min(100, (d.attempt / Math.max(...intervalData.map((x) => x.attempt), 1)) * 100)}%` }} />
              </div>
              <div className="mt-1 text-[9px] text-slate-500">{(i + 1) * 3}′</div>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <h4 className="text-sm font-semibold">Speed × Accuracy Matrix</h4>
          <div className="mt-2 grid grid-cols-2 gap-2 text-center text-xs">
            <div className={`rounded-xl p-3 border ${totalAttempt > 400 && (accuracy ?? 0) > 90 ? "bg-emerald-50 border-emerald-200" : "bg-slate-50"}`}>Efficient<br /><span className="text-[10px]">High Speed + High Accuracy</span></div>
            <div className={`rounded-xl p-3 border ${totalAttempt > 400 && (accuracy ?? 0) <= 90 ? "bg-amber-50 border-amber-200" : "bg-slate-50"}`}>Fast/Error</div>
            <div className={`rounded-xl p-3 border ${totalAttempt <= 400 && (accuracy ?? 0) > 90 ? "bg-blue-50 border-blue-200" : "bg-slate-50"}`}>Accurate</div>
            <div className={`rounded-xl p-3 border ${totalAttempt <= 400 && (accuracy ?? 0) <= 90 ? "bg-red-50 border-red-200" : "bg-slate-50"}`}>Low/Weak</div>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-violet-50 p-3 text-center">
            <div className="text-xs text-violet-600">Consistency Index</div>
            <div className="text-lg font-bold text-violet-700">{consistencyIndex.toFixed(1)}</div>
            <div className="text-xs text-slate-500">CV {cv.toFixed(1)}%</div>
          </div>
          <div className="rounded-xl bg-blue-50 p-3 text-center">
            <div className="text-xs text-blue-600">Endurance Index</div>
            <div className="text-lg font-bold text-blue-700">{enduranceIndex !== null ? `${enduranceIndex.toFixed(1)}%` : "-"}</div>
            <div className="text-xs text-slate-500">Late/Early</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 text-center">
            <div className="text-xs text-slate-600">Mean Output</div>
            <div className="text-lg font-bold">{meanOutput.toFixed(1)}</div>
            <div className="text-xs text-slate-500">per Garis</div>
          </div>
        </div>
      </section>

      <Card>
        <CardHeader><CardTitle>Kesimpulan & Rekomendasi (Otomatis, DESCRIPTIVE_ONLY)</CardTitle></CardHeader>
        <CardContent className="text-sm leading-relaxed text-slate-600">
          Berdasarkan hasil Tes Pauli, performa menunjukkan produktivitas {energi.toLowerCase()} ({displayTotalAttempt}) dengan ketelitian {ketelitian.toLowerCase()} ({displayAccuracy?.toFixed(1) ?? "-"}%). Pola {pengendalian.toLowerCase()} dengan vitalitas {vitalitas.toLowerCase()}. Temuan deskriptif, perlu integrasi dengan assessment lain dan review profesional sebelum keputusan.
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button asChild><Link href="/assessment/pauli">Kembali</Link></Button>
        <Button variant="outline" asChild><Link href="/">Beranda</Link></Button>
      </div>
    </div>
  );
}
