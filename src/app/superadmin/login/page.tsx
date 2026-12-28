"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Key, Eye, EyeOff, AlertTriangle, CheckCircle } from "lucide-react";

type Step = "secret" | "credentials" | "mfa";

export default function SuperadminLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("secret");
  const [secretKey, setSecretKey] = useState("");
  const [sessionToken, setSessionToken] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mfaToken, setMfaToken] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSecret(e: React.FormEvent) {
    e.preventDefault();
    if (!secretKey.trim()) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/superadmin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ step: 1, secretKey: secretKey.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Secret key salah"); return; }
      setSessionToken(data.sessionToken);
      setStep("credentials");
    } catch { setError("Koneksi gagal"); } finally { setLoading(false); }
  }

  async function handleCredentials(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/superadmin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ step: 2, sessionToken, username: username.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Login gagal"); if (res.status === 401 && data.error?.includes("Sesi")) { setStep("secret"); setSecretKey(""); } return; }
      if (data.mfaRequired && data.mfaToken) { setMfaToken(data.mfaToken); setStep("mfa"); return; }
      router.replace("/superadmin");
      router.refresh();
    } catch { setError("Koneksi gagal"); } finally { setLoading(false); }
  }

  async function handleMfa(e: React.FormEvent) {
    e.preventDefault();
    if (!mfaCode.trim()) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/superadmin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ step: 3, mfaToken, code: mfaCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Kode salah"); return; }
      router.replace("/superadmin");
      router.refresh();
    } catch { setError("Koneksi gagal"); } finally { setLoading(false); }
  }

  function getCsrf() { return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? ""; }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-900/30 border-2 border-red-500/50">
            <Shield className="h-10 w-10 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-wide">SUPERADMIN</h1>
          <p className="mt-1 text-sm text-slate-400">Psikotest Secure Portal</p>
          <div className="mt-3 flex items-center justify-center gap-2 text-xs text-amber-400">
            <AlertTriangle className="h-3 w-3" />
            <span>Area terbatas — semua aktivitas dicatat</span>
          </div>
        </div>

        {step === "secret" && (
          <form onSubmit={(e) => { void handleSecret(e); }} className="space-y-5 rounded-2xl border border-slate-700 bg-slate-800/50 p-6 backdrop-blur">
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300"><Key className="h-4 w-4" /> Secret Access Key</label>
              <input type="password" value={secretKey} onChange={(e) => setSecretKey(e.target.value)} placeholder="Masukkan secret key" autoFocus className="w-full rounded-xl border border-slate-600 bg-slate-900/50 px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
              <p className="mt-1 text-xs text-slate-500">Hubungi administrator untuk secret key.</p>
            </div>
            {error && <div className="rounded-xl border border-red-800 bg-red-900/20 p-3 text-sm text-red-400">{error}</div>}
            <button type="submit" disabled={loading || !secretKey.trim()} className="w-full rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">{loading ? "Memverifikasi..." : "Verifikasi Secret Key"}</button>
          </form>
        )}

        {step === "credentials" && (
          <form onSubmit={(e) => { void handleCredentials(e); }} className="space-y-5 rounded-2xl border border-slate-700 bg-slate-800/50 p-6 backdrop-blur">
            <div className="rounded-xl border border-emerald-800 bg-emerald-900/20 p-3 text-center text-sm text-emerald-400 flex items-center justify-center gap-2"><CheckCircle className="h-4 w-4" /> Secret key terverifikasi</div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Username</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="superadmin" autoFocus className="w-full rounded-xl border border-slate-600 bg-slate-900/50 px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-xl border border-slate-600 bg-slate-900/50 px-4 py-3 pr-12 text-white placeholder-slate-500 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
            </div>
            {error && <div className="rounded-xl border border-red-800 bg-red-900/20 p-3 text-sm text-red-400">{error}</div>}
            <button type="submit" disabled={loading || !username.trim() || !password} className="w-full rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">{loading ? "Memverifikasi..." : "Masuk ke Dashboard"}</button>
            <button type="button" onClick={() => { setStep("secret"); setSecretKey(""); setError(""); }} className="w-full text-center text-sm text-slate-500 hover:text-slate-300">Kembali</button>
          </form>
        )}

        {step === "mfa" && (
          <form onSubmit={(e) => { void handleMfa(e); }} className="space-y-5 rounded-2xl border border-slate-700 bg-slate-800/50 p-6 backdrop-blur">
            <div className="rounded-xl border border-emerald-800 bg-emerald-900/20 p-3 text-center text-sm text-emerald-400 flex items-center justify-center gap-2"><CheckCircle className="h-4 w-4" /> Kredensial terverifikasi</div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Kode MFA (6 digit) / Backup Code</label>
              <input type="text" value={mfaCode} onChange={(e) => setMfaCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20))} placeholder="000000 atau XXXX-XXXX-XXXX" autoFocus className="w-full rounded-xl border border-slate-600 bg-slate-900/50 px-4 py-3 text-center text-lg tracking-[0.2em] text-white placeholder-slate-500 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
              <p className="mt-1 text-xs text-slate-500">Masukkan kode dari aplikasi autentikator, atau backup code sekali pakai.</p>
            </div>
            {error && <div className="rounded-xl border border-red-800 bg-red-900/20 p-3 text-sm text-red-400">{error}</div>}
            <button type="submit" disabled={loading || (mfaCode.replace(/-/g, "").length < 6)} className="w-full rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">{loading ? "Memverifikasi..." : "Verifikasi MFA"}</button>
            <button type="button" onClick={() => { setStep("secret"); setSecretKey(""); setMfaToken(""); setError(""); }} className="w-full text-center text-sm text-slate-500 hover:text-slate-300">Mulai dari awal</button>
          </form>
        )}

        <div className="mt-6 text-center text-xs text-slate-600"><p>Sesi berakhir dalam 1 jam • Audit log aktif</p></div>
      </div>
    </div>
  );
}
