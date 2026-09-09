import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Shield, FileText, Clock, Download } from "lucide-react";

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ page?: string; action?: string }> }) {
  const { page: pageParam, action } = await searchParams;
  const page = Math.max(1, Number(pageParam || "1"));
  const limit = 20;
  const where: Record<string, unknown> = {};
  if (action) where.action = action;
  const [total, logs] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit, include: { tenant: true } }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-lg">
              <Shield className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Audit Log</h1>
              <p className="text-sm text-violet-200">Jejak aktivitas global • Enterprise audit trail</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {total} log</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">Page {page}/{totalPages}</span>
                {action && <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 font-medium text-amber-900">Filter: {action}</span>}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild size="sm" className="rounded-full bg-white text-violet-700 hover:bg-violet-50">
              <a href={`/api/v1/admin/audit?export=csv${action ? `&action=${action}` : ""}`}><Download className="mr-1 h-4 w-4" />Export CSV</a>
            </Button>
            <Button asChild size="sm" variant="outline" className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20">
              <Link href="/superadmin/audit">Reset Filter</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["QUESTION_CREATED", "BULK_QUESTIONS_IMPORTED", "SECTION_CREATED", "LOGIN_SUCCESS"].map((a) => (
          <a
            key={a}
            href={`/superadmin/audit?action=${a}`}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${action === a ? "border-violet-600 bg-violet-600 text-white shadow-sm" : "bg-white hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"}`}
          >
            {a}
          </a>
        ))}
        <a href="/superadmin/audit" className={`rounded-full border px-3 py-1.5 text-xs font-medium ${!action ? "border-slate-900 bg-slate-900 text-white" : "bg-white hover:bg-slate-50"}`}>Semua</a>
      </div>

      <Card className="rounded-2xl border-violet-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><FileText className="h-4 w-4" /></span>
            Aktivitas — Page {page}/{totalPages}
          </CardTitle>
          <Badge variant="secondary" className="rounded-full font-mono">{total} logs</Badge>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Waktu</th>
                  <th className="px-3 py-2.5 font-medium">Action</th>
                  <th className="px-3 py-2.5 font-medium">Module</th>
                  <th className="px-3 py-2.5 font-medium">Tenant</th>
                  <th className="px-3 py-2.5 font-medium">User</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-t transition hover:bg-slate-50/50">
                    <td className="px-3 py-3 text-xs text-slate-600">{new Date(l.createdAt).toLocaleString("id-ID")}</td>
                    <td className="px-3 py-3"><Badge variant="secondary" className="rounded-full font-mono text-[11px]">{l.action}</Badge></td>
                    <td className="px-3 py-3"><span className="rounded-full bg-violet-50 px-2 py-1 text-xs font-medium text-violet-700">{l.module}</span></td>
                    <td className="px-3 py-3 text-xs text-slate-600">{l.tenant?.slug ?? (l.tenantId as string | null) ?? "-"}</td>
                    <td className="px-3 py-3 font-mono text-xs text-slate-600">{l.userId?.slice(0, 8) ?? "-"}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center text-sm text-slate-500">
                      <Clock className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                      Tidak ada log untuk filter ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Page {page}/{totalPages} • {total} total</span>
            <div className="flex gap-2">
              {page > 1 && <a href={`/superadmin/audit?page=${page - 1}${action ? `&action=${action}` : ""}`} className="rounded-full border px-3 py-1.5 hover:bg-slate-50">← Prev</a>}
              {page < totalPages && <a href={`/superadmin/audit?page=${page + 1}${action ? `&action=${action}` : ""}`} className="rounded-full border bg-slate-900 px-3 py-1.5 text-white">Next →</a>}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
