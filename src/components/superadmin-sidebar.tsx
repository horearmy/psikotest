"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Building2,
  Users,
  FileText,
  Activity,
  Award,
  ScrollText,
  CreditCard,
  Settings,
  ChevronDown,
  ChevronRight,
  Shield,
  LogOut,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };
type NavGroup = { title: string; items: NavItem[] };

const groups: NavGroup[] = [
  {
    title: "OVERVIEW",
    items: [
      { href: "/superadmin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/superadmin/analytics", label: "Analytics", icon: Activity },
    ],
  },
  {
    title: "PELANGGAN",
    items: [
      { href: "/superadmin/tenants", label: "Tenants", icon: Building2 },
      { href: "/superadmin/users", label: "Users", icon: Users },
      { href: "/superadmin/verifications", label: "Verifikasi Pendaftar", icon: UserCheck },
      { href: "/superadmin/organizations", label: "Organizations", icon: Building2 },
    ],
  },
  {
    title: "OPERASIONAL",
    items: [
      { href: "/superadmin/assessments", label: "Assessments", icon: FileText },
      { href: "/superadmin/sessions", label: "Sessions", icon: Activity },
      { href: "/superadmin/results", label: "Results", icon: Award },
    ],
  },
  {
    title: "SISTEM",
    items: [
      { href: "/superadmin/audit", label: "Audit Log", icon: ScrollText },
      { href: "/superadmin/billing", label: "Billing", icon: CreditCard },
      { href: "/superadmin/settings", label: "Settings", icon: Settings },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/superadmin") return pathname === href;
  return pathname === href || pathname.startsWith(href + "/");
}

export function SuperadminSidebar({ open, onClose, name }: { open: boolean; onClose: () => void; name: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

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
      {open && <div aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen w-[248px] flex-col bg-gradient-to-b from-green-950 via-emerald-950 to-teal-950 text-green-100 transition-transform shadow-xl",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-[68px] items-center gap-3 border-b border-white/10 px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-green-700 shadow">
            <Sparkles className="h-4 w-4" />
          </span>
          <Link href="/superadmin" onClick={onClose} className="leading-none">
            <div className="text-sm font-semibold tracking-tight text-white">Psikotest</div>
            <div className="text-[11px] tracking-widest text-green-200">SUPERADMIN</div>
          </Link>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/15 px-2 py-1 text-[10px] font-medium text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> LIVE
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          {groups.map((g) => (
            <div key={g.title} className="mb-5">
              <button
                onClick={() => setCollapsed((prev) => ({ ...prev, [g.title]: !prev[g.title] }))}
                aria-expanded={!collapsed[g.title]}
                aria-controls={`superadmin-nav-${g.title}`}
                className="flex w-full items-center justify-between px-2 py-1 text-[11px] font-semibold tracking-widest text-green-300 hover:text-white"
              >
                {g.title}
                {collapsed[g.title] ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
              {!collapsed[g.title] && (
                <div id={`superadmin-nav-${g.title}`} className="mt-1 space-y-1">
                  {g.items.map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition",
                          active ? "bg-white text-green-700 shadow" : "text-green-200 hover:bg-white/15 hover:text-white"
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-3 py-3 backdrop-blur">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow">
              <Shield className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-white">{name}</div>
              <div className="text-xs text-green-200">Super Admin</div>
            </div>
          </div>
          <button
onClick={() => { fetch("/api/auth/logout", { method: "POST", headers: { "x-csrf-token": document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "" } }).finally(() => { router.push("/"); router.refresh(); }); }}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2 text-xs text-green-100 hover:bg-white/15"
          >
            <LogOut className="h-3.5 w-3.5" /> Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
