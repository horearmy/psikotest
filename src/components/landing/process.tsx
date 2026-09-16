import { CalendarCheck, FileDown, PlayCircle, UserPlus } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";

const steps = [
  {
    icon: UserPlus,
    title: "Daftar Akun",
    desc: "Buat akun organisasi atau individu dalam hitungan menit.",
  },
  {
    icon: CalendarCheck,
    title: "Atur Tes",
    desc: "Pilih jenis tes, atur jadwal, durasi, dan akses peserta.",
  },
  {
    icon: PlayCircle,
    title: "Pelaksanaan",
    desc: "Peserta mengerjakan tes secara online dengan progres autosave.",
  },
  {
    icon: FileDown,
    title: "Lihat Hasil",
    desc: "Laporan psikogram lengkap siap diunduh dengan Report ID.",
  },
];

export function Process() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Alur"
          title="Proses Mudah dalam 4 Langkah"
          subtitle="Mulai asesmen psikologi hanya dalam beberapa langkah sederhana."
        />
        <div className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="pointer-events-none absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-emerald-200 to-transparent lg:block" />
          {steps.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="relative text-center">
              <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg shadow-emerald-600/25 ring-4 ring-emerald-50">
                <Icon className="h-6 w-6" />
                <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-emerald-300">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mx-auto mt-2 max-w-[240px] text-sm leading-relaxed text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}