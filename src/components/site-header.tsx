"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Sparkles, LayoutDashboard, LogOut } from "lucide-react";
import { BackLogoutConfirm } from "./back-logout-confirm";
import { NotificationBell } from "./notifications/notification-bell";

const publicNav = [
  { href: "/assessment", label: "Assessment" },
  { href: "/professional", label: "Professional" },
  { href: "/organization", label: "Organization" },
  { href: "/pricing", label: "Pricing" },
];

const userNav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/assessment", label: "Assessment" },
];

export function SiteHeader() {
  const [session, setSession] = useState<{ name: string; role: string } | null>(null);
  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setSession(d.user);
      })
      .catch(() => {});
  }, []);
  const nav = session ? userNav : publicNav;
  return (
    <>
      <BackLogoutConfirm isLoggedIn={!!session} />
      <header className="sticky top-0 z-40 w-full border-b border-green-200/50 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="bg-gradient-to-r from-emerald-700 to-teal-700 bg-clip-text text-[15px] font-bold tracking-tight text-transparent">Psikotest</span>
            <span className="text-[11px] tracking-widest text-green-500">PLATFORM</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 rounded-full border border-green-200 bg-green-50/70 p-1 text-sm md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3.5 py-1.5 text-slate-600 transition hover:bg-white hover:text-green-700 hover:shadow-sm">
              {n.label}
            </Link>
          ))}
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
              <span className="hidden items-center gap-1.5 rounded-full border border-green-200 bg-gradient-to-r from-emerald-600 to-teal-700 px-3 py-1.5 text-xs font-medium text-white shadow sm:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5" /> Psychometric Integrity
              </span>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link href="/login">Masuk</Link>
              </Button>
              <Button asChild size="sm" className="rounded-full px-5 shadow">
                <Link href="/assessment">Mulai Tes</Link>
              </Button>
            </>
          )}
        </div>
        </div>
      </header>
    </>
  );
}
