"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  FileCheck,
  Award,
  User,
  LogOut,
  Sparkles,
  Timer,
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
        { href: "/assessment/pauli/session", label: "Tes Pauli", icon: Timer },
        { href: "/dashboard/reports", label: "Laporan", icon: BarChart3, badge: "semua tes" },
        { href: "/assessment/pauli/analyze", label: "Input Manual", icon: FileCheck },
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

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen w-[248px] flex-col bg-white border-r border-violet-100 shadow-sm transition-transform",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-[68px] items-center gap-3 border-b border-violet-100 px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow">
            <Sparkles className="h-4 w-4" />
          </span>
          <Link href="/dashboard" onClick={onClose} className="leading-none">
            <div className="text-sm font-semibold tracking-tight text-slate-900">Psikotest</div>
            <div className="text-[11px] tracking-widest text-violet-600">USER • {role}</div>
          </Link>
          <span className="ml-auto hidden lg:inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          {groups.map((g) => (
            <div key={g.title} className="mb-5">
              <button
                onClick={() => setCollapsed((prev) => ({ ...prev, [g.title]: !prev[g.title] }))}
                className="flex w-full items-center justify-between px-2 py-1 text-[11px] font-semibold tracking-widest text-slate-400 hover:text-slate-600"
              >
                {g.title}
                {collapsed[g.title] ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
              {!collapsed[g.title] && (
                <div className="mt-1 space-y-1">
                  {g.items.map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition",
                          active ? "bg-violet-600 text-white shadow" : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                        {item.badge && <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">{item.badge}</span>}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          <div className="mt-4 rounded-2xl border border-violet-100 bg-violet-50/50 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-700"><Timer className="h-3.5 w-3.5" /> Tes Pauli</div>
            <div className="mt-1 text-xs leading-relaxed text-slate-600">60 menit • 20 interval • Pauligram X=Interval Y=Pencapaian</div>
            <Link href="/assessment/pauli/session" onClick={onClose} className="mt-2 flex rounded-xl bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700">Mulai Tes →</Link>
          </div>
        </div>

        <div className="border-t border-violet-100 p-4">
          <div className="flex items-center gap-3 rounded-2xl border border-violet-100 bg-violet-50 px-3 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow">
              <User className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-slate-900">{name}</div>
              <div className="text-xs text-violet-600">{role}</div>
            </div>
          </div>
          <button
onClick={() => { fetch("/api/auth/logout", { method: "POST", headers: { "x-csrf-token": document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "" } }).finally(() => { router.push("/login"); router.refresh(); }); }}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2 text-xs text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" /> Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
