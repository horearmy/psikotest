"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
    // actually GET returns enabled, POST generates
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
      <div><h1 className="text-2xl font-bold">Settings — MFA / Passkey</h1><p className="text-sm text-slate-500">Kelola keamanan superadmin ala DTMS</p></div>
      <Card>
        <CardHeader><CardTitle className="text-base">MFA TOTP</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm">Status: {enabled === null ? "Loading..." : enabled ? "Aktif ✅" : "Nonaktif"}</div>
          <Button onClick={setup}>Generate QR & Secret</Button>
          {secret && <div className="text-xs break-all">Secret: <code>{secret}</code></div>}
          {qr && <img src={qr} alt="QR" className="h-48 w-48 border rounded-xl" />}
          <form onSubmit={verify} className="flex gap-2">
            <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="123456" className="max-w-[140px]" />
            <Button type="submit">Verifikasi & Aktifkan</Button>
          </form>
          {msg && <div className="text-sm text-slate-600">{msg}</div>}
          <div className="text-xs text-slate-500">Scan QR dengan Google Authenticator / Authy. Setelah aktif, login superadmin akan minta kode 6 digit di step 3.</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Passkey (WebAuthn)</CardTitle></CardHeader>
        <CardContent className="text-sm text-slate-500">Placeholder — integrasi @simplewebauthn/browser seperti DTMS <code>src/app/admin/secure-login</code> bisa ditambah di sini. Saat ini gunakan MFA TOTP di atas.</CardContent>
      </Card>
    </div>
  );
}
