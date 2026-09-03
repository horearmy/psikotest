"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldCheck, Lock, Users, Sparkles, Building2, Zap, Check } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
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
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Pendaftaran gagal");
        return;
      }
      router.push("/dashboard");
      router.refresh();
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
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-violet-900 via-indigo-900 to-blue-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-20 -top-20 h-[500px] w-[500px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-violet-500/20 blur-3xl" />
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-violet-700 shadow"><Sparkles className="h-5 w-5" /></span>
            <span>
              <span className="block text-lg font-bold tracking-tight">Psikotest</span>
              <span className="block text-[10px] tracking-widest text-violet-200">ENTERPRISE PLATFORM</span>
            </span>
          </Link>
        </div>
        <div className="relative max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Onboarding in &lt; 60 seconds
          </div>
          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight">
            Create your
            <br />
            <span className="text-violet-200">enterprise workspace.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-violet-100/80">Daftar gratis, langsung akses katalog asesmen, undang tim, dan kelola tenant dengan isolasi penuh.</p>
          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-violet-700"><Building2 className="h-4 w-4" /></span>
              <div>
                <div className="text-sm font-semibold">Multi-Tenant by Design</div>
                <div className="text-xs text-violet-200/70">Isolasi data, RBAC, audit per tenant</div>
              </div>
              <Check className="ml-auto h-4 w-4 text-emerald-300" />
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-blue-600"><Zap className="h-4 w-4" /></span>
              <div>
                <div className="text-sm font-semibold">Deterministic Engine</div>
                <div className="text-xs text-violet-200/70">Scoring 100% server-side, immutable snapshot</div>
              </div>
              <Check className="ml-auto h-4 w-4 text-emerald-300" />
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-emerald-600"><ShieldCheck className="h-4 w-4" /></span>
              <div>
                <div className="text-sm font-semibold">Compliance Ready</div>
                <div className="text-xs text-violet-200/70">WCAG 2.2 AA • Audit log • Consent</div>
              </div>
              <Check className="ml-auto h-4 w-4 text-emerald-300" />
            </div>
          </div>
        </div>
        <div className="text-xs text-violet-200/60">© {new Date().getFullYear()} Psikotest Enterprise • Free plan • No credit card</div>
      </div>

      <div className="flex min-h-screen flex-col bg-[#f8f7ff] lg:bg-white">
        <div className="flex flex-1 items-center justify-center p-6 sm:p-8">
          <div className="w-full max-w-md">
            <div className="mb-6 lg:hidden">
              <Link href="/" className="inline-flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white"><Sparkles className="h-4 w-4" /></span>
                <span className="text-sm font-bold">Psikotest Enterprise</span>
              </Link>
            </div>
            <div className="rounded-[28px] border border-violet-100 bg-white p-8 shadow-xl shadow-violet-100/50">
              <div className="mb-6">
                <h2 className="text-2xl font-bold tracking-tight">Buat Workspace Baru</h2>
                <p className="mt-1 text-sm text-slate-500">Gratis, butuh &lt; 1 menit • auto-join tenant demo</p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-600">{error}</div>}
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
                <Button type="submit" className="w-full rounded-full py-6 text-sm font-semibold shadow-lg shadow-violet-200" disabled={loading}>
                  {loading ? "Mendaftar..." : "Buat Akun"}
                </Button>
                <div className="rounded-2xl bg-violet-50 p-3 text-xs leading-relaxed text-violet-700">
                  Dengan mendaftar, kamu setuju bahwa hasil asesmen bukan diagnosis. Workspace otomatis terisolasi.
                </div>
                <div className="text-center text-xs text-slate-500">
                  Sudah punya akun? <Link href="/login" className="font-semibold text-violet-600 hover:underline">Masuk di sini</Link>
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

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}
