import type { ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  Database,
  FileBarChart,
  LayoutGrid,
  Settings,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoButton } from "@/components/demo-button";
import { SectionHeading } from "@/components/landing/section-heading";

const features = [
  {
    icon: Users,
    title: "Peserta & Sesi Terpadu",
    desc: "Daftarkan peserta, atur paket tes, dan pantau sesi dari satu dasbor.",
    points: ["Registrasi & undang peserta", "Konfigurasi paket per kelompok", "Batas akses & jadwal terkontrol"],
  },
  {
    icon: Database,
    title: "Hasil & Laporan Terpusat",
    desc: "Skor, laporan PDF, dan arsip tersimpan terpusat — mudah dicari dan diverifikasi.",
    points: ["Skoring deterministik server-side", "Report ID di setiap laporan", "Arsip per tenant tidak tercampur"],
  },
  {
    icon: Activity,
    title: "Pantau Progres Kegiatan",
    desc: "Status pengerjaan dan laporan terpantau dari dashboard, diperbarui secara berkala.",
    points: ["Status sesi & nilai real-time", "Ringkasan per kelas/organisasi", "Aktivasi hasil tanpa rekap manual"],
  },
];

const sidebar = ["Overview", "Sesi Tes", "Peserta", "Paket Tes", "Laporan", "Analytics", "Pengaturan"] as const;
const sidebarIcons: Record<(typeof sidebar)[number], ReactNode> = {
  Overview: <LayoutGrid className="h-3 w-3" />,
  "Sesi Tes": <Activity className="h-3 w-3" />,
  Peserta: <Users className="h-3 w-3" />,
  "Paket Tes": <BriefcaseBusiness className="h-3 w-3" />,
  Laporan: <FileBarChart className="h-3 w-3" />,
  Analytics: <FileBarChart className="h-3 w-3" />,
  Pengaturan: <Settings className="h-3 w-3" />,
};

const kpis = [
  { label: "Peserta Terdaftar", value: "128", delta: "+12" },
  { label: "Sesi Berjalan", value: "4", delta: "+1" },
  { label: "Tes Selesai", value: "76%", delta: "+6%" },
  { label: "Laporan Siap", value: "3", delta: "+1" },
];

const funnel = [
  { label: "Terdaftar", value: 24 },
  { label: "Mengerjakan", value: 18 },
  { label: "Selesai", value: 12 },
  { label: "Laporan", value: 3 },
];

const rows = [
  { name: "SP-0412", pkg: "IST", status: "Selesai", date: "12 Sep", tone: "ok" },
  { name: "RA-0817", pkg: "EPPS", status: "Berjalan", date: "12 Sep", tone: "warn" },
  { name: "BN-1023", pkg: "Pauli", status: "Menunggu", date: "13 Sep", tone: "idle" },
];

export function Integrated() {
  return (
    <section id="terintegrasi" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Platform Terintegrasi"
          title="Sistem Terintegrasi Lengkap"
          subtitle="Kelola peserta, paket tes, pelaksanaan, dan laporan hasil melalui satu dashboard terpusat — sehingga setiap tahap proses asesmen mudah dipantau dan terstruktur."
        />

        {/* Tiga fitur inti */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc, points }) => (
            <div
              key={title}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700 ring-1 ring-emerald-600/10 transition group-hover:bg-emerald-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{desc}</p>
              <ul className="mt-4 mb-5 space-y-2">
                {points.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    {p}
                  </li>
                ))}
              </ul>
              <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-emerald-700">
                Buka modul
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          ))}
        </div>

        {/* Dashboard preview */}
        <div className="mt-16">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2 text-xs">
            <span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700">Alur: Terdaftar</span>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-400" />
            <span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 font-semi-bold text-emerald-700">Mengerjakan</span>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-400" />
            <span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 font-semi-bold text-emerald-700">Selesai</span>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-400" />
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 font-semibold text-amber-700">Laporan PDF</span>
          </div>

          <StatusChips />

          <div className="relative mx-auto mt-6 max-w-[820px]">
            <div className="absolute -inset-5 -z-10 rounded-[36px] bg-gradient-to-br from-emerald-200/50 via-teal-100/40 to-cyan-100/50 blur-2xl" />
            <LaptopMock />
            <p className="mt-4 text-center text-[11px] text-slate-400">
              Ilustrasi dasbor dengan data dummy — bukan data nyata. Antarmuka aktual mengikuti versi platform.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          <DemoButton className="rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-6 shadow-lg shadow-emerald-600/20" />
          <Button asChild variant="outline" size="lg" className="rounded-full border-emerald-200 bg-white text-emerald-700">
            <Link href="/register">Mulai Free Trial</Link>
          </Button>
          <Link href="/about" className="text-sm font-semibold text-slate-500 underline-offset-4 hover:text-emerald-700 hover:underline">
            Lihat cara kerja →
          </Link>
        </div>
      </div>
    </section>
  );
}

function StatusChips() {
  const chips = ["Belum dimulai", "Sedang berlangsung", "Selesai", "Perlu ditinjau", "Laporan tersedia"];
  return (
    <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-2">
      {chips.map((c) => (
        <span key={c} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] text-slate-500">
          {c}
        </span>
      ))}
    </div>
  );
}

function LaptopMock() {
  return (
    <div>
      <div className="rounded-t-[18px] border border-slate-200 bg-slate-50 px-4 pt-4 shadow-2xl shadow-emerald-900/10">
        <div className="overflow-hidden rounded-[10px] border border-slate-200 bg-white">
          <div className="flex h-full min-h-[340px]">
            {/* Sidebar */}
            <div className="hidden w-40 shrink-0 bg-[#071c17] p-3 text-[10px] text-emerald-100/80 sm:block">
              <div className="mb-3 flex items-center gap-1.5 font-bold text-white">
                <LayoutGrid className="h-3 w-3 text-emerald-400" /> Psikotest
              </div>
              {sidebar.map((m, i) => (
                <div key={m} className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${i === 0 ? "bg-emerald-500/20 text-emerald-200" : "text-emerald-100/60"}`}>
                  {sidebarIcons[m]} {m}
                </div>
              ))}
            </div>

            {/* Main */}
            <div className="min-w-0 flex-1 bg-[#f5faf6]">
              <div className="flex items-center justify-between border-b border-emerald-100 bg-white px-4 py-2 text-[11px] font-semibold text-slate-700">
                <span>Dasbor Asesmen</span>
                <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
                  <Bell className="h-3 w-3" /> 3
                </span>
              </div>

              {/* KPI */}
              <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
                {kpis.map((k) => (
                  <div key={k.label} className="rounded-lg border border-emerald-100 bg-white px-2.5 py-2">
                    <div className="text-[10px] text-slate-400">{k.label}</div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm font-black text-slate-900">{k.value}</span>
                      <span className="text-[9px] font-semibold text-emerald-600">▲ {k.delta}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts + funnel */}
              <div className="grid grid-cols-2 gap-2 px-3 pb-3">
                <div className="rounded-lg border border-emerald-100 bg-white p-2.5">
                  <div className="mb-1 text-[10px] text-slate-400">Tren Sesi</div>
                  <svg viewBox="0 0 220 64" className="w-full" aria-hidden>
                    <defs>
                      <linearGradient id="lg" x1="0" x2="1">
                        <stop offset="0" stopColor="#10b981" />
                        <stop offset="1" stopColor="#22d3ee" />
                      </linearGradient>
                    </defs>
                    <path d="M0 52 L20 46 L44 49 L70 38 L96 42 L122 30 L152 22 L184 16 L220 12 L220 64 L0 64 Z" fill="url(#lg)" opacity="0.18" />
                    <path d="M0 52 L20 46 L44 49 L70 38 L96 42 L122 30 L152 22 L184 16 L220 12" fill="none" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="220" cy="12" r="3.5" fill="#0d9488" />
                  </svg>
                </div>
                <div className="rounded-lg border border-emerald-100 bg-white p-2.5">
                  <div className="mb-1 text-[10px] text-slate-400">Completion</div>
                  <div className="flex items-center justify-center">
                    <svg viewBox="0 0 72 72" className="h-16 w-16" aria-hidden>
                      <circle cx="36" cy="36" r="28" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                      <circle cx="36" cy="36" r="28" fill="none" stroke="#10b981" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 28 * 0.76} ${2 * Math.PI * 28}`} transform="rotate(-90 36 36)" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Funnel horizontal */}
              <div className="flex items-center gap-2 px-3 pb-3">
                {funnel.map((f, i) => (
                  <div key={f.label} className="flex flex-1 flex-col items-center gap-1">
                    <div
                      className="flex w-full items-center justify-center rounded-md py-2 text-xs font-bold text-white"
                      style={{ backgroundColor: `rgba(6, 95, 70, ${1 - i * 0.18})` }}
                    >
                      {f.value}
                    </div>
                    <span className="text-[9px] text-slate-400">{f.label}</span>
                  </div>
                ))}
              </div>

              {/* Tabel peserta (dummy) */}
              <div className="overflow-hidden border-t border-emerald-100 bg-white">
                <div className="flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold text-slate-400">
                  <span>Nama</span>
                  <span className="hidden sm:inline">Paket</span>
                  <span>Status</span>
                  <span className="hidden sm:inline">Tanggal</span>
                </div>
                {rows.map((r) => (
                  <div key={r.name} className="flex items-center justify-between border-b border-emerald-50 px-3 py-2 text-[11px] last:border-0">
                    <span className="font-mono font-semibold text-slate-800">{r.name}</span>
                    <span className="hidden rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[9px] text-emerald-700 sm:inline">{r.pkg}</span>
                    <span className={`rounded-full px-2 py-px text-[9px] font-medium ${r.tone === "ok" ? "bg-emerald-50 text-emerald-700" : r.tone === "warn" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>
                      {r.status}
                    </span>
                    <span className="hidden text-slate-400 sm:inline">{r.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="mx-auto h-3 w-56 rounded-b-md bg-slate-200" />
      </div>
      <div className="mx-auto h-2 w-72 rounded-b-[14px] bg-slate-300/70" />
    </div>
  );
}