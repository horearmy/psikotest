 
"use client";

import { useEffect, useState, useRef } from "react";
import { X, Bell } from "lucide-react";

type ToastNotif = { id: string; title: string; message: string; type: string };

const typeAccent: Record<string, string> = {
  BILLING: "border-green-200 bg-green-50",
  ASSESSMENT: "border-teal-200 bg-teal-50",
  VERIFICATION: "border-emerald-200 bg-emerald-50",
  ME_VARIANT: "border-green-200 bg-green-50",
  SYSTEM: "border-slate-200 bg-white",
  SECURITY: "border-amber-200 bg-amber-50",
};

export function NotificationToastProvider() {
  const [toasts, setToasts] = useState<ToastNotif[]>([]);
  const lastIdRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        const res = await fetch("/api/v1/notifications?take=1", { headers: { "x-csrf-token": getCsrf() } });
        if (!res.ok) return;
        const data = await res.json();
        const latest = data.data?.[0] as ToastNotif | undefined;
        if (!latest || latest.id === lastIdRef.current) return;
        if (lastIdRef.current === null) {
          lastIdRef.current = latest.id;
          return;
        }
        lastIdRef.current = latest.id;
        if (!latest) return;
        // only toast if unread and recent (<2min)
        const age = Date.now() - new Date((data.data[0] as { createdAt: string }).createdAt).getTime();
        if (age > 120000) return;
        if (cancelled) return;
        setToasts((prev) => [...prev, latest].slice(-3));
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== latest.id)), 5000);
      } catch {}
    }
    function getCsrf() {
      return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
    }
    const id = setInterval(() => { void poll(); }, 15000);
    void poll();
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex w-[340px] gap-3 rounded-2xl border bg-white p-3 shadow-xl backdrop-blur ${typeAccent[t.type] ?? typeAccent.SYSTEM}`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
            <Bell className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold leading-none text-slate-900">{t.title}</div>
            <div className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">{t.message}</div>
          </div>
          <button onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))} className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-3 w-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
