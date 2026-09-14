"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldCheck, Lock, Users, Sparkles, Building2, Zap, Check } from "lucide-react";

export const dynamic = "force-dynamic";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planParam = (searchParams.get("plan")?.toUpperCase() === "PRO" ? "PRO" : searchParams.get("plan")?.toUpperCase() === "ENTERPRISE" ? "ENTERPRISE" : "FREE") as "FREE" | "PRO" | "ENTERPRISE";
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Jika sudah login, jangan tampilkan register — langsung ke checkout atau dashboard (cegah looping login)
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) {
          if (planParam !== "FREE") router.replace(`/dashboard/billing/checkout?plan=${planParam}`);
          else router.replace("/dashboard");
        }
      })
      .catch(() => {});
  }, [router, planParam]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") || "");
    const confirm = String(fd.get("confirm") || "");
    if (password !== confirm) {
      setError("Password dan konfirmasi tidak sama");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({
          name: fd.get("name"),
          username: fd.get("username"),
          email: fd.get("email") || undefined,
          password,
          plan: planParam,
          organizationName: fd.get("name"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Pendaftaran gagal");
        return;
      }
      if (planParam !== "FREE") {
        setSuccess(`Pendaftaran ${planParam} berhasil — tenant menunggu verifikasi superadmin. Setelah disetujui, kamu akan dapat email dan bisa langsung bayar di Dashboard → Billing → Checkout. Tidak perlu daftar lagi.`);
        setTimeout(() => router.push(`/login?registered=1&plan=${planParam}`), 2000);
      } else {
        setSuccess("Pendaftaran FREE berhasil — menunggu verifikasi superadmin (45 soal trial).");
        setTimeout(() => router.push("/login?registered=1"), 1500);
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  }

  function getCsrf() {
    return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
  }

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-20 -top-20 h-[500px] w-[500px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-green-500/20 blur-3xl" />
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-green-700 shadow"><Sparkles className="h-5 w-5" /></span>
            <span>
              <span className="block text-lg font-bold tracking-tight">Psikotest</span>
              <span className="block text-[10px] tracking-widest text-green-200">ENTERPRISE PLATFORM</span>
            </span>
          </Link>
        </div>
        <div className="relative max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Onboarding &lt; 60 detik
          </div>
          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight">
            Buat
            <br />
            <span className="text-green-200">ruang kerja perusahaan.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-green-100/80">Daftar gratis, langsung akses katalog asesmen, undang tim, dan kelola tenant dengan isolasi penuh.</p>
          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-green-700"><Building2 className="h-4 w-4" /></span>
              <div>
                <div className="text-sm font-semibold">Multi-Tenant by Design</div>
                <div className="text-xs text-green-200/70">Isolasi data, RBAC, audit per tenant</div>
              </div>
              <Check className="ml-auto h-4 w-4 text-emerald-300" />
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-teal-600"><Zap className="h-4 w-4" /></span>
              <div>
                <div className="text-sm font-semibold">Deterministic Engine</div>
                <div className="text-xs text-green-200/70">Scoring 100% server-side, immutable snapshot</div>
              </div>
              <Check className="ml-auto h-4 w-4 text-emerald-300" />
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-emerald-600"><ShieldCheck className="h-4 w-4" /></span>
              <div>
                <div className="text-sm font-semibold">Compliance Ready</div>
                <div className="text-xs text-green-200/70">WCAG 2.2 AA • Audit log • Consent</div>
              </div>
              <Check className="ml-auto h-4 w-4 text-emerald-300" />
            </div>
          </div>
        </div>
        <div className="text-xs text-green-200/60">© {new Date().getFullYear()} Psikotest Enterprise • Free plan • No credit card</div>
      </div>

      <div className="flex min-h-screen flex-col bg-[#f3f9f6] lg:bg-white">
        <div className="flex flex-1 items-center justify-center p-6 sm:p-8">
          <div className="w-full max-w-md">
            <div className="mb-6 lg:hidden">
              <Link href="/" className="inline-flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white"><Sparkles className="h-4 w-4" /></span>
                <span className="text-sm font-bold">Psikotest Enterprise</span>
              </Link>
            </div>
            <div className="rounded-[28px] border border-green-100 bg-white p-8 shadow-xl shadow-green-100/50">
              <div className="mb-6">
                <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                  Buat Workspace Baru
                  {planParam !== "FREE" && <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold text-white ${planParam === "PRO" ? "bg-green-600" : "bg-slate-900"}`}>{planParam}</span>}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {planParam === "PRO" ? "Daftar PRO — Rp 199k/bulan, 176/225 penuh, verifikasi superadmin lalu bayar" : planParam === "ENTERPRISE" ? "Daftar ENTERPRISE — custom, hubungi sales setelah daftar" : "Gratis, butuh < 1 menit • auto-join tenant demo"}
                </p>
                {planParam !== "FREE" && <div className="mt-2 rounded-xl bg-green-50 p-2.5 text-xs leading-relaxed text-green-700 border border-green-200">Kamu memilih paket <b>{planParam}</b> — setelah daftar, tenant menunggu verifikasi superadmin. Tidak perlu daftar ulang — langsung ke pembayaran di <code>Dashboard → Billing → Checkout</code> setelah disetujui. Tidak looping ke login.</div>}
              </div>
              <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-4">
                {error && <div className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-600">{error}</div>}
                {success && <div className="rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700 border border-emerald-200">{success}</div>}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Nama Lengkap</label>
                  <div className="relative">
                    <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input name="name" placeholder="Nama lengkap" required className="h-11 pl-9" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Username</label>
                    <Input name="username" placeholder="username" required className="h-11" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Email (opsional)</label>
                    <Input name="email" type="email" placeholder="email@perusahaan.com" className="h-11" />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input name="password" type="password" placeholder="Minimal 8 karakter" required className="h-11 pl-9" />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Konfirmasi Password</label>
                  <Input name="confirm" type="password" placeholder="Ulangi password" required className="h-11" />
                </div>
                <Button type="submit" className="w-full rounded-full py-6 text-sm font-semibold shadow-lg shadow-green-200" disabled={loading}>
                  {loading ? "Mendaftar..." : "Buat Akun"}
                </Button>
                <div className="rounded-2xl bg-green-50 p-3 text-xs leading-relaxed text-green-700">
                  Dengan mendaftar, kamu setuju bahwa hasil asesmen bukan diagnosis. Workspace otomatis terisolasi.
                </div>
                <div className="text-center text-xs text-slate-500">
                  Sudah punya akun? <Link href="/login" className="font-semibold text-green-600 hover:underline">Masuk di sini</Link>
                </div>
              </form>
            </div>
            <div className="mt-6 flex justify-center text-xs">
              <Link href="/" className="text-slate-500 hover:text-slate-900">← Kembali ke Beranda</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Memuat...</div>}>
      <RegisterContent />
    </Suspense>
  );
}
