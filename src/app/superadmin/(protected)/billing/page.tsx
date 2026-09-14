import { BillingClient } from "./billing-client";

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-green-500/20 blur-3xl" />
        <div className="absolute -top-20 left-1/2 h-[200px] w-[600px] -translate-x-1/2 rounded-full bg-white/5 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-lg">💳</span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Billing — Superadmin</h1>
              <p className="text-sm text-green-200">Kelola order MANUAL PENDING → PAID/CANCELLED • Upgrade tenant otomatis • Audit & email • Siap Xendit/Stripe</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-medium text-green-700">● Manual PENDING</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-1 font-medium text-emerald-900">Auto upgrade plan</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur border border-white/20">Xendit Ready</span>
              </div>
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-end gap-1 text-xs text-green-200">
            <span className="rounded-full bg-white/10 px-3 py-1 backdrop-blur">Workflow: Checkout → Pending → Approve → PAID</span>
            <span className="text-[11px] text-green-300">Semua aksi audit + email</span>
          </div>
        </div>
      </div>

      {/* Alur kerja efektif */}
      <div className="rounded-2xl border border-green-200 bg-green-50/50 p-4">
        <div className="text-xs font-bold tracking-widest text-green-700">ALUR KERJA EFEKTIF (4 langkah)</div>
        <div className="mt-2 grid gap-2 sm:grid-cols-4 text-xs">
          <div className="rounded-xl bg-white p-3 border"><div className="font-bold">1. Pelanggan Checkout</div><div className="text-slate-500">/dashboard/billing/checkout → POST {`{plan:PRO}` } → Order PENDING</div><div className="mt-1 text-[11px] text-green-600">→ dashboard/billing</div></div>
          <div className="rounded-xl bg-amber-50 p-3 border border-amber-200"><div className="font-bold">2. Superadmin Verifikasi</div><div className="text-slate-500">Cek transfer, klik Detail → Setujui/Tolak di tabel bawah</div><div className="mt-1 text-[11px] text-amber-700">Queue PENDING di atas</div></div>
          <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-200"><div className="font-bold">3. Approve → Upgrade</div><div className="text-slate-500">Order PAID + Payment PAID + Tenant plan PRO + limits</div><div className="mt-1 text-[11px] text-emerald-700">Email otomatis</div></div>
          <div className="rounded-xl bg-slate-50 p-3 border"><div className="font-bold">4. Audit & Analitik</div><div className="text-slate-500">AuditLog + revenue + konversi → export CSV</div><div className="mt-1 text-[11px] text-slate-600">Siap Xendit webhook</div></div>
        </div>
      </div>

      <BillingClient />
    </div>
  );
}
