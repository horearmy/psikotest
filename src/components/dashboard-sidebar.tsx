"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  Award,
  User,
  LogOut,
  Sparkles,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string };
type NavGroup = { title: string; items: NavItem[] };

function getGroups(role: string, isDemo: boolean): NavGroup[] {
  const base: NavGroup[] = [
    {
      title: "UTAMA",
      items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
    },
    {
      title: "ASESMEN",
      items: [
        { href: "/dashboard/reports", label: "Laporan", icon: BarChart3, badge: "semua tes" },
        { href: "/assessment/pauli", label: "Panduan Pauli", icon: BookOpen },
        { href: "/assessment", label: "Katalog Asesmen", icon: ClipboardList },
        { href: "/dashboard#results", label: "Hasil Saya", icon: Award },
      ],
    },
    {
      title: "AKUN",
      items: [
        { href: "/dashboard/profile", label: "Profil", icon: User },
        { href: "/dashboard/billing", label: "Billing", icon: Building2 },
        // Tenant / Builder hanya untuk ADMIN/MANAGER, demo PARTICIPANT tidak dapat masuk builder
        ...((role === "ADMIN" || role === "MANAGER" || role === "SUPER_ADMIN") && !isDemo ? [{ href: "/organization", label: "Tenant", icon: Building2 } as NavItem] : []),
      ],
    },
  ];
  return base;
}

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(href + "/");
}

export function DashboardSidebar({ open, onClose, name, role, username }: { open: boolean; onClose: () => void; name: string; role: string; username?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const isDemo = username === "demo" || name === "Demo User";
  const groups = getGroups(role, isDemo);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {open && <div aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={onClose} />}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen w-[248px] flex-col bg-slate-950 border-r border-slate-800/80 transition-transform",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="relative flex h-[68px] items-center gap-3 px-5">
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-slate-700/60 to-transparent" />
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-teal-950/40 ring-1 ring-white/10">
            <Sparkles className="h-4 w-4" />
          </span>
          <Link href="/dashboard" onClick={onClose} className="leading-none">
            <div className="text-sm font-semibold tracking-tight text-white">Psikotest</div>
            <div className="text-[11px] tracking-widest text-slate-500">ENTERPRISE • {role}</div>
          </Link>
          <span className="ml-auto hidden lg:inline-flex h-2 w-2 rounded-full bg-emerald-400 ring-4 ring-emerald-400/20" />
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          {groups.map((g) => (
            <div key={g.title} className="mb-5">
              <button
                onClick={() => setCollapsed((prev) => ({ ...prev, [g.title]: !prev[g.title] }))}
                aria-expanded={!collapsed[g.title]}
                aria-controls={`dashboard-nav-${g.title}`}
                className="flex w-full items-center justify-between px-2 py-1 text-[11px] font-semibold tracking-widest text-slate-500 hover:text-slate-300"
              >
                {g.title}
                {collapsed[g.title] ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
              {!collapsed[g.title] && (
                <div id={`dashboard-nav-${g.title}`} className="mt-1 space-y-0.5">
                  {g.items.map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "group/item relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition",
                          active
                            ? "bg-white/10 text-white shadow-inner ring-1 ring-white/10"
                            : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                        )}
                      >
                        {active && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-emerald-400 to-teal-400" />}
                        <item.icon className={cn("h-4 w-4 transition", active ? "text-green-300" : "text-slate-500 group-hover/item:text-slate-300")} />
                        {item.label}
                        {item.badge && <span className="ml-auto rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300 ring-1 ring-amber-400/30">{item.badge}</span>}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800/80 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3 ring-1 ring-white/5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-bold text-white ring-2 ring-white/10">
              {name.slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-white">{name}</div>
              <div className="text-xs text-slate-500">{role}</div>
            </div>
          </div>
          <button
            onClick={() => { fetch("/api/auth/logout", { method: "POST", headers: { "x-csrf-token": document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "" } }).finally(() => { router.push("/login"); router.refresh(); }); }}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/60 py-2 text-xs text-slate-400 transition hover:bg-slate-800/60 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
