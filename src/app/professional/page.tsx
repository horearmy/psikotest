import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ShieldCheck,
  FileCheck,
  Eye,
  GitBranch,
  Lock,
  Award,
  Zap,
  Users,
  Clock,
  BadgeCheck,
  FileText,
  ScanLine,
  History,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Fingerprint,
  Layers,
  Timer,
} from "lucide-react";

const workflow = [
  { id: "DRAFT", label: "DRAFT", desc: "Penyusunan soal & norma awal", icon: FileText, color: "bg-slate-900 text-white" },
  { id: "REVIEW", label: "REVIEW", desc: "Review metodologi & psikometri", icon: Eye, color: "bg-amber-500 text-white" },
  { id: "REVISION", label: "REVISION", desc: "Perbaikan berdasar feedback", icon: GitBranch, color: "bg-orange-500 text-white" },
  { id: "APPROVED", label: "APPROVED", desc: "Disetujui dewan profesional", icon: BadgeCheck, color: "bg-emerald-600 text-white" },
  { id: "PUBLISHED", label: "PUBLISHED", desc: "Live — peserta dapat mengerjakan", icon: Zap, color: "bg-green-600 text-white" },
  { id: "ARCHIVED", label: "ARCHIVED", desc: "Versi lama diarsipkan", icon: Layers, color: "bg-slate-400 text-white" },
];

const snapshots = [
  { title: "AssessmentVersion", meta: "v1.0.0 • IST-70", desc: "9 subtes, 176 soal, 71′ bersih. Setiap sesi kunci ke versionId.", icon: Layers },
  { title: "Scoring Snapshot", meta: "GE 0/1/2 • SW 100±10", desc: "Raw → SW via normTablesSnapshot. Tidak hard-code cutoff.", icon: Award },
  { title: "Norm Verifiable", meta: "NORM-2024A • 15-89 Rata-rata", desc: "Percentile & klasifikasi dari NormTable versioned.", icon: Timer },
  { title: "Interpretasi", meta: "Probabilistik Sec 4.2", desc: "Bahasa `cenderung` bukan `pasti`. Template domain level 1-3.", icon: FileCheck },
];

export default function ProfessionalPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f3f9f6]">
      <SiteHeader />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-teal-600 to-green-700" />
        <div className="absolute -top-32 -right-32 h-[520px] w-[520px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-[480px] w-[480px] rounded-full bg-teal-300/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.12),_transparent_60%)]" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="text-white">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" /> Profesional • Verifiable • Audit-Ready
              </div>
              <h1 className="mt-4 text-[32px] font-bold leading-[0.95] tracking-[-1.6px] sm:text-[44px] lg:text-[52px]">
                Workflow yang
                <span className="block bg-gradient-to-r from-white to-green-200 bg-clip-text text-transparent">dipercaya psikolog.</span>
              </h1>
              <p className="mt-4 max-w-[560px] text-sm leading-relaxed text-green-100 sm:text-[15px]">
                Dari <b className="text-white">DRAFT → PUBLISHED</b> dengan review berjenjang, snapshot metodologi setiap hasil, dan laporan terverifikasi via hash + QR. Dibangun untuk praktik profesional, kampus, dan enterprise.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full bg-white text-green-700 hover:bg-green-50 shadow-[0_4px_14px_rgba(0,0,0,0.12)]">
                  <Link href="/assessment">Lihat Asesmen <ArrowRight className="ml-1 h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20 backdrop-blur">
                  <Link href="/superadmin/assessments">Alur Review Superadmin</Link>
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur"><ShieldCheck className="h-3.5 w-3.5" /> Snapshot per Result</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur"><Fingerprint className="h-3.5 w-3.5" /> Hash verifiable</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3 py-1.5 font-medium text-emerald-950"><Eye className="h-3.5 w-3.5" /> Audit log penuh</span>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 max-w-[420px]">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur">
                  <div className="text-[11px] tracking-widest text-green-200">SCORING</div>
                  <div className="text-sm font-bold">SW 100±10</div>
                  <div className="text-[11px] text-green-200">IST GE 0/1/2</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur">
                  <div className="text-[11px] tracking-widest text-green-200">NORM</div>
                  <div className="text-sm font-bold">Versioned</div>
                  <div className="text-[11px] text-green-200">15-89 Rata-rata</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur">
                  <div className="text-[11px] tracking-widest text-green-200">WAKTU</div>
                  <div className="text-sm font-bold">71′ bersih</div>
                  <div className="text-[11px] text-green-200">9 subtes IST</div>
                </div>
              </div>
            </div>

            {/* Mock Report Card */}
            <div className="relative lg:pl-6">
              <div className="absolute -top-6 -right-6 hidden h-24 w-24 rounded-full bg-white/10 blur-2xl lg:block" />
              <Card className="relative overflow-hidden rounded-[28px] border-0 shadow-[0_20px_60px_rgba(109,40,217,0.25)]">
                <div className="h-1.5 w-full bg-gradient-to-r from-emerald-600 via-teal-600 to-green-700" />
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">● VERIFIED</Badge>
                    <span className="font-mono text-[11px] text-slate-400">ID: RPT-9F3A … 7C2E</span>
                  </div>
                  <CardTitle className="mt-2 flex items-center gap-2 text-[15px]">Laporan IST <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-normal text-green-700">SW 108 — Tinggi</span></CardTitle>
                  <p className="text-xs leading-relaxed text-slate-500">Snapshot metodologi terkunci saat scoring. Hash dicetak di PDF & dapat diverifikasi via QR.</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-slate-50 p-3 text-center">
                      <div className="text-[10px] tracking-widest text-slate-400">RAW</div>
                      <div className="text-lg font-bold">142</div>
                      <div className="text-[11px] text-slate-500">176 soal</div>
                    </div>
                    <div className="rounded-xl bg-green-50 p-3 text-center border border-green-100">
                      <div className="text-[10px] tracking-widest text-green-500">SW</div>
                      <div className="text-lg font-bold text-green-700">108</div>
                      <div className="text-[11px] text-green-600">Tinggi</div>
                    </div>
                    <div className="rounded-xl bg-emerald-50 p-3 text-center border border-emerald-100">
                      <div className="text-[10px] tracking-widest text-emerald-600">%</div>
                      <div className="text-lg font-bold text-emerald-700">73</div>
                      <div className="text-[11px] text-emerald-600">Percentile</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border bg-white p-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
                      <ScanLine className="h-6 w-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold">Verifikasi QR</div>
                      <div className="font-mono text-[11px] text-slate-500 truncate">sha256: 9f3a … 7c2e • v1.0.0 • NORM-2024A</div>
                      <div className="text-[11px] text-emerald-600">✓ Hash cocok — laporan asli</div>
                    </div>
                    <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-5 w-5" /></div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700"><History className="h-3.5 w-3.5" /> Snapshot</div>
                    <div className="mt-1 font-mono text-[10px] leading-relaxed text-slate-500">assessmentVersionId: Ist70_v1 • scoringVersion: 1.0.0 • normVersion: NORM-2024A • generatedAt: 2026-09-11T10:30:00Z</div>
                  </div>
                </CardContent>
              </Card>
              <div className="absolute -bottom-4 -left-4 hidden rounded-2xl border bg-white px-3 py-2 shadow-lg lg:flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><BadgeCheck className="h-4 w-4" /></span>
                <div className="text-xs"><div className="font-semibold">Approved</div><div className="text-slate-500">Dewan • 2026-09-10</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-y border-green-100 bg-white/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 text-xs">
          <span className="font-semibold tracking-widest text-slate-400">DIPERCAYA UNTUK</span>
          <span className="inline-flex items-center gap-1.5 text-slate-600"><Users className="h-3.5 w-3.5" /> Kampus Psikologi</span>
          <span className="inline-flex items-center gap-1.5 text-slate-600"><ShieldCheck className="h-3.5 w-3.5" /> Praktik Profesional</span>
          <span className="inline-flex items-center gap-1.5 text-slate-600"><FileCheck className="h-3.5 w-3.5" /> Rekrutmen Enterprise</span>
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-green-700">ISO 10667 ready</span>
        </div>
      </section>

      {/* WORKFLOW */}
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="rounded-full bg-green-50 text-green-700 border border-green-200">WORKFLOW</Badge>
          <h2 className="mt-3 text-[28px] font-bold leading-[1.1] tracking-[-0.8px] sm:text-[36px]">Review berjenjang, bukan sekali klik</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">Setiap versi melewati 6 gerbang. Hanya <b>APPROVED → PUBLISHED</b> yang dapat dikerjakan peserta. Semua transisi tercatat di <code>audit_log</code>.</p>
        </div>
        <div className="relative mt-8">
          <div className="absolute left-4 right-4 top-[18px] hidden h-px bg-gradient-to-r from-slate-200 via-green-200 to-emerald-200 md:block" />
          <div className="grid gap-4 md:grid-cols-6">
            {workflow.map((s) => (
              <div key={s.id} className="relative rounded-2xl border bg-white p-4 shadow-sm">
                <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs ${s.color}`}>{s.id[0]}</span>
                <div className="mt-2 text-xs font-bold tracking-widest">{s.label}</div>
                <div className="mt-1 text-xs leading-relaxed text-slate-500">{s.desc}</div>
                <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-green-600"><s.icon className="h-3 w-3" /> {s.id === "PUBLISHED" ? "Live" : s.id === "APPROVED" ? "Verified" : "Gate"}</div>
              </div>
            ))}
          </div>
        </div>
        <Card className="mt-6 border-green-200 bg-green-50/50">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between text-sm">
            <span className="flex items-center gap-2 text-green-700"><GitBranch className="h-4 w-4" /> Aturan: <code>DRAFT→REVIEW→APPROVED→PUBLISHED</code> — tidak bisa loncat, butuh review <code>APPROVED</code> sebelum publish.</span>
            <Button asChild size="sm" className="rounded-full"><Link href="/superadmin/assessments">Lihat Review Queue →</Link></Button>
          </CardContent>
        </Card>
      </section>

      {/* SNAPSHOT */}
      <section className="bg-white border-y border-green-100">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <Badge className="rounded-full bg-slate-900 text-white">SNAPSHOT</Badge>
              <h3 className="mt-2 text-2xl font-bold tracking-tight">Snapshot metodologi — anti drift</h3>
              <p className="mt-1 max-w-xl text-sm text-slate-500">Setiap <code>Result</code> menyimpan <code>methodologySnapshot</code> lengkap — versi soal, norma, interpretasi, dan timestamp. Hasil lama tidak berubah walau versi baru terbit.</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">✓ Replayable</span>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {snapshots.map((s) => (
              <Card key={s.title} className="rounded-2xl border-green-100 shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-green-50 text-green-600"><s.icon className="h-4 w-4" /></div>
                  <CardTitle className="mt-2 text-sm">{s.title}</CardTitle>
                  <div className="text-xs font-mono text-green-600">{s.meta}</div>
                </CardHeader>
                <CardContent className="text-xs leading-relaxed text-slate-500">{s.desc}</CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-4 rounded-xl border bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-700">Contoh snapshot:</span> &#123; assessmentVersionId: &quot;cmt...&quot;, scoringVersion: &quot;1.0.0&quot;, normVersion: &quot;NORM-2024A&quot;, interpretationVersion: &quot;1.0&quot;, generatedAt: &quot;2026-09-11T10:30:00Z&quot;, normTablesSnapshot: [...], scoringRulesSnapshot: [...] &#125;
          </div>
        </div>
      </section>

      {/* VERIFIABLE */}
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <Badge className="rounded-full bg-teal-50 text-teal-700 border border-teal-200">VERIFIABLE REPORT</Badge>
            <h3 className="mt-2 text-2xl font-bold tracking-tight">Laporan tidak bisa dipalsukan</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">Setiap PDF memiliki <code>hash sha256</code> + <code>reportId</code> + QR. Verifikasi di <code>/results/[id]/export</code> — cocokkan hash tanpa perlu login.</p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex gap-2 rounded-xl border bg-white p-3"><Fingerprint className="h-4 w-4 text-green-600 mt-0.5" /><div><div className="font-semibold">Hash dicetak</div><div className="text-xs text-slate-500">Header/footer PDF: <code>hash: 9f3a...7c2e</code> + <code>generatedAt</code></div></div></div>
              <div className="flex gap-2 rounded-xl border bg-white p-3"><ScanLine className="h-4 w-4 text-teal-600 mt-0.5" /><div><div className="font-semibold">QR scan</div><div className="text-xs text-slate-500">Scan → `GET /api/v1/reports/[id]` → bandingkan `hash` & `verifiedAt`</div></div></div>
              <div className="flex gap-2 rounded-xl border bg-white p-3"><Lock className="h-4 w-4 text-emerald-600 mt-0.5" /><div><div className="font-semibold">Immutable</div><div className="text-xs text-slate-500">Hasil tidak bisa di-edit peserta — hanya `SCORED` via server, `HumanReviewTask` untuk GE 0/1/2.</div></div></div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button asChild size="sm" className="rounded-full"><Link href="/dashboard/reports">Coba Verifikasi →</Link></Button>
              <Button asChild size="sm" variant="outline" className="rounded-full"><Link href="/about">Kebijakan Privasi</Link></Button>
            </div>
          </div>
          <Card className="rounded-[24px] border-green-200 shadow-[0_20px_40px_rgba(109,40,217,0.08)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Award className="h-4 w-4 text-green-600" /> Alur Verifikasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">1</span>
                <div><div className="font-medium">Unduh PDF</div><div className="text-xs text-slate-500">Dari `Dashboard → Laporan Saya`</div></div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">2</span>
                <div><div className="font-medium">Scan QR</div><div className="text-xs text-slate-500">Buka link verifikasi + lihat `hash`</div></div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">3</span>
                <div><div className="font-medium">Cocokkan hash</div><div className="text-xs text-emerald-600">✓ Cocok = asli, ✗ = modifikasi</div></div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 font-mono text-[11px] text-slate-600">GET /api/v1/reports/&lt;reportId&gt; → &#123; hash: &quot;abc...&quot;, verifiedAt: &quot;2026-09-11&quot;, methodologySnapshot: &#123;...&#125; &#125;</div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* AUDIT + CTA */}
      <section className="border-y border-green-100 bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-green-100">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><History className="h-5 w-5 text-green-600" /> Audit log lengkap</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span className="font-mono">QUESTION_CREATED</span><span className="text-slate-500">superadmin · 2026-09-11</span></div>
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span className="font-mono">VERSION_PUBLISHED</span><span className="text-slate-500">1.0-trial → PUBLISHED</span></div>
                <div className="flex justify-between rounded-lg bg-green-50 px-3 py-2 border border-green-200"><span className="font-mono text-green-700">SESSION_CREATED meVariant: ME-B</span><span className="text-green-600">crypto.randomInt</span></div>
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span className="font-mono">ANSWER_UPSERTED</span><span className="text-slate-500">autosave 300ms + AbortController</span></div>
                <p className="pt-1 text-[11px] leading-relaxed text-slate-500">Semua di <code>AuditLog</code> dengan <code>tenantId, userId, ip, path</code> — siap untuk akreditasi.</p>
              </CardContent>
            </Card>
            <div className="rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur"><Clock className="h-3.5 w-3.5" /> Siap untuk produksi</div>
              <h4 className="mt-3 text-2xl font-bold leading-tight">Mulai praktik profesional hari ini</h4>
              <p className="mt-2 text-sm leading-relaxed text-green-100">Gratis 45 soal trial per IST. Upgrade PRO untuk 176 soal + EPPS 225 + laporan verifiable. Trial tidak hangus — data tetap snapshot.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild size="sm" className="rounded-full bg-white text-green-700 hover:bg-green-50"><Link href="/register">Buat Akun →</Link></Button>
                <Button asChild size="sm" variant="outline" className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20"><Link href="/pricing">Lihat Harga</Link></Button>
              </div>
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-green-200">
                <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Snap per hasil</span>
                <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Hash QR</span>
                <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> 71′ IST</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
