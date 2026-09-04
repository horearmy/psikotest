"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { Menu } from "lucide-react";

export function DashboardShell({ name, role, username, children }: { name: string; role: string; username?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#f8f7ff]">
      <DashboardSidebar open={open} onClose={() => setOpen(false)} name={name} role={role} username={username} />
      <div className="lg:pl-[248px]">
        <div className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-violet-100 bg-white/80 px-4 backdrop-blur sm:px-6 lg:hidden">
          <button onClick={() => setOpen(true)} className="rounded-xl border bg-white p-2">
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold">Dashboard</span>
        </div>
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
