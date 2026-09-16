"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteFooter } from "@/components/site-footer";
import {
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  User,
} from "lucide-react";

const ERROR_MAP: Record<string, string> = {
  google_denied: "Login Google dibatalkan atau ditolak oleh pengguna.",
  google_not_configured: "Google OAuth belum dikonfigurasi oleh administrator.",
  oauth_state: "Sesi login Google tidak valid — silakan coba lagi.",
  oauth_token: "Gagal menukar kode autentikasi dengan Google — silakan coba lagi.",
  google_email: "Akun Google tidak menyediakan alamat email yang diverifikasi.",
  google_unverified: "Email Google belum terverifikasi — tidak dapat melanjutkan.",
  profile_fetch: "Gagal mengambil profil dari Google — silakan coba lagi.",
  provision_failed: "Gagal membuat akun baru dari Google — silakan daftar manual.",
  user_pending: "Akun menunggu verifikasi superadmin. Setelah disetujui, masuk kembali lewat Google.",
  tenant_pending: "Organisasi/wilayah kerja menunggu verifikasi superadmin. Coba lagi setelah disetujui.",
  tenant_suspended: "Organisasi/wilayah kerja ditangguhkan.",
  tenant_rejected: "Organisasi/wilayah kerja ditolak.",
};

const TESTIMONIALS = [
  {
    quote:
      "Platform ini sangat membantu proses seleksi kami. Laporan yang dihasilkan lengkap, konsisten, dan mudah diverifikasi.",
    name: "Dr. Sari Wijaya, M.Psi",
    role: "Psikolog Klinis",
    initials: "SW",
  },
  {
    quote:
      "Pelaksanaan tes menjadi jauh lebih mudah. Semua otomatis, tersimpan aman, dan bisa dikerjakan dari mana saja.",
    name: "Rizky Pratama",
    role: "HR Manager",
    initials: "RP",
  },
  {
    quote:
      "Interpretasi hasilnya jelas dan profesional. Sangat direkomendasikan untuk biro psikologi dan layanan konseling.",
    name: "Andi Kurniawan, S.Psi",
    role: "Konselor Pendidikan",
    initials: "AK",
  },
];

const PROMO_STATS = [
  { label: "Jenis Tes", value: "4+" },
  { label: "Server-side", value: "100%" },
  { label: "Laporan Verified", value: "24/7" },
];

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pendingLink, setPendingLink] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errCode = params.get("error");
    const sh = params.get("sh");
    const social = params.get("social");
    const next = params.get("next");
    if (sh && social) {
      window.history.replaceState({}, "", "/login");
      void completeGoogleHandoff(sh, next);
      return;
    }
    if (errCode) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(ERROR_MAP[errCode] || `Terjadi kesalahan (${errCode})`);
      setPendingLink(errCode === "user_pending" || errCode === "tenant_pending" || errCode === "google_unverified");
      window.history.replaceState({}, "", "/login");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function completeGoogleHandoff(sh: string, next: string | null) {
    setGoogleLoading(true);
    try {
      const res = await fetch("/api/auth/social-handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ token: sh }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.pending) {
          setError("Akun menunggu verifikasi superadmin. Setelah disetujui, masuk kembali lewat Google.");
          setPendingLink(true);
        } else {
          setError(data.error || "Gagal menyelesaikan login Google — coba lagi.");
        }
        return;
      }
      const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
      router.replace(target);
    } catch {
      setError("Gagal menyelesaikan login Google — coba lagi.");
    } finally {
      setGoogleLoading(false);
    }
  }

  function getCsrf() {
    return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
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
        setError(data.error || "Username atau password belum benar. Silakan coba lagi.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Layanan sedang mengalami kendala. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemo() {
    setError("");
    try {
      const r = await fetch("/api/auth/demo", { method: "POST", headers: { "x-csrf-token": getCsrf() } });
      if (!r.ok) throw new Error("Demo gagal");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Gagal masuk demo — silakan coba lagi.");
    }
  }

  const active = TESTIMONIALS[testimonialIndex];

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/60 via-[#fcfcf9] to-teal-50/40">
      <main className="flex w-full flex-1 items-center justify-center gap-6 px-4 py-10 sm:px-6 lg:py-12">
        {/* ===== Container split-screen ===== */}
        <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-slate-200/70 bg-white shadow-2xl shadow-slate-900/10 ring-1 ring-emerald-50 lg:grid-cols-[45%_55%]">
          {/* ===== PANEL KIRI — Form Login ===== */}
          <div className="relative flex flex-col justify-center overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 px-6 py-10 sm:px-10 lg:px-12">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-200/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-teal-200/40 blur-3xl" />

            <div className="relative">
              {/* Brand */}
              <div>
                <Link href="/" className="flex items-center gap-3" aria-label="Kembali ke Beranda">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <span className="flex flex-col leading-none">
                    <span className="bg-gradient-to-r from-emerald-700 to-teal-700 bg-clip-text text-lg font-bold tracking-tight text-transparent">Psikotest</span>
                    <span className="text-[11px] tracking-widest text-green-500">PLATFORM</span>
                  </span>
                </Link>
                <Link
                  href="/"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Kembali ke Beranda
                </Link>
              </div>

              {/* Heading — sesuai hierarki referensi */}
              <h1 className="mt-8 text-3xl font-extrabold tracking-tight text-slate-900">Welcome back</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Masukkan detail akun Anda dan akses layanan, jadwal, serta laporan Anda.
              </p>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  aria-live="assertive"
                  id="login-error"
                  className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600 shadow-sm"
                >
                  {error}
                  {pendingLink && (
                    <Link href="/auth/pending" className="mt-1.5 inline-flex items-center gap-1 font-medium text-emerald-700 underline-offset-2 hover:underline">
                      Lihat status verifikasi <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                    </Link>
                  )}
                </div>
              )}

              {/* Form */}
              <form onSubmit={(e) => { void handleSubmit(e); }} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="username" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Username <span className="text-red-400" aria-hidden="true">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <Input
                      id="username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      placeholder="Masukkan username"
                      required
                      aria-required="true"
                      aria-invalid={!!error}
                      aria-describedby={error ? "login-error" : undefined}
                      className="h-12 rounded-2xl border-slate-200 bg-white pl-9 text-sm shadow-sm placeholder:text-slate-300 focus:border-emerald-400 focus:ring-emerald-400/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Password <span className="text-red-400" aria-hidden="true">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      required
                      aria-required="true"
                      aria-invalid={!!error}
                      aria-describedby={error ? "login-error" : undefined}
                      className="h-12 rounded-2xl border-slate-200 bg-white pl-9 pr-12 text-sm shadow-sm placeholder:text-slate-300 focus:border-emerald-400 focus:ring-emerald-400/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Row: Tetap masuk + Lupa password */}
                <div className="flex items-center justify-between gap-3 pt-0.5">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                    <input
                      type="checkbox"
                      checked={keepLoggedIn}
                      onChange={(e) => setKeepLoggedIn(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600 accent-emerald-600 focus:ring-emerald-500"
                    />
                    Tetap masuk
                  </label>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    Lupa password?
                  </Link>
                </div>

                {/* Tombol Masuk */}
                <Button
                  type="submit"
                  className="h-12 w-full rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-sm font-semibold shadow-lg shadow-emerald-200 transition hover:from-emerald-500 hover:to-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                  disabled={loading}
                  aria-busy={loading || undefined}
                >
                  {loading ? (
                    <>
                      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Memproses…
                    </>
                  ) : (
                    <>
                      Masuk
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </>
                  )}
                </Button>

                {/* Demo — alternatif cepat */}
                <Button
                  type="button"
                  onClick={() => { void handleDemo(); }}
                  variant="outline"
                  className="h-12 w-full rounded-2xl border-emerald-200 bg-white text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                >
                  Masuk sebagai Demo
                </Button>
                <p className="text-center text-[11px] leading-relaxed text-slate-400">
                  Tanpa daftar — fitur terbatas: Tes Pauli 15′ + preview laporan.
                </p>

                {/* Divider login sosial */}
                <div className="flex items-center gap-3 py-1 text-xs text-slate-400">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span>atau lanjutkan dengan</span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <div className="flex items-center justify-center gap-4">
                  <a
                    href="/api/auth/google?next=%2Fdashboard"
                    onClick={() => setGoogleLoading(true)}
                    aria-label="Lanjutkan dengan Google"
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                  >
                    {googleLoading ? (
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-emerald-600" />
                    ) : (
                      <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                      </svg>
                    )}
                  </a>
                </div>

                <p className="text-center text-xs text-slate-500">
                  Belum punya akun?{" "}
                  <Link href="/register" className="font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded">
                    Daftar workspace baru
                  </Link>
                </p>
              </form>
            </div>
          </div>

          {/* ===== PANEL KANAN — Testimoni & Promo (hidden on mobile) ===== */}
          <div className="relative hidden overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-8 lg:flex lg:flex-col lg:justify-center lg:p-12">
            {/* Dekorasi radial */}
            <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl" />

            <div className="relative">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-200 ring-1 ring-white/15">
                <BadgeCheck className="h-3.5 w-3.5" />
                Dipercaya peserta dari berbagai sektor
              </div>

              {/* Testimoni */}
              <div className="mt-8" aria-live="polite">
                <Quote className="h-8 w-8 text-emerald-400/70" />
                <blockquote className="mt-4 text-lg font-medium leading-relaxed text-white">
                  “{active.quote}”
                </blockquote>
                <div className="mt-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-sm font-bold text-white">
                    {active.initials}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-white">{active.name}</div>
                    <div className="text-xs text-slate-400">{active.role}</div>
                  </div>
                  <div className="ml-auto flex gap-1.5">
                    {TESTIMONIALS.map((_, i) => (
                      <span
                        key={i}
                        className={`h-1.5 rounded-full transition-all ${
                          i === testimonialIndex ? "w-6 bg-emerald-400" : "w-1.5 bg-white/30"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Navigasi testimoni */}
              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setTestimonialIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
                  aria-label="Testimoni sebelumnya"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white opacity-80 transition hover:bg-white/15 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTestimonialIndex((i) => (i + 1) % TESTIMONIALS.length)}
                  aria-label="Testimoni berikutnya"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white opacity-80 transition hover:bg-white/15 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <span className="ml-auto text-xs text-slate-400">
                  {testimonialIndex + 1}/{TESTIMONIALS.length}
                </span>
              </div>

              {/* Kartu promo — stat platform */}
              <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-white/95 p-5 shadow-xl">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Platform Psikotest Anda
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Skoring server-side, laporan terverifikasi dengan hash &amp; QR, dan isolasi data per tenant.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {PROMO_STATS.map((s) => (
                    <div key={s.label} className="rounded-xl bg-emerald-50 px-2 py-2.5 text-center ring-1 ring-emerald-100">
                      <div className="text-base font-extrabold leading-none text-emerald-600">{s.value}</div>
                      <div className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">{s.label}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-white">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    Dipercaya peserta &amp; asesor
                  </div>
                  <Link href="/assessment" className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 hover:text-emerald-200">
                    Coba tes <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}