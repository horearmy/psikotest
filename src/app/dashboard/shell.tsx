"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { Menu } from "lucide-react";
import { NotificationBell } from "@/components/notifications/notification-bell";

export function DashboardShell({ name, role, username, children }: { name: string; role: string; username?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-slate-50/80">
      <DashboardSidebar open={open} onClose={() => setOpen(false)} name={name} role={role} username={username} />
      <div className="lg:pl-[248px]">
        <div className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-lg sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} aria-label="Buka menu" className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:bg-slate-50 lg:hidden">
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-slate-900">Dashboard</span>
              <span className="hidden text-slate-400 sm:inline">/</span>
              <span className="hidden rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 sm:inline">{role}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Sistem normal
            </span>
            <NotificationBell />
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-bold text-white ring-2 ring-white shadow-sm" title={name}>
              {name.slice(0, 2).toUpperCase()}
            </span>
          </div>
        </div>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
