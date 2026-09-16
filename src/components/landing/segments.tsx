import {
  Briefcase,
  Building2,
  GraduationCap,
  HeartPulse,
  Landmark,
  Shield,
  TrendingUp,
  UserSearch,
} from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";

const industries = [
  { icon: Landmark, label: "Pemerintahan" },
  { icon: Building2, label: "BUMN & BUMD" },
  { icon: Briefcase, label: "Swasta" },
  { icon: GraduationCap, label: "Pendidikan" },
  { icon: HeartPulse, label: "Kesehatan" },
  { icon: Shield, label: "TNI / Polri" },
  { icon: UserSearch, label: "Rekrutmen" },
  { icon: TrendingUp, label: "Pengembangan SDM" },
];

export function Segments() {
  return (
    <section id="solusi" className="bg-[#f5faf6] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Sektor"
          title="Digunakan di Berbagai Industri"
          subtitle="Solusi asesmen psikologi untuk berbagai sektor — dirancang fleksibel mengikuti kebutuhan organisasi Anda."
        />
        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {industries.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="group flex flex-col items-center gap-3 rounded-2xl border border-emerald-100 bg-white px-3 py-6 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700 ring-1 ring-emerald-600/10 transition group-hover:bg-emerald-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold leading-tight text-slate-700">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}