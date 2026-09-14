import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Clock3,
  CloudUpload,
  Eye,
  Fingerprint,
  Languages,
  Layers,
  Lightbulb,
  Lock,
  MemoryStick,
  Route,
  Scale,
  Scaling,
  ShieldCheck,
  Sparkles,
  Table,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export type IstAmthauerSummaryProps = {
  slug: string;
  loggedIn: boolean;
  plan: "FREE" | "PRO" | "ENTERPRISE" | null;
  trial: boolean;
};

const groups = [
  { code: "SE", sub: "Satzergänzung", nama: "Melengkapi kalimat", items: 20, tipe: "Verbal • Pilihan ganda", focus: "Pembentukan keputusan praktis, pemahaman realitas, berpikir praktis" },
  { code: "WA", sub: "Wortwahl", nama: "Pemilihan kata", items: 20, tipe: "Verbal • Pilihan ganda", focus: "Daya bahasa, sensitivitas linguistik, diferensiasi konsep" },
  { code: "AN", sub: "Analogien", nama: "Analogi verbal", items: 20, tipe: "Verbal • Pilihan ganda", focus: "Fleksibilitas berpikir, logika analogi, penggabungan ide" },
  { code: "GE", sub: "Gemeinsamkeiten", nama: "Persamaan konsep", items: 16, tipe: "Verbal • Isian teks (0/1/2)", focus: "Abstraksi verbal, pembentukan konsep, berpikir analitis-logis" },
  { code: "RA", sub: "Rechenaufgaben", nama: "Aritmetika", items: 20, tipe: "Numerik • Pilihan ganda", focus: "Berpikir matematis praktis, problem kuantitatif sehari-hari" },
  { code: "ZR", sub: "Zahlenreihen", nama: "Deret angka", items: 20, tipe: "Numerik • Pilihan ganda", focus: "Penalaran numerik induktif, logika pola & deret" },
  { code: "FA", sub: "Figurenauswahl", nama: "Pemilihan gambar", items: 20, tipe: "Figural • Gambar", focus: "Visualisasi konstruktif, pengolahan bentuk, sintesis objek" },
  { code: "WU", sub: "Würfelaufgaben", nama: "Tugas kubus", items: 20, tipe: "Spasial • Gambar 3D", focus: "Rotasi mental, visualisasi spasial, penalaran 3D" },
  { code: "ME", sub: "Merkaufgaben", nama: "Mengingat (memori)", items: 20, tipe: "Memori • Fase hafalan → tes", focus: "Memori jangka pendek, retensi, konsentrasi di bawah tekanan" },
];

const clusters = [
  { icon: Languages, name: "Verbal", code: "SE + WA + AN + GE", note: "Bahasa, penalaran konseptual & praktis", subs: ["SE", "WA", "AN", "GE"], tile: "bg-blue-50 text-blue-600 ring-blue-100" },
  { icon: Calculator, name: "Numerikal", code: "RA + ZR", note: "Matematika praktis & pola deret angka", subs: ["RA", "ZR"], tile: "bg-amber-50 text-amber-600 ring-amber-100" },
  { icon: Eye, name: "Figural / Spasial", code: "FA + WU", note: "Visualisasi bentuk, sintesis objek & rotasi mental 3D", subs: ["FA", "WU"], tile: "bg-violet-50 text-violet-600 ring-violet-100" },
  { icon: MemoryStick, name: "Memori", code: "ME", note: "Daya ingat jangka pendek & konsentrasi", subs: ["ME"], tile: "bg-rose-50 text-rose-600 ring-rose-100" },
];

const pipeline = [
  { step: 1, title: "Jawaban item", note: "Disimpan server-side, tidak pernah diekspos ke browser (termasuk kunci jawaban)." },
  { step: 2, title: "Skor mentah per subtes", note: "Benar = 1, salah/kosong = 0. GE memakai rubrik semantik 0/1/2. Maksimum 192 dari 176 item." },
  { step: 3, title: "Norm resmi → skor terboboti", note: "Raw tidak pernah diubah langsung menjadi IQ; wajib memakai tabel norma resmi yang disetujui." },
  { step: 4, title: "Profil & analisis antar-subtes", note: "Agregasi verbal, numerikal, figural-spasial, memori; bandingkan pasangan subtes dan pola M/W." },
  { step: 5, title: "Total → IQ & klasifikasi", note: "Total skor terboboti dikonversi lewat tabel IQ resmi. Tanpa norma yang disetujui, IQ tidak dikeluarkan." },
];

const iqBands = [
  { range: "> 130", label: "Very Superior" },
  { range: "120 – 129", label: "Superior" },
  { range: "110 – 119", label: "Above Average" },
  { range: "90 – 109", label: "Average / Normal" },
  { range: "80 – 89", label: "Below Average" },
  { range: "< 80", label: "Belum didefinisikan dalam kerangka yang tersedia" },
];

const comparisons = [
  { pair: "SE vs GE", practical: "SE lebih tinggi → kecenderungan verbal praktis/konkret", conceptual: "GE lebih tinggi → kecenderungan verbal konseptual/abstrak", balanced: "Seimbang → pengolahan verbal relatif seimbang" },
  { pair: "RA vs ZR", practical: "RA lebih tinggi → kecenderungan numerik praktis", conceptual: "ZR lebih tinggi → kecenderungan induktif/pola", balanced: "Seimbang → penalaran numerik relatif seimbang" },
  { pair: "FA vs WU", practical: "FA lebih tinggi → kecenderungan figural konstruktif", conceptual: "WU lebih tinggi → kecenderungan spasial/rotasi 3D", balanced: "Seimbang → pengolahan visual-relatif seimbang" },
];

const heroStats = [
  { num: "176", label: "Item" },
  { num: "9", label: "Subtes" },
  { num: "±72", label: "Menit" },
  { num: "192", label: "Skor Maks" },
];

const deepDiveStats = [
  { num: "9", label: "Subtes" },
  { num: "176", label: "Item" },
  { num: "192", label: "Skor Maks" },
  { num: "±72", label: "Menit" },
];

const advantages = [
  { title: "9 subtes terukur", text: "Verbal, numerikal, figural-spasial, dan memori dalam satu instrumen psikometrik klasik." },
  { title: "GE dinilai 0/1/2", text: "Rubrik semantik membuat skor maksimum 192 dari 176 item — bukan sekadar pencocokan string." },
  { title: "Norma resmi → IQ", text: "Raw score tidak pernah diubah langsung menjadi IQ; wajib melalui tabel norma yang disetujui." },
  { title: "Profil M/W & antar-subtes", text: "Membandingkan pasangan subtes (SE–GE, RA–ZR, FA–WU) dan pola teoritis-konseptual vs praktis-aplikatif." },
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

function InfographicCard() {
  return (
    <div className="relative">
      <div className="absolute -inset-4 -z-10 rounded-3xl bg-emerald-400/20 blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
        <div className="flex items-center justify-between rounded-t-2xl bg-slate-900 px-4 py-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Infografis IST</div>
            <div className="text-sm font-bold text-white">Profil 9 Subtes • 4 Dimensi</div>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-400/40">
            DRAFT
          </span>
        </div>
        <a href="/images/ist-infographic-1832.webp" target="_blank" rel="noopener noreferrer" aria-label="Buka infografis Panduan Lengkap Tes Inteligensi IST di tab baru" className="group block">
          <div className="relative aspect-video w-full overflow-hidden bg-slate-50">
            <Image
              src="/images/ist-infographic-1832.webp"
              alt="Infografis Panduan Lengkap Tes Inteligensi IST — 9 subtes, dimensi, skoring, dan interpretasi"
              fill
              sizes="(min-width: 1280px) 1152px, 100vw"
              className="object-contain transition group-hover:opacity-95"
            />
          </div>
        </a>
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 px-4 py-2.5">
          {["VERBAL", "NUMERIK", "FIGURAL", "MEMORI"].map((d) => (
            <span key={d} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-600">{d}</span>
          ))}
          <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[9px] font-bold text-white">IQ</span>
        </div>
      </div>
    </div>
  );
}

function StatBand() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {[
        { icon: Scaling, title: "Skala IQ 100 / SD 10", text: "Rerata 100, simpangan baku 10" },
        { icon: CloudUpload, title: "Server-side Scoring", text: "Kunci & norma tidak pernah dikirim ke browser" },
        { icon: Clock3, title: "±72 Menit", text: "Satu sesi berurutan 9 subtes" },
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

export function IstAmthauerSummary({ slug, loggedIn, plan, trial }: IstAmthauerSummaryProps) {
  const isFree = trial || plan === "FREE";
  const isPremium = loggedIn && !isFree;
  const startHref = loggedIn ? `/assessment/${slug}/consent` : "/login";
  const startLabel = loggedIn ? "Mulai Tes IST" : "Login untuk Mulai";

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
              Instrumen klasik untuk seleksi & penempatan
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              Tes Inteligensi IST Amthauer Online
            </h1>
            <p className="mt-2 text-sm font-semibold text-emerald-300">
              Intelligenz-Struktur-Test — Intelligence
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">
              Instrumen klasik <b className="text-white">Rudolf Amthauer (1953, adaptasi UNPAD 1971)</b> untuk mengukur
              struktur inteligensi melalui <b className="text-white">9 subtes</b>: verbal, numerikal, figural-spasial, dan
              memori — dengan output <b className="text-white">skala IQ 100 / SD 10</b> berbasis norma resmi.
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
                <a href="#tentang-ist">Pelajari Lebih Lanjut</a>
              </Button>
            </div>

            {isFree && loggedIn && (
              <p className="mt-4 rounded-xl bg-white/10 px-3 py-2 text-xs leading-relaxed text-slate-200 ring-1 ring-white/10">
                <Lock className="mr-1 inline h-3 w-3 text-emerald-300" />
                Akun FREE dapat mengerjakan 176 item, tetapi <b className="text-white">profil IQ dan laporan terkunci</b>.
                <Link href="/pricing" className="mx-1 underline">Upgrade ke PRO</Link> untuk membuka laporan.
              </p>
            )}
            {isPremium && (
              <p className="mt-4 flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs text-slate-200 ring-1 ring-white/10">
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-300" />
                Plan Anda menyediakan profil 9 subtes, 4 dimensi, pola M/W, dan IQ saat norma resmi disetujui.
              </p>
            )}
            {!loggedIn && (
              <p className="mt-4 text-xs text-slate-300">
                Butuh akun untuk mengerjakan dan melihat laporan.{" "}
                <Link href="/register" className="underline">Daftar akun</Link> atau{" "}
                <Link href="/login" className="underline">login</Link> untuk memulai.
              </p>
            )}
          </div>
          <InfographicCard />
        </div>
      </section>

      {/* ===== STAT BAND ===== */}
      <div className="mt-8">
        <StatBand />
      </div>

      {/* ===== APA ITU IST ===== */}
      <section id="tentang-ist" className="mt-12 scroll-mt-24">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <SectionHeader icon={BookOpen} eyebrow="Tentang Instrumen" title="Apa itu IST Amthauer?" />
            <p className="text-sm leading-relaxed text-slate-600">
              Intelligenz-Struktur-Test (IST) mengukur <b>struktur inteligensi</b> melalui sembilan subtes yang dikelompokkan
              ke dalam dimensi verbal, numerikal, figural-spasial, dan memori. Skor antar-subtes dibandingkan untuk
              menangkap <b>pola kecenderungan</b> — teoritis-konseptual (M) versus praktis-aplikatif (W) — dan hasil akhir
              dikonversi ke skala IQ berbasis norma resmi.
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
                <Fingerprint className="h-4 w-4" /> IQ Tidak Diekspos Tanpa Norma
              </div>
              <p className="mt-1 text-xs leading-relaxed text-emerald-50">
                Raw score <b>tidak pernah diubah langsung menjadi IQ</b>. Klasifikasi hanya dirilis melalui tabel konversi
                norma resmi yang disetujui psikolog/instrument owner.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== EMPAT DIMENSI LAPORAN ===== */}
      <section className="mt-12">
        <SectionHeader icon={Layers} eyebrow="Dimensi" title="Empat Dimensi Laporan" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {clusters.map((c) => (
            <Card key={c.name} className="border-slate-100 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-2">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${c.tile}`}>
                    <c.icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-bold text-slate-800">{c.name}</span>
                </div>
                <div className="mt-3 font-mono text-[11px] font-bold text-teal-700">{c.code}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{c.note}</p>
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {c.subs.map((s) => (
                    <span key={s} className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">{s}</span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ===== STRUKTUR 9 SUBTES (dropdown) ===== */}
      <section className="mt-12">
        <SectionHeader icon={Table} eyebrow="Struktur" title="Struktur 9 Subtes IST" badge="dropdown — hemat ruang" />
        <details className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-gradient-to-r from-emerald-600 to-teal-700 px-5 py-4 text-white">
            <div>
              <div className="text-sm font-bold">9 Subtes & Fokus Pengukuran</div>
              <div className="mt-0.5 text-xs text-emerald-100">Kode • Subtes • Item • Tipe • Fokus</div>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 transition-transform group-open:rotate-180">
              <ChevronDown className="h-5 w-5" />
            </span>
          </summary>
          <div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3">Kode</th>
                    <th className="px-4 py-3">Subtes</th>
                    <th className="px-4 py-3">Nama Indonesia</th>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Tipe</th>
                    <th className="px-4 py-3">Fokus Pengukuran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {groups.map((g) => (
                    <tr key={g.code} className="hover:bg-emerald-50/40">
                      <td className="px-4 py-2.5">
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">{g.code}</span>
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-800">{g.sub}</td>
                      <td className="px-4 py-2.5 text-slate-600">{g.nama}</td>
                      <td className="px-4 py-2.5 font-mono text-xs font-bold text-slate-700">{g.items}</td>
                      <td className="px-4 py-2.5 text-xs text-slate-500">{g.tipe}</td>
                      <td className="px-4 py-2.5 text-xs leading-relaxed text-slate-500">{g.focus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-1 border-t border-slate-100 bg-slate-50/60 p-4 text-xs leading-relaxed text-slate-600">
              <p>• <b>176 = jumlah item</b>, sedangkan <b>skor maksimum = 192</b> karena GE dinilai 0/1/2 (rubrik semantik, bukan pencocokan string).</p>
              <p>• FA (117–136) dan WU (137–156) memakai stimulus gambar — tidak dapat disajikan text-only; aset visual wajib diverifikasi terhadap versi sumber.</p>
              <p>• ME (157–176) diawali fase hafalan (memorization) selama 180 detik sebelum fase tes; materi hafalan tidak boleh tampil kembali saat mengerjakan.</p>
            </div>
          </div>
        </details>
      </section>

      {/* ===== ALUR SKORING + KLASIFIKASI IQ ===== */}
      <section className="mt-12">
        <SectionHeader icon={Route} eyebrow="Proses" title="Alur Skoring & Interpretasi" />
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
                Aturan kunci: <b>IQ tidak pernah dihitung langsung dari skor mentah</b>, dan hasil tanpa norma resmi yang disetujui hanya berstatus raw score.
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-100 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <Scale className="h-4 w-4 text-emerald-600" /> Klasifikasi IQ
              </div>
              <p className="mt-2 mb-3 text-xs text-slate-500">Skala inteligensi rata-rata 100, simpangan baku 10. Klasifikasi diterapkan dari skor terboboti lewat tabel konversi resmi.</p>
              <div className="space-y-2">
                {iqBands.map((b) => (
                  <div key={b.range} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-white px-3 py-2">
                    <span className="font-mono text-xs font-bold text-emerald-700">{b.range}</span>
                    <span className="text-xs font-medium text-slate-600">{b.label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-amber-700">Label di bawah 80 sengaja tidak diinvensi — harus didefinisikan oleh manual/norma resmi.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ===== POLA KECENDERUNGAN ===== */}
      <section className="mt-12">
        <SectionHeader icon={Sparkles} eyebrow="Interpretasi" title="Dua Pola Kecenderungan & Analisis Antar-Subtes" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-teal-100 bg-teal-50/50 p-4">
            <div className="flex items-center gap-2"><Lightbulb className="h-4 w-4 text-teal-600" /><span className="text-sm font-bold text-teal-900">M — Teoretis / Konseptual</span></div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">Cenderung kuat pada <b className="font-mono text-teal-700">GE / ZR / WU</b>. Abstrak, teoretis, logis, analitis. Contoh konteks: akademik/riset, perencanaan strategis, kerja ilmiah.</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
            <div className="flex items-center gap-2"><Wrench className="h-4 w-4 text-emerald-600" /><span className="text-sm font-bold text-emerald-900">W — Praktis / Aplikatif</span></div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">Cenderung kuat pada <b className="font-mono text-emerald-700">SE / RA / FA</b>. Praktis, konkret, fungsional, pemecahan masalah. Contoh konteks: operasional, kerja teknis, manajemen taktis, kewirausahaan.</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm lg:col-span-2">
            <div className="text-xs font-bold tracking-wide text-slate-700">Perbandingan Antar-Subtes</div>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {comparisons.map((c) => (
                <div key={c.pair} className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
                  <div className="font-mono text-xs font-bold text-emerald-700">{c.pair}</div>
                  <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs leading-relaxed text-slate-600">
                    <li>{c.practical}</li>
                    <li>{c.conceptual}</li>
                    <li>{c.balanced}</li>
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== INFOGRAFIS ===== */}
      <section className="mt-12">
        <SectionHeader icon={BarChart3} eyebrow="Edukasi" title="Infografis — Panduan Lengkap Tes Inteligensi IST" />
        <Card className="border-slate-100 shadow-sm">
          <CardContent className="p-6">
            <a href="/images/ist-infographic-1832.webp" target="_blank" rel="noopener noreferrer" aria-label="Buka infografis Panduan Lengkap Tes Inteligensi IST di tab baru" className="group block">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-50 ring-1 ring-slate-100">
                <Image
                  src="/images/ist-infographic-1832.webp"
                  alt="Infografis Panduan Lengkap Tes Inteligensi IST — 9 subtes, dimensi, skoring, dan interpretasi"
                  fill
                  sizes="(min-width: 1280px) 1152px, 100vw"
                  className="object-contain transition group-hover:opacity-95"
                />
              </div>
            </a>
            <p className="mt-3 text-xs text-slate-500">Gambar dioptimasi agar cepat dimuat (WebP responsif) dan mempertahankan rasio 16:9 tanpa menggeser tata letak. Klik gambar untuk melihat ukuran penuh di tab baru.</p>
          </CardContent>
        </Card>
      </section>

      {/* ===== CTA BAND TENGAH ===== */}
      <section className="mt-12 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-6 text-center text-white">
        <div className="text-lg font-bold">Siap untuk Asesmen Inteligensi Profesional?</div>
        <p className="mx-auto mt-1 max-w-2xl text-xs text-emerald-100">
          Kerjakan 9 subtes dengan fokus dan tanpa terlewat. Sistem memproses skor, agregasi dimensi, dan menyiapkan
          laporan untuk tenant yang berhak — IQ hanya dirilis setelah norma resmi disetujui.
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
          <div className="text-2xl font-extrabold">Siap Mengukur Struktur Inteligensi Anda?</div>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-300">
            Kerjakan 176 item dalam 9 subtes dengan jujur dan tanpa terlewat. Setelah submit, sistem memproses skor,
            agregasi dimensi, dan menyiapkan laporan untuk tenant yang berhak.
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
              <Lock className="mr-1 inline h-3 w-3 text-emerald-300" /> Laporan lengkap (profil & IQ) terkunci untuk FREE —{" "}
              <Link href="/pricing" className="underline">Upgrade ke PRO</Link>.
            </p>
          )}
        </div>
      </section>

      {/* ===== STATUS & DISCLAIMER ===== */}
      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900">
        <div className="flex items-center gap-2 font-bold"><AlertTriangle className="h-4 w-4 text-amber-600" /> Status & Disclaimer</div>
        <ul className="mt-2 list-inside list-disc space-y-1 text-xs leading-relaxed">
          <li>Halaman ini <b>sedang dalam pengembangan</b> (DRAFT). Konten resmi, kunci jawaban, norma, dan tabel konversi IQ memerlukan validasi psikolog/instrument owner dan approval sebelum produksi.</li>
          <li>Skor online <b>bukan diagnosis</b> dan <b>bukan dasar keputusan klinis maupun keputusan kerja tunggal</b>. Konsultasikan hasil kepada psikolog berlisensi.</li>
          <li>Kunci dan norma tersimpan server-side; browser tidak pernah menerima data jawaban benar, rubrik, maupun tabel norma.</li>
          <li>Karena membutuhkan persetujuan psikometrik (REVIEW_REQUIRED / APPROVED_REQUIRED), hasil IQ hanya dirilis setelah norma resmi disetujui.</li>
        </ul>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/60 p-3 text-xs text-slate-600">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          Skoring & interpretasi harus bernuansa profesional dan memerlukan pengawasan manusia yang berkualifikasi — bukan teks hasil AI tanpa persetujuan konten.
        </div>
      </div>
    </div>
  );
}