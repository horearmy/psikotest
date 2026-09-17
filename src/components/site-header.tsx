"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, LayoutDashboard, LogOut, Menu, Search, Sparkles, X } from "lucide-react";
import { BackLogoutConfirm } from "./back-logout-confirm";
import { NotificationBell } from "./notifications/notification-bell";

type NavChild = { href: string; label: string; desc?: string };
type NavItem = { href?: string; label: string; children?: NavChild[] };

const publicNavSections: NavItem[] = [
  { href: "/", label: "Beranda" },
  { href: "/about", label: "Tentang Kami" },
  {
    label: "Layanan",
    children: [
      { href: "/professional", label: "Klinis & Profesional", desc: "Biro psikologi, psikolog, asesor" },
      { href: "/organization", label: "Organisasi", desc: "Rekrutmen & asesmen klasikal/massal" },
      { href: "/dashboard", label: "Dashboard", desc: "Hasil, riwayat, dan laporan Anda" },
    ],
  },
  { href: "/#solusi", label: "Solusi" },
  {
    label: "Tes Psikologi",
    children: [
      { href: "/assessment", label: "Katalog Tes", desc: "Semua instrumen psikotes online" },
      { href: "/assessment/pauli", label: "Tes Pauli", desc: "Ketelitian & daya tahan kerja" },
      { href: "/assessment/ist-amthauer", label: "Tes IST", desc: "Kecerdasan struktural Amthauer" },
      { href: "/assessment/epps", label: "Tes EPPS", desc: "Kepribadian • 225 pasangan" },
    ],
  },
  { href: "/pricing", label: "Harga" },
  { href: "/about", label: "Kontak" },
];

const appNavSections: NavItem[] = [
  { href: "/dashboard", label: "Beranda" },
  { href: "/dashboard/reports", label: "Hasil" },
  { href: "/assessment", label: "Katalog Tes" },
  {
    label: "Tes Psikologi",
    children: [
      { href: "/assessment/pauli", label: "Tes Pauli", desc: "Ketelitian & daya tahan kerja" },
      { href: "/assessment/ist-amthauer", label: "Tes IST", desc: "Kecerdasan struktural Amthauer" },
      { href: "/assessment/epps", label: "Tes EPPS", desc: "Kepribadian • 225 pasangan" },
    ],
  },
  { href: "/dashboard/billing", label: "Billing" },
  { href: "/dashboard/profile", label: "Profil" },
];

export function SiteHeader() {
  const [session, setSession] = useState<{ name: string; role: string } | null>(null);
  const [open, setOpen] = useState(false);
  const navSections = session ? appNavSections : publicNavSections;

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setSession(d.user);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <BackLogoutConfirm isLoggedIn={!!session} />
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href={session ? "/dashboard" : "/"} className="flex shrink-0 items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="bg-gradient-to-r from-emerald-700 to-teal-700 bg-clip-text text-[15px] font-bold tracking-tight text-transparent">Psikotest</span>
              <span className="text-[11px] tracking-widest text-green-500">PLATFORM</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 text-sm lg:flex">
            {navSections.map((s) =>
              s.children ? (
                <div key={s.label} className="group relative">
                  <button type="button" className="flex items-center gap-1 rounded-full px-3.5 py-1.5 text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700">
                    {s.label}
                    <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
                  </button>
                  <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="w-64 overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
                      {s.children.map((c) => (
                        <Link key={c.href} href={c.href} className="block rounded-xl px-3 py-2.5 transition hover:bg-emerald-50">
                          <span className="block text-sm font-semibold text-slate-800">{c.label}</span>
                          {c.desc && <span className="mt-0.5 block text-xs leading-snug text-slate-400">{c.desc}</span>}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : s.href ? (
                <Link key={s.label} href={s.href} className="rounded-full px-3.5 py-1.5 text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700">
                  {s.label}
                </Link>
              ) : null,
            )}
          </nav>

          <div className="flex items-center gap-2">
            {session ? (
              <>
                <span className="hidden items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs sm:inline-flex">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> {session.name} <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] text-green-700">{session.role}</span>
                </span>
                <NotificationBell />
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link href="/dashboard" className="inline-flex items-center gap-1.5"><LayoutDashboard className="h-3.5 w-3.5" /> Dashboard</Link>
                </Button>
                <form action="/api/auth/logout" method="post" className="inline-flex">
                  <Button variant="outline" size="sm" type="submit" className="rounded-full">
                    <LogOut className="mr-1 h-3.5 w-3.5" /> Keluar
                  </Button>
                </form>
              </>
            ) : (
              <>
                <Link href="/assessment" aria-label="Cari tes psikologi" className="hidden h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700 sm:flex">
                  <Search className="h-4 w-4" />
                </Link>
                <Button asChild variant="outline" size="sm" className="hidden rounded-full sm:inline-flex">
                  <Link href="/login">Masuk</Link>
                </Button>
                <Button asChild size="sm" className="hidden rounded-full px-5 shadow sm:inline-flex">
                  <Link href="/register">Daftar Gratis</Link>
                </Button>
              </>
            )}
            <button
              type="button"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              onClick={() => setOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-slate-100 bg-white lg:hidden">
            <nav className="mx-auto max-w-6xl space-y-1 px-4 py-4 sm:px-6">
              {navSections.map((s) =>
                s.children ? (
                  <details key={s.label} className="group rounded-xl border border-slate-100 px-3 py-2">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-slate-800">
                      {s.label}
                      <ChevronDown className="h-3.5 w-3.5 text-slate-400 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="mt-2 space-y-1 pb-1">
                      {s.children.map((c) => (
                        <Link key={c.href} href={c.href} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-1.5 text-sm text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700">
                          {c.label}
                          {c.desc && <span className="mt-0.5 block text-[11px] leading-snug text-slate-400">{c.desc}</span>}
                        </Link>
                      ))}
                    </div>
                  </details>
                ) : s.href ? (
                  <Link key={s.label} href={s.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 transition hover:bg-emerald-50 hover:text-emerald-700">
                    {s.label}
                  </Link>
                ) : null,
              )}
              <div className="flex gap-2 pt-2">
                {session ? (
                  <>
                    <Button asChild size="sm" className="flex-1 rounded-full">
                      <Link href="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>
                    </Button>
                    <form action="/api/auth/logout" method="post" className="flex-1">
                      <Button variant="outline" size="sm" type="submit" className="w-full rounded-full">Keluar</Button>
                    </form>
                  </>
                ) : (
                  <>
                    <Button asChild size="sm" className="flex-1 rounded-full">
                      <Link href="/login" onClick={() => setOpen(false)}>Masuk</Link>
                    </Button>
                    <Button asChild size="sm" className="flex-1 rounded-full">
                      <Link href="/register" onClick={() => setOpen(false)}>Daftar Gratis</Link>
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}