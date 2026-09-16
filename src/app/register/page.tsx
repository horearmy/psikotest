"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteFooter } from "@/components/site-footer";
import {
  ArrowRight,
  AtSign,
  BadgeCheck,
  Building2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Star,
  User,
  Zap,
} from "lucide-react";

export const dynamic = "force-dynamic";

const PROMO_STATS = [
  { label: "Jenis Tes", value: "4+" },
  { label: "Server-side", value: "100%" },
  { label: "Laporan Verified", value: "24/7" },
];

const PERKS = [
  {
    icon: Building2,
    title: "Multi-Tenant by Design",
    desc: "Isolasi data, RBAC, audit per tenant",
  },
  {
    icon: Zap,
    title: "Deterministic Engine",
    desc: "Scoring 100% server-side, immutable snapshot",
  },
  {
    icon: ShieldCheck,
    title: "Compliance Ready",
    desc: "WCAG 2.2 AA • Audit log • Consent",
  },
];

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planParam = (searchParams.get("plan")?.toUpperCase() === "PRO" ? "PRO" : searchParams.get("plan")?.toUpperCase() === "ENTERPRISE" ? "ENTERPRISE" : "FREE") as "FREE" | "PRO" | "ENTERPRISE";
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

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
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/60 via-[#fcfcf9] to-teal-50/40">
      <main className="flex w-full flex-1 items-center justify-center gap-6 px-4 py-10 sm:px-6 lg:py-12">
        {/* ===== Container split-screen ===== */}
        <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-slate-200/70 bg-white shadow-2xl shadow-slate-900/10 ring-1 ring-emerald-50 lg:grid-cols-[45%_55%]">
          {/* ===== PANEL KIRI — Form Daftar ===== */}
          <div className="relative flex flex-col justify-center overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 px-6 py-10 sm:px-10 lg:px-12">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-200/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-teal-200/40 blur-3xl" />

            <div className="relative">
              {/* Brand */}
              <div className="flex items-center gap-3">
                <Link href="/" className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <span className="flex flex-col leading-none">
                    <span className="bg-gradient-to-r from-emerald-700 to-teal-700 bg-clip-text text-lg font-bold tracking-tight text-transparent">Psikotest</span>
                    <span className="text-[11px] tracking-widest text-green-500">PLATFORM</span>
                  </span>
                </Link>
              </div>

              {/* Heading */}
              <h1 className="mt-8 text-3xl font-extrabold tracking-tight text-slate-900">
                Buat workspace baru
                {planParam !== "FREE" && (
                  <span className={`ml-2 align-middle rounded-full px-2.5 py-1 text-xs font-bold text-white ${planParam === "PRO" ? "bg-emerald-600" : "bg-slate-900"}`}>
                    {planParam}
                  </span>
                )}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {planParam === "PRO"
                  ? "Daftar PRO — Rp 199k/bulan, 176/225 penuh, verifikasi superadmin lalu bayar."
                  : planParam === "ENTERPRISE"
                    ? "Daftar ENTERPRISE — custom, hubungi sales setelah daftar."
                    : "Gratis dalam hitungan menit. Langsung akses katalog asesmen dan kelola peserta."}
              </p>

              {planParam !== "FREE" && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs leading-relaxed text-emerald-700">
                  Kamu memilih paket <b>{planParam}</b> — setelah daftar, tenant menunggu verifikasi
                  superadmin. Tidak perlu daftar ulang; langsung ke pembayaran di{" "}
                  <code>Dashboard → Billing → Checkout</code> setelah disetujui.
                </div>
              )}

              {/* Error / Success */}
              {error && (
                <div role="alert" aria-live="assertive" className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600 shadow-sm">
                  {error}
                </div>
              )}
              {success && (
                <div role="status" aria-live="polite" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 shadow-sm">
                  {success}
                </div>
              )}

              {/* Form */}
              <form onSubmit={(e) => { void handleSubmit(e); }} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Nama Lengkap <span className="text-red-400" aria-hidden="true">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Nama lengkap"
                      required
                      className="h-12 rounded-2xl border-slate-200 bg-white pl-9 text-sm shadow-sm placeholder:text-slate-300 focus:border-emerald-400 focus:ring-emerald-400/20"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="username" className="mb-1.5 block text-xs font-medium text-slate-700">
                      Username <span className="text-red-400" aria-hidden="true">*</span>
                    </label>
                    <div className="relative">
                      <AtSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <Input
                        id="username"
                        name="username"
                        type="text"
                        autoComplete="username"
                        placeholder="username"
                        required
                        className="h-12 rounded-2xl border-slate-200 bg-white pl-9 text-sm shadow-sm placeholder:text-slate-300 focus:border-emerald-400 focus:ring-emerald-400/20"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-slate-700">
                      Email <span className="font-normal text-slate-400">(opsional)</span>
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="email@perusahaan.com"
                        className="h-12 rounded-2xl border-slate-200 bg-white pl-9 text-sm shadow-sm placeholder:text-slate-300 focus:border-emerald-400 focus:ring-emerald-400/20"
                      />
                    </div>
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
                      type="password"
                      autoComplete="new-password"
                      placeholder="Minimal 8 karakter"
                      required
                      minLength={8}
                      className="h-12 rounded-2xl border-slate-200 bg-white pl-9 text-sm shadow-sm placeholder:text-slate-300 focus:border-emerald-400 focus:ring-emerald-400/20"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="confirm" className="mb-1.5 block text-xs font-medium text-slate-700">
                    Konfirmasi Password <span className="text-red-400" aria-hidden="true">*</span>
                  </label>
                  <Input
                    id="confirm"
                    name="confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Ulangi password"
                    required
                    className="h-12 rounded-2xl border-slate-200 bg-white text-sm shadow-sm placeholder:text-slate-300 focus:border-emerald-400 focus:ring-emerald-400/20"
                  />
                </div>

                {/* Tombol Daftar */}
                <Button
                  type="submit"
                  className="h-12 w-full rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-sm font-semibold shadow-lg shadow-emerald-200 transition hover:from-emerald-500 hover:to-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                  disabled={loading}
                  aria-busy={loading || undefined}
                >
                  {loading ? (
                    <>
                      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Mendaftar…
                    </>
                  ) : (
                    <>
                      Buat Akun
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </>
                  )}
                </Button>

                {/* Divider daftar sosial */}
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

                <div className="rounded-2xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-700">
                  Dengan mendaftar, kamu setuju bahwa hasil asesmen bukan diagnosis. Workspace otomatis
                  terisolasi.
                </div>

                <p className="text-center text-xs text-slate-500">
                  Sudah punya akun?{" "}
                  <Link href="/login" className="font-semibold text-emerald-600 transition hover:text-emerald-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded">
                    Masuk di sini
                  </Link>
                </p>
              </form>
            </div>
          </div>

          {/* ===== PANEL KANAN — Value props & Promo (hidden on mobile) ===== */}
          <div className="relative hidden overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-8 lg:flex lg:flex-col lg:justify-center lg:p-12">
            <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl" />

            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-200 ring-1 ring-white/15">
                <BadgeCheck className="h-3.5 w-3.5" />
                Daftar gratis • Tanpa kartu kredit
              </div>

              <h2 className="mt-8 text-3xl font-extrabold leading-tight tracking-tight text-white">
                Satu platform untuk{" "}
                <span className="bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">
                  asesmen psikologi
                </span>{" "}
                Anda.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Rekrutmen, promosi, hingga pengembangan karyawan — dikelola dalam satu dasbor dengan
                skoring deterministik dan laporan yang dapat diverifikasi.
              </p>

              <div className="mt-8 space-y-3">
                {PERKS.map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white">{title}</div>
                      <div className="text-xs text-slate-400">{desc}</div>
                    </div>
                    <svg viewBox="0 0 16 16" className="ml-auto h-4 w-4 shrink-0 text-emerald-300" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3.5 8.5l3 3 5-6" />
                    </svg>
                  </div>
                ))}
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

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Memuat...</div>}>
      <RegisterContent />
    </Suspense>
  );
}