import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Layers, TrendingUp, Eye, Brain, Calculator, Shapes, Timer, AlertTriangle, FileText, Sparkles } from "lucide-react";

type ISTDimension = { code: string; name: string; rawScore: number; maxScore: number };

type Props = {
  result: {
    id: string;
    rawScore: number | null;
    standardScore: number | null;
    percentile: number | null;
    classification: string | null;
    generatedAt: Date | string;
    methodologySnapshot: unknown;
    metadata?: unknown;
  };
  dimensions: Array<{ dimension: { code: string; name: string }; rawScore: number; category: string | null }>;
  session: { startedAt: Date | string; completedAt: Date | string | null; progress: number | null };
  participant: { name: string; id: string };
  assessment: { name: string; code: string; version: string };
};

const SUBTEST_META: Record<string, { full: string; group: string; focus: string; max: number }> = {
  SE: { full: "Satzergänzung", group: "Verbal", focus: "Keputusan praktis • pemahaman realitas", max: 20 },
  WA: { full: "Wortauswahl", group: "Verbal", focus: "Kepekaan bahasa • diferensiasi konsep", max: 20 },
  AN: { full: "Analogien", group: "Verbal", focus: "Fleksibilitas berpikir • logika analogi", max: 20 },
  GE: { full: "Gemeinsamkeiten", group: "Verbal", focus: "Abstraksi verbal • pembentukan konsep", max: 32 },
  RA: { full: "Rechenaufgaben", group: "Numerical", focus: "Berpikir matematis praktis", max: 20 },
  ZR: { full: "Zahlenreihen", group: "Numerical", focus: "Induksi numerik • pengenalan pola", max: 20 },
  FA: { full: "Figurenauswahl", group: "Spatial", focus: "Visualisasi konstruktif • bentuk", max: 20 },
  WU: { full: "Würfelaufgaben", group: "Spatial", focus: "Rotasi mental • spasial 3D", max: 20 },
  ME: { full: "Merkaufgaben", group: "Memory", focus: "Memori jangka pendek • retensi", max: 20 },
};

function getInterpretationLevel(raw: number, max: number) {
  const pct = max ? (raw / max) * 100 : 0;
  if (pct >= 85) return { label: "Sangat Tinggi", color: "bg-green-600 text-white", border: "border-green-200" };
  if (pct >= 70) return { label: "Tinggi", color: "bg-teal-600 text-white", border: "border-teal-200" };
  if (pct >= 50) return { label: "Sedang", color: "bg-emerald-600 text-white", border: "border-emerald-200" };
  if (pct >= 30) return { label: "Rendah", color: "bg-amber-500 text-white", border: "border-amber-200" };
  return { label: "Sangat Rendah", color: "bg-slate-500 text-white", border: "border-slate-200" };
}

export function ISTProfessionalReport({ result, dimensions, session, participant, assessment }: Props) {
  const dims = new Map(dimensions.map((d) => [d.dimension.code, d.rawScore]));
  const get = (code: string) => dims.get(code) ?? 0;

  const se = get("SE"), wa = get("WA"), an = get("AN"), ge = get("GE"), ra = get("RA"), zr = get("ZR"), fa = get("FA"), wu = get("WU"), me = get("ME");
  const totalRaw = result.rawScore ?? se + wa + an + ge + ra + zr + fa + wu + me; // 176 items, max 192
  const maxTotal = 192;

  const verbal = se + wa + an + ge;
  const numerical = ra + zr;
  const spatial = fa + wu;
  const memory = me;

  const snapshot = result.methodologySnapshot as { scoringVersion?: string; normVersion?: string; assessmentVersion?: string } | null;
  const isNormed = !!result.standardScore || !!result.percentile;
  const status = isNormed ? "NORMED" : "RAW_ONLY";

  // M/W tendency (deterministik per spec, threshold contoh 5)
  const mScore = ge + zr + wu;
  const wScore = se + ra + fa;
  const diffMW = mScore - wScore;
  const mw: "M" | "W" | "BALANCED" = diffMW > 5 ? "M" : diffMW < -5 ? "W" : "BALANCED";

  // Inter-subtest
  const seVsGe = se - ge;
  const raVsZr = ra - zr;
  const faVsWu = fa - wu;

  const duration = session.completedAt ? Math.round((new Date(session.completedAt).getTime() - new Date(session.startedAt).getTime()) / 60000) : null;

  const profileData: ISTDimension[] = (["SE","WA","AN","GE","RA","ZR","FA","WU","ME"] as const).map((code) => ({
    code,
    name: SUBTEST_META[code].full,
    rawScore: get(code),
    maxScore: SUBTEST_META[code].max,
  }));

  return (
    <div className="space-y-6">
      {/* Header Profesional */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[280px] w-[280px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-green-700"><Brain className="h-5 w-5" /></span>
              <div>
                <div className="text-sm font-semibold tracking-widest text-green-200">IST AMTHAUER • HASIL PROFESIONAL</div>
                <h1 className="text-2xl font-bold tracking-tight">Laporan IST — {assessment.version}</h1>
                <div className="text-xs text-green-200">ID: {result.id.slice(0, 12).toUpperCase()} • {new Date(result.generatedAt).toLocaleDateString("id-ID")} • {participant.name}</div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge className={`${status === "RAW_ONLY" ? "bg-amber-400 text-amber-900" : "bg-emerald-400 text-emerald-900"} border-0`}>{status}</Badge>
              <span className="text-[11px] text-green-200">Scoring {snapshot?.scoringVersion ?? "1.0.0"} • Norm {snapshot?.normVersion ?? "DRAFT"}</span>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur border border-white/20">
              <div className="text-[11px] tracking-widest text-green-200">TOTAL RAW</div>
              <div className="text-2xl font-black">{totalRaw} <span className="text-sm font-normal text-green-200">/ {maxTotal}</span></div>
              <div className="text-xs text-green-200">176 item • GE 0/1/2 → max 192</div>
            </div>
            <div className="rounded-2xl bg-white p-3 text-slate-900">
              <div className="text-[11px] tracking-widest text-green-600">IQ & KLASIFIKASI</div>
              {isNormed ? (
                <>
                  <div className="text-2xl font-black">{result.standardScore ?? "-"}</div>
                  <div className="text-xs text-slate-600">{result.classification ?? "-"}</div>
                </>
              ) : (
                <>
                  <div className="text-sm font-bold text-amber-700 flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Menunggu Norma Resmi</div>
                  <div className="text-[11px] text-slate-500">IQ tidak dihitung — norma belum APPROVED (sesuai Sec 11-12)</div>
                </>
              )}
            </div>
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur border border-white/20">
              <div className="text-[11px] tracking-widest text-green-200">PESERTA</div>
              <div className="font-semibold">{participant.name}</div>
              <div className="text-xs text-green-200">{participant.id} • {duration ? `${duration} menit` : "-"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Graph */}
      <Card className="rounded-2xl border-green-100">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm"><Layers className="h-4 w-4 text-green-600" /> Profil 9 Subtes — Skor Mentah</CardTitle>
          <div className="text-xs text-slate-500">Grafik menggunakan skor mentah. Skor terbobot (weighted) hanya jika norma APPROVED (Sec 13).</div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-9">
            {profileData.map((d) => {
              const interp = getInterpretationLevel(d.rawScore, d.maxScore);
              const pct = Math.round((d.rawScore / d.maxScore) * 100);
              return (
                <div key={d.code} className="rounded-xl border bg-white p-2 text-center">
                  <div className="text-[11px] font-bold tracking-widest text-slate-500">{d.code}</div>
                  <div className="text-[10px] leading-none text-slate-400 truncate">{d.name}</div>
                  <div className="mt-1 h-20 flex items-end justify-center">
                    <div className={`w-8 rounded-t-lg ${interp.color}`} style={{ height: `${Math.max(8, pct)}%` }} />
                  </div>
                  <div className="mt-1 text-sm font-bold">{d.rawScore}</div>
                  <div className="text-[10px] text-slate-400">/ {d.maxScore}</div>
                  <div className={`mt-1 rounded-full px-1 py-0.5 text-[10px] font-medium border ${interp.border} ${interp.color.replace("text-white","text-white")}`}>{interp.label}</div>
                  <div className="mt-1 text-[10px] text-slate-500">{SUBTEST_META[d.code].group}</div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 rounded-xl bg-amber-50 p-2 text-[11px] text-amber-800 border border-amber-200">Catatan: Grafik di atas adalah skor mentah. Profil resmi IST seharusnya menggunakan skor terbobot dari norma yang disetujui. Tanpa norma APPROVED, jangan interpretasikan sebagai profil final.</div>
        </CardContent>
      </Card>

      {/* Group Analysis */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { title: "Verbal", icon: FileText, score: verbal, max: 80, desc: "SE+WA+AN+GE", focus: "Pemahaman bahasa & abstraksi" },
          { title: "Numerik", icon: Calculator, score: numerical, max: 40, desc: "RA+ZR", focus: "Berpikir matematis & pola" },
          { title: "Spasial", icon: Shapes, score: spatial, max: 40, desc: "FA+WU", focus: "Visualisasi & rotasi mental" },
          { title: "Memori", icon: Timer, score: memory, max: 20, desc: "ME", focus: "Retensi jangka pendek" },
        ].map((g) => (
          <Card key={g.title} className="rounded-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm"><g.icon className="h-4 w-4 text-green-600" /> {g.title}</CardTitle>
              <div className="text-[11px] text-slate-500">{g.desc} • {g.focus}</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black">{g.score}<span className="text-sm font-normal text-slate-400"> / {g.max}</span></div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-green-600" style={{ width: `${Math.round((g.score / g.max) * 100)}%` }} /></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* M/W & Inter-subtest */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl border-green-100">
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Sparkles className="h-4 w-4 text-green-600" /> Profil M/W — Kecenderungan</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span className="text-xs text-slate-500">M (GE+ZR+WU) vs W (SE+RA+FA)</span>
              <Badge className={`${mw === "M" ? "bg-green-600 text-white" : mw === "W" ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"} rounded-full`}>{mw === "M" ? "M — Teoretis" : mw === "W" ? "W — Praktis" : "Seimbang"}</Badge>
            </div>
            <div className="text-xs leading-relaxed text-slate-600">
              {mw === "M" ? "Hasil menunjukkan kecenderungan relatif lebih kuat pada aspek teoretis/konseptual (abstrak, analitis, logis). Potensi konteks: akademik/riset, perencanaan strategis." : mw === "W" ? "Kecenderungan praktis/aplikatif (konkret, fungsional, problem solving). Potensi: operasional, teknis, manajerial taktis." : "Seimbang antara teoretis dan praktis — fleksibel."}
            </div>
            <div className="text-[11px] text-slate-400">Aturan: selisih &gt;5 poin (contoh) — threshold harus APPROVED, bukan diagnosis.</div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-green-100">
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><TrendingUp className="h-4 w-4 text-green-600" /> Analisis Antar-Subtes</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span>SE vs GE</span><span className={`font-medium ${Math.abs(seVsGe) > 3 ? "text-green-600" : "text-slate-500"}`}>{seVsGe > 3 ? "SE > GE — praktis" : seVsGe < -3 ? "GE > SE — konseptual" : "Seimbang"}</span></div>
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span>RA vs ZR</span><span className={`font-medium ${Math.abs(raVsZr) > 3 ? "text-green-600" : "text-slate-500"}`}>{raVsZr > 3 ? "RA > ZR — praktis numerik" : raVsZr < -3 ? "ZR > RA — induktif" : "Seimbang"}</span></div>
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span>FA vs WU</span><span className={`font-medium ${Math.abs(faVsWu) > 3 ? "text-green-600" : "text-slate-500"}`}>{faVsWu > 3 ? "FA > WU — konstruktif" : faVsWu < -3 ? "WU > FA — spasial 3D" : "Seimbang"}</span></div>
            <div className="text-[11px] text-slate-400">Threshold contoh 3 poin — harus configurable & APPROVED.</div>
          </CardContent>
        </Card>
      </div>

      {/* Interpretasi Probabilistik - 3 Level */}
      <Card className="rounded-2xl border-green-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm"><Eye className="h-4 w-4 text-green-600" /> Interpretasi — Probabilistik & Berbasis Data</CardTitle>
          <div className="text-xs text-slate-500">Sesuai Pedoman Sec 4.2 — hindari “pasti”, gunakan “cenderung, mengindikasikan, perlu dikonfirmasi”.</div>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-relaxed">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-green-50 p-3 border border-green-100">
              <div className="text-xs font-bold text-green-700">Level 1 — Data</div>
              <div className="mt-1 text-xs text-slate-600">Skor {totalRaw}/{maxTotal} berada pada rentang {totalRaw > 140 ? "tinggi" : totalRaw > 100 ? "sedang" : "perlu pendalaman"} berdasarkan norma {snapshot?.normVersion ?? "DRAFT"}.</div>
            </div>
            <div className="rounded-xl bg-teal-50 p-3 border border-teal-100">
              <div className="text-xs font-bold text-teal-700">Level 2 — Konstruk</div>
              <div className="mt-1 text-xs text-slate-600">Hasil menggambarkan kemampuan relatif pada {verbal > numerical ? "verbal" : numerical > verbal ? "numerik" : "spasial/memori"} — perlu dibandingkan dengan observasi & wawancara.</div>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-100">
              <div className="text-xs font-bold text-emerald-700">Level 3 — Implikasi</div>
              <div className="mt-1 text-xs text-slate-600">Kemampuan tersebut dapat menjadi modal pada aktivitas yang membutuhkan {me > 15 ? "retensi & konsentrasi" : "analisis & pemecahan masalah"}, dengan mempertimbangkan minat & faktor lain.</div>
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 border">
            <div className="font-semibold flex items-center gap-1"><ShieldCheck className="h-3 w-3 text-emerald-600" /> Batasan Interpretasi</div>
            Hasil tes merupakan data psikologis, bukan diagnosis. Interpretasi mempertimbangkan tujuan pemeriksaan, karakteristik peserta, kondisi saat tes, pola antarsubtes, observasi, dan wawancara. Skor bukan pembuktian gangguan atau kepastian pekerjaan. IQ tidak dihitung tanpa norma resmi (saat ini: {isNormed ? "tersedia" : "belum APPROVED"}).
          </div>
          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div className="rounded-xl bg-white border p-3">
              <div className="font-semibold">Kekuatan Relatif</div>
              <div className="mt-1 text-slate-600">{profileData.sort((a,b)=>b.rawScore-a.rawScore).slice(0,3).map(d=>`${d.code} (${d.rawScore}/${d.maxScore})`).join(" • ")} — profil menunjukkan kemampuan relatif lebih kuat pada subtes tersebut dibandingkan yang lain pada pemeriksaan ini.</div>
            </div>
            <div className="rounded-xl bg-white border p-3">
              <div className="font-semibold">Area Pengembangan</div>
              <div className="mt-1 text-slate-600">{profileData.sort((a,b)=>a.rawScore-b.rawScore).slice(0,2).map(d=>`${d.code} (${d.rawScore}/${d.maxScore})`).join(" • ")} — area yang relatif kurang menonjol dapat menjadi fokus latihan relevan.</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detail per Subtes */}
      <Card className="rounded-2xl">
        <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><FileText className="h-4 w-4" /> Detail 9 Subtes</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left">
              <tr><th className="px-2 py-1.5">Subtes</th><th className="px-2 py-1.5">Skor</th><th className="px-2 py-1.5">Max</th><th className="px-2 py-1.5">%</th><th className="px-2 py-1.5">Kategori</th><th className="px-2 py-1.5">Fokus</th></tr>
            </thead>
            <tbody>
              {profileData.map((d) => {
                const cat = getInterpretationLevel(d.rawScore, d.maxScore);
                return (
                  <tr key={d.code} className="border-t">
                    <td className="px-2 py-1.5 font-medium">{d.code} — {d.name}</td>
                    <td className="px-2 py-1.5 font-mono font-bold">{d.rawScore}</td>
                    <td className="px-2 py-1.5">{d.maxScore}</td>
                    <td className="px-2 py-1.5">{Math.round((d.rawScore/d.maxScore)*100)}%</td>
                    <td className="px-2 py-1.5"><span className={`rounded-full px-2 py-0.5 text-[10px] border ${cat.border} ${cat.color}`}>{cat.label}</span></td>
                    <td className="px-2 py-1.5 text-slate-500">{SUBTEST_META[d.code].focus}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Methodology & Audit */}
      <Card className="rounded-2xl bg-slate-900 text-white">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-sm font-semibold"><FileText className="h-4 w-4" /> Metodologi & Audit</div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 font-mono text-[11px] leading-relaxed text-slate-300">
            <div>AssessmentVersion: {assessment.version}</div>
            <div>ScoringVersion: {(snapshot as unknown as Record<string, string>)?.scoringVersion ?? "1.0.0"}</div>
            <div>NormVersion: {(snapshot as unknown as Record<string, string>)?.normVersion ?? "DRAFT"}</div>
            <div>Report ID: {result.id}</div>
            <div>Peserta: {participant.id}</div>
            <div>Durasi: {duration ? `${duration} menit` : "-"}</div>
          </div>
          <div className="mt-3 rounded-xl bg-white/10 p-3 text-xs text-green-100">Semua jawaban, kunci (server-side), versi asset, dan norma tercatat di <code>audit_log</code>. Hasil tidak dapat dihitung ulang dengan versi berbeda tanpa jejak.</div>
        </CardContent>
      </Card>

      <div className="rounded-2xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 border border-amber-200 flex gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span><b>Disclaimer:</b> Laporan ini adalah interpretasi terkontrol berdasarkan data IST. Bukan diagnosis. Keputusan psikologis dan pekerjaan memerlukan pertimbangan manusia yang berkualifikasi, integrasi observasi/wawancara, dan norma resmi yang disetujui. Skor bukan pembuktian gangguan.</span>
      </div>
    </div>
  );
}
