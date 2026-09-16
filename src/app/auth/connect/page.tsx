"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";

export default function ConnectPage() {
  const router = useRouter();
  const [err, setErr] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sh = params.get("sh");
    const next = params.get("next");
    // Buang token single-use sesekali dari URL secepat mungkin agar tidak tersisa di history/klipboard
    if (sh) {
      try {
        params.delete("sh");
        const q = params.toString();
        window.history.replaceState(null, "", window.location.pathname + (q ? `?${q}` : ""));
      } catch {}
    }
    if (!sh) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setErr("Token sesi login tidak ditemukan.");
      return;
    }
    const csrf = document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
    (async () => {
      try {
        const res = await fetch("/api/auth/social-handoff", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-csrf-token": csrf },
          body: JSON.stringify({ token: sh }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (data.pending) {
            router.replace("/auth/pending");
            return;
          }
          setErr(data.error || "Gagal menyelesaikan login Google.");
          return;
        }
        const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
        router.replace(target);
      } catch {
        setErr("Gagal menyelesaikan login Google — coba lagi.");
      }
    })();
  }, [router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
      <div className="relative w-full max-w-sm overflow-hidden rounded-[24px] border border-green-100 bg-white p-8 shadow-xl shadow-green-900/5">
        <div className="relative flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-lg font-bold tracking-tight text-slate-900">Menghubungkan akun Google</h1>
          {err ? (
            <>
              <p className="mt-2 text-sm text-red-600">{err}</p>
              <Link
                href="/login"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Kembali ke Login
              </Link>
            </>
          ) : (
            <>
              <Loader2 className="mt-4 h-6 w-6 animate-spin text-emerald-600" aria-label="Memuat" />
              <p className="mt-2 text-xs text-slate-500">Meneruskan ke dashboard Anda…</p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}