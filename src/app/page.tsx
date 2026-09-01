import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { AssessmentCard } from "@/components/assessment/assessment-card";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, Timer, Sparkles, Users, Building2, Award, ArrowRight, Check } from "lucide-react";

const featured = [
  { slug: "cfit-sample", category: "Intelligence", name: "CFIT — Sample", purpose: "Non-verbal fluid reasoning (placeholder)", duration: "30 menit", itemCount: 40, audience: "Professional", availability: "Sample engine — bukan instrumen resmi" },
  { slug: "ist-sample", category: "Intelligence", name: "IST — Sample", purpose: "Multidimensional intelligence • Verbal • Numerikal • Abstrak", duration: "45 menit", itemCount: 60, audience: "Professional" },
  { slug: "c3-sample", category: "Mechanical Reasoning", name: "C3 — Mekanik", purpose: "Dasar Pengertian Mekanik • Gears • Levers • Pulleys", duration: "25 menit", itemCount: 30, audience: "Education / Workplace" },
  { slug: "epp-sample", category: "Personality", name: "EPP — Sample", purpose: "Personality dimensions • Likert • reverse-keyed", duration: "20 menit", itemCount: 50, audience: "Professional" },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-sm">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white"><Sparkles className="h-3 w-3" /></span>
                Psychometric Integrity • Deterministic Scoring • Audit Log
              </div>
              <h1 className="mt-5 text-4xl font-bold leading-[0.95] tracking-tight sm:text-[52px]">
                Understand
                <br />
                Yourself.
                <br />
                <span className="bg-gradient-to-r from-slate-900 via-slate-700 to-slate-400 bg-clip-text text-transparent">Measure What Matters.</span>
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Platform asesmen psikologi <span className="font-medium text-slate-900">konfigurabel</span> — satu engine untuk CFIT, IST, Army Alpha, C3, EPP, MPPI. Scoring terpisah dari interpretasi, hasil immutable & verifiable.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full px-7 shadow-lg">
                  <Link href="/assessment">Explore Assessments <ArrowRight className="ml-1 h-4 w-4" /></Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="rounded-full bg-white">
                  <Link href="/assessment">Find My Assessment</Link>
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700"><Check className="h-3 w-3" />Deterministic</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1.5 text-sky-700"><Check className="h-3 w-3" />Immutable snapshot</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1.5 text-violet-700"><Check className="h-3 w-3" />Tenant isolation</span>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center text-xs sm max-w-md">
                <div className="rounded-2xl border bg-white p-3"><div className="text-lg font-semibold">6+</div><div className="text-slate-500">Assessment families</div></div>
                <div className="rounded-2xl border bg-white p-3"><div className="text-lg font-semibold">100%</div><div className="text-slate-500">Server-side scoring</div></div>
                <div className="rounded-2xl border bg-white p-3"><div className="text-lg font-semibold">AA</div><div className="text-slate-500">WCAG 2.2</div></div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 -z-10 rounded-[32px] bg-gradient-to-br from-sky-100 via-white to-emerald-100 blur-2xl" />
              <Card className="overflow-hidden rounded-[28px] border-slate-200 shadow-xl">
                <div className="bg-slate-900 px-6 py-4 text-white">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5"><Timer className="h-3.5 w-3.5" /> Live Session</span>
                    <span className="rounded-full bg-white/15 px-2.5 py-1">42% • autosave</span>
                  </div>
                  <div className="mt-3 text-sm font-medium">CFIT — Sample • Question 3/5</div>
                  <div className="mt-2 h-2 rounded-full bg-white/20"><div className="h-2 w-[60%] rounded-full bg-white" /></div>
                </div>
                <CardContent className="space-y-3 p-6">
                  <div className="text-sm font-medium">Pilih jawaban yang paling tepat</div>
                  <div className="grid gap-2">
                    {["A","B","C","D"].map((o) => (
                      <div key={o} className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm ${o==="A"?"border-slate-900 bg-slate-900 text-white":"border-slate-200 bg-slate-50"}`}>
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${o==="A"?"bg-white text-slate-900":"bg-white border"}`}>{o}</span> Answer {o}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">Hasil bukan diagnosis klinis. Lihat disclaimer & methodology snapshot di report.</div>
                </CardContent>
              </Card>
              <div className="absolute -bottom-4 -right-2 hidden rounded-2xl border bg-white px-4 py-3 text-xs shadow-lg sm:block">
                <div className="flex items-center gap-2 font-medium"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Professional review</div>
                <div className="text-slate-500">APPROVED • v1.0 snapshot</div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white/70 py-6 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-2 text-sm font-medium"><Award className="h-4 w-4" /> Trusted for professional use</div>
            <div className="flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="rounded-full border bg-slate-50 px-3 py-1">RBAC</span>
              <span className="rounded-full border bg-slate-50 px-3 py-1">Tenant Isolation</span>
              <span className="rounded-full border bg-slate-50 px-3 py-1">WCAG 2.2 AA</span>
              <span className="rounded-full border bg-slate-50 px-3 py-1">Mobile-first 360px+</span>
              <span className="rounded-full border bg-slate-50 px-3 py-1">Audit log</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Featured Assessments</h2>
              <p className="mt-1 text-sm text-slate-500">Engine placeholder — konten resmi dimuat setelah authorized specification.</p>
            </div>
            <Button asChild variant="ghost" className="rounded-full"><Link href="/assessment">View catalog <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((a) => <AssessmentCard key={a.slug} {...a} />)}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="rounded-3xl"><CardContent className="p-6"><div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-900 text-white"><Sparkles className="h-4 w-4" /></div><div className="mt-3 font-medium">Why this platform</div><p className="mt-2 text-sm leading-relaxed text-slate-600">Satu engine untuk banyak instrumen. Versioning immutable, scoring terpisah dari interpretasi & AI.</p></CardContent></Card>
            <Card className="rounded-3xl"><CardContent className="p-6"><div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-600 text-white"><Users className="h-4 w-4" /></div><div className="mt-3 font-medium">For Professionals</div><p className="mt-2 text-sm leading-relaxed text-slate-600">Review workflow, metodologi snapshot, dan report verifiable dengan Report ID.</p><Button asChild variant="link" className="px-0"><Link href="/professional">Learn more →</Link></Button></CardContent></Card>
            <Card className="rounded-3xl"><CardContent className="p-6"><div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-600 text-white"><Building2 className="h-4 w-4" /></div><div className="mt-3 font-medium">For Organizations</div><p className="mt-2 text-sm leading-relaxed text-slate-600">Campaign, bulk invitations, aggregate analytics dengan consent & tenant isolation.</p><Button asChild variant="link" className="px-0"><Link href="/organization">For organizations →</Link></Button></CardContent></Card>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
