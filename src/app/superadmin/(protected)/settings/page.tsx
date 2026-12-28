"use client";
/* eslint-disable @next/next/no-img-element -- QR code base64 data URI, tidak bisa dioptimasi next/image */

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Settings, Shield, KeyRound, Smartphone, Lock } from "lucide-react";

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
}

export default function SettingsPage() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [disableCode, setDisableCode] = useState("");
  const [disabling, setDisabling] = useState(false);

  useEffect(() => {
    fetch("/api/v1/superadmin/mfa/setup", { headers: { "x-csrf-token": getCsrf() } })
      .then((r) => r.json())
      .then((d) => setEnabled(!!d.enabled))
      .catch(() => {});
  }, []);

  async function setup() {
    setMsg("");
    setBackupCodes([]);
    const res = await fetch("/api/v1/superadmin/mfa/setup", { method: "POST", headers: { "x-csrf-token": getCsrf() } });
    const data = await res.json();
    if (res.ok) { setQr(data.qr); setSecret(data.secret); }
    else setMsg(data.error);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/v1/superadmin/mfa/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
      body: JSON.stringify({ token: code, secret: secret || undefined }),
    });
    const data = await res.json();
    if (res.ok) {
      setEnabled(true);
      setMsg("MFA aktif!");
      setBackupCodes(Array.isArray(data.backupCodes) ? data.backupCodes : []);
      setCode("");
      setQr("");
      setSecret("");
    } else {
      setMsg(data.error || "Verifikasi gagal");
    }
  }

  async function disable(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setDisabling(true);
    try {
      const res = await fetch("/api/v1/superadmin/mfa/disable", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ code: disableCode }),
      });
      const data = await res.json();
      if (res.ok) {
        setEnabled(false);
        setDisableCode("");
        setBackupCodes([]);
        setMsg("MFA dinonaktifkan.");
      } else {
        setMsg(data.error || "Gagal menonaktifkan MFA");
      }
    } finally {
      setDisabling(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-lg">
            <Settings className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Settings — Keamanan Superadmin</h1>
            <p className="text-sm text-green-200">Kelola MFA / Passkey ala DTMS • Enterprise security</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {enabled === null ? "Memuat..." : enabled ? "MFA Aktif" : "MFA Nonaktif"}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">TOTP • Backup code • WebAuthn siap</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className={`rounded-2xl shadow-sm ${enabled ? "border-emerald-100 bg-emerald-50/50" : "border-amber-100 bg-amber-50/50"}`}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className={`flex h-7 w-7 items-center justify-center rounded-xl ${enabled ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"}`}><Shield className="h-4 w-4" /></span>
              Status MFA
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{enabled === null ? "Memuat..." : enabled ? "Aktif" : "Nonaktif"}</div>
            <div className="text-xs text-slate-600">{enabled ? "Login step-3 akan minta kode 6 digit / backup code" : "Belum aktif — generate QR untuk mengaktifkan"}</div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-green-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green-100 text-green-600"><Smartphone className="h-4 w-4" /></span>
              Authenticator
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-600">Google Authenticator / Authy — Scan QR di bawah</CardContent>
        </Card>
        <Card className="rounded-2xl border-teal-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-100 text-teal-600"><KeyRound className="h-4 w-4" /></span>
              Passkey
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-600">WebAuthn siap — lihat placeholder di bawah</CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-green-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green-600 text-white"><Lock className="h-4 w-4" /></span>
            MFA TOTP
          </CardTitle>
          <Badge className={`rounded-full ${enabled ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"}`}>{enabled ? "Aktif" : "Nonaktif"}</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void setup()} className="rounded-full">Generate QR & Secret</Button>
            {enabled !== null && <span className="inline-flex items-center rounded-full bg-slate-50 px-3 py-1 text-xs text-slate-600">Status: {enabled ? "Aktif" : "Nonaktif"}</span>}
          </div>
          {secret && <div className="rounded-xl border bg-slate-50 p-3 text-xs break-all">Secret: <code className="font-mono font-bold text-green-700">{secret}</code></div>}
          {qr && <img src={qr} alt="QR" className="h-48 w-48 rounded-2xl border shadow-sm" />}
          <form onSubmit={(e) => { void verify(e); }} className="flex flex-wrap gap-2">
            <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="123456" className="max-w-[140px] rounded-xl" />
            <Button type="submit" variant="outline" className="rounded-full">Verifikasi & Aktifkan</Button>
          </form>

          {backupCodes.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="mb-2 text-sm font-semibold text-amber-800">Backup codes (simpan sekarang, hanya ditampilkan sekali):</p>
              <div className="grid grid-cols-2 gap-2 font-mono text-sm text-amber-900">
                {backupCodes.map((c) => <div key={c} className="rounded bg-white px-2 py-1 border border-amber-100">{c}</div>)}
              </div>
              <p className="mt-2 text-xs text-amber-700">Setiap kode hanya bisa dipakai sekali. Simpan di tempat aman.</p>
            </div>
          )}

          {msg && <div className={`rounded-xl p-3 text-sm ${msg.toLowerCase().includes("aktif") && !msg.toLowerCase().includes("nonaktif") ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{msg}</div>}
          <div className="rounded-xl bg-green-50 p-3 text-xs leading-relaxed text-green-700">Scan QR dengan Google Authenticator / Authy. Setelah aktif, login superadmin akan minta kode 6 digit atau backup code di step 3.</div>

          {enabled && (
            <form onSubmit={(e) => { void disable(e); }} className="space-y-2 rounded-xl border border-red-100 bg-red-50/50 p-4">
              <p className="text-sm font-medium text-red-700">Nonaktifkan MFA</p>
              <p className="text-xs text-red-600">Masukkan kode TOTP saat ini untuk konfirmasi. Backup codes juga akan dihapus.</p>
              <div className="flex flex-wrap gap-2">
                <Input value={disableCode} onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Kode TOTP" className="max-w-[140px] rounded-xl" />
                <Button type="submit" variant="outline" className="rounded-full border-red-200 text-red-700 hover:bg-red-50" disabled={disabling || disableCode.length !== 6}>{disabling ? "Memproses..." : "Nonaktifkan MFA"}</Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-teal-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-600 text-white"><KeyRound className="h-4 w-4" /></span>
            Passkey (WebAuthn)
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-500">
          Placeholder — integrasi <code className="rounded bg-slate-100 px-1 py-0.5">@simplewebauthn/browser</code> seperti DTMS <code className="rounded bg-slate-100 px-1 py-0.5">src/app/admin/secure-login</code> bisa ditambah di sini. Saat ini gunakan MFA TOTP di atas.
        </CardContent>
      </Card>
    </div>
  );
}
