"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCheck, Trash2, Filter, Clock, Sparkles } from "lucide-react";

type Notif = {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  priority: string;
  actionUrl: string | null;
  createdAt: string;
};

const typeStyles: Record<string, { bg: string; dot: string; label: string }> = {
  BILLING: { bg: "bg-green-50", dot: "bg-green-600", label: "Billing" },
  ASSESSMENT: { bg: "bg-teal-50", dot: "bg-teal-600", label: "Asesmen" },
  VERIFICATION: { bg: "bg-emerald-50", dot: "bg-emerald-600", label: "Verifikasi" },
  SYSTEM: { bg: "bg-slate-50", dot: "bg-slate-500", label: "Sistem" },
  SECURITY: { bg: "bg-amber-50", dot: "bg-amber-600", label: "Keamanan" },
  ME_VARIANT: { bg: "bg-green-50", dot: "bg-green-600", label: "ME" },
};

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
}

export function NotificationCenterClient({
  initialData,
  initialTotal,
  initialPage,
  initialUnread,
  typeCounts,
}: {
  initialData: Notif[];
  initialTotal: number;
  initialPage: number;
  initialUnread: number;
  typeCounts: Record<string, number>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  const currentType = searchParams.get("type") ?? "";
  const currentUnread = searchParams.get("unread") ?? "";

  function setFilter(type: string, unread: string) {
    const p = new URLSearchParams(searchParams.toString());
    if (type) p.set("type", type);
    else p.delete("type");
    if (unread) p.set("unread", unread);
    else p.delete("unread");
    p.set("page", "1");
    router.push(`/dashboard/notifications?${p.toString()}`);
  }

  async function markAllRead() {
    setLoading(true);
    await fetch("/api/v1/notifications/read-all", { method: "POST", headers: { "x-csrf-token": getCsrf() } });
    router.refresh();
    setLoading(false);
  }

  async function markOne(id: string) {
    await fetch(`/api/v1/notifications/${id}/read`, { method: "POST", headers: { "x-csrf-token": getCsrf() } });
    router.refresh();
  }

  async function clearRead() {
    if (!confirm("Hapus semua notifikasi yang sudah dibaca?")) return;
    await fetch("/api/v1/notifications", { method: "DELETE", headers: { "x-csrf-token": getCsrf() } });
    router.refresh();
  }

  const totalPages = Math.max(1, Math.ceil(initialTotal / 20));

  return (
    <div className="space-y-4">
      <Card className="rounded-2xl border-green-100">
        <CardContent className="flex flex-wrap items-center gap-2 p-3">
          <div className="flex items-center gap-1">
            <Filter className="h-3 w-3 text-slate-400" />
            <span className="text-xs font-medium text-slate-600">Filter:</span>
          </div>
          <button onClick={() => setFilter("", "")} className={`rounded-full px-3 py-1 text-xs ${!currentType && !currentUnread ? "bg-green-600 text-white" : "bg-slate-100 text-slate-600"}`}>
            Semua ({initialTotal})
          </button>
          <button onClick={() => setFilter("", "true")} className={`rounded-full px-3 py-1 text-xs ${currentUnread === "true" ? "bg-amber-500 text-white" : "bg-amber-50 text-amber-700"}`}>
            Belum dibaca ({initialUnread})
          </button>
          {Object.entries(typeCounts).map(([t, c]) => (
            <button key={t} onClick={() => setFilter(t, "")} className={`rounded-full px-3 py-1 text-xs ${currentType === t ? "bg-green-600 text-white" : "bg-slate-100 text-slate-600"}`}>
              {t} ({c})
            </button>
          ))}
          <div className="ml-auto flex gap-1">
            <Button size="sm" variant="outline" className="h-7 rounded-full text-xs" onClick={() => void markAllRead()} disabled={loading || initialUnread === 0}>
              <CheckCheck className="h-3 w-3" /> Tandai semua dibaca
            </Button>
            <Button size="sm" variant="ghost" className="h-7 rounded-full text-xs" onClick={() => void clearRead()}>
              <Trash2 className="h-3 w-3" /> Hapus dibaca
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        {initialData.length === 0 ? (
          <Card className="rounded-2xl border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-600"><Sparkles className="h-5 w-5" /></span>
              <div className="mt-2 text-sm font-medium">Tidak ada notifikasi</div>
              <div className="text-xs text-slate-500">Filter {currentType || "semua"} • {currentUnread ? "belum dibaca" : "semua"}</div>
            </CardContent>
          </Card>
        ) : (
          initialData.map((n) => {
            const s = typeStyles[n.type] ?? typeStyles.SYSTEM;
            return (
              <Card
                key={n.id}
                className={`cursor-pointer rounded-2xl transition hover:shadow-md ${n.read ? "border-slate-100 bg-white/80" : "border-green-200 bg-white shadow-sm"}`}
                onClick={() => {
                  if (!n.read) void markOne(n.id);
                  if (n.actionUrl) window.location.href = n.actionUrl;
                }}
              >
                <CardContent className="flex gap-3 p-3">
                  <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${s.dot} ${!n.read ? "animate-pulse" : ""}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className={`h-4 rounded-full px-1.5 text-[10px] ${s.bg} border-0`}>{s.label}</Badge>
                      <Badge variant="outline" className="h-4 rounded-full px-1.5 text-[10px]">{n.priority}</Badge>
                      <span className="ml-auto flex items-center gap-1 text-[11px] text-slate-400"><Clock className="h-3 w-3" />{new Date(n.createdAt).toLocaleString("id-ID")}</span>
                    </div>
                    <div className={`mt-1 text-sm ${!n.read ? "font-semibold text-slate-900" : "font-medium text-slate-700"}`}>{n.title}</div>
                    <div className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{n.message}</div>
                    {n.actionUrl && <div className="mt-1 text-xs font-medium text-green-600">→ {n.actionUrl}</div>}
                  </div>
                  {!n.read && <span className="h-2 w-2 shrink-0 self-center rounded-full bg-green-600" />}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500">Hal {initialPage} / {totalPages} • {initialTotal} notifikasi</span>
        <div className="flex gap-1">
          <Button size="sm" variant="outline" className="h-7 rounded-full" disabled={initialPage <= 1} onClick={() => router.push(`/dashboard/notifications?${new URLSearchParams({ ...Object.fromEntries(searchParams.entries()), page: String(initialPage - 1) }).toString()}`)}>Prev</Button>
          <Button size="sm" variant="outline" className="h-7 rounded-full" disabled={initialPage >= totalPages} onClick={() => router.push(`/dashboard/notifications?${new URLSearchParams({ ...Object.fromEntries(searchParams.entries()), page: String(initialPage + 1) }).toString()}`)}>Next</Button>
        </div>
      </div>
    </div>
  );
}
