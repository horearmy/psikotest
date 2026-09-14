import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  AreaChart,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronsRight,
  CloudUpload,
  Fingerprint,
  Gauge,
  Lock,
  Route,
  ShieldCheck,
  Sparkles,
  Table,
  Timer,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export type PauliSummaryProps = {
  loggedIn: boolean;
  plan: "FREE" | "PRO" | "ENTERPRISE" | null;
  trial: boolean;
  isDemo: boolean;
};

const heroStats = [
  { num: "60", label: "Menit" },
  { num: "20", label: "Interval" },
  { num: "8", label: "Parameter" },
  { num: "25", label: "Bagian Laporan" },
];

const deepDiveStats = [
  { num: "20", label: "Interval × 3 Menit" },
  { num: "60", label: "Menit Total" },
  { num: "8", label: "Parameter + Si" },
  { num: "25", label: "Bagian PDF" },
];

const advantages = [
  { title: "Continuous Performance", text: "Penjumlahan berurutan tanpa henti untuk membaca ritme kerja, bukan hanya hasil akhir." },
  { title: "4 + 8 → tulis 2", text: "Jumlahkan dua angka berurutan, tulis angka satuan; jawaban otomatis lanjut ke soal berikutnya." },
  { title: "8 parameter + Si kuadran", text: "Sigma, Ha, Pa, Tr, Ti, Tp, Sa%, DiB%, dan deviasi kuadran dihitung server-side." },
  { title: "Bukan diagnosis", text: "DESCRIPTIVE_ONLY — interpretasi tetap kewenangan asesor yang berwenang." },
];

const howCards = [
  { icon: Calculator, chip: "4 + 8 → 2", title: "Jumlahkan Cepat", text: "Jumlahkan dua angka berurutan lalu tulis angka satuan — 7+8=15 → jawaban 5.", tile: "bg-emerald-50 text-emerald-600 ring-emerald-100" },
  { icon: Zap, chip: "Auto Next", title: "Lanjut Otomatis", text: "Setiap jawaban langsung memuat soal berikutnya — kecepatan & ketelitian diukur bersama.", tile: "bg-amber-50 text-amber-600 ring-amber-100" },
  { icon: Timer, chip: "20 × 3 Menit", title: "60 Menit Terstruktur", text: "Satu sesi 60 menit terbagi 20 interval; ritme, jeda, dan penurunan awal terbaca.", tile: "bg-sky-50 text-sky-600 ring-sky-100" },
  { icon: Gauge, chip: "P + S + DiB", title: "Kecepatan & Akurasi", text: "Jawaban benar (P), salah (S), dan pembetulan (DiB) dicatat per interval.", tile: "bg-violet-50 text-violet-600 ring-violet-100" },
  { icon: AreaChart, chip: "Kurva Kerja", title: "Fluktuasi & Daya Tahan", text: "Puncak awal, titik terendah, dan daya tahan dianalisis dari 20 titik interval.", tile: "bg-teal-50 text-teal-600 ring-teal-100" },
  { icon: ShieldCheck, chip: "Reproducible", title: "Dapat Diaudit", text: "Laporan dihitung ulang dari data interval mentah — konsisten dan tidak bergantung tampilan.", tile: "bg-indigo-50 text-indigo-600 ring-indigo-100" },
];

const params = [
  { code: "Sigma", name: "Total kerja", ringkas: "Σ performa seluruh interval", kategori: "≥3000 Tinggi / 2351–3000 Sedang / ≤2350 Rendah" },
  { code: "Ha", name: "Kecepatan", ringkas: "Performa interval rata-rata", kategori: "≥180 Baik / 165–180 Sedang / ≤165 Rendah" },
  { code: "Pa", name: "Puncak awal", ringkas: "Ha dikurangi min interval 1–3", kategori: "<10 Baik / 10–20 Sedang / ≥21 Kurang" },
  { code: "Tr", name: "Waktu reaksi", ringkas: "Interval dengan performa terendah", kategori: "<2 Cepat / 2–4 Sedang / >4 Lambat" },
  { code: "Ti", name: "Tinggi interval", ringkas: "Selisih max − min (tinggi kurva)", kategori: "47–58 Baik / 36–46 Sedang / ≤35 Kurang" },
  { code: "Tp", name: "Posisi puncak", ringkas: "Interval dengan performa tertinggi", kategori: "16–18 Baik / 13–15 Sedang / ≤12 Kurang" },
  { code: "Sa", name: "Kesalahan", ringkas: "Persentase salah dari total jawaban", kategori: "<0.6 Baik / 0.6–1.5 Sedang / >1.5 Kurang" },
  { code: "DiB", name: "Pembetulan", ringkas: "Persentase koreksi dari total jawaban", kategori: "<0.7 Baik / 0.7–2.0 Sedang / >2.0 Kurang" },
  { code: "Si", name: "Deviasi kuadran", ringkas: "Penyebaran kesalahan dalam 4 kuadran", kategori: "2.6–3.0 Baik / 3.1–4.0 Sedang / <2.6 atau >4.0 Kurang" },
];

const pipeline = [
  { step: 1, title: "Jawaban per operasi", note: "4 + 8 → tulis satuan. Tiap jawaban tercatat dengan waktu; koreksi tidak dihapus tapi ditandai sebagai pembetulan." },
  { step: 2, title: "Data per interval", note: "20 interval × 3 menit direkam (Pi, Si, DiB) termasuk jejak koreksi dan interval kosong." },
  { step: 3, title: "8 parameter + Si kuadran", note: "Sigma, Ha, Pa, Tr, Ti, Tp, Sa%, DiB%, dan kuadran Si dihitung server-side dari data mentah." },
  { step: 4, title: "Validasi sumber", note: "Total divalidasi terhadap sumber (bilangan 400/500) — status VALID / WARNING / INCOMPLETE / MISMATCH." },
  { step: 5, title: "Laporan deskriptif", note: "25 bagian: cover, ringkasan eksekutif, KPI, tabel interval, kurva, konsistensi/fluktuasi/daya tahan, dan interpretasi asesor." },
];

const reportParts = [
  "Cover & data peserta",
  "Ringkasan eksekutif",
  "KPI utama (Sigma, Ha, Sa%, DiB%)",
  "Tabel 20 interval",
  "Kurva kerja (Pauligram) & fluktuasi",
  "Konsistensi, fluktuasi, daya tahan",
  "Interpretasi kualitatif asesor",
];

function SectionHeader({
  icon: Icon,
  eyebrow,
  title,
  badge,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  badge?: string;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
      <div>
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600">
          <Icon className="h-3.5 w-3.5" />
          {eyebrow}
        </div>
        <h2 className="mt-1 text-xl font-bold text-slate-900">{title}</h2>
      </div>
      {badge && (
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">{badge}</span>
      )}
    </div>
  );
}

function PauliMockup() {
  const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3"];
  return (
    <div className="relative">
      <div className="absolute -inset-4 -z-10 rounded-3xl bg-emerald-400/20 blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
        <div className="flex items-center justify-between rounded-t-2xl bg-slate-900 px-4 py-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Tes Pauli</div>
            <div className="text-sm font-bold text-white">Continuous Performance</div>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-400/40">
            Interval 4/20
          </span>
        </div>
        <div className="p-4">
          <div className="rounded-2xl bg-slate-50 p-4 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Hitung & tulis satuan</div>
            <div className="mt-1 text-3xl font-extrabold tracking-wider text-slate-900">
              4 <span className="text-emerald-600">+</span> 8 <span className="mx-1 text-slate-300">=</span> <span className="inline-block w-9 rounded-lg bg-emerald-100 text-center text-emerald-700">2</span>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {keys.map((k) => (
              <span key={k} className="flex h-10 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-700 ring-1 ring-slate-200">{k}</span>
            ))}
            <span className="flex h-10 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white">0</span>
            <span className="flex h-10 items-center justify-center rounded-lg bg-amber-100 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">⌫</span>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {[
              { k: "P", v: "1.245", c: "bg-emerald-50 text-emerald-700" },
              { k: "S", v: "18", c: "bg-rose-50 text-rose-700" },
              { k: "DiB", v: "23", c: "bg-amber-50 text-amber-700" },
              { k: "Σ", v: "1.245", c: "bg-slate-900 text-white" },
            ].map((s) => (
              <div key={s.k} className={`rounded-lg px-2 py-1.5 text-center ${s.c}`}>
                <div className="text-[9px] font-bold opacity-70">{s.k}</div>
                <div className="text-xs font-extrabold">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1.5 border-t border-slate-100 px-4 py-2.5">
          <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[9px] font-bold text-white">KURVA</span>
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500">FLUKTUASI</span>
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500">DAYA TAHAN</span>
          <span className="ml-auto rounded-md bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-700 ring-1 ring-amber-200">DESCRIPTIVE</span>
        </div>
      </div>
    </div>
  );
}

function StatBand() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {[
        { icon: Timer, title: "60 Menit", text: "20 interval × 3 menit" },
        { icon: ChevronsRight, title: "Auto Next", text: "Tulis satuan, otomatis lanjut" },
        { icon: CloudUpload, title: "Tersimpan Otomatis", text: "Interval & koreksi dicatat tanpa hilang" },
      ].map((s) => (
        <div key={s.title} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <s.icon className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-bold text-slate-800">{s.title}</div>
            <div className="text-xs text-slate-500">{s.text}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PauliSummary({ loggedIn, plan, trial, isDemo }: PauliSummaryProps) {
  const isFree = trial || plan === "FREE";
  const isPremium = loggedIn && !isFree;
  const startHref = loggedIn ? "/assessment/pauli/session" : "/login";
  const startLabel = loggedIn ? "Mulai Tes Pauli" : "Login untuk Mulai";

  return (
    <div className="mx-auto mt-2 w-full max-w-6xl">
      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-6 text-white shadow-xl sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-200 ring-1 ring-white/15">
              <BadgeCheck className="h-3.5 w-3.5" />
              Kecepatan, ketelitian & daya tahan kerja
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              Tes Pauli Online — Kecepatan &amp; Ketelitian
            </h1>
            <p className="mt-2 text-sm font-semibold text-emerald-300">
              Pauli — Continuous Performance (Arbeitskurve)
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">
              Uji <b className="text-white">kecepatan, ketelitian, konsistensi, dan daya tahan</b> lewat operasi
              penjumlahan berurutan. Coret: 20 interval × 3 menit dalam satu sesi, keypad besar, dan{" "}
              <b className="text-white">auto-submit</b> — hasil dihitung server-side dalam
              <b className="text-white"> 25 bagian laporan</b>.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {heroStats.map((s) => (
                <div key={s.label} className="rounded-2xl bg-white/10 px-3 py-3 text-center ring-1 ring-white/15">
                  <div className="text-2xl font-extrabold leading-none">{s.num}</div>
                  <div className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-300">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-full bg-emerald-500 text-white hover:bg-emerald-400">
                <Link href={startHref}>
                  {startLabel} <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20">
                <a href="#cara-kerja">Pelajari Lebih Lanjut</a>
              </Button>
            </div>

            {isDemo && (
              <p className="mt-4 rounded-xl bg-white/10 px-3 py-2 text-xs leading-relaxed text-slate-200 ring-1 ring-white/10">
                <Activity className="mr-1 inline h-3 w-3 text-emerald-300" />
                Mode demo aktif (dev). Gunakan akun demo untuk sesi terbatas <b className="text-white">15 menit (5 interval)</b> dan preview laporan.
              </p>
            )}
            {isFree && loggedIn && (
              <p className="mt-4 rounded-xl bg-white/10 px-3 py-2 text-xs leading-relaxed text-slate-200 ring-1 ring-white/10">
                <Lock className="mr-1 inline h-3 w-3 text-emerald-300" />
                Akun FREE dapat mengerjakan tes, tetapi <b className="text-white">laporan lengkap (kurva & interpretasi) terkunci</b>.
                <Link href="/pricing" className="mx-1 underline">Upgrade ke PRO</Link> untuk membuka laporan.
              </p>
            )}
            {isPremium && (
              <p className="mt-4 flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs text-slate-200 ring-1 ring-white/10">
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-300" />
                Plan Anda menyediakan laporan 25 bagian dengan kurva, fluktuasi, dan daya tahan.
              </p>
            )}
            {!loggedIn && !isDemo && (
              <p className="mt-4 text-xs text-slate-300">
                Butuh akun untuk mengerjakan dan melihat laporan.{" "}
                <Link href="/register" className="underline">Daftar akun</Link> atau{" "}
                <Link href="/login" className="underline">login</Link> untuk memulai.
              </p>
            )}
          </div>
          <PauliMockup />
        </div>
      </section>

      {/* ===== STAT BAND ===== */}
      <div className="mt-8">
        <StatBand />
      </div>

      {/* ===== APA ITU PAULI ===== */}
      <section id="cara-kerja" className="mt-12 scroll-mt-24">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <SectionHeader icon={BookOpen} eyebrow="Tentang Instrumen" title="Apa itu Tes Pauli?" />
            <p className="text-sm leading-relaxed text-slate-600">
              Tes Pauli (turunannya dari tes Kraepelin) mengukur <b>kemampuan kerja secara kontinu</b> — kecepatan,
              ketelitian, ketahanan, dan konsistensi performa sepanjang waktu. Peserta menjumlahkan dua angka berurutan
              dan menulis angka satuan hasilnya; <b>kurva kerja (Arbeitskurve)</b> yang terbentuk dari 20 interval
              dibaca sebagai ritme, fluktuasi, dan daya tahan kerja.
            </p>
            <div className="mt-5 space-y-3">
              {advantages.map((a) => (
                <div key={a.title} className="flex gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <div>
                    <div className="text-sm font-semibold text-slate-800">{a.title}</div>
                    <div className="text-xs leading-relaxed text-slate-500">{a.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {deepDiveStats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm">
                <div className="text-3xl font-extrabold text-emerald-600">{s.num}</div>
                <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{s.label}</div>
              </div>
            ))}
            <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-sm sm:col-span-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Fingerprint className="h-4 w-4" /> Norma Terpisah, Bukan Diagnosis
              </div>
              <p className="mt-1 text-xs leading-relaxed text-emerald-50">
                Tanpa norma resmi yang disetujui, laporan bersifat <b>deskriptif (DESCRIPTIVE_ONLY)</b> — skor tidak
                digunakan sebagai diagnosa maupun keputusan kerja tunggal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CARA MENGERJAKAN ===== */}
      <section className="mt-12">
        <SectionHeader
          icon={Sparkles}
          eyebrow="Mengapa"
          title="Cara Mengerjakan & Yang Diukur"
          badge="fakta aplikasi, bukan klaim promotif"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {howCards.map((c) => (
            <Card key={c.title} className="border-slate-100 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${c.tile}`}>
                    <c.icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                    {c.chip}
                  </span>
                </div>
                <div className="mt-3 text-base font-bold text-slate-800">{c.title}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{c.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ===== 8 PARAMETER (dropdown) ===== */}
      <section className="mt-12">
        <SectionHeader icon={Table} eyebrow="Konstruk" title="8 Parameter Utama + Si Kuadran" badge="dropdown — hemat ruang" />
        <details className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-gradient-to-r from-emerald-600 to-teal-700 px-5 py-4 text-white">
            <div>
              <div className="text-sm font-bold">Parameter Pauli & Kategori</div>
              <div className="mt-0.5 text-xs text-emerald-100">Kode • Arti • Batas kategori dari panduan terpadu</div>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 transition-transform group-open:rotate-180">
              <ChevronDown className="h-5 w-5" />
            </span>
          </summary>
          <div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3">Kode</th>
                    <th className="px-4 py-3">Parameter</th>
                    <th className="px-4 py-3">Arti Ringkas</th>
                    <th className="px-4 py-3">Kategori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {params.map((p) => (
                    <tr key={p.code} className="hover:bg-emerald-50/40">
                      <td className="px-4 py-2.5">
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">{p.code}</span>
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-800">{p.name}</td>
                      <td className="px-4 py-2.5 text-xs leading-relaxed text-slate-500">{p.ringkas}</td>
                      <td className="px-4 py-2.5 text-xs leading-relaxed text-slate-500">{p.kategori}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-1 border-t border-slate-100 bg-slate-50/60 p-4 text-xs leading-relaxed text-slate-600">
              <p>• Kategori mengikuti <b>panduan terpadu</b> (peserta Indonesia); sumber resmi tetap menjadi rujukan utama.</p>
              <p>• Jika <b>interval kosong</b> atau data tidak lengkap, performa diberi <b>null</b> — tidak di-nol-kan.</p>
              <p>• Interpretasi skor tinggi/rendah memerlukan konteks dan kewenangan profesional.</p>
            </div>
          </div>
        </details>
      </section>

      {/* ===== ALUR + LAPORAN ===== */}
      <section className="mt-12">
        <SectionHeader icon={Route} eyebrow="Proses" title="Alur Skoring & Validasi" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-slate-100 shadow-sm">
            <CardContent className="space-y-3 p-6">
              {pipeline.map((p, i) => (
                <div key={p.step} className="relative flex gap-3">
                  {i < pipeline.length - 1 && <span className="absolute left-[13px] top-8 h-full w-px bg-emerald-200" />}
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">{p.step}</span>
                  <div>
                    <div className="text-sm font-semibold text-slate-800">{p.title}</div>
                    <p className="text-xs leading-relaxed text-slate-500">{p.note}</p>
                  </div>
                </div>
              ))}
              <div className="rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-800">
                Aturan kunci: <b>raw tidak pernah dihapus</b> — setiap kelulusan dihitung ulang dari data interval mentah sehingga reproducible & dapat diaudit.
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-100 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <AreaChart className="h-4 w-4 text-emerald-600" /> Format Laporan (25 Bagian)
              </div>
              <p className="mt-2 mb-3 text-xs text-slate-500">Dari cover hingga interpretasi — seluruh bagian terstruktur dan dapat diaudit.</p>
              <ul className="space-y-2">
                {reportParts.map((r) => (
                  <li key={r} className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-white px-3 py-2 text-xs font-medium text-slate-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    {r}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-amber-700">Bagian interpretasi disusun sebagai bahan — keputusan akhir tetap pada psikolog/asesor berwenang.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ===== CTA BAND TENGAH ===== */}
      <section className="mt-12 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-6 text-center text-white">
        <div className="text-lg font-bold">Siap Mengukur Kecepatan Kerja Anda?</div>
        <p className="mx-auto mt-1 max-w-2xl text-xs text-emerald-100">
          Kerjakan 60 menit penjumlahan berurutan dengan fokus. Sistem merekam tiap interval dan menyiapkan laporan
          deskriptif untuk tenant yang berhak.
        </p>
        <div className="mt-4">
          <Button asChild size="lg" className="rounded-full bg-white text-emerald-700 hover:bg-emerald-50">
            <Link href={startHref}>{startLabel} <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>

      {/* ===== CTA PENUTUP ===== */}
      <section className="relative mt-12 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-6 text-center text-white shadow-xl sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="relative">
          <div className="text-2xl font-extrabold">Mulai Asesmen, Lihat Kurva Kerja Anda</div>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-300">
            Satu sesi 60 menit, 20 interval. Sistem menghitung 8 parameter, menyusun kurva, dan menyiapkan laporan
            untuk tenant yang berhak.
          </p>
          <div className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {heroStats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/10 px-3 py-3 text-center ring-1 ring-white/15">
                <div className="text-xl font-extrabold leading-none">{s.num}</div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-300">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-full bg-emerald-500 text-white hover:bg-emerald-400">
              <Link href={startHref}>{startLabel} <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20">
              <Link href="/assessment">Kembali ke Katalog</Link>
            </Button>
          </div>
          {isFree && loggedIn && (
            <p className="mt-4 text-xs text-slate-300">
              <Lock className="mr-1 inline h-3 w-3 text-emerald-300" /> Laporan lengkap (kurva & interpretasi) terkunci untuk FREE —{" "}
              <Link href="/pricing" className="underline">Upgrade ke PRO</Link>.
            </p>
          )}
        </div>
      </section>

      {/* ===== STATUS & DISCLAIMER ===== */}
      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900">
        <div className="flex items-center gap-2 font-bold"><AlertTriangle className="h-4 w-4 text-amber-600" /> Status & Disclaimer</div>
        <ul className="mt-2 list-inside list-disc space-y-1 text-xs leading-relaxed">
          <li>Halaman ini <b>sedang dalam pengembangan</b> (DRAFT). Konten resmi, kunci, dan norma memerlukan validasi psikolog/instrument owner sebelum produksi.</li>
          <li>Skor online <b>bukan diagnosis</b> dan <b>bukan dasar keputusan klinis maupun keputusan kerja tunggal</b>. Konsultasikan hasil kepada psikolog berlisensi.</li>
          <li>Data mentah (interval, koreksi, waktu) tersimpan server-side dan <b>tidak pernah dihapus</b> — reproducible & dapat diaudit.</li>
          <li><b>DESCRIPTIVE_ONLY</b>: tanpa norma yang disetujui, laporan hanya bersifat deskriptif, bukan penilaian mutlak.</li>
        </ul>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/60 p-3 text-xs text-slate-600">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          Interpretasi harus bernuansa profesional dan memerlukan pengawasan manusia yang berkualifikasi — bukan teks hasil AI tanpa persetujuan konten.
        </div>
      </div>
    </div>
  );
}