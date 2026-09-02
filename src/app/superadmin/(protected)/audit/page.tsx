import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-bold">Audit Log</h1><p className="text-sm text-slate-500">Halaman {page} dari {totalPages} • Total {total} {action ? `• Filter: ${action}` : ""}</p></div>
        <div className="flex gap-2">
          <a href={`/api/v1/admin/audit?export=csv${action ? `&action=${action}` : ""}`} className="rounded-xl bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-700">Export CSV</a>
          <a href="/superadmin/audit" className="rounded-xl border px-4 py-2 text-sm hover:bg-slate-50">Reset Filter</a>
        </div>
      </div>
      <div className="flex gap-2 text-xs">
        {["QUESTION_CREATED", "BULK_QUESTIONS_IMPORTED", "SECTION_CREATED", "LOGIN_SUCCESS"].map((a) => (
          <a key={a} href={`/superadmin/audit?action=${a}`} className={`rounded-full border px-3 py-1 ${action === a ? "bg-violet-600 text-white" : "bg-white hover:bg-violet-50"}`}>{a}</a>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>Aktivitas</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">Waktu</th><th>Action</th><th>Module</th><th>Tenant</th><th>User</th></tr></thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-t">
                    <td className="py-2 text-xs">{new Date(l.createdAt).toLocaleString("id-ID")}</td>
                    <td><Badge variant="secondary">{l.action}</Badge></td>
                    <td>{l.module}</td>
                    <td className="text-xs">{l.tenant?.slug ?? l.tenantId ?? "-"}</td>
                    <td className="text-xs">{l.userId?.slice(0, 8) ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-between text-xs text-slate-500">
            <span>Page {page}/{totalPages}</span>
            <span className="flex gap-2">
              {page > 1 && <a href={`/superadmin/audit?page=${page - 1}${action ? `&action=${action}` : ""}`} className="rounded border px-3 py-1 hover:bg-slate-50">← Prev</a>}
              {page < totalPages && <a href={`/superadmin/audit?page=${page + 1}${action ? `&action=${action}` : ""}`} className="rounded border bg-slate-900 px-3 py-1 text-white">Next →</a>}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
