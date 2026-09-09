"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldCheck, Lock, Users, BarChart3, Building2, Sparkles, Eye, EyeOff, ArrowRight, Check } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  function getCsrf() {
    return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Login gagal");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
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
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Dipercaya 500+ organisasi
          </div>
          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight">
            Akses aman untuk
            <br />
            <span className="text-violet-200">tim berkinerja tinggi.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-violet-100/80">Platform asesmen psikologi enterprise dengan skoring deterministik, audit lengkap, dan isolasi tenant. Dibuat untuk profesional & organisasi.</p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <ShieldCheck className="h-5 w-5 text-emerald-300" />
              <div className="mt-3 text-sm font-semibold">Enterprise Security</div>
              <div className="text-xs text-violet-200/70">RBAC • Audit • SSO Ready</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <BarChart3 className="h-5 w-5 text-blue-300" />
              <div className="mt-3 text-sm font-semibold">Psychometric Integrity</div>
              <div className="text-xs text-violet-200/70">Deterministic • Immutable</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <Users className="h-5 w-5 text-violet-300" />
              <div className="mt-3 text-sm font-semibold">Multi-Tenant</div>
              <div className="text-xs text-violet-200/70">Isolation • Scalable</div>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- local static asset */}
              <img src="/images/pauli.png" alt="Pauli Kraepelin" className="h-[110px] w-full object-contain" loading="lazy" />
              <div className="mt-1 text-center text-[11px] font-semibold text-violet-900">Pauli — Kraepelin</div>
              <div className="text-center text-[10px] text-slate-500">60′ • 20 interval</div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- local static asset */}
              <img src="/images/ist-intelligenz.png" alt="IST Intelligenz Struktur Test" className="h-[110px] w-full object-contain" loading="lazy" />
              <div className="mt-1 text-center text-[11px] font-semibold text-indigo-900">IST — Intelligenz</div>
              <div className="text-center text-[10px] text-slate-500">71′ • 9 subtes • 5 opsi</div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-violet-200/60">
          <span>© {new Date().getFullYear()} Psikotest Enterprise</span>
          <span className="flex items-center gap-2"><Lock className="h-3 w-3" /> SOC 2 Compliant</span>
        </div>
      </div>

      <div className="flex min-h-screen flex-col bg-[#f8f7ff] lg:bg-white">
        <div className="flex flex-1 items-center justify-center p-6 sm:p-8">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <Link href="/" className="inline-flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white"><Sparkles className="h-4 w-4" /></span>
                <span className="text-sm font-bold">Psikotest Enterprise</span>
              </Link>
            </div>
            <div className="rounded-[28px] border border-violet-100 bg-white p-8 shadow-xl shadow-violet-100/50">
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700"><Building2 className="h-3 w-3" /> Enterprise Access</div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight">Masuk ke Workspace</h2>
                <p className="mt-1 text-sm text-slate-500">Gunakan akun organisasi atau demo untuk melanjutkan.</p>
              </div>
              <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-4">
                {error && <div role="alert" aria-live="assertive" className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-600">{error}</div>}
                <div>
                  <label htmlFor="username" className="mb-1.5 block text-xs font-medium text-slate-700">Username</label>
                  <div className="relative">
                    <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <Input id="username" name="username" placeholder="username" required aria-invalid={!!error} aria-describedby={error ? "login-error" : undefined} className="h-11 pl-9" />
                  </div>
                </div>
                <div>
                  <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-slate-700">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <Input id="password" name="password" type={showPassword ? "text" : "password"} placeholder="••••••••" required aria-invalid={!!error} className="h-11 pl-9 pr-9" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"} aria-controls="password" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 rounded">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2"><input type="checkbox" className="rounded" /> Ingat saya</label>
                  <Link href="#" className="font-medium text-violet-600 hover:underline">Lupa password?</Link>
                </div>
                <Button type="submit" className="w-full rounded-full py-6 text-sm font-semibold shadow-lg shadow-violet-200" disabled={loading}>
                  {loading ? "Memproses..." : "Masuk ke Dashboard"} {!loading && <ArrowRight className="ml-1 h-4 w-4" />}
                </Button>
                <div className="relative py-2 text-center text-xs text-slate-400">
                  <span className="relative z-10 bg-white px-3">atau</span>
                  <div className="absolute left-0 right-0 top-1/2 h-px bg-slate-200" />
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Demo Access</div>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-white px-2.5 py-1.5">admin / admin123</span>
                    <span className="rounded-full bg-white px-2.5 py-1.5">demo / demo123</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { void (async () => {
                      setError("");
                      try {
                        const r = await fetch("/api/auth/demo", { method: "POST", headers: { "x-csrf-token": getCsrf() } });
                        if (!r.ok) throw new Error("Demo gagal");
                        router.push("/dashboard");
                        router.refresh();
                      } catch {
                        setError("Gagal masuk demo");
                      }
                    })(); }}
                    className="mt-2 w-full rounded-full border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-50"
                  >
                    Coba Demo Tanpa Login — Masuk sebagai Demo
                  </button>
                  <div className="mt-1 text-[11px] text-slate-500">Tanpa daftar, fitur terbatas: Tes Pauli 15′ + preview laporan</div>
                </div>
                <div className="text-center text-xs text-slate-500">
                  Belum punya akun? <Link href="/register" className="font-semibold text-violet-600 hover:underline">Daftar workspace baru</Link>
                </div>
              </form>
            </div>
            <div className="mt-6 flex items-center justify-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1"><Check className="h-3 w-3 text-emerald-500" /> SSO Ready</span>
              <span className="flex items-center gap-1"><Check className="h-3 w-3 text-emerald-500" /> Audit Log</span>
              <span className="flex items-center gap-1"><Check className="h-3 w-3 text-emerald-500" /> 99.9% Uptime</span>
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
