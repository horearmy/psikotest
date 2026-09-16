import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AssessmentCard } from "@/components/assessment/assessment-card";
import { SectionHeading } from "@/components/landing/section-heading";

export const featured = [
  { slug: "pauli", category: "Kinerja Kerja", name: "Pauli — Kraepelin", purpose: "60 menit • 20 interval × 3 menit • Pauligram + 9 skor turunan + norma terpadu", duration: "60 menit", itemCount: 20, audience: "Tempat Kerja / HRD", availability: "Norma terpadu PANDUAN-PAULI-TERPADU-v1.0", imageUrl: "/images/pauli.png" },
  { slug: "ist-amthauer", category: "Kecerdasan", name: "IST Amthauer", purpose: "9 subtes SE/WA/AN/GE/RA/ZR/FA/WU/ME • 72 menit • WU 5 opsi gambar", duration: "72 menit", itemCount: 176, audience: "Profesional", availability: "FREE 45 soal trial (5 per subtest) • Terdaftar 176 penuh (WU A-E)", imageUrl: "/images/ist-intelligenz.png" },
  { slug: "epps", category: "Kepribadian", name: "EPPS — Edwards", purpose: "225 pasangan A/B • 15 kebutuhan • 40-60 menit • Validitas konsistensi 15 pasang", duration: "50 menit", itemCount: 225, audience: "Profesional", availability: "FREE 225 soal — laporan terkunci, PRO buka laporan", imageUrl: "/images/epps.png" },
  { slug: "cfit-sample", category: "Kecerdasan", name: "CFIT — Sample", purpose: "Non-verbal fluid reasoning • Skala non-verbal terstandar", duration: "30 menit", itemCount: 40, audience: "Profesional", availability: "Sample engine — bukan instrumen resmi" },
];

export function Assessments() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            align="left"
            eyebrow="Katalog"
            title="Asesmen Unggulan"
            subtitle="Empat instrumen standar psikometri dalam satu engine deterministik — bukan sekadar kuis hardcode."
          />
          <Button asChild variant="outline" className="rounded-full border-emerald-200 bg-white">
            <Link href="/assessment">
              Lihat Katalog <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((a) => (
            <AssessmentCard key={a.slug} {...a} />
          ))}
        </div>
      </div>
    </section>
  );
}