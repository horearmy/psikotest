import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { AssessmentCard } from "@/components/assessment/assessment-card";
import { Card, CardContent } from "@/components/ui/card";
import { DemoButton } from "@/components/demo-button";
import {
  ShieldCheck,
  Timer,
  Sparkles,
  Users,
  Building2,
  Award,
  ArrowRight,
  Check,
  Lock,
  BarChart3,
  FileCheck,
  Zap,
  Clock,
} from "lucide-react";

const featured = [
  { slug: "pauli", category: "Kinerja Kerja", name: "Pauli — Kraepelin", purpose: "60 menit • 20 interval × 3 menit • Pauligram + 9 skor turunan + norma terpadu", duration: "60 menit", itemCount: 20, audience: "Tempat Kerja / HRD", availability: "Norma terpadu PANDUAN-PAULI-TERPADU-v1.0", imageUrl: "/images/pauli.png" },
  { slug: "ist-amthauer", category: "Kecerdasan", name: "IST Amthauer", purpose: "9 subtes SE/WA/AN/GE/RA/ZR/FA/WU/ME • 71 menit • WU 5 opsi gambar", duration: "71 menit", itemCount: 176, audience: "Profesional", availability: "FREE 45 soal trial (5 per subtest) • Terdaftar 176 penuh (WU A-E)", imageUrl: "/images/ist-intelligenz.png" },
  { slug: "epps", category: "Kepribadian", name: "EPPS — Edwards", purpose: "225 pasangan A/B • 15 kebutuhan • 40-60 menit • Validitas konsistensi 15 pasang", duration: "50 menit", itemCount: 225, audience: "Profesional", availability: "FREE 225 soal — laporan terkunci, PRO buka laporan" },
  { slug: "cfit-sample", category: "Kecerdasan", name: "CFIT — Sample", purpose: "Non-verbal fluid reasoning • Skala non-verbal terstandar", duration: "30 menit", itemCount: 40, audience: "Profesional", availability: "Sample engine — bukan instrumen resmi" },
];

const steps = [
  { n: "01", title: "Pilih & Pahami", desc: "Baca tujuan, format, durasi, dan disclaimer. Semua metadata dibaca dari AssessmentVersion — bukan hardcode.", icon: FileCheck },
  { n: "02", title: "Consent & Kerjakan", desc: "Setujui consent, kerjakan dengan autosave, progress, dan timer konfigurabel per section.", icon: Timer },
  { n: "03", title: "Skor & Interpretasi", desc: "Submit → scoring server-side deterministik → norm → interpretasi → snapshot immutable & report verifiable.", icon: BarChart3 },
];

const faqs = [
  { q: "Apakah hasil asesmen adalah diagnosis?", a: "Tidak. Hasil adalah skor observasional berbasis norma resmi instrumen. Untuk keputusan klinis, konsultasikan dengan profesional berlisensi. Disclaimer tampil di setiap report." },
  { q: "Apakah soalnya hardcode di UI?", a: "Tidak. Semua pertanyaan, opsi, stimulus, scoring rule, norma, dan interpretasi disimpan di database sebagai AssessmentVersion. UI hanya merender konfigurasi." },
  { q: "Bagaimana skor dijamin akurat?", a: "Engine deterministik: responses + scoring config + norm config → hasil sama setiap kali. AI tidak mengubah skor, hanya menjelaskan dengan katalog rekomendasi yang disetujui. Snapshot methodology disimpan." },
];

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[#f8f7ff]" />
        <div className="absolute left-[-10%] top-[-8%] h-[720px] w-[720px] rounded-full bg-gradient-to-br from-violet-300 via-violet-200 to-indigo-200 opacity-60 blur-[80px]" />
        <div className="absolute right-[-8%] top-[2%] h-[640px] w-[640px] rounded-full bg-gradient-to-br from-blue-200 via-indigo-200 to-violet-200 opacity-50 blur-[80px]" />
        <div className="absolute left-[20%] top-[28%] h-[560px] w-[980px] rounded-[48px] bg-gradient-to-r from-violet-100/60 via-white/40 to-blue-100/60 blur-[40px]" />
        <div className="absolute bottom-[-10%] left-1/2 h-[640px] w-[1200px] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-200/30 via-violet-200/30 to-blue-200/30 blur-[60px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ede9fe_1px,transparent_1px),linear-gradient(to_bottom,#ede9fe_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.18]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/80" />
      </div>
      <SiteHeader />
      <main className="relative flex-1">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-white/40 to-white/80" />
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
            <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs shadow-sm">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white"><Sparkles className="h-3 w-3" /></span>
                  <span className="font-medium text-violet-700">Psychometric Integrity First</span>
                  <span className="hidden text-slate-400 sm:inline">•</span>
                  <span className="hidden text-slate-500 sm:inline">Deterministic • Immutable • Audited</span>
                </div>
                <h1 className="mt-6 text-4xl font-black leading-[0.85] tracking-tight sm:text-[52px]">
                  <span className="tracking-tight">KENALI DIRIMU.</span>
                  <br />
                  <span className="tracking-tight">UKUR POTENSIMU.</span>
                  <br />
                  <span className="mt-3 block bg-gradient-to-r from-violet-700 via-indigo-600 to-blue-500 bg-clip-text text-transparent text-[18px] font-bold leading-tight tracking-tight sm:text-[24px] sm:leading-[1.15]">Temukan kekuatan, kemampuan, dan pola berpikirmu.</span>
                </h1>
                <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                  Platform asesmen psikologi <span className="font-semibold text-slate-900">konfigurabel & terpercaya</span> — satu engine untuk CFIT, IST, Army Alpha, C3, EPP, MPPI. Scoring deterministik, norm conversion resmi, dan professional review. <span className="text-violet-700">Bukan kuis hardcode.</span>
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button asChild size="lg" className="rounded-full px-7 shadow-lg shadow-violet-200">
                    <Link href="/assessment">Jelajahi Asesmen <ArrowRight className="ml-1 h-4 w-4" /></Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="rounded-full bg-white">
                    <Link href="/assessment">Cari Asesmen Saya</Link>
                  </Button>
                  <DemoButton variant="outline" size="lg" className="rounded-full bg-white" />
                </div>
                <p className="mt-2 text-xs text-slate-500">Semua fitur wajib login — demo tanpa daftar, fitur terbatas (Pauli 15′ + preview)</p>
                <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1.5 font-medium text-white shadow"><Check className="h-3 w-3" />Deterministic scoring</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-slate-600"><Lock className="h-3 w-3" />Tenant isolation</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-slate-600"><ShieldCheck className="h-3 w-3" />Audit log</span>
                </div>
                <div className="mt-8 flex items-center gap-6 border-t border-violet-100 pt-6">
                  <div className="flex -space-x-2">
                    {["A", "B", "C"].map((c) => (
                      <span key={c} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-violet-500 to-indigo-500 text-xs font-semibold text-white">{c}</span>
                    ))}
                  </div>
                  <div className="text-xs">
                    <div className="font-semibold text-slate-900">Dipercaya untuk penggunaan profesional</div>
                    <div className="text-slate-500">Versioning immutable • Methodology snapshot • Report verifiable</div>
                  </div>
                </div>
              </div>

              <div className="relative lg:pl-4">
                <div className="absolute -inset-6 -z-10 rounded-[36px] bg-gradient-to-br from-violet-200 via-indigo-100 to-blue-100 blur-2xl opacity-70" />
                <Card className="overflow-hidden rounded-[28px] border-violet-100 shadow-2xl shadow-violet-100">
                  <div className="bg-gradient-to-r from-violet-700 via-indigo-600 to-blue-600 px-6 py-4 text-white">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium"><Timer className="h-3.5 w-3.5" /> Sesi Langsung • Simpan Otomatis</span>
                      <span className="rounded-full bg-white/20 px-3 py-1 backdrop-blur">42% • 12:34</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold">CFIT — Sample</div>
                        <div className="text-xs text-violet-100">Question 3 / 5 • Section A</div>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-violet-700">Sample</span>
                    </div>
                    <div className="mt-3 h-2 rounded-full bg-white/20"><div className="h-2 w-[60%] rounded-full bg-white" /></div>
                  </div>
                  <CardContent className="space-y-4 p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm font-medium leading-relaxed">Pilih jawaban yang paling tepat untuk melengkapi pola non-verbal berikut.</div>
                      <span className="shrink-0 rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700">SINGLE_CHOICE</span>
                    </div>
                    <div className="rounded-2xl border border-violet-100 bg-violet-50/50 p-3 text-center text-xs text-violet-700">[ Stimulus IMAGE placeholder — controlled asset ]</div>
                    <div className="grid gap-2">
                      {[
                        { k: "A", active: true },
                        { k: "B", active: false },
                        { k: "C", active: false },
                        { k: "D", active: false },
                      ].map((o) => (
                        <div key={o.k} className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition ${o.active ? "border-violet-600 bg-violet-600 text-white shadow" : "border-slate-200 bg-slate-50 hover:bg-white"}`}>
                          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${o.active ? "bg-white text-violet-700" : "bg-white border text-slate-700"}`}>{o.k}</span> Answer {o.k}
                          {o.active && <Check className="ml-auto h-4 w-4" />}
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs text-amber-700"><Clock className="h-3 w-3" /> 10:00 / section</span>
                      <span className="text-xs text-slate-400">← Previous • Next →</span>
                    </div>
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-xs">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500 text-white"><ShieldCheck className="h-3.5 w-3.5" /></span>
                      <span className="font-medium text-emerald-800">APPROVED • v1.0</span>
                      <span className="text-emerald-600">· Methodology snapshot · Immutable</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <section className="relative border-y border-violet-200/50 bg-white/70 py-6 backdrop-blur-xl">
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-violet-50 via-white to-blue-50 opacity-80" />
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-violet-700"><Award className="h-4 w-4" /> Trusted for professional & enterprise use</div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-violet-700">RBAC</span>
              <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-violet-700">Tenant Isolation</span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-600">WCAG 2.2 AA</span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-600">Mobile-first 360px+</span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-600">Audit log</span>
              <span className="rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-1 text-white shadow">Deterministic</span>
            </div>
          </div>
        </section>

        <section className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="absolute left-1/2 top-1/2 -z-10 h-[400px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-violet-100/50 via-indigo-50/40 to-blue-100/50 blur-3xl" />
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-1 text-xs font-semibold text-white shadow"><Zap className="h-3 w-3" /> How it works</div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Alur yang jelas, hasil yang dapat dipercaya</h2>
            <p className="mt-2 text-sm text-slate-500">Tiga langkah — dari pilihan hingga report verifiable. Semua konfigurabel per AssessmentVersion.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <Card key={s.n} className="rounded-3xl border-violet-100 transition hover:shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white"><s.icon className="h-4 w-4" /></span>
                    <span className="text-xs font-bold tracking-widest text-violet-300">{s.n}</span>
                  </div>
                  <div className="mt-4 font-semibold">{s.title}</div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="absolute inset-0 -z-10 rounded-[32px] bg-gradient-to-br from-violet-50 via-white to-blue-50 opacity-60 blur-2xl" />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Asesmen Unggulan</h2>
              <p className="mt-1 max-w-xl text-sm text-slate-500">Engine placeholder — konten resmi dimuat setelah authorized specification & professional review.</p>
            </div>
            <Button asChild variant="ghost" className="rounded-full border border-violet-200 bg-white"><Link href="/assessment">Lihat Katalog <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((a) => <AssessmentCard key={a.slug} {...a} />)}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="rounded-3xl border-violet-100 bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
              <CardContent className="p-6"><div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/20"><Sparkles className="h-4 w-4" /></div><div className="mt-3 font-semibold">Satu Engine, Banyak Instrumen</div><p className="mt-2 text-sm leading-relaxed text-violet-100">Versioning immutable, scoring terpisah dari interpretasi & AI. Tidak ada hardcode di UI.</p></CardContent>
            </Card>
            <Card className="rounded-3xl"><CardContent className="p-6"><div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500 text-white"><Users className="h-4 w-4" /></div><div className="mt-3 font-semibold">Untuk Profesional</div><p className="mt-2 text-sm leading-relaxed text-slate-600">Review workflow, metodologi snapshot, dan report verifiable dengan Report ID untuk keputusan penting.</p><Button asChild variant="link" className="px-0"><Link href="/professional">Learn more →</Link></Button></CardContent></Card>
            <Card className="rounded-3xl"><CardContent className="p-6"><div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-600 text-white"><Building2 className="h-4 w-4" /></div><div className="mt-3 font-semibold">Untuk Organisasi</div><p className="mt-2 text-sm leading-relaxed text-slate-600">Campaign, bulk invitations, aggregate analytics dengan consent & tenant isolation.</p><Button asChild variant="link" className="px-0"><Link href="/organization">For organizations →</Link></Button></CardContent></Card>
          </div>
        </section>

        <section className="relative mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <div className="absolute inset-0 -z-10 mx-4 rounded-[28px] bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 opacity-10 blur-2xl sm:mx-6" />
          <div className="relative rounded-[28px] bg-gradient-to-br from-violet-700 via-indigo-700 to-blue-700 px-6 py-10 text-white shadow-xl shadow-violet-200 sm:px-10">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <h2 className="text-2xl font-bold leading-tight sm:text-3xl">Siap memulai asesmen yang profesional?</h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">Mulai dari sample engine untuk validasi, lalu muat instrumen berlisensi setelah review. Semua hasil immutable & audited.</p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Button asChild size="lg" className="rounded-full bg-white text-slate-900 hover:bg-slate-100"><Link href="/assessment">Jelajahi Asesmen</Link></Button>
                <Button asChild variant="outline" size="lg" className="rounded-full border-white/20 bg-transparent text-white hover:bg-white/10"><Link href="/superadmin/login">Portal Superadmin</Link></Button>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 pb-14 sm:px-6">
          <h2 className="text-center text-xl font-bold">FAQ</h2>
          <div className="mt-6 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-violet-100 bg-white p-5 open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {f.q} <span className="flex h-6 w-6 items-center justify-center rounded-full border bg-slate-50 text-xs group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
