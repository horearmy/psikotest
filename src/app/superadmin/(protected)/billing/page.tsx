import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function BillingPage() {
  const [orders, total] = await Promise.all([
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.order.aggregate({ _sum: { amount: true }, _count: { id: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Billing</h1><p className="text-sm text-slate-500">Orders & payments — provider MANUAL (placeholder)</p></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardHeader><CardTitle className="text-sm">Total Orders</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{total._count.id}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Total Revenue</CardTitle></CardHeader><CardContent className="text-2xl font-bold">Rp {(total._sum.amount ?? 0).toLocaleString("id-ID")}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Status</CardTitle></CardHeader><CardContent className="text-xs text-slate-500">Semua PENDING — integrasi payment (Xendit/Stripe) belum aktif</CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Orders</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">Waktu</th><th>User</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-t">
                    <td className="py-2 text-xs">{new Date(o.createdAt).toLocaleString("id-ID")}</td>
                    <td className="text-xs">{o.userId.slice(0, 8)}</td>
                    <td>Rp {o.amount.toLocaleString("id-ID")}</td>
                    <td><Badge variant="secondary">{o.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
