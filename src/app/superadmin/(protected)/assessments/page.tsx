import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileText, Layers, Sparkles, ArrowUpRight } from "lucide-react";

export default async function AssessmentsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam || "1"));
  const limit = 20;
  const [total, assessments] = await Promise.all([
    prisma.assessment.count(),
    prisma.assessment.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: { category: true, tenant: true, _count: { select: { versions: true } } },
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const [published, draft] = await Promise.all([
    prisma.assessment.count({ where: { status: "PUBLISHED" } }),
    prisma.assessment.count({ where: { status: "DRAFT" } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-lg">
              <FileText className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Assessments</h1>
              <p className="text-sm text-green-200">Semua assessment lintas tenant • Builder & versioning</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {total} asesmen</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-1 font-medium text-emerald-900">{published} Published</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{draft} Draft</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">Page {page}/{totalPages}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild size="sm" className="rounded-full bg-white text-green-700 hover:bg-green-50">
              <Link href="/superadmin/analytics">Analytics →</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm font-medium text-green-100">
              <span className="flex items-center gap-2"><Layers className="h-4 w-4" /> Total Asesmen</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total}</div>
            <div className="mt-1 text-xs text-green-200">{published} published • {draft} draft</div>
          </CardContent>
        </Card>
        <Card className="border-emerald-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><Sparkles className="h-4 w-4" /></span>
              Published
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{published}</div>
            <div className="mt-1 text-xs text-slate-500">Tampil di katalog publik</div>
          </CardContent>
        </Card>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-amber-600"><FileText className="h-4 w-4" /></span>
              Draft
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{draft}</div>
            <div className="mt-1 text-xs text-slate-500">Masih dapat diedit</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4">
        {assessments.map((a) => (
          <Card key={a.id} className="rounded-2xl border-green-100 shadow-sm transition hover:border-green-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-sm font-bold text-white">{a.code.slice(0, 2).toUpperCase()}</span>
                <div>
                  <CardTitle className="text-base leading-none">{a.name} <span className="text-xs font-normal text-slate-500">({a.code})</span></CardTitle>
                  <div className="mt-1 text-xs text-slate-500">{a.domain} • {a.category?.name ?? "-"} • Tenant: {a.tenant?.slug ?? "-"} • {a._count.versions} versions</div>
                </div>
              </div>
              <Badge className={`rounded-full ${a.status === "PUBLISHED" ? "bg-emerald-600 text-white" : a.status === "DRAFT" ? "bg-amber-500 text-white" : "bg-slate-500 text-white"}`}>{a.status}</Badge>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2 text-xs">
                <span className="rounded-full bg-green-50 px-2.5 py-1 font-medium text-green-700">{a._count.versions} versi</span>
                <span className="rounded-full bg-slate-50 px-2.5 py-1 text-slate-600">{a.category?.name ?? "Tanpa kategori"}</span>
              </div>
              <Button asChild size="sm" className="rounded-full">
                <Link href={`/superadmin/assessments/${a.id}`}>Open Builder →</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
        {assessments.length === 0 && <Card className="rounded-2xl border-dashed p-8 text-center text-sm text-slate-500">Belum ada assessment.</Card>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>Total {total} • Page {page}/{totalPages} • {limit} per halaman</span>
        <div className="flex gap-2">
          {page > 1 && <Link href={`/superadmin/assessments?page=${page - 1}`} className="rounded-full border px-3 py-1.5 hover:bg-slate-50">← Prev</Link>}
          {page < totalPages && <Link href={`/superadmin/assessments?page=${page + 1}`} className="rounded-full border bg-slate-900 px-3 py-1.5 text-white">Next →</Link>}
        </div>
      </div>
    </div>
  );
}
