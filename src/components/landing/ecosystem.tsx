import Link from "next/link";
import { KeyRound, LayoutDashboard, Library, Terminal } from "lucide-react";

const apps = [
  {
    icon: Library,
    name: "Katalog Asesmen",
    desc: "Pauli, IST Amthauer, EPPS, dan CFIT yang selalu dapat diakses.",
    href: "/assessment",
    tag: "Produk utama",
  },
  {
    icon: LayoutDashboard,
    name: "Dashboard Peserta",
    desc: "Riwayat, sesi berjalan, dan laporan setiap peserta dalam satu halaman.",
    href: "/dashboard",
    tag: "Produk utama",
  },
  {
    icon: Terminal,
    name: "API v1",
    desc: "Integrasi berbasis x-api-key untuk ekosistem eksternal Anda.",
    href: "/pricing",
    tag: "Integrasi",
  },
  {
    icon: KeyRound,
    name: "Masuk via Google OAuth",
    desc: "Autentikasi akun Google langsung tanpa password tambahan.",
    href: "/login",
    tag: "Integrasi",
  },
];

export function Ecosystem() {
  return (
    <section className="border-y border-emerald-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">Ekosistem & Integrasi</h2>
          <span className="text-xs text-slate-400">Produk & lini yang berjalan di platform yang sama</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {apps.map((a) => (
            <Link
              key={a.name}
              href={a.href}
              className="group flex gap-3 rounded-2xl border border-slate-100 bg-[#fcfcf9] p-4 transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
                <a.icon className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-slate-900 group-hover:text-emerald-700">
                    {a.name}
                  </span>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                    {a.tag}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}