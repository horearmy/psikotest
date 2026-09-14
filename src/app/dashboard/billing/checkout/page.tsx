"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Crown,
  Building2,
  Check,
  ShieldCheck,
  Zap,
  Lock,
  CreditCard,
  ArrowRight,
  Clock,
  BadgeCheck,
  FileCheck,
  Award,
  AlertTriangle,
} from "lucide-react";

const PLANS = {
  PRO: {
    id: "PRO",
    name: "Profesional",
    price: 199000,
    priceFmt: "Rp 199.000",
    period: "/ bulan",
    accent: "from-emerald-600 to-teal-700",
    bg: "bg-green-600",
    border: "border-green-200",
    features: ["176 soal IST penuh", "225 soal EPPS + laporan verifiable", "Unlimited anggota & sesi", "Retensi 1 tahun", "Audit log & hash QR", "Prioritas support"],
    badge: "PALING POPULER",
  },
  ENTERPRISE: {
    id: "ENTERPRISE",
    name: "Organisasi",
    price: 299000,
    priceFmt: "Rp 299.000",
    period: "/ bulan",
    accent: "from-green-950 to-emerald-950",
    bg: "bg-slate-900",
    border: "border-slate-200",
    features: ["Semua PRO + campaign bulk", "SSO Ready & SLA", "Onboarding <60 detik", "Branding laporan custom", "Aggregate analytics", "Dedicated support"],
    badge: "ENTERPRISE",
  },
} as const;

export const dynamic = "force-dynamic";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const initialPlan = (searchParams.get("plan")?.toUpperCase() === "ENTERPRISE" ? "ENTERPRISE" : "PRO") as "PRO" | "ENTERPRISE";
  const [plan, setPlan] = useState<"PRO" | "ENTERPRISE">(initialPlan);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [pendingOrder, setPendingOrder] = useState<{ id: string; plan: string | null; createdAt: string } | null>(null);
  const [alreadyOnPlan, setAlreadyOnPlan] = useState<string | null>(null);

  const selected = PLANS[plan];
  const other = plan === "PRO" ? PLANS.ENTERPRISE : PLANS.PRO;

  // Cek pending & already-on-plan saat mount (cegah 3x klik)
  useEffect(() => {
    async function check() {
      try {
        const [ordersRes, summaryRes] = await Promise.all([
          fetch("/api/v1/orders", { headers: { "x-csrf-token": getCsrf() } }).then((r) => (r.ok ? r.json() : [])).catch(() => []),
          fetch("/api/v1/billing/summary", { headers: { "x-csrf-token": getCsrf() } }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ]);
        const orders = Array.isArray(ordersRes) ? ordersRes : [];
        const pending = orders.find((o: { status: string }) => o.status === "PENDING") as { id: string; plan: string | null; createdAt: string } | undefined;
        if (pending) setPendingOrder({ id: pending.id, plan: pending.plan, createdAt: pending.createdAt });
        else setPendingOrder(null);
        const currentPlan = (summaryRes as { plan?: string })?.plan;
        if (currentPlan === plan) setAlreadyOnPlan(currentPlan);
        else setAlreadyOnPlan(null);
      } catch {}
    }
    void check();
  }, [plan]);

  function getCsrf() {
    return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
  }
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/v1/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ plan }),
        credentials: "same-origin",
      });
      const data = await res.json().catch(() => ({})) as Record<string, unknown>;
      if (!res.ok) {
        if (res.status === 409) {
          const d = data as { code?: string; orderId?: string; plan?: string; error?: string; createdAt?: string };
          if (d.code === "PENDING_EXISTS" && d.orderId) {
            setPendingOrder({ id: d.orderId, plan: (d.plan as string | null) ?? plan, createdAt: (d.createdAt as string) ?? new Date().toISOString() });
            throw new Error(d.error || `Masih ada order PENDING ${d.plan ?? ""} — selesaikan dahulu.`);
          }
          if (d.code === "ALREADY_ON_PLAN") {
            setAlreadyOnPlan(plan);
            throw new Error(d.error || `Sudah pada paket ${plan}`);
          }
        }
        const detail = (data as { received?: string }).received ? ` (received: ${(data as { received?: string }).received})` : "";
        throw new Error((data as { error?: string }).error ? `${(data as { error?: string }).error}${detail}` : "Gagal checkout");
      }
      setOrderId((data as { orderId: string }).orderId);
      setPendingOrder(null);
      setMsg(`Order ${(data as { orderId: string }).orderId} PENDING — superadmin akan verifikasi pembayaran. Cek di Dashboard Billing.`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  if (orderId) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <Card className="overflow-hidden rounded-[28px] border-emerald-200 shadow-xl">
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
          <CardContent className="p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <BadgeCheck className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight">Order dibuat — menunggu verifikasi</h2>
            <p className="mt-2 text-sm text-slate-500">Order <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">{orderId}</code> untuk paket <b>{selected.name}</b> senilai <b>{selected.priceFmt}</b> status <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">PENDING</span></p>
            <div className="mt-4 rounded-xl bg-amber-50 p-3 text-left text-xs leading-relaxed text-amber-700 border border-amber-200">
              <div className="font-semibold flex items-center gap-1"><Clock className="h-3 w-3" /> Alur MANUAL</div>
              Superadmin akan cek transfer di <code>/superadmin/billing</code> lalu upgrade tenant ke {plan}. Kamu akan dapat email notifikasi. Sementara tetap bisa pakai FREE 45 soal.
            </div>
            <div className="mt-6 flex justify-center gap-2">
              <Button asChild className="rounded-full"><Link href="/dashboard/billing">Ke Billing</Link></Button>
              <Button asChild variant="outline" className="rounded-full"><Link href="/dashboard">Ke Dasbor</Link></Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f9f6]">
      {/* HERO */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-green-700">
        <div className="absolute -right-20 -top-20 h-[400px] w-[400px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-20 -bottom-20 h-[320px] w-[320px] rounded-full bg-teal-300/20 blur-3xl" />
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-4 text-white">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur border border-white/20"><CreditCard className="h-3 w-3" /> Checkout Aman • Manual PENDING</div>
              <h1 className="mt-3 text-[28px] font-bold leading-none tracking-[-0.8px] sm:text-[36px]">Checkout Profesional</h1>
              <p className="mt-1 max-w-xl text-sm text-green-100">Pilih paket, konfirmasi order, transfer manual, superadmin verifikasi → upgrade instan. Tidak ada biaya tersembunyi.</p>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className="rounded-full bg-white px-3 py-1.5 font-medium text-green-700"><Lock className="h-3 w-3 inline mr-1" /> Aman</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5 backdrop-blur border border-white/20">1/2 Langkah</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Plan toggle */}
        <div className="mx-auto flex w-fit rounded-full border bg-white p-1 shadow-sm">
          {(["PRO", "ENTERPRISE"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPlan(p)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${plan === p ? "bg-green-600 text-white shadow" : "text-slate-600 hover:bg-slate-50"}`}
            >
              {PLANS[p].name} {p === "PRO" ? "• Rp 199k" : "• Hubungi"}
            </button>
          ))}
        </div>

        {pendingOrder && (
          <div className="mt-4 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-white"><Clock className="h-4 w-4" /></span>
              <div className="flex-1">
                <div className="text-sm font-bold text-amber-900">Masih ada order PENDING</div>
                <div className="mt-1 text-xs leading-relaxed text-amber-800">
                  Order <code className="rounded bg-white px-1 py-0.5 font-mono">{pendingOrder.id.slice(0, 8)}…</code> paket <b>{pendingOrder.plan ?? plan}</b> menunggu verifikasi superadmin sejak {new Date(pendingOrder.createdAt).toLocaleString("id-ID")}.
                  <br />Tidak bisa buat order baru — selesaikan atau batalkan yang pending dahulu.
                </div>
                <div className="mt-2 flex gap-2">
                  <Button asChild size="sm" className="rounded-full bg-amber-600 hover:bg-amber-700"><Link href="/dashboard/billing">Lihat di Billing →</Link></Button>
                  <Button variant="outline" size="sm" className="rounded-full" onClick={() => setPendingOrder(null)}>Tutup</Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {alreadyOnPlan && (
          <div className="mt-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white"><BadgeCheck className="h-4 w-4" /></span>
              <div className="flex-1">
                <div className="text-sm font-bold text-emerald-900">Sudah pada paket {alreadyOnPlan}</div>
                <div className="mt-1 text-xs text-emerald-800">Tenant sudah {alreadyOnPlan} — tidak perlu upgrade lagi ke paket yang sama. Pilih paket lain atau hubungi superadmin untuk downgrade.</div>
                <div className="mt-2">
                  <Button variant="outline" size="sm" className="rounded-full" onClick={() => setAlreadyOnPlan(null)}>Pilih paket lain</Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          {/* LEFT: Summary */}
          <div className="space-y-4">
            <Card className={`overflow-hidden rounded-[24px] border-0 shadow-xl ring-1 ${selected.border}`}>
              <div className={`h-1 w-full bg-gradient-to-r ${selected.accent}`} />
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl text-white ${selected.bg}`}>{plan === "PRO" ? <Crown className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}</span>
                    <div>
                      <CardTitle className="text-base">{selected.name}</CardTitle>
                      <div className="text-xs text-slate-500">{selected.priceFmt} {selected.period} • Tagih bulanan • Batal kapan saja</div>
                    </div>
                  </div>
                  <Badge className="rounded-full bg-amber-400 text-amber-900">{selected.badge}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black tracking-tight">{selected.priceFmt}</span>
                  <span className="text-sm text-slate-500">{selected.period}</span>
                  <span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">Hemat vs custom</span>
                </div>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {selected.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><Check className="h-3 w-3" /></span>
                      <span className="leading-relaxed text-slate-700">{f}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 rounded-xl bg-green-50 p-3 text-xs leading-relaxed text-green-700 border border-green-200">
                  <div className="font-semibold flex items-center gap-1"><Sparkles className="h-3 w-3" /> Termasuk:</div>
                  Scoring deterministik, versioning immutable, hash QR verifiable, audit log tenant — siap akreditasi profesional.
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><FileCheck className="h-4 w-4 text-green-600" /> Metode Pembayaran — Manual</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-xl border bg-slate-50 p-3">
                    <div className="font-semibold flex items-center gap-1"><CreditCard className="h-3 w-3" /> Transfer Bank</div>
                    <div className="mt-1 font-mono text-[11px] text-slate-600">BCA 1234567890 a.n. Psikotest • Lampirkan bukti via superadmin</div>
                    <div className="mt-1 text-[11px] text-amber-600">Status awal PENDING — superadmin approve di /superadmin/billing</div>
                  </div>
                  <div className="rounded-xl border bg-white p-3">
                    <div className="font-semibold flex items-center gap-1"><Zap className="h-3 w-3 text-amber-500" /> Aktivasi</div>
                    <div className="mt-1 text-[11px] text-slate-600">Setelah approve: <code>tenant.plan → {plan}</code> + <code>limits.trial:false</code> + email notifikasi.</div>
                    <div className="mt-1 text-[11px] text-emerald-600">Rata-rata &lt; 2 jam kerja</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-2 text-amber-700 border border-amber-200"><AlertTriangle className="h-3.5 w-3.5" /> MANUAL PENDING — tidak auto-charge. Cocok untuk pilot & institusi.</div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT: Action */}
          <div className="space-y-4">
            <Card className="rounded-[24px] border-green-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  Ringkasan Order
                  <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-normal text-green-700">{plan}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Paket</span><span className="font-semibold">{selected.name} ({plan})</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Harga</span><span className="font-mono font-bold">{selected.priceFmt}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Pajak</span><span className="text-slate-500">Termasuk</span></div>
                <div className="flex justify-between border-t pt-3 text-base"><span className="font-semibold">Total</span><span className="font-black">{selected.priceFmt}</span></div>
                <div className="rounded-xl bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-500">Dengan checkout kamu setuju verifikasi manual superadmin. Order PENDING dapat dibatalkan sebelum approve.</div>

                <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-2">
                  <Button type="submit" disabled={loading || !!pendingOrder || !!alreadyOnPlan} className="w-full rounded-full bg-green-600 py-3 text-sm font-semibold hover:bg-green-700 disabled:opacity-50">
                    {loading ? "Memproses..." : pendingOrder ? `Menunggu PENDING ${pendingOrder.plan}` : alreadyOnPlan ? `Sudah ${alreadyOnPlan}` : `Bayar ${selected.priceFmt} → ${plan}`} <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                  <Button type="button" variant="outline" className="w-full rounded-full" onClick={() => setPlan(other.id as "PRO" | "ENTERPRISE")}>
                    Ganti ke {other.name} ({other.priceFmt})
                  </Button>
                </form>
                {msg && <div className={`rounded-xl p-3 text-xs ${msg.includes("PENDING") ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200"}`}>{msg}</div>}
                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400"><Lock className="h-3 w-3" /> Aman • CSRF + tenant isolation <ShieldCheck className="h-3 w-3 text-emerald-500" /></div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm font-semibold"><Award className="h-4 w-4 text-green-600" /> Jaminan profesional</div>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                  <li className="flex gap-1.5"><Check className="h-3 w-3 text-emerald-500 mt-0.5" /> Snapshot metodologi per hasil</li>
                  <li className="flex gap-1.5"><Check className="h-3 w-3 text-emerald-500 mt-0.5" /> Hash + QR verifiable</li>
                  <li className="flex gap-1.5"><Check className="h-3 w-3 text-emerald-500 mt-0.5" /> Downgrade FREE tetap trial, tidak hapus data</li>
                </ul>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button asChild variant="outline" size="sm" className="rounded-full"><Link href="/pricing">← Paket</Link></Button>
              <Button asChild variant="ghost" size="sm" className="rounded-full"><Link href="/dashboard/billing">Histori Order</Link></Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Memuat checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
