import Link from "next/link";
import { ArrowRight, Brain, ClipboardList, Puzzle, SlidersHorizontal, Timer as TimerIcon, Users } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";

const tests = [
  {
    icon: Brain,
    name: "Tes Kecerdasan",
    tag: "IST",
    desc: "9 subtes · 176 soal · psikogram lengkap",
    href: "/assessment/ist-amthauer",
    bg: "bg-orange-50",
    ic: "text-orange-600",
    ring: "ring-orange-100",
  },
  {
    icon: Users,
    name: "Tes Kepribadian",
    tag: "EPPS",
    desc: "225 pasangan A/B · 15 skala kebutuhan",
    href: "/assessment/epps",
    bg: "bg-purple-50",
    ic: "text-purple-600",
    ring: "ring-purple-100",
  },
  {
    icon: TimerIcon,
    name: "Tes Ketelitian",
    tag: "Pauli",
    desc: "20 interval · Pauligram & 9 skor turunan",
    href: "/assessment/pauli",
    bg: "bg-amber-50",
    ic: "text-amber-600",
    ring: "ring-amber-100",
  },
  {
    icon: Puzzle,
    name: "Tes Non-Verbal",
    tag: "CFIT",
    desc: "Fluid reasoning · versi sample 40 nomor",
    href: "/assessment/cfit-sample",
    bg: "bg-sky-50",
    ic: "text-sky-600",
    ring: "ring-sky-100",
  },
  {
    icon: SlidersHorizontal,
    name: "Custom Test",
    tag: "Sesuai kebutuhan",
    desc: "Rakit paket, durasi, jadwal & akses Anda",
    href: "/assessment",
    bg: "bg-emerald-50",
    ic: "text-emerald-700",
    ring: "ring-emerald-100",
  },
  {
    icon: ClipboardList,
    name: "Asesmen Klasikal",
    tag: "Massal & kelas",
    desc: "Satu alur untuk ratusan peserta sekaligus",
    href: "/organization",
    bg: "bg-slate-50",
    ic: "text-slate-600",
    ring: "ring-slate-100",
  },
];

export function TestCatalog() {
  return (
    <section className="bg-[#f5faf6] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Katalog"
            title="Berbagai Alat Tes Psikologi"
            subtitle="Tersedia alat tes standar dan custom sesuai kebutuhan Anda."
          />
          <Link
            href="/assessment"
            className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50"
          >
            Lihat Semua Tes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tests.map(({ icon: Icon, name, tag, desc, href, bg, ic, ring }) => (
            <Link
              key={name}
              href={href}
              className={`group rounded-2xl border border-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${bg} ${ring}`}
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ${ic} ${ring}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-slate-900">{name}</h3>
              <p className="mt-1 inline-flex rounded-full bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {tag}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700">
                Buka <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}