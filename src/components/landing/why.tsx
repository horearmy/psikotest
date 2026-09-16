import Link from "next/link";
import { Database, FileText, Headset, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/landing/section-heading";

const values = [
  {
    icon: Zap,
    title: "Efisiensi Proses",
    desc: "Kurangi pekerjaan administratif dan percepat seleksi.",
    points: ["Otomasi skoring & laporan", "Tanpa cetak-kirim-ketik", "Percepat evaluasi per batch"],
  },
  {
    icon: Database,
    title: "Data Terpusat",
    desc: "Semua peserta, sesi, dan hasil dalam satu tempat.",
    points: ["Satu dashboard peserta & sesi", "Tidak ada duplikasi rekap", "Pencarian & ekspor mudah"],
  },
  {
    icon: FileText,
    title: "Laporan Terstruktur",
    desc: "Hasil tersedia rapi dan dapat diverifikasi.",
    points: ["PDF konsisten + Report ID", "Metadata & snapshot metodologi", "Arsip per tenant terbaca"],
  },
  {
    icon: Headset,
    title: "Dukungan Ahli",
    desc: "Anda tidak sendiri menyiapkan asesmen.",
    points: ["Konsultasi pemilihan instrumen", "Setup & panduan penggunaan", "Dukungan operasional"],
  },
];

export function Why() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Nilai"
          title="Platform asesmen terintegrasi untuk proses yang modern"
          subtitle="Satu keputusan untuk mengubah alur asesmen dari manual dan tercecer menjadi terdokumentasi."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ icon: Icon, title, desc, points }) => (
            <div key={title} className="flex flex-col rounded-2xl border border-emerald-100 bg-[#fcfcf9] p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{desc}</p>
              <ul className="mt-4 mb-5 space-y-2">
                {points.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    {p}
                  </li>
                ))}
              </ul>
              {title === "Dukungan Ahli" && (
                <div className="mt-auto">
                  <Button asChild variant="outline" size="sm" className="rounded-full border-emerald-200 bg-white">
                    <Link href="/about">Hubungi Tim Kami</Link>
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}