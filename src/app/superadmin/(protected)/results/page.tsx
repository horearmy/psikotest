import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default async function ResultsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam || "1"));
  const limit = 20;
  const [total, results] = await Promise.all([
    prisma.result.count(),
    prisma.result.findMany({ orderBy: { generatedAt: "desc" }, skip: (page - 1) * limit, take: limit, include: { session: { include: { user: true, tenant: true } }, assessmentVersion: { include: { assessment: true } } } }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div><h1 className="text-2xl font-bold">Results</h1><p className="text-sm text-slate-500">Halaman {page} dari {totalPages} • Total {total}</p></div>
        <div className="flex gap-2 text-sm">
          {page > 1 && <Link href={`/superadmin/results?page=${page - 1}`} className="rounded-xl border px-3 py-1.5 hover:bg-slate-50">← Prev</Link>}
          {page < totalPages && <Link href={`/superadmin/results?page=${page + 1}`} className="rounded-xl border bg-slate-900 px-3 py-1.5 text-white">Next →</Link>}
        </div>
      </div>
      <Card>
        <CardHeader><CardTitle>Results</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">Waktu</th><th>Tenant</th><th>Peserta</th><th>Assessment</th><th>Score</th><th>Klasifikasi</th><th>Aksi</th></tr></thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="py-2 text-xs">{new Date(r.generatedAt).toLocaleString("id-ID")}</td>
                    <td className="text-xs">{r.session.tenant?.slug ?? "-"}</td>
                    <td>{r.session.user.name}</td>
                    <td>{r.assessmentVersion.assessment.name}</td>
                    <td>{r.rawScore ?? "-"}</td>
                    <td>{r.classification ? <Badge>{r.classification}</Badge> : "-"}</td>
                    <td><Link href={`/results/${r.id}`} className="text-xs underline">Detail</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-between text-xs text-slate-500">
            <span>Total {total} • Page {page}/{totalPages}</span>
            <span>Export via API: /api/v1/results/[id]/export</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
