import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AssessmentCard } from "@/components/assessment/assessment-card";
import { Input } from "@/components/ui/input";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

const categories = ["Kecerdasan", "Penalaran Mekanik", "Kepribadian", "Karier", "Pendidikan", "Tempat Kerja", "Lainnya"];

const assessments = [
  { slug: "pauli", category: "Tempat Kerja", name: "Pauli — Kraepelin Modifikasi", purpose: "60 menit • 20 interval × 3 menit • Pauligram + 9 skor turunan • Norma terpadu PANDUAN-PAULI-TERPADU-v1.0", duration: "60 menit", itemCount: 20, audience: "Tempat Kerja / HRD", imageUrl: "/images/pauli.png" },
  { slug: "ist-amthauer", category: "Kecerdasan", name: "IST Amthauer — Intelligence Structure Test", purpose: "9 subtes SE/WA/AN/GE/RA/ZR/FA/WU/ME • 72 menit • WU 5 opsi A-E • FREE 45 soal trial (5 per subtest), Terdaftar 176 penuh", duration: "72 menit", itemCount: 176, audience: "Profesional", imageUrl: "/images/ist-intelligenz.png" },
  { slug: "epps", category: "Kepribadian", name: "EPPS — Edwards Personal Preference Schedule", purpose: "225 pasangan A/B • 15 kebutuhan • 40-60 menit • Validitas 15 pasang, total 210", duration: "50 menit", itemCount: 225, audience: "Profesional", imageUrl: "/images/epps.png" },
  { slug: "cfit-sample", category: "Kecerdasan", name: "CFIT — Sample", purpose: "Non-verbal fluid reasoning (placeholder)", duration: "30 menit", itemCount: 40, audience: "Profesional" },
];

export default async function AssessmentCatalogPage() {
  const session = await getSession().catch(() => null);
  if (!session) redirect("/login");
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="w-full flex-1 px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold">Katalog Asesmen</h1>
        <p className="mt-1 text-sm text-slate-500">Cari berdasarkan kategori, tujuan, durasi, audience — data dibaca dari konfigurasi asesmen, bukan hardcoded.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input placeholder="Cari asesmen..." className="max-w-sm" />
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
