"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
}

export function TenantActions({ tenantId, tenantName }: { tenantId: string; tenantName: string }) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  async function impersonate() {
    if (!confirm(`Impersonate tenant ${tenantName} selama 15 menit? Aksi dicatat audit. Akan tetap di halaman superadmin dengan banner.`)) return;
    setLoading(true); setMsg("");
    const res = await fetch(`/api/v1/superadmin/tenants/${tenantId}/impersonate`, { method: "POST", headers: { "x-csrf-token": getCsrf() } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setMsg(data.error || "Gagal");
    else { setMsg(`Impersonate aktif untuk ${tenantName} — banner di atas`); window.location.reload(); }
    setLoading(false);
  }
  async function toggleActive(active: boolean) {
    setLoading(true);
    const res = await fetch(`/api/v1/superadmin/tenants/${tenantId}/status`, { method: "PATCH", headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() }, body: JSON.stringify({ active: !active }) });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Status diubah" : data.error || "Gagal");
    setLoading(false);
    if (res.ok) window.location.reload();
  }
  async function upgradePlan(plan: string) {
    if (!confirm(`Upgrade tenant ${tenantName} ke ${plan}? Akan buka 176/225 penuh & laporan.`)) return;
    setLoading(true); setMsg("");
    const res = await fetch(`/api/v1/superadmin/tenants/${tenantId}/status`, { method: "PATCH", headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() }, body: JSON.stringify({ plan }) });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? `Upgrade ke ${plan} berhasil` : data.error || "Gagal");
    setLoading(false);
    if (res.ok) window.location.reload();
  }
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white" disabled={loading} onClick={() => void impersonate()}>Impersonate 15′</Button>
      <Button size="sm" variant="outline" disabled={loading} onClick={() => void toggleActive(true)}>Suspend/Activate</Button>
      <Button size="sm" variant="outline" className="border-emerald-200 text-emerald-700 hover:bg-emerald-50" disabled={loading} onClick={() => void upgradePlan("PRO")}>Upgrade PRO</Button>
      <Button size="sm" variant="outline" className="border-violet-200 text-violet-700 hover:bg-violet-50" disabled={loading} onClick={() => void upgradePlan("FREE")}>Downgrade FREE</Button>
      {msg && <span className="text-xs text-slate-600">{msg}</span>}
    </div>
  );
}
