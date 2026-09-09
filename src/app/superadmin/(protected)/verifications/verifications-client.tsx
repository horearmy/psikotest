"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
}

export function VerificationActions({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");
  async function approve() {
    setLoading(true); setMsg("");
    const res = await fetch(`/api/v1/superadmin/verifications/${id}/approve`, { method: "POST", headers: { "x-csrf-token": getCsrf() } });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Disetujui" : data.error || "Gagal");
    setLoading(false);
    if (res.ok) window.location.reload();
  }
  async function reject() {
    setLoading(true); setMsg("");
    const res = await fetch(`/api/v1/superadmin/verifications/${id}/reject`, { method: "POST", headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() }, body: JSON.stringify({ reason }) });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Ditolak" : data.error || "Gagal");
    setLoading(false);
    if (res.ok) window.location.reload();
  }
  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-1">
        <Button size="sm" className="h-7 bg-emerald-600 hover:bg-emerald-700 text-white" disabled={loading} onClick={() => void approve()}>Setujui</Button>
        <Button size="sm" variant="outline" className="h-7" disabled={loading} onClick={() => void reject()}>Tolak</Button>
      </div>
      <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Alasan tolak (opsional)" className="h-7 text-xs" />
      {msg && <span className="text-[11px] text-slate-600">{msg}</span>}
    </div>
  );
}
