/* eslint-disable react-hooks/set-state-in-effect -- data-fetch + derived state dikelola terpusat di komponen superadmin ini; refactor ke hook terpisah ditunda */
"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { DollarSign, ShoppingCart, Clock, TrendingUp, CheckCircle2, XCircle, Eye, Search, Download, RefreshCw, Building2, User, CreditCard, AlertTriangle, BadgeCheck } from "lucide-react";

type Order = {
  id: string;
  userId: string;
  tenantId: string | null;
  plan: string | null;
  amount: number;
  status: string;
  notes: string | null;
  createdAt: string;
  tenant: { id: string; name: string; slug: string; plan: string; billingEmail: string | null } | null;
  user: { id: string; name: string; username: string; email: string | null } | null;
};

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
}

export function BillingClient() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, paid: 0, cancelled: 0, revenue: 0, pendingAmount: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [planFilter, setPlanFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [approveNotes, setApproveNotes] = useState("");
  const [confirmOrder, setConfirmOrder] = useState<Order | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [alertType, setAlertType] = useState<"success" | "error">("error");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (planFilter) params.set("plan", planFilter);
      if (search) params.set("search", search);
      params.set("page", String(page));
      const res = await fetch(`/api/v1/superadmin/billing?${params.toString()}`, { headers: { "x-csrf-token": getCsrf() } });
      const data = await res.json();
      if (res.ok) {
        setOrders(data.data);
        setStats(data.stats);
        setTotalPages(data.totalPages);
      }
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, planFilter, search]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, planFilter, search]);

  async function handleApprove(order: Order) {
    setActionLoading(order.id);
    try {
      const res = await fetch(`/api/v1/superadmin/billing/${order.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ notes: approveNotes || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal approve");
      setSelected(null);
      setConfirmOrder(null);
      setApproveNotes("");
      void fetchData();
      setAlertMsg(`✓ Order ${order.id.slice(0, 8)} — ${order.tenant?.name ?? "Tenant"} → ${order.plan} disetujui. Tenant upgrade ke ${order.plan}.`);
      setAlertType("success");
    } catch (e) {
      setAlertMsg(e instanceof Error ? e.message : String(e));
      setAlertType("error");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleReject(order: Order) {
    if (!rejectReason.trim()) {
      setAlertMsg("Alasan penolakan wajib diisi");
      setAlertType("error");
      return;
    }
    setActionLoading(order.id);
    try {
      const res = await fetch(`/api/v1/superadmin/billing/${order.id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ reason: rejectReason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal reject");
      setSelected(null);
      setRejectReason("");
      void fetchData();
      setAlertMsg(`Order ${order.id.slice(0, 8)} ditolak. Alasan: ${rejectReason}`);
      setAlertType("success");
    } catch (e) {
      setAlertMsg(e instanceof Error ? e.message : String(e));
      setAlertType("error");
    } finally {
      setActionLoading(null);
    }
  }

  function exportCsv() {
    const header = "id,tenant,plan,amount,status,createdAt\n";
    const rows = orders.map((o) => `${o.id},${o.tenant?.name ?? ""},${o.plan ?? ""},${o.amount},${o.status},${o.createdAt}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `billing-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm font-medium text-green-100"><ShoppingCart className="h-4 w-4" /> Total Orders</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold">{stats.total}</div><div className="mt-1 flex items-center gap-1 text-xs text-green-200"><TrendingUp className="h-3 w-3" /> Semua status</div></CardContent>
        </Card>
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm font-medium text-amber-100"><Clock className="h-4 w-4" /> Pending</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold">{stats.pending}</div><div className="mt-1 text-xs text-amber-100">Rp {(stats.pendingAmount / 100).toLocaleString("id-ID")} menunggu</div></CardContent>
        </Card>
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-lg">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm font-medium text-emerald-100"><DollarSign className="h-4 w-4" /> Revenue PAID</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">Rp {(stats.revenue / 100).toLocaleString("id-ID")}</div><div className="mt-1 text-xs text-emerald-100">{stats.paid} order lunas</div></CardContent>
        </Card>
        <Card className="border-green-100 shadow-sm">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><BadgeCheck className="h-4 w-4 text-green-600" /> Konversi</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold">{stats.total ? Math.round((stats.paid / stats.total) * 100) : 0}%</div><div className="mt-1 text-xs text-slate-500">{stats.cancelled} dibatalkan • {stats.paid} paid</div></CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="rounded-2xl border-green-100 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "", label: "Semua" },
                { id: "PENDING", label: `Pending (${stats.pending})` },
                { id: "PAID", label: `Paid (${stats.paid})` },
                { id: "CANCELLED", label: `Cancelled (${stats.cancelled})` },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStatusFilter(s.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${statusFilter === s.id ? "bg-green-600 text-white shadow" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <select value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} className="rounded-full border bg-white px-3 py-1.5 text-xs">
                <option value="">Semua Plan</option>
                <option value="PRO">PRO</option>
                <option value="ENTERPRISE">ENTERPRISE</option>
              </select>
              <Button variant="outline" size="sm" className="rounded-full" onClick={() => { void fetchData(); }}><RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} /></Button>
              <Button variant="outline" size="sm" className="rounded-full" onClick={exportCsv}><Download className="h-3 w-3" /> CSV</Button>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") setSearch(searchInput); }} placeholder="Cari tenant, user, plan, order ID..." className="rounded-full pl-9 text-sm" />
            </div>
            <Button size="sm" className="rounded-full" onClick={() => setSearch(searchInput)}><Search className="h-3 w-3" /> Cari</Button>
            {search && <Button size="sm" variant="ghost" className="rounded-full" onClick={() => { setSearch(""); setSearchInput(""); }}>Reset</Button>}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="rounded-2xl border-green-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><DollarSign className="h-4 w-4" /></span>
            Orders — {statusFilter || "Semua"} {planFilter && `• ${planFilter}`}
          </CardTitle>
          <Badge variant="secondary" className="rounded-full">{orders.length} / {stats.total}</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Waktu</th>
                  <th className="px-3 py-2.5 font-medium">Tenant</th>
                  <th className="px-3 py-2.5 font-medium">User</th>
                  <th className="px-3 py-2.5 font-medium">Plan</th>
                  <th className="px-3 py-2.5 font-medium">Amount</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="px-3 py-8 text-center text-sm text-slate-500">Memuat...</td></tr>
                ) : orders.length === 0 ? (
                  <tr><td colSpan={7} className="px-3 py-8 text-center text-sm text-slate-500">Tidak ada order {statusFilter && `status ${statusFilter}`}.</td></tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id} className="border-t transition hover:bg-slate-50/50">
                      <td className="px-3 py-3 text-xs text-slate-600">{new Date(o.createdAt).toLocaleString("id-ID")}<div className="font-mono text-[10px] text-slate-400">{o.id.slice(0, 8)}…</div></td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-xs font-bold text-white">{(o.tenant?.name ?? "?").slice(0, 1).toUpperCase()}</span>
                          <div>
                            <div className="font-medium leading-none">{o.tenant?.name ?? o.tenantId ?? "-"}</div>
                            <div className="text-xs text-slate-500">{o.tenant?.slug ?? "-"} • {o.tenant?.billingEmail ?? "-"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium flex items-center gap-1"><User className="h-3 w-3 text-slate-400" />{o.user?.name ?? o.userId.slice(0, 8)}</div>
                        <div className="text-xs text-slate-500">{o.user?.username ?? "-"}</div>
                      </td>
                      <td className="px-3 py-3"><Badge variant="secondary" className="rounded-full">{o.plan ?? "PRO"}</Badge></td>
                      <td className="px-3 py-3 font-mono font-medium">Rp {(o.amount / 100).toLocaleString("id-ID")}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${o.status === "PAID" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : o.status === "PENDING" ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-slate-100 text-slate-600"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${o.status === "PAID" ? "bg-emerald-500" : o.status === "PENDING" ? "bg-amber-500" : "bg-slate-400"}`} />
                          {o.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="outline" className="h-7 rounded-full px-2.5 text-xs" onClick={() => setSelected(o)}><Eye className="h-3 w-3" /> Detail</Button>
                          {o.status === "PENDING" && (
                            <>
                              <Button size="sm" className="h-7 rounded-full bg-emerald-600 px-2.5 text-xs hover:bg-emerald-700" onClick={() => setConfirmOrder(o)} disabled={actionLoading === o.id}>✓ Setujui</Button>
                              <Button size="sm" variant="destructive" className="h-7 rounded-full px-2.5 text-xs" onClick={() => setSelected(o)}>✕ Tolak</Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t p-3 text-xs">
            <span className="text-slate-500">Hal {page} / {totalPages} • {orders.length} order</span>
            <div className="flex gap-1">
              <Button size="sm" variant="outline" className="h-7 rounded-full" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</Button>
              <Button size="sm" variant="outline" className="h-7 rounded-full" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold flex items-center gap-2"><CreditCard className="h-4 w-4 text-green-600" /> Order {selected.id.slice(0, 8)}…</h3>
                <p className="text-xs text-slate-500">{new Date(selected.createdAt).toLocaleString("id-ID")} • {selected.plan} • Rp {(selected.amount / 100).toLocaleString("id-ID")}</p>
              </div>
              <Badge className={selected.status === "PAID" ? "bg-emerald-600 text-white" : selected.status === "PENDING" ? "bg-amber-500 text-white" : "bg-slate-500 text-white"}>{selected.status}</Badge>
            </div>

            <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-3 text-sm">
              <div className="flex gap-2"><Building2 className="h-4 w-4 text-slate-400" /><div><div className="font-medium">{selected.tenant?.name ?? "-"}</div><div className="text-xs text-slate-500">{selected.tenant?.slug} • {selected.tenant?.billingEmail}</div><div className="text-xs">Plan saat ini: <b>{selected.tenant?.plan}</b></div></div></div>
              <div className="flex gap-2"><User className="h-4 w-4 text-slate-400" /><div><div className="font-medium">{selected.user?.name} ({selected.user?.username})</div><div className="text-xs text-slate-500">{selected.user?.email ?? "-"}</div></div></div>
              <div className="flex gap-2"><DollarSign className="h-4 w-4 text-slate-400" /><div><div className="font-mono font-bold">Rp {(selected.amount / 100).toLocaleString("id-ID")} • {selected.plan}</div><div className="text-xs text-slate-500">Payment MANUAL — {selected.notes ?? "tanpa catatan"}</div></div></div>
            </div>

            {selected.status === "PENDING" && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-medium">Catatan approve (opsional)</label>
                  <input value={approveNotes} onChange={(e) => setApproveNotes(e.target.value)} placeholder="Transfer BCA 123 verified" className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
                </div>
                <div className="flex gap-2">
                  <Button className="flex-1 rounded-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { if (selected) void handleApprove(selected); }} disabled={selected ? actionLoading === selected.id : false}>
                    <CheckCircle2 className="h-4 w-4" /> {actionLoading === selected.id ? "Memproses..." : "Setujui & Upgrade Tenant"}
                  </Button>
                  <Button variant="outline" className="rounded-full" onClick={() => setSelected(null)}>Batal</Button>
                </div>
                <div className="border-t pt-3">
                  <label className="text-xs font-medium text-red-600">Tolak order</label>
                  <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Alasan: bukti tidak valid, nominal kurang..." rows={2} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
                  <Button variant="destructive" size="sm" className="mt-2 w-full rounded-full" onClick={() => { if (selected) void handleReject(selected); }} disabled={selected ? actionLoading === selected.id : false}>
                    <XCircle className="h-3 w-3" /> Tolak Order
                  </Button>
                </div>
              </div>
            )}

            {selected.status !== "PENDING" && (
              <div className="mt-4 flex justify-end">
                <Button variant="outline" className="rounded-full" onClick={() => setSelected(null)}>Tutup</Button>
              </div>
            )}

            <div className="mt-3 flex items-center gap-2 rounded-xl bg-green-50 p-2 text-[11px] text-green-700">
              <AlertTriangle className="h-3 w-3" /> Aksi tercatat di <code>AuditLog BILLING_APPROVED/REJECTED</code> + email otomatis ke tenant.
            </div>
          </div>
        </div>
      )}

      {/* Confirm Approve — Professional Awesome (ganti confirm() biasa) */}
      {confirmOrder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirmOrder(null)}>
          <div className="w-full max-w-md overflow-hidden rounded-[24px] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-green-700 p-6 text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-green-600 shadow"><BadgeCheck className="h-5 w-5" /></span>
                <div>
                  <div className="text-sm font-bold">Setujui Order?</div>
                  <div className="text-xs text-green-100">Aksi profesional — upgrade tenant otomatis</div>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="rounded-2xl border bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white font-bold text-xs">{(confirmOrder.tenant?.name ?? "?").slice(0, 2).toUpperCase()}</span>
                  <div>
                    <div className="font-bold">{confirmOrder.tenant?.name ?? confirmOrder.tenantId} <span className="text-slate-400">→</span> <span className="rounded-full bg-green-600 px-2 py-0.5 text-xs font-bold text-white">{confirmOrder.plan ?? "PRO"}</span></div>
                    <div className="text-xs text-slate-500">{confirmOrder.tenant?.slug} • {confirmOrder.user?.name} ({confirmOrder.user?.username})</div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-white p-2.5 border"><div className="text-slate-400">Order ID</div><div className="font-mono font-medium">{confirmOrder.id.slice(0, 12)}…</div></div>
                  <div className="rounded-xl bg-white p-2.5 border"><div className="text-slate-400">Amount</div><div className="font-bold">Rp {(confirmOrder.amount / 100).toLocaleString("id-ID")}</div></div>
                </div>
                <div className="mt-2 rounded-xl bg-emerald-50 p-2.5 text-xs text-emerald-700 border border-emerald-200 flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" /> Tenant akan upgrade ke <b>{confirmOrder.plan ?? "PRO"}</b> + limits + email notifikasi</div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" className="flex-1 rounded-full" onClick={() => setConfirmOrder(null)}>Batal</Button>
                <Button className="flex-1 rounded-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { if (confirmOrder) void handleApprove(confirmOrder); }} disabled={actionLoading === confirmOrder.id}>
                  {actionLoading === confirmOrder.id ? "Memproses..." : "✓ Ya, Setujui & Upgrade"}
                </Button>
              </div>
              <div className="mt-2 text-center text-[11px] text-slate-400">Tercatat di AuditLog</div>
            </div>
          </div>
        </div>
      )}

      {/* Alert — Professional (ganti alert() biasa) */}
      {alertMsg && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4" onClick={() => setAlertMsg(null)}>
          <div className={`w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-xl ${alertType === "success" ? "border-2 border-emerald-200" : "border-2 border-amber-200"}`} onClick={(e) => e.stopPropagation()}>
            <div className={`p-4 text-white ${alertType === "success" ? "bg-gradient-to-r from-emerald-600 to-teal-600" : "bg-gradient-to-r from-amber-500 to-orange-500"}`}>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow">{alertType === "success" ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertTriangle className="h-4 w-4 text-amber-600" />}</span>
                <span className="font-bold text-sm">{alertType === "success" ? "Berhasil" : "Perhatian"}</span>
              </div>
            </div>
            <div className="p-4">
              <div className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{alertMsg}</div>
              <Button className={`mt-4 w-full rounded-full ${alertType === "success" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-slate-900 hover:bg-slate-800"}`} onClick={() => setAlertMsg(null)}>Tutup</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
