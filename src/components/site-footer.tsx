import Link from "next/link";
import { Award, Lock, MessageCircle, Shield } from "lucide-react";

const columns = [
  {
    title: "Asesmen",
    links: [
      { href: "/assessment", label: "Katalog Tes" },
      { href: "/assessment/pauli", label: "Tes Pauli" },
      { href: "/assessment/ist-amthauer", label: "Tes IST" },
      { href: "/assessment/epps", label: "Tes EPPS" },
    ],
  },
  {
    title: "Platform",
    links: [
      { href: "/professional", label: "Klinis & Profesional" },
      { href: "/organization", label: "Organisasi" },
      { href: "/pricing", label: "Harga & Paket" },
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
  {
    title: "Kontak",
    links: [
      { href: "/about", label: "Hubungi Kami" },
      { href: "/faq", label: "FAQ" },
      { href: "/login", label: "Masuk" },
      { href: "/register", label: "Daftar Akun" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
                <MessageCircle className="h-4 w-4" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="bg-gradient-to-r from-emerald-700 to-teal-700 bg-clip-text text-[15px] font-bold tracking-tight text-transparent">
                  Psikotest
                </span>
                <span className="text-[11px] tracking-widest text-green-500">PLATFORM</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500">
              Platform asesmen psikologi terpercaya — engine deterministik, laporan dapat diverifikasi,
              dan jejak audit berantai di setiap sesi.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-100 bg-slate-50 px-2.5 py-1 text-slate-600">
                <Shield className="h-3 w-3" /> Deterministic scoring
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-100 bg-slate-50 px-2.5 py-1 text-slate-600">
                <Lock className="h-3 w-3" /> Tenant isolation
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-100 bg-slate-50 px-2.5 py-1 text-slate-600">
                <Award className="h-3 w-3" /> Professional review
              </span>
            </div>
          </div>
          {columns.map((c) => (
            <div key={c.title}>
              <div className="text-sm font-semibold text-slate-900">{c.title}</div>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition hover:text-emerald-700">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Psikotest. Hasil asesmen bukan diagnosis klinis.</span>
          <span>WCAG 2.2 AA · Mobile-first · Audit log berantai</span>
        </div>
      </div>
    </footer>
  );
}