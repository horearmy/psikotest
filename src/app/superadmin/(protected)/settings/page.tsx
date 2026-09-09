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

  useEffect(() => {
    fetch("/api/v1/superadmin/mfa/setup", { headers: { "x-csrf-token": getCsrf() } })
      .then((r) => r.json())
      .then((d) => {
        if (d.enabled !== undefined) setEnabled(d.enabled);
      })
      .catch(() => {});
    fetch("/api/v1/superadmin/mfa/setup", { method: "GET", headers: { "x-csrf-token": getCsrf() } } as RequestInit)
      .then((r) => r.json())
      .then((d) => setEnabled(!!d.enabled));
  }, []);

  async function setup() {
    setMsg("");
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
    setMsg(res.ok ? "MFA aktif!" : data.error);
    if (res.ok) setEnabled(true);
  }

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-lg">
            <Settings className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Settings — Keamanan Superadmin</h1>
            <p className="text-sm text-violet-200">Kelola MFA / Passkey ala DTMS • Enterprise security</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {enabled === null ? "Memuat..." : enabled ? "MFA Aktif" : "MFA Nonaktif"}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">TOTP • WebAuthn siap</span>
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
            <div className="text-lg font-bold">{enabled === null ? "Memuat..." : enabled ? "Aktif ✅" : "Nonaktif"}</div>
            <div className="text-xs text-slate-600">{enabled ? "Login step-3 akan minta kode 6 digit" : "Belum aktif — generate QR untuk mengaktifkan"}</div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-violet-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-violet-100 text-violet-600"><Smartphone className="h-4 w-4" /></span>
              Authenticator
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-600">Google Authenticator / Authy • Scan QR di bawah</CardContent>
        </Card>
        <Card className="rounded-2xl border-blue-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-100 text-blue-600"><KeyRound className="h-4 w-4" /></span>
              Passkey
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-600">WebAuthn siap — lihat placeholder di bawah</CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-violet-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-violet-600 text-white"><Lock className="h-4 w-4" /></span>
            MFA TOTP
          </CardTitle>
          <Badge className={`rounded-full ${enabled ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"}`}>{enabled ? "Aktif" : "Nonaktif"}</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void setup()} className="rounded-full">Generate QR & Secret</Button>
            {enabled !== null && <span className="inline-flex items-center rounded-full bg-slate-50 px-3 py-1 text-xs text-slate-600">Status: {enabled ? "Aktif ✅" : "Nonaktif"}</span>}
          </div>
          {secret && <div className="rounded-xl border bg-slate-50 p-3 text-xs break-all">Secret: <code className="font-mono font-bold text-violet-700">{secret}</code></div>}
          {qr && <img src={qr} alt="QR" className="h-48 w-48 rounded-2xl border shadow-sm" />}
          {/* qr = data URI base64 dari TOTP library */}
          <form onSubmit={(e) => { void verify(e); }} className="flex flex-wrap gap-2">
            <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="123456" className="max-w-[140px] rounded-xl" />
            <Button type="submit" variant="outline" className="rounded-full">Verifikasi & Aktifkan</Button>
          </form>
          {msg && <div className={`rounded-xl p-3 text-sm ${msg.includes("aktif") || msg.includes("Aktif") ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{msg}</div>}
          <div className="rounded-xl bg-violet-50 p-3 text-xs leading-relaxed text-violet-700">Scan QR dengan Google Authenticator / Authy. Setelah aktif, login superadmin akan minta kode 6 digit di step 3.</div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-blue-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-600 text-white"><KeyRound className="h-4 w-4" /></span>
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
