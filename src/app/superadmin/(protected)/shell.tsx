"use client";

import { useState } from "react";
import { SuperadminSidebar } from "@/components/superadmin-sidebar";
import { Menu } from "lucide-react";
import { NotificationBell } from "@/components/notifications/notification-bell";

export function SuperadminShell({ name, children }: { name: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <SuperadminSidebar open={open} onClose={() => setOpen(false)} name={name} />
      <div className="lg:pl-[248px]">
        <div className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:px-6 lg:hidden">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} aria-label="Buka menu" className="rounded-xl border bg-white p-2">
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold">Superadmin</span>
          </div>
          <NotificationBell />
        </div>
        <div className="hidden lg:flex h-14 items-center justify-end gap-3 border-b border-slate-200 bg-white/80 px-6 backdrop-blur">
          <span className="text-xs text-slate-500">Superadmin</span>
          <NotificationBell />
        </div>
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
