import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Award, BarChart3, TrendingUp, FileText } from "lucide-react";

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
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-lg">
              <Award className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Results — Hasil Asesmen</h1>
              <p className="text-sm text-violet-200">Halaman {page} dari {totalPages} • Total {total} hasil lintas tenant</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {total} Hasil</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">Page {page}/{totalPages} • {limit}/hal</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {page > 1 && (
              <Button asChild size="sm" variant="outline" className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20">
                <Link href={`/superadmin/results?page=${page - 1}`}>← Prev</Link>
              </Button>
            )}
            {page < totalPages && (
              <Button asChild size="sm" className="rounded-full bg-white text-violet-700 hover:bg-violet-50">
                <Link href={`/superadmin/results?page=${page + 1}`}>Next →</Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-violet-100">
              <FileText className="h-4 w-4" /> Total Hasil
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total}</div>
            <div className="mt-1 text-xs text-violet-200">Halaman {page} • {results.length} ditampilkan</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-blue-600 to-cyan-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-blue-100">
              <BarChart3 className="h-4 w-4" /> Navigasi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-medium">Page {page} / {totalPages}</div>
            <div className="mt-1 text-xs text-blue-100">{limit} per halaman • Export via API: /api/v1/results/[id]/export</div>
          </CardContent>
        </Card>
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-violet-100 text-violet-600"><TrendingUp className="h-4 w-4" /></span>
              Klasifikasi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-slate-600">Klasifikasi otomatis dari scoring engine per asesmen.</div>
            <div className="mt-1 text-xs text-slate-500">IST D/M/W • EPPS • Pauli • CFIT</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-violet-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><Award className="h-4 w-4" /></span>
            Daftar Hasil
          </CardTitle>
          <span className="text-xs text-slate-500">Total {total} • Page {page}/{totalPages}</span>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Waktu</th>
                  <th className="px-3 py-2.5 font-medium">Tenant</th>
                  <th className="px-3 py-2.5 font-medium">Peserta</th>
                  <th className="px-3 py-2.5 font-medium">Asesmen</th>
                  <th className="px-3 py-2.5 font-medium">Score</th>
                  <th className="px-3 py-2.5 font-medium">Klasifikasi</th>
                  <th className="px-3 py-2.5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} className="border-t transition hover:bg-slate-50/50">
                    <td className="px-3 py-3 text-xs text-slate-600">{new Date(r.generatedAt).toLocaleString("id-ID")}</td>
                    <td className="px-3 py-3"><span className="rounded-full bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">{r.session.tenant?.slug ?? "-"}</span></td>
                    <td className="px-3 py-3 font-medium">{r.session.user.name}</td>
                    <td className="px-3 py-3 text-slate-600">{r.assessmentVersion.assessment.name}</td>
                    <td className="px-3 py-3 font-mono text-sm">{r.rawScore ?? "-"}</td>
                    <td className="px-3 py-3">{r.classification ? <Badge className="rounded-full bg-violet-600 text-white">{r.classification}</Badge> : <span className="text-slate-400">-</span>}</td>
                    <td className="px-3 py-3 text-right">
                      <Button asChild size="sm" variant="outline" className="rounded-full">
                        <Link href={`/superadmin/results/${r.id}`}>Lihat →</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Total {total} • Page {page}/{totalPages}</span>
            <div className="flex gap-2">
              {page > 1 && <Link href={`/superadmin/results?page=${page - 1}`} className="rounded-full border px-3 py-1.5 hover:bg-slate-50">← Prev</Link>}
              {page < totalPages && <Link href={`/superadmin/results?page=${page + 1}`} className="rounded-full border bg-slate-900 px-3 py-1.5 text-white">Next →</Link>}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
