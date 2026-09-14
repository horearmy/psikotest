"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Crown, Building2, AlertTriangle, CheckCircle2, LogIn, Power, ArrowRight } from "lucide-react";

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
}

const PLAN_META: Record<string, { label: string; price: string; gradient: string; icon: React.ComponentType<{ className?: string }>; desc: string; features: string[] }> = {
  FREE: {
    label: "FREE",
    price: "Rp 0",
    gradient: "from-slate-600 to-slate-700",
    icon: Building2,
    desc: "Batas trial — hemat & aman untuk coba",
    features: ["45 soal IST (5/subtes)", "Laporan EPPS terkunci", "Max 3 anggota • 20 sesi", "Retensi 30 hari"],
  },
  PRO: {
    label: "PRO",
    price: "Rp 199k",
    gradient: "from-emerald-600 to-teal-700",
    icon: Crown,
    desc: "Akses penuh profesional",
    features: ["176 soal IST + 225 EPPS penuh", "Laporan verifiable + QR hash", "Unlimited anggota & sesi", "Retensi 1 tahun • Audit log"],
  },
  ENTERPRISE: {
    label: "ENTERPRISE",
    price: "Rp 299k",
    gradient: "from-green-950 via-emerald-950 to-teal-950",
    icon: Building2,
    desc: "Untuk klinik & organisasi besar",
    features: ["Semua PRO + campaign bulk", "100 anggota • SSO Ready", "Retensi 2 tahun • SLA", "Branding & onboarding"],
  },
};

export function TenantActions({ tenantId, tenantName }: { tenantId: string; tenantName: string }) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [confirm, setConfirm] = useState<{ type: "impersonate" | "plan"; plan?: string } | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  async function impersonate() {
    setLoading(true);
    setMsg("");
    const res = await fetch(`/api/v1/superadmin/tenants/${tenantId}/impersonate`, { method: "POST", headers: { "x-csrf-token": getCsrf() } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setAlertMsg(data.error || "Gagal impersonate");
    else {
      setMsg(`Impersonate aktif untuk ${tenantName}`);
      window.location.reload();
    }
    setLoading(false);
    setConfirm(null);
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
    setLoading(true);
    setMsg("");
    const res = await fetch(`/api/v1/superadmin/tenants/${tenantId}/status`, { method: "PATCH", headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() }, body: JSON.stringify({ plan }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAlertMsg(data.error || "Gagal");
      setLoading(false);
      return;
    }
    setMsg(`Upgrade ke ${plan} berhasil`);
    setLoading(false);
    setConfirm(null);
    window.location.reload();
  }

  const confirmPlan = confirm?.plan ? PLAN_META[confirm.plan] ?? PLAN_META.PRO : null;
  const isDowngrade = confirm?.plan === "FREE";

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white rounded-full" disabled={loading} onClick={() => setConfirm({ type: "impersonate" })}>
          <LogIn className="mr-1 h-3 w-3" /> Impersonate 15′
        </Button>
        <Button size="sm" variant="outline" className="rounded-full" disabled={loading} onClick={() => void toggleActive(true)}>
          <Power className="mr-1 h-3 w-3" /> Suspend/Activate
        </Button>
        <Button size="sm" variant="outline" className="rounded-full border-emerald-200 text-emerald-700 hover:bg-emerald-50" disabled={loading} onClick={() => setConfirm({ type: "plan", plan: "PRO" })}>
          <Crown className="mr-1 h-3 w-3" /> Upgrade PRO
        </Button>
        <Button size="sm" variant="outline" className="rounded-full border-green-200 text-green-700 hover:bg-green-50" disabled={loading} onClick={() => setConfirm({ type: "plan", plan: "FREE" })}>
          Downgrade FREE
        </Button>
        {msg && <span className="text-xs text-slate-600 flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-emerald-500" />{msg}</span>}
      </div>

      {/* Confirm Modal — Professional Awesome */}
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirm(null)}>
          <div className="w-full max-w-md overflow-hidden rounded-[24px] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {confirm.type === "impersonate" ? (
              <>
                <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-6 text-white">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-amber-600"><LogIn className="h-5 w-5" /></span>
                    <div>
                      <div className="font-bold">Impersonate Tenant?</div>
                      <div className="text-xs text-amber-100">Aksi dicatat audit • 15 menit</div>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="rounded-2xl border bg-amber-50 p-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white border text-amber-600"><Building2 className="h-4 w-4" /></span>
                      <div>
                        <div className="font-bold text-sm">{tenantName}</div>
                        <div className="text-xs text-slate-500">ID: {tenantId.slice(0, 8)}… • Akan tetap di halaman superadmin dengan banner</div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-white p-2 text-xs border"><Clock className="h-3 w-3 text-amber-600" /> Durasi 15 menit • Auto-expire • Audit log</div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="outline" className="flex-1 rounded-full" onClick={() => setConfirm(null)}>Batal</Button>
                    <Button className="flex-1 rounded-full bg-amber-600 hover:bg-amber-700" onClick={() => void impersonate()} disabled={loading}>{loading ? "Memproses..." : "Ya, Impersonate"}</Button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className={`bg-gradient-to-br ${confirmPlan?.gradient ?? "from-emerald-600 to-teal-700"} p-6 text-white`}>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-green-700 shadow">{(() => { const I = (confirmPlan?.icon ?? Crown) as React.ComponentType<{ className?: string }>; return <I className="h-5 w-5" />; })()}</span>
                    <div>
                      <div className="font-bold flex items-center gap-2">
                        {isDowngrade ? "Downgrade" : "Upgrade"} ke {confirmPlan?.label}
                        <Badge className="bg-white text-green-700">{confirmPlan?.price}</Badge>
                      </div>
                      <div className="text-xs text-white/80">{confirmPlan?.desc}</div>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="rounded-2xl border bg-slate-50 p-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white border"><Building2 className="h-4 w-4 text-slate-600" /></span>
                      <div>
                        <div className="font-bold text-sm">{tenantName} <span className="text-slate-400">→</span> <span className={`rounded-full px-2 py-0.5 text-xs font-bold text-white bg-gradient-to-r ${confirmPlan?.gradient}`}>{confirmPlan?.label}</span></div>
                        <div className="text-xs text-slate-500">Tenant ID: {tenantId.slice(0, 12)}…</div>
                      </div>
                    </div>
                    <div className="mt-3 grid gap-1.5">
                      {confirmPlan?.features.map((f) => (
                        <div key={f} className="flex items-center gap-1.5 text-xs">
                          <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${isDowngrade ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"}`}>✓</span>
                          <span className={isDowngrade ? "text-amber-800" : "text-slate-700"}>{f}</span>
                        </div>
                      ))}
                    </div>
                    {isDowngrade ? (
                      <div className="mt-3 rounded-xl bg-amber-50 p-2.5 text-xs text-amber-800 border border-amber-200 flex gap-1.5"><AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" /> <span><b>Perhatian Downgrade:</b> Akan batasi ke 45 soal trial (5/subtes), laporan EPPS terkunci, max 3 anggota. Data tetap aman, tidak terhapus.</span></div>
                    ) : (
                      <div className="mt-3 rounded-xl bg-emerald-50 p-2.5 text-xs text-emerald-800 border border-emerald-200 flex gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> <span><b>Akan buka 176/225 penuh</b> & laporan verifiable, unlimited anggota, retensi 1 tahun.</span></div>
                    )}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="outline" className="flex-1 rounded-full" onClick={() => setConfirm(null)}>Batal</Button>
                    <Button className={`flex-1 rounded-full text-white ${isDowngrade ? "bg-amber-600 hover:bg-amber-700" : "bg-green-600 hover:bg-green-700"}`} onClick={() => confirmPlan && void upgradePlan(confirmPlan.label)} disabled={loading}>
                      {loading ? "Memproses..." : isDowngrade ? "Ya, Downgrade FREE" : `Ya, Upgrade ${confirmPlan?.label}`} <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </div>
                  <div className="mt-2 text-center text-[11px] text-slate-400">Tercatat di AuditLog</div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Alert Awesome */}
      {alertMsg && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" onClick={() => setAlertMsg(null)}>
          <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-4 text-white flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" /> <span className="font-bold">Perhatian</span>
            </div>
            <div className="p-4">
              <div className="text-sm text-slate-700 whitespace-pre-wrap">{alertMsg}</div>
              <Button className="mt-4 w-full rounded-full bg-slate-900 hover:bg-slate-800" onClick={() => setAlertMsg(null)}>Tutup</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
