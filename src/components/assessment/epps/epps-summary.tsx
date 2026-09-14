import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  CloudUpload,
  FileCheck2,
  Fingerprint,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Layers,
  ListChecks,
  Lock,
  Microscope,
  Route,
  Scaling,
  ShieldCheck,
  Sparkles,
  Table,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EPPS_CONFIG } from "@/lib/assessment/epps/config";

export type EppsSummaryProps = {
  slug: string;
  loggedIn: boolean;
  plan: "FREE" | "PRO" | "ENTERPRISE" | null;
  trial: boolean;
  instructions?: string | null;
};

const defaultInstructions =
  "Tes EPPS terdiri dari 225 pasangan pernyataan. Untuk setiap pasangan, pilih pernyataan (A atau B) yang paling menggambarkan diri Anda saat ini — bukan yang menurut Anda paling ideal.\nTidak ada jawaban benar atau salah. Usahakan tidak ada pasangan yang terlewati — sistem menolak submit bila masih ada yang kosong.\nWaktu pengerjaan 40–60 menit (tidak mutlak). Progres tersimpan otomatis sehingga dapat dilanjutkan kapan saja.";

const defaultExamples = [
  { no: 1, A: "Saya suka berbicara tentang diri saya dengan orang lain", B: "Saya suka bekerja untuk suatu tujuan yang telah saya tentukan bagi diri saya" },
  { no: 2, A: "Saya bersusah hati, bila gagal dalam sesuatu.", B: "Saya merasa gugup bila harus bicara di depan orang banyak." },
];

const heroStats = [
  { num: "225", label: "Pasangan A/B" },
  { num: "15", label: "Kebutuhan" },
  { num: "40–60", label: "Menit" },
  { num: "8", label: "Halaman Laporan" },
];

const advantages = [
  { title: "Pilihan paksa (forced choice)", text: "225 pasangan pernyataan A/B — pilih satu yang paling menggambarkan diri Anda." },
  { title: "Tanpa benar / salah", text: "Mengukur kecenderungan kebutuhan, bukan nilai benar-salah." },
  { title: "Skor ipsatif", text: "Profil relatif dalam diri — bukan peringkat mutlak antarindividu." },
  { title: "Laporan terverifikasi", text: "Tiap PDF memuat reportId + hash sha256 + QR untuk verifikasi mandiri." },
];

const whyCards = [
  { icon: BookOpen, chip: "Server-side", title: "Skoring Terstandar", text: "Skor dihitung di server dari kunci & norma resmi; kunci tidak pernah dikirim ke browser.", tile: "bg-emerald-50 text-emerald-600 ring-emerald-100" },
  { icon: ListChecks, chip: "225 A/B", title: "Kelengkapan Terjamin", text: "Sistem menolak submit jika ada pasangan yang terlewat — tidak ada laporan setengah jadi.", tile: "bg-teal-50 text-teal-600 ring-teal-100" },
  { icon: Clock3, chip: "Auto Save", title: "Waktu Fleksibel", text: "Progres tersimpan otomatis; sesi dapat dilanjutkan kapan saja dari perangkat mana pun.", tile: "bg-amber-50 text-amber-600 ring-amber-100" },
  { icon: FileCheck2, chip: "PDF + QR", title: "Laporan Terverifikasi", text: "15 skala, grafik persentil, interpretasi kualitatif, dan PDF berkualitas cetak.", tile: "bg-sky-50 text-sky-600 ring-sky-100" },
  { icon: Fingerprint, chip: "Con < 10", title: "Pemeriksaan Validitas", text: "15 pasangan konsistensi; skor Con < 10 menandai validitas MERAGUKAN + watermark.", tile: "bg-violet-50 text-violet-600 ring-violet-100" },
  { icon: ShieldCheck, chip: "RBAC", title: "Keamanan & Akses", text: "Akses berbasis peran (peserta, organisasi, reviewer) dengan persetujuan dan tenant isolation.", tile: "bg-indigo-50 text-indigo-600 ring-indigo-100" },
];

const useCases = [
  { icon: Briefcase, tag: "Korporat", title: "Rekrutmen & Seleksi", text: "Profiling sebagai salah satu bahan pertimbangan seleksi dan penempatan, dipadukan dengan alat ukur lain.", tile: "bg-blue-50 text-blue-600 ring-blue-100" },
  { icon: Microscope, tag: "Klinis", title: "Psikolog & Biro", text: "Administrasi online, pantau kelengkapan & konsistensi. Interpretasi tetap kewenangan profesional.", tile: "bg-violet-50 text-violet-600 ring-violet-100" },
  { icon: GraduationCap, tag: "Pendidikan", title: "Institusi & Kelas", text: "Pelaksanaan klasikal/kelompok dengan laporan hasil yang terstruktur bagi tiap peserta.", tile: "bg-amber-50 text-amber-600 ring-amber-100" },
  { icon: Building2, tag: "Organisasi", title: "Pengembangan Tim", text: "Pemetaan preferensi relatif anggota untuk coaching dan pengembangan, sesuai konteks & persetujuan.", tile: "bg-emerald-50 text-emerald-600 ring-emerald-100" },
  { icon: FlaskConical, tag: "Riset", title: "Penelitian & Kajian", text: "Bahan kajian perbedaan preferensi dalam penelitian, dengan interpretasi kualitatif yang sesuai.", tile: "bg-sky-50 text-sky-600 ring-sky-100" },
  { icon: HeartHandshake, tag: "Konseling", title: "Eksplorasi Diri", text: "Pendampingan konseling dan pengembangan pribadi untuk memahami kebutuhan diri secara relatif.", tile: "bg-rose-50 text-rose-600 ring-rose-100" },
];

const deepDiveStats = [
  { num: "15", label: "Skala Kebutuhan" },
  { num: "225", label: "Item (Pasangan A/B)" },
  { num: "15", label: "Pasangan Cons" },
  { num: "8", label: "Halaman PDF" },
];

const deepDivePoints = [
  "Sistem membandingkan 15 pasangan item khusus untuk mendeteksi jawaban yang tidak konsisten.",
  "Raw score dihitung server-side dari kunci resmi; kunci dan norma tidak pernah dikirim ke browser.",
  "Skor dikonversi ke persentil memakai norma yang disetujui untuk versi instrumen.",
  "Tiap PDF membawa reportId + hash sha256 + QR sehingga laporan dapat diverifikasi tanpa login.",
];

const registerSteps = [
  { step: 1, t: "Login / Daftar Akun", d: "Buat atau masuk akun. Tenant FREE tetap dapat mengerjakan 225 soal." },
  { step: 2, t: "Pilih Tes EPPS", d: "Dari katalog, pilih Tes EPPS dan lanjut ke informasi tes serta consent." },
  { step: 3, t: "Persetujuan & Informasi", d: "Baca halaman Consent — tujuan, data yang dikumpulkan, dan hak peserta." },
  { step: 4, t: "Kerjakan & Terima Laporan", d: "Kerjakan 225 pasangan; skor diproses server-side dan laporan dirilis sesuai hak." },
];

const pipeline = [
  { step: 1, title: "Jawaban A/B per pasangan", note: "Pilih salah satu dari 225 pasangan. Jawaban tersimpan server-side; tidak ada pasangan yang boleh terlewati." },
  { step: 2, title: "Raw score per kebutuhan", note: "Dihitung server-side dari kunci skoring resmi. Kunci & norma tidak pernah dikirim ke browser." },
  { step: 3, title: "Konsistensi jawaban", note: "15 pasangan konsistensi dibandingkan. Skor Con < 10 membuat validitas berstatus MERAGUKAN." },
  { step: 4, title: "Persentil & norma", note: "Skor dikonversi ke persentil memakai norma yang disetujui untuk versi instrumen." },
  { step: 5, title: "Profil & laporan", note: "15 skala + interpretasi kualitatif + lembar jawaban. PDF dilengkapi hash sha256, reportId, dan QR verifikasi." },
];

const faqs = [
  { q: "Berapa jumlah soal EPPS?", a: "225 pasangan pernyataan (A/B). Setiap pasangan harus dijawab — sistem tidak mengizinkan submit jika ada yang terlewati." },
  { q: "Berapa lama waktu pengerjaan?", a: "Sumber instrumen menyebut 40–60 menit dan menekankan ketelitian serta kelengkapan. Batas waktu tidak mutlak." },
  { q: "Apakah ada jawaban benar atau salah?", a: "Tidak. Peserta memilih pernyataan yang paling menggambarkan dirinya saat ini, bukan jawaban yang dianggap paling ideal." },
  { q: "Apakah bisa dikerjakan melalui ponsel?", a: "Ya. Cukup browser modern di desktop, laptop, tablet, atau ponsel. Progres tersimpan dan dapat dilanjutkan." },
  { q: "Apa yang diukur oleh EPPS?", a: "Kecenderungan 15 kebutuhan/preferensi pribadi (mis. Achievement, Affiliation, Dominance, Nurturance). EPPS bukan tes IQ dan bukan diagnosis klinis." },
  { q: "Apa arti skor ipsatif?", a: "Skor EPPS bersifat ipsatif — membandingkan kebutuhan dalam diri Anda (profil relatif), bukan memeringkat mutlak antarindividu. Jangan menafsirkan satu skala secara terpisah." },
  { q: "Bagaimana konsistensi jawaban diperiksa?", a: "Sistem membandingkan 15 pasangan item konsisten. Jika skor Con < 10, validitas berstatus MERAGUKAN dan laporan menampilkan peringatan/watermark." },
  { q: "Apa yang terjadi jika koneksi terputus?", a: "Jawaban terus disimpan; sesi dapat dilanjutkan dari progres terakhir (autosave + heartbeat)." },
  { q: "Apa isi laporan?", a: "Ringkasan eksekutif, tabel skor 15 kebutuhan, grafik persentil, interpretasi kualitatif per skala, narasi, metodologi, dan lampiran lembar jawaban 225 item." },
  { q: "Bagaimana laporan diverifikasi?", a: "Tiap PDF memuat reportId + hash sha256 + QR. Hash dapat dicocokkan di halaman verifikasi laporan tanpa login." },
  { q: "Apakah akun FREE bisa mengerjakan EPPS?", a: "Bisa mengerjakan 225 soal, tetapi laporan lengkap (15 skala, persentil, interpretasi) dan PDF terkunci untuk tenant FREE. Upgrade ke PRO/ENTERPRISE untuk membukanya." },
  { q: "Siapa yang dapat melihat hasil saya?", a: "Hasil diakses berbasis peran: peserta, organisasi/asesor yang diberi akses, dan reviewer/psikolog berwenang. Jawaban tidak dikirim ke sistem analytics umum." },
];

const mockupBars = [72, 58, 83, 45, 66];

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

function ReportMockup() {
  return (
    <div className="relative">
      <div className="absolute -inset-4 -z-10 rounded-3xl bg-emerald-400/20 blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
        <div className="flex items-center justify-between rounded-t-2xl bg-slate-900 px-4 py-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Laporan EPPS</div>
            <div className="text-sm font-bold text-white">Profil 15 Kebutuhan</div>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-400/40">
            Terverifikasi
          </span>
        </div>
        <div className="space-y-3 p-4">
          {EPPS_CONFIG.scales.slice(0, 5).map((s, i) => (
            <div key={s.code} className="flex items-center gap-2">
              <span className="w-11 shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 text-center font-mono text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                {s.code}
              </span>
              <span className="w-20 truncate text-[11px] font-semibold text-slate-600">{s.name}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                  style={{ width: `${mockupBars[i]}%` }}
                />
              </div>
              <span className="w-8 text-right font-mono text-[10px] font-bold text-slate-500">{mockupBars[i]}</span>
            </div>
          ))}
          <div className="rounded-xl bg-amber-50 px-3 py-2 text-[10px] leading-relaxed text-amber-800">
            Con ≥ 10 — konsistensi terpenuhi
          </div>
        </div>
        <div className="flex items-center gap-1.5 border-t border-slate-100 px-4 py-2.5">
          <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[9px] font-bold text-white">PDF</span>
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] text-slate-500">sha256:9f4a…c21d</span>
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500">reportId</span>
          <div className="ml-auto grid h-8 w-8 shrink-0 grid-cols-4 gap-0.5 rounded border border-slate-200 p-0.5">
            {Array.from({ length: 16 }).map((_, i) => (
              <span key={i} className={[0, 3, 4, 5, 6, 7, 9, 10, 12, 15].includes(i) ? "bg-slate-900" : "bg-slate-100"} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBand() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {[
        { icon: Scaling, title: "Skor Ipsatif", text: "Profil relatif di dalam diri Anda" },
        { icon: CloudUpload, title: "Auto Save", text: "Lanjutkan kapan saja, dari perangkat apa pun" },
        { icon: Clock3, title: "40–60 Menit", text: "Batas waktu tidak mutlak" },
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

export function EppsSummary({ slug, loggedIn, plan, trial, instructions }: EppsSummaryProps) {
  const isFree = trial || plan === "FREE";
  const isPremium = loggedIn && !isFree;
  const startHref = loggedIn ? `/assessment/${slug}/consent` : "/login";
  const startLabel = loggedIn ? "Mulai Tes EPPS" : "Login untuk Mulai";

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
              Dipercaya peserta dari berbagai sektor
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              Tes Psikologi EPPS Online
            </h1>
            <p className="mt-2 text-sm font-semibold text-emerald-300">
              Edwards Personal Preference Schedule — Personality
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">
              Evaluasi kepribadian profesional berbasis <b className="text-white">pilihan paksa</b>:{" "}
              <b className="text-white">225 pasangan pernyataan</b> untuk menggambarkan kecenderungan{" "}
              <b className="text-white">15 kebutuhan pribadi</b> Anda saat ini. Hasil diproses server-side dan
              disajikan dalam laporan terverifikasi.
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
                <a href="#tentang-epps">Pelajari Lebih Lanjut</a>
              </Button>
            </div>

            {isFree && loggedIn && (
              <p className="mt-4 rounded-xl bg-white/10 px-3 py-2 text-xs leading-relaxed text-slate-200 ring-1 ring-white/10">
                <Lock className="mr-1 inline h-3 w-3 text-emerald-300" />
                Akun FREE dapat mengerjakan 225 soal, tetapi <b className="text-white">laporan lengkap (15 skala, persentil, interpretasi) terkunci</b>.
                <Link href="/pricing" className="mx-1 underline">Upgrade ke PRO</Link> untuk membuka laporan.
              </p>
            )}
            {isPremium && (
              <p className="mt-4 flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs text-slate-200 ring-1 ring-white/10">
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-300" />
                Plan Anda menyediakan laporan lengkap 8 halaman + PDF terverifikasi (hash sha256 + QR).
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
          <ReportMockup />
        </div>
      </section>

      {/* ===== INSTRUKSI (dropdown) ===== */}
      <section className="mt-12">
        <SectionHeader
          icon={ClipboardList}
          eyebrow="Panduan"
          title="Instruksi Tes EPPS"
          badge="dropdown profesional — hemat ruang"
        />
        <details className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-gradient-to-r from-emerald-600 to-teal-700 px-5 py-4 text-white">
            <div>
              <div className="text-sm font-bold">Instruksi Tes EPPS & Contoh Soal</div>
              <div className="mt-0.5 text-xs text-emerald-100">Cara menjawab 225 pasangan pernyataan A/B</div>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 transition-transform group-open:rotate-180">
              <ChevronDown className="h-5 w-5" />
            </span>
          </summary>
          <div className="space-y-4 p-5 sm:p-6">
            <div className="whitespace-pre-wrap rounded-xl bg-emerald-50/60 p-4 text-sm leading-relaxed text-slate-700">
              {instructions ?? defaultInstructions}
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-sm leading-relaxed text-green-700">
              <span className="font-semibold">Cara menjawab (seperti soal sesungguhnya):</span> Pilih <b>A</b> jika
              pernyataan A lebih mirip diri Anda, <b>B</b> jika B lebih mirip. Tetap pilih satu meski keduanya
              mirip/tidak mirip — pilih yang <i>lebih</i> mirip. Tidak ada benar/salah.
            </div>
            <div className="space-y-3">
              {defaultExamples.map((ex) => (
                <div key={ex.no} className="rounded-2xl border bg-white p-4 shadow-sm">
                  <div className="text-xs font-bold text-emerald-700">Contoh Soal {ex.no} — Tampilan seperti soal tes</div>
                  <div className="mt-2 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
                    <label className="flex cursor-pointer flex-col gap-2 rounded-2xl border-2 border-slate-200 bg-white p-3 hover:border-emerald-200 hover:bg-emerald-50/30">
                      <div className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold">A</span><span className="text-xs font-semibold">PILIHAN A</span></div>
                      <p className="flex-1 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">{ex.A}</p>
                    </label>
                    <div className="hidden sm:flex flex-col items-center justify-center gap-1">
                      <div className="h-8 w-px bg-emerald-200" />
                      <span className="rounded-full bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white">ATAU</span>
                      <div className="h-8 w-px bg-emerald-200" />
                    </div>
                    <label className="flex cursor-pointer flex-col gap-2 rounded-2xl border-2 border-slate-200 bg-white p-3 hover:border-emerald-200 hover:bg-emerald-50/30">
                      <div className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold">B</span><span className="text-xs font-semibold">PILIHAN B</span></div>
                      <p className="flex-1 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">{ex.B}</p>
                    </label>
                  </div>
                  <div className="mt-2 text-center text-[11px] text-slate-400">Contoh — pilih A atau B seperti pada 225 soal sesungguhnya (tidak dinilai)</div>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-center text-xs font-medium text-amber-800">
              Ini bukan tes benar/salah — pilih yang paling mirip diri Anda saat ini • Jangan ada yang terlewati • 225 pasangan • Waktu 40-60 menit (tidak mutlak)
            </div>
          </div>
        </details>
      </section>

      {/* ===== APA ITU EPPS ===== */}
      <section id="tentang-epps" className="mt-12 scroll-mt-24">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <SectionHeader icon={BookOpen} eyebrow="Tentang Instrumen" title="Apa itu EPPS?" />
            <p className="text-sm leading-relaxed text-slate-600">
              Edwards Personal Preference Schedule (EPPS) adalah instrumen kepribadian yang mengukur{" "}
              <b>15 kebutuhan/preferensi pribadi</b> melalui format pilihan paksa. Setiap pasangan berisi dua
              pernyataan yang setara daya tariknya — peserta memilih yang paling menggambarkan dirinya saat ini,
              sehingga terbentuk profil kebutuhan yang relatif dan terukur.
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
                <Fingerprint className="h-4 w-4" /> Validitas Otomatis
              </div>
              <p className="mt-1 text-xs leading-relaxed text-emerald-50">
                15 pasangan konsistensi dianalisis otomatis. Jika <b>Con &lt; 10</b>, laporan berstatus{" "}
                <b>MERAGUKAN</b> dan diberi watermark.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STAT BAND ===== */}
      <div className="mt-8">
        <StatBand />
      </div>

      {/* ===== MENGAPA MEMILIH ===== */}
      <section className="mt-12">
        <SectionHeader
          icon={Award}
          eyebrow="Mengapa"
          title="Mengapa Memilih Tes EPPS Kami?"
          badge="fakta aplikasi, bukan klaim promotif"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {whyCards.map((c) => (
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

      {/* ===== MENGENAL LEBIH DALAM ===== */}
      <section className="mt-12">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <SectionHeader icon={Layers} eyebrow="Edukasi" title="Mengenal Lebih Dalam EPPS Online" />
            <p className="text-sm leading-relaxed text-slate-600">
              EPPS digunakan secara luas untuk eksplorasi diri, seleksi, dan asesmen profesional. Instrumen ini
              menekankan <b>preferensi relatif</b> — membandingkan kebutuhan di dalam diri peserta, bukan memeringkat
              antarindividu. Karena itu laporan selalu menyertakan penjelasan kualitatif, bukan sekadar angka.
            </p>
            <ul className="mt-5 space-y-2.5">
              {deepDivePoints.map((p) => (
                <li key={p} className="flex gap-2.5 text-xs leading-relaxed text-slate-600">
                  <span className="mt-1.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-emerald-500">
                    <CheckCircle2 className="h-3 w-3 text-white" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {deepDiveStats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm">
                <div className="text-3xl font-extrabold text-emerald-600">{s.num}</div>
                <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== APLIKASI EPPS ===== */}
      <section className="mt-12">
        <SectionHeader icon={BookOpen} eyebrow="Aplikasi" title="Aplikasi Tes EPPS Online di Indonesia" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {useCases.map((u) => (
            <Card key={u.title} className="border-slate-100 shadow-sm">
              <CardContent className="p-5">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${u.tile}`}>
                  <u.icon className="h-5 w-5" />
                </span>
                <div className="mt-3 flex items-center gap-2">
                  <div className="text-sm font-bold text-slate-800">{u.title}</div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">{u.tag}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{u.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ===== CTA BAND TENGAH ===== */}
      <section className="mt-12 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-6 text-center text-white">
        <div className="text-lg font-bold">Siap untuk Asesmen Profesional?</div>
        <p className="mx-auto mt-1 max-w-2xl text-xs text-emerald-100">
          Kerjakan 225 pasangan dengan jujur dan tanpa terlewat. Sistem memproses skor dan konsistensi lalu menyiapkan
          laporan untuk tenant yang berhak.
        </p>
        <div className="mt-4">
          <Button asChild size="lg" className="rounded-full bg-white text-emerald-700 hover:bg-emerald-50">
            <Link href={startHref}>{startLabel} <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>

      {/* ===== LAYANAN ===== */}
      <section className="mt-12">
        <SectionHeader icon={BookOpen} eyebrow="Layanan" title="Dapatkan Layanan Tes EPPS Online" />
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-slate-100 shadow-sm">
            <CardContent className="p-5">
              <div className="text-sm font-bold text-slate-800">Platform psikotes online</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Pelaksanaan dapat dilakukan secara individual maupun klasikal (massal). Jawaban tersimpan otomatis dan
                laporan dapat diunduh langsung dalam sistem.
              </p>
            </CardContent>
          </Card>
          <Card className="border-slate-100 shadow-sm">
            <CardContent className="p-5">
              <div className="text-sm font-bold text-slate-800">Norma & audit</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Laporan dibangun server-side dari kunci & norma yang dikonfigurasi, dapat diaudit, dan tiap PDF
                membawa verifikasi hash + QR.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ===== 15 KEBUTUHAN (dropdown) ===== */}
      <section className="mt-12">
        <SectionHeader icon={Table} eyebrow="Konstruk" title="Apa yang Diukur — 15 Kebutuhan" badge="dropdown — hemat ruang" />
        <details className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-gradient-to-r from-emerald-600 to-teal-700 px-5 py-4 text-white">
            <div>
              <div className="text-sm font-bold">15 Skala Kebutuhan EPPS</div>
              <div className="mt-0.5 text-xs text-emerald-100">Kode • Nama • Ringkasan deskripsi</div>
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
                    <th className="px-4 py-3">Skala</th>
                    <th className="px-4 py-3">Ringkasan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {EPPS_CONFIG.scales.map((s) => (
                    <tr key={s.code} className="hover:bg-emerald-50/40">
                      <td className="px-4 py-2.5">
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">{s.code}</span>
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-800">{s.name}</td>
                      <td className="px-4 py-2.5 text-xs leading-relaxed text-slate-500">{s.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-1 border-t border-slate-100 bg-slate-50/60 p-4 text-xs leading-relaxed text-slate-600">
              <p>• Tidak ada jawaban benar/salah — setiap skala menggambarkan <b>kecenderungan</b>, bukan nilai moral baik/buruk.</p>
              <p>• Skor bersifat <b>ipsatif</b>: membandingkan kebutuhan dalam diri Anda, bukan memeringkat antarindividu secara mutlak.</p>
              <p>• Singkatan, nama, dan deskripsi mengikuti konfigurasi instrumen; interpretasi skor tinggi/rendah memerlukan konteks dan kewenangan profesional.</p>
            </div>
          </div>
        </details>
      </section>

      {/* ===== ALUR SKORING ===== */}
      <section className="mt-12">
        <SectionHeader icon={Route} eyebrow="Proses" title="Alur Skoring & Validitas" />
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
              Aturan kunci: jika <b>Con &lt; 10</b> (dari 15 pasangan konsistensi), validitas berstatus <b>MERAGUKAN</b> dan laporan menampilkan peringatan + watermark. Interpretasi final tetap pada psikolog/asesor berwenang.
            </div>
          </CardContent>
        </Card>
      </section>

      {/* ===== PENDAFTARAN / REGISTER-STYLE ===== */}
      <section className="mt-12">
        <SectionHeader icon={Route} eyebrow="Alur Layanan" title="Pendaftaran Tes EPPS" badge="mulai beberapa menit" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {registerSteps.map((s) => (
            <div key={s.step} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">{s.step}</span>
              <div className="mt-3 text-sm font-semibold text-slate-800">{s.t}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="text-xs leading-relaxed text-emerald-900">
            <b>Retest fleksibel:</b> jika hasil Anda berstatus <b>MERAGUKAN</b> (Con &lt; 10), laporan diberi peringatan
            dan dapat diverifikasi kembali oleh reviewer sebelum digunakan. Hasil lengkap dirilis dalam beberapa menit
            setelah submit — tanpa menunggu 24 jam.
          </div>
          <Button asChild size="lg" className="rounded-full bg-emerald-600 text-white hover:bg-emerald-500">
            <Link href="/assessment">Lihat Semua Tes</Link>
          </Button>
        </div>
      </section>

      {/* ===== BATASAN ===== */}
      <section className="mt-12">
        <SectionHeader icon={AlertTriangle} eyebrow="Batasan" title="Batasan Interpretasi" badge="baca sebelum menilai" />
        <Card className="border-amber-200 bg-amber-50/50 shadow-sm">
          <CardContent className="p-5">
            <ul className="space-y-1.5 text-xs leading-relaxed text-amber-900">
              <li className="flex gap-2"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500" />EPPS <b>bukan tes IQ</b> — tidak mengukur kecerdasan, kemampuan akademik, atau kompetensi teknis secara langsung.</li>
              <li className="flex gap-2"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500" />Profil EPPS <b>bukan diagnosis klinis</b> dan tidak dapat berdiri sendiri untuk menetapkan gangguan.</li>
              <li className="flex gap-2"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500" />Skor bersifat <b>ipsatif/relatif</b> — hindari menyimpulkan satu skala secara terpisah atau membuat peringkat mutlak antarindividu.</li>
              <li className="flex gap-2"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500" />Hasil <b>bukan satu-satunya dasar</b> keputusan kerja, pendidikan, atau hukum tanpa evaluasi profesional dan konteks.</li>
              <li className="flex gap-2"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-500" />Makna hasil bergantung pada kualitas respons, versi instrumen, norma, dan interpretasi profesional yang sesuai.</li>
            </ul>
          </CardContent>
        </Card>
      </section>

      {/* ===== PRIVASI ===== */}
      <section className="mt-12">
        <SectionHeader icon={ShieldCheck} eyebrow="Privasi" title="Privasi & Persetujuan" />
        <Card className="border-slate-100 shadow-sm">
          <CardContent className="p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 text-xs leading-relaxed text-slate-600">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="font-semibold text-slate-800">Data yang dikumpulkan</div>
                  Jawaban, waktu pengerjaan, progres, dan metadata sesi. Jawaban tes tidak dikirim ke sistem analytics umum.
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="font-semibold text-slate-800">Akses hasil</div>
                  Role-based: peserta, organisasi/asesor yang diberi akses, dan reviewer/psikolog berwenang. Tenant isolation ditegakkan di service layer.
                </div>
              </div>
              <div className="space-y-2 text-xs leading-relaxed text-slate-600">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="font-semibold text-slate-800">Retensi & hak Anda</div>
                  Anda dapat meminta export atau penghapusan data sesuai kebijakan. Persetujuan disimpan bersama versi kebijakan (policy version).
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-800">
                  Baca <Link href={`/assessment/${slug}/consent`} className="font-semibold underline">Consent & Informasi</Link> sebelum memulai — termuat tujuan, data, penggunaan, dan hak peserta.
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
              <Sparkles className="mr-1 inline h-3 w-3" />
              Klaim psikometri (validasi, norma, akurasi) disajikan sesuai status instrumen. Hasil hanya dirilis penuh untuk tenant yang berhak; skor & interpretasi dibangun server-side dan dapat diaudit.
            </div>
          </CardContent>
        </Card>
      </section>

      {/* ===== FAQ (dropdown) ===== */}
      <section className="mt-12">
        <SectionHeader icon={HelpCircle} eyebrow="FAQ" title="Pertanyaan yang Sering Diajukan" badge="dropdown — hemat ruang" />
        <details className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-gradient-to-r from-emerald-600 to-teal-700 px-5 py-4 text-white">
            <div>
              <div className="text-sm font-bold">12 Pertanyaan Seputar Tes EPPS</div>
              <div className="mt-0.5 text-xs text-emerald-100">Klik untuk membuka setiap pertanyaan</div>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 transition-transform group-open:rotate-180">
              <ChevronDown className="h-5 w-5" />
            </span>
          </summary>
          <div className="space-y-3 p-4 sm:p-6">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:shadow-md open:bg-emerald-50/30 open:ring-1 open:ring-emerald-100">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-800">
                  <span>{f.q}</span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 transition-transform group-open:rotate-45 group-open:bg-emerald-100">
                    +
                  </span>
                </summary>
                <p className="mt-3 border-t border-slate-50 pt-3 text-xs leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}

            {/* Closing CTA — mirip live */}
            <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-teal-50 shadow-sm">
              <div className="p-5 text-center sm:p-6">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <HelpCircle className="h-6 w-6" />
                </div>
                <div className="mt-3 text-base font-bold text-slate-800">Masih ada pertanyaan lain?</div>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                  Tim support kami siap membantu Anda — hubungi kami untuk pertanyaan lebih lanjut seputar tes EPPS.
                </p>
                <div className="mt-4">
                  <Button asChild size="lg" className="rounded-full bg-emerald-600 text-white hover:bg-emerald-500">
                    <Link href="/about">Hubungi Kami</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </details>
      </section>

      {/* ===== CTA PENUTUP ===== */}
      <section className="relative mt-12 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-6 text-center text-white shadow-xl sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="relative">
          <div className="text-2xl font-extrabold">Siap Mengenal Kepribadian Anda Lebih Dalam?</div>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-300">
            Kerjakan 225 pasangan dengan jujur dan tanpa terlewat. Setelah submit, sistem memproses skor, konsistensi,
            dan menyiapkan laporan untuk tenant yang berhak.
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
              <Lock className="mr-1 inline h-3 w-3 text-emerald-300" /> Laporan lengkap terkunci untuk FREE —{" "}
              <Link href="/pricing" className="underline">Upgrade ke PRO</Link>.
            </p>
          )}
        </div>
      </section>

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
        <div className="flex items-center gap-2 font-bold"><Scaling className="h-3.5 w-3.5 text-amber-600" /> Disclaimer</div>
        Skor online bukan diagnosis dan bukan dasar keputusan tunggal. Konsultasikan hasil dengan psikolog berlisensi sesuai keperluan Anda. Seluruh kunci, rubrik, dan norma disimpan server-side; browser tidak pernah menerima data jawaban benar.
      </div>
    </div>
  );
}