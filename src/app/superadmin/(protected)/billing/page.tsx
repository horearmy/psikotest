import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, ShoppingCart, Clock, TrendingUp } from "lucide-react";

export default async function BillingPage() {
  const [orders, total] = await Promise.all([
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.order.aggregate({ _sum: { amount: true }, _count: { id: true } }),
  ]);

  const pending = orders.filter((o) => o.status === "PENDING").length;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-lg">
            <DollarSign className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Billing — Orders & Payments</h1>
            <p className="text-sm text-violet-200">Provider MANUAL (placeholder) • Siap integrasi Xendit / Stripe</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {total._count.id} Orders</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 font-medium text-amber-900">{pending} Pending</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">Rp {(total._sum.amount ?? 0).toLocaleString("id-ID")} total</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-violet-100">
              <ShoppingCart className="h-4 w-4" /> Total Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total._count.id}</div>
            <div className="mt-1 flex items-center gap-1 text-xs text-violet-200"><TrendingUp className="h-3 w-3" /> Terbaru 50 ditampilkan</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-emerald-100">
              <DollarSign className="h-4 w-4" /> Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Rp {(total._sum.amount ?? 0).toLocaleString("id-ID")}</div>
            <div className="mt-1 text-xs text-emerald-100">Akumulasi amount semua order</div>
          </CardContent>
        </Card>
        <Card className="border-amber-100 bg-amber-50/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500 text-white"><Clock className="h-4 w-4" /></span>
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-medium">Semua PENDING</div>
            <div className="text-xs text-slate-600">Integrasi payment (Xendit/Stripe) belum aktif</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-violet-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><DollarSign className="h-4 w-4" /></span>
            Orders — 50 Terbaru
          </CardTitle>
          <Badge variant="secondary" className="rounded-full">{orders.length} orders</Badge>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Waktu</th>
                  <th className="px-3 py-2.5 font-medium">User</th>
                  <th className="px-3 py-2.5 font-medium">Amount</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-t transition hover:bg-slate-50/50">
                    <td className="px-3 py-3 text-xs text-slate-600">{new Date(o.createdAt).toLocaleString("id-ID")}</td>
                    <td className="px-3 py-3 font-mono text-xs text-slate-600">{o.userId.slice(0, 8)}…</td>
                    <td className="px-3 py-3 font-medium">Rp {o.amount.toLocaleString("id-ID")}</td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${o.status === "PAID" ? "bg-emerald-50 text-emerald-700" : o.status === "PENDING" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${o.status === "PAID" ? "bg-emerald-500" : o.status === "PENDING" ? "bg-amber-500" : "bg-slate-400"}`} />
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-3 py-8 text-center text-sm text-slate-500">Belum ada order.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
