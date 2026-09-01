import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const [sessions, results] = await Promise.all([
    prisma.assessmentSession.findMany({ where: { userId: session.id }, include: { assessmentVersion: { include: { assessment: true } } }, orderBy: { startedAt: "desc" }, take: 10 }),
    prisma.result.findMany({ where: { userId: session.id }, include: { assessmentVersion: { include: { assessment: true } } }, orderBy: { generatedAt: "desc" }, take: 10 }),
  ]);
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-slate-500">Halo {session.name} ({session.role})</p>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Recent Sessions</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {sessions.length===0 && <div className="text-slate-500">Belum ada sesi</div>}
              {sessions.map(s=> <div key={s.id} className="flex justify-between border-b py-2"><span>{s.assessmentVersion.assessment.name} · {s.status} · {s.progress}%</span><Link href={`/results/${s.id}`} className="text-slate-600 underline">view</Link></div>)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Results</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {results.length===0 && <div className="text-slate-500">Belum ada hasil</div>}
              {results.map(r=> <div key={r.id} className="flex justify-between border-b py-2"><span>{r.assessmentVersion.assessment.name} · {r.rawScore} · {r.classification ?? "-"}</span><Link href={`/results/${r.id}`} className="text-slate-900 font-medium">Detail →</Link></div>)}
            </CardContent>
          </Card>
        </div>
        <div className="mt-6 flex gap-2">
          <Button asChild><Link href="/assessment">Explore Assessments</Link></Button>
          <form action="/api/auth/logout" method="post"><Button variant="outline" type="submit">Logout</Button></form>
        </div>
      </main>
    </div>
  );
}
