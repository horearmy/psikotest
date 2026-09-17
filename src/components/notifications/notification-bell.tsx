/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- polling berkala + realistis state dari fetch; refactor ke custom hook ditunda */
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Bell, CheckCheck, X, Clock, Sparkles, CreditCard, FileCheck, ShieldCheck, Layers, Building2, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type Notif = {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  priority: string;
  actionUrl: string | null;
  createdAt: string;
  data?: Record<string, unknown> | null;
};

const typeConfig: Record<string, { bg: string; dot: string; icon: React.ComponentType<{ className?: string }>; label: string; gradient: string }> = {
  BILLING: { bg: "bg-green-50", dot: "bg-green-600", icon: CreditCard, label: "Billing", gradient: "from-emerald-600 to-teal-700" },
  ASSESSMENT: { bg: "bg-teal-50", dot: "bg-teal-600", icon: FileCheck, label: "Asesmen", gradient: "from-teal-600 to-cyan-600" },
  VERIFICATION: { bg: "bg-emerald-50", dot: "bg-emerald-600", icon: ShieldCheck, label: "Verifikasi", gradient: "from-emerald-600 to-teal-600" },
  SYSTEM: { bg: "bg-slate-50", dot: "bg-slate-500", icon: Sparkles, label: "Sistem", gradient: "from-slate-600 to-slate-700" },
  SECURITY: { bg: "bg-amber-50", dot: "bg-amber-600", icon: Building2, label: "Keamanan", gradient: "from-amber-500 to-orange-500" },
  ME_VARIANT: { bg: "bg-green-50", dot: "bg-green-600", icon: Layers, label: "ME", gradient: "from-emerald-600 to-green-600" },
};

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "baru saja";
  if (m < 60) return `${m}m lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}j lalu`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}h lalu`;
  return new Date(date).toLocaleDateString("id-ID");
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/v1/notifications?take=6", { headers: { "x-csrf-token": getCsrf() } });
      if (!res.ok) return;
      const data = await res.json();
      setNotifs(data.data ?? []);
      setUnread(data.unreadCount ?? 0);
    } catch {}
  };

  function getCsrf() {
    return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
  }

  useEffect(() => {
    void fetchData();
    const id = setInterval(() => { void fetchData(); }, 30000);
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      clearInterval(id);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  async function markAllRead() {
    await fetch("/api/v1/notifications/read-all", { method: "POST", headers: { "x-csrf-token": getCsrf() } });
    setNotifs([]);
    setUnread(0);
  }

  async function markOneRead(id: string) {
    await fetch(`/api/v1/notifications/${id}/read`, { method: "POST", headers: { "x-csrf-token": getCsrf() } });
    setNotifs((prev) => prev.filter((n) => n.id !== id));
    setUnread((u) => Math.max(0, u - 1));
  }

  const visible = notifs.filter((n) => !n.read);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => {
          if (!open) void fetchData();
          setOpen(!open);
        }}
        aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ""}`}
        className="group relative flex h-9 w-9 items-center justify-center rounded-full border border-green-200 bg-white text-slate-600 shadow-sm hover:bg-green-50 hover:text-green-700 hover:border-green-300 hover:shadow transition-all"
      >
        <Bell className="h-4 w-4 group-hover:scale-110 transition-transform" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gradient-to-r from-emerald-600 to-teal-700 px-1.5 text-[11px] font-bold text-white shadow-lg ring-2 ring-white animate-pulse">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <Card className="absolute right-0 z-50 mt-3 w-[380px] overflow-hidden rounded-[20px] border-green-200 shadow-2xl sm:w-[420px]">
          {/* Header Awesome */}
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-green-700 px-4 py-4 text-white">
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -left-10 -bottom-10 h-24 w-24 rounded-full bg-teal-300/20 blur-xl" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-green-600 shadow-lg">
                  <Bell className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-[15px] font-bold tracking-tight">Notifikasi</div>
                  <div className="text-xs text-green-100">
                    {unread === 0 ? "Semua terbaca • Calm" : `${unread} baru • Butuh perhatian`}
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="h-7 w-7 rounded-full bg-white/10 p-0 text-white hover:bg-white/20" onClick={() => setOpen(false)}>
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
            {unread > 0 && (
              <div className="relative mt-3 flex items-center justify-between rounded-full bg-white/10 px-3 py-1.5 backdrop-blur border border-white/20">
                <span className="flex items-center gap-1.5 text-xs font-medium"><span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />{unread} belum dibaca</span>
                <button onClick={() => { void markAllRead(); }} className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-green-700 hover:bg-green-50 flex items-center gap-1">
                  <CheckCheck className="h-3 w-3" /> Tandai semua
                </button>
              </div>
            )}
          </div>

          <CardContent className="max-h-[420px] overflow-y-auto p-2">
            {visible.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-green-50 to-teal-50 text-green-600 border border-green-100">
                  <Sparkles className="h-6 w-6" />
                </span>
                <div className="mt-3 text-sm font-semibold">Tenang, semua terbaca</div>
                <div className="mx-auto mt-1 max-w-[260px] text-xs leading-relaxed text-slate-500">Sistem psikotest calm — hanya notifikasi penting yang muncul. Tidak ada kebisingan.</div>
                <div className="mt-3 rounded-full bg-slate-50 px-3 py-1 text-[11px] text-slate-400">Auto 30 detik</div>
              </div>
            ) : (
              <div className="space-y-2">
                {visible.map((n) => {
                  const cfg = typeConfig[n.type] ?? typeConfig.SYSTEM;
                  const Icon = cfg.icon;
                  const isBilling = n.type === "BILLING";
                  const data = n.data as Record<string, unknown> | null;
                  const plan = (data?.plan as string) ?? null;
                  const orderId = (data?.orderId as string)?.slice(0, 8);
                  return (
                    <div
                      key={n.id}
                      onClick={() => { if (!n.read) void markOneRead(n.id); if (n.actionUrl) window.location.href = n.actionUrl; }}
                      className={`group relative flex gap-3 rounded-2xl border p-3 text-left transition-all cursor-pointer hover:shadow-md hover:scale-[1.01] ${n.read ? "bg-slate-50/50 border-slate-100 opacity-75" : "bg-white border-green-200 shadow-sm hover:border-green-300 hover:shadow-md"}`}
                    >
                      {!n.read && <span className="absolute left-0 top-3 h-8 w-1 rounded-full bg-gradient-to-b from-emerald-600 to-teal-700" />}
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${cfg.gradient} text-white shadow-sm`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge className={`h-5 rounded-full px-2 text-[11px] font-medium border-0 ${cfg.bg} text-slate-700`}>{cfg.label}</Badge>
                          {plan && <Badge className="h-5 rounded-full bg-green-600 px-2 text-[11px] font-bold text-white">{plan}</Badge>}
                          {n.priority === "HIGH" && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700"><span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" /> Prioritas</span>}
                          <span className="ml-auto flex items-center gap-1 text-[11px] text-slate-400"><Clock className="h-3 w-3" />{timeAgo(n.createdAt)}</span>
                        </div>
                        <div className={`mt-1 text-[14px] leading-snug ${!n.read ? "font-bold text-slate-900" : "font-semibold text-slate-700"}`}>{n.title}</div>
                        <div className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{n.message}</div>
                        {isBilling && data && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {orderId && <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">#{orderId}</span>}
                            {plan && <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700">{plan} • Rp {(plan === "PRO" ? "199k" : "299k")}</span>}
                            {!!data.tenantId && <span className="inline-flex items-center gap-1 rounded-full bg-white border px-2 py-0.5 text-[11px]"><Building2 className="h-3 w-3" />{String(data.tenantId as string).slice(0, 6)}</span>}
                          </div>
                        )}
                        {n.actionUrl && <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-green-600 group-hover:gap-1.5 transition-all">Lihat detail <span className="transition-transform group-hover:translate-x-0.5">→</span> <span className="font-mono text-[10px] text-slate-400">{n.actionUrl}</span></div>}
                      </div>
                      <div className="flex shrink-0 flex-col items-center gap-1">
                        {!n.read ? <span className="h-2.5 w-2.5 rounded-full bg-green-600 shadow shadow-green-200 animate-pulse" /> : <span className="h-2 w-2 rounded-full bg-slate-200" />}
                        {isBilling && <DollarSign className="h-3 w-3 text-slate-300" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>

          <div className="flex items-center justify-between border-t bg-gradient-to-r from-slate-50 to-green-50/50 px-3 py-2.5">
            <Link href="/dashboard/notifications" onClick={() => setOpen(false)} className="inline-flex items-center gap-1 rounded-full bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 shadow">
              Buka pusat notifikasi <span className="transition-transform">→</span>
            </Link>
            <span className="flex items-center gap-1 text-[11px] text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live 30s</span>
          </div>
        </Card>
      )}
    </div>
  );
}
