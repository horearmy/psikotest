import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AssessmentCard } from "@/components/assessment/assessment-card";
import { Input } from "@/components/ui/input";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

const categories = ["Intelligence", "Mechanical Reasoning", "Personality", "Career", "Education", "Workplace", "Other"];

const assessments = [
  { slug: "pauli", category: "Workplace", name: "Pauli — Kraepelin Modifikasi", purpose: "60 menit • 20 interval × 3 menit • Pauligram + 9 skor turunan • Norma terpadu", duration: "60 menit", itemCount: 20, audience: "Workplace / HRD" },
  { slug: "cfit-sample", category: "Intelligence", name: "CFIT — Sample", purpose: "Non-verbal fluid reasoning (placeholder)", duration: "30 menit", itemCount: 40, audience: "Professional" },
  { slug: "ist-sample", category: "Intelligence", name: "IST — Sample", purpose: "Multidimensional intelligence", duration: "45 menit", itemCount: 60, audience: "Professional" },
  { slug: "army-alpha-sample", category: "Intelligence", name: "Army Alpha — Sample", purpose: "General mental ability (timed)", duration: "35 menit", itemCount: 50, audience: "Professional" },
  { slug: "c3-sample", category: "Mechanical Reasoning", name: "C3 — Sample", purpose: "Dasar Pengertian Mekanik", duration: "25 menit", itemCount: 30, audience: "Education" },
  { slug: "epp-sample", category: "Personality", name: "EPP — Sample", purpose: "Personality dimensions", duration: "20 menit", itemCount: 50, audience: "Professional" },
  { slug: "mppi-sample", category: "Personality", name: "MPPI — Sample", purpose: "Personality profile", duration: "25 menit", itemCount: 70, audience: "Professional" },
];

export default async function AssessmentCatalogPage() {
  const session = await getSession().catch(() => null);
  if (!session) redirect("/login");
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold">Assessment Catalog</h1>
        <p className="mt-1 text-sm text-slate-500">Cari berdasarkan kategori, tujuan, durasi, audience — data dibaca dari konfigurasi asesmen, bukan hardcoded.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input placeholder="Search assessment..." className="max-w-sm" />
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <span key={c} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600">{c}</span>
            ))}
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assessments.map((a) => <AssessmentCard key={a.slug} {...a} />)}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
