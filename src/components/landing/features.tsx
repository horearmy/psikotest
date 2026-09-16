import { Cloud, FileCheck2, Puzzle, ShieldCheck, SlidersHorizontal, Zap } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";

const features = [
  {
    icon: Puzzle,
    title: "Akurat dan Terstandar",
    desc: "Konfigurasi instrumen mengikuti norma & metodologi resmi.",
    points: ["Norma terpadu per versi", "Snapshot metodologi", "Tanpa AI mengubah skor"],
  },
  {
    icon: ShieldCheck,
    title: "Aman dan Terpercaya",
    desc: "Jawaban dan nilai dikunci server-side dengan jejak audit.",
    points: ["Skor deterministik", "Audit log berantai", "Isolasi data per tenant"],
  },
  {
    icon: Zap,
    title: "Mudah Digunakan",
    desc: "Alur daftar–atur–kerjakan–lihat hasil tanpa pelatihan panjang.",
    points: ["Akses lintas perangkat", "Onboarding terpandu", "Autosave progress"],
  },
  {
    icon: FileCheck2,
    title: "Laporan Komprehensif",
    desc: "PDF profesional: ringkasan, grafik, interpretasi, dan rekomendasi.",
    points: ["Report ID terverifikasi", "Format konsisten", "Arsip per tenant"],
  },
  {
    icon: SlidersHorizontal,
    title: "Fleksibel & Dapat Disesuaikan",
    desc: "Paket, durasi, jadwal, dan akses diatur sesuai kebutuhan.",
    points: ["Konfigurasi administratif", "Custom test", "Skenario klasikal/massal"],
  },
  {
    icon: Cloud,
    title: "Berbasis Cloud, Di Mana Saja",
    desc: "Buka tes dari browser — tanpa instalasi, tersinkron real-time.",
    points: ["Tanpa aplikasi terpasang", "Status real-time", "Multi-perangkat"],
  },
];

export function Features() {
  return (
    <section className="bg-[#f5faf6] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Keunggulan"
          title="Fitur inti untuk asesmen yang dapat dipercaya"
          subtitle="Setiap fitur dirancang menjaga akurasi skor dan merapikan alur kerja Anda."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc, points }) => (
            <div
              key={title}
              className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700 ring-1 ring-emerald-600/10">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{desc}</p>
              <ul className="mt-4 space-y-2">
                {points.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}