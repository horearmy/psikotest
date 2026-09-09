import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Clock, TrendingUp, Users } from "lucide-react";

export default async function SessionsPage() {
  const sessions = await prisma.assessmentSession.findMany({ orderBy: { startedAt: "desc" }, take: 50, include: { user: true, assessmentVersion: { include: { assessment: true } }, tenant: true } });
  const byStatus = sessions.reduce<Record<string, number>>((acc, s) => {
    acc[s.status] = (acc[s.status] ?? 0) + 1;
    return acc;
  }, {});
  const inProgress = byStatus["IN_PROGRESS"] ?? 0;
  const scored = byStatus["SCORED"] ?? 0;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-lg">
            <Activity className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Sessions</h1>
            <p className="text-sm text-violet-200">50 sesi terbaru lintas tenant • Real-time tracking</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {sessions.length} sesi</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 font-medium text-amber-900">{inProgress} Berjalan</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{scored} Selesai</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-violet-100">
              <Activity className="h-4 w-4" /> Total Sesi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{sessions.length}</div>
            <div className="mt-1 flex items-center gap-1 text-xs text-violet-200"><TrendingUp className="h-3 w-3" /> Terbaru 50 sesi</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-amber-100">
              <Clock className="h-4 w-4" /> Berjalan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{inProgress}</div>
            <div className="mt-1 text-xs text-amber-100">Status IN_PROGRESS</div>
          </CardContent>
        </Card>
        <Card className="border-emerald-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><Users className="h-4 w-4" /></span>
              Selesai
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{scored}</div>
            <div className="mt-1 text-xs text-slate-500">{sessions.length ? Math.round((scored / sessions.length) * 100) : 0}% konversi selesai</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-violet-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><Activity className="h-4 w-4" /></span>
            Daftar Sesi — 50 Terbaru
          </CardTitle>
          <Badge variant="secondary" className="rounded-full">{sessions.length} sesi</Badge>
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
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Progress</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id} className="border-t transition hover:bg-slate-50/50">
                    <td className="px-3 py-3 text-xs text-slate-600">{new Date(s.startedAt).toLocaleString("id-ID")}</td>
                    <td className="px-3 py-3"><span className="rounded-full bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">{s.tenant?.slug ?? "-"}</span></td>
                    <td className="px-3 py-3 font-medium">{s.user.name}</td>
                    <td className="px-3 py-3 text-slate-600">{s.assessmentVersion.assessment.name}</td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${s.status === "IN_PROGRESS" ? "bg-amber-50 text-amber-700" : s.status === "SCORED" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${s.status === "IN_PROGRESS" ? "bg-amber-500" : s.status === "SCORED" ? "bg-emerald-500" : "bg-slate-400"}`} />
                        {s.status}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-1.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600" style={{ width: `${s.progress}%` }} />
                        </div>
                        <span className="font-mono text-xs">{s.progress}%</span>
                      </div>
                    </td>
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
