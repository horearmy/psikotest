import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart } from "@/components/charts/bar-chart";
import { getRecommendations, explainResult } from "@/features/recommendation/engine";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/login");
  const result = await prisma.result.findUnique({
    where: { id },
    include: { assessmentVersion: { include: { assessment: true } }, dimensions: { include: { dimension: true } } },
  });
  if (!result || result.userId !== session.id) redirect("/dashboard");
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <Badge variant="secondary">{result.assessmentVersion.assessment.name}</Badge>
        <h1 className="mt-2 text-2xl font-bold">Hasil Asesmen</h1>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Card><CardHeader><CardTitle className="text-sm">Raw Score</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{result.rawScore ?? "-"}</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm">Standard Score</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{result.standardScore ?? "-"}</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm">Percentile</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{result.percentile ?? "-"}</CardContent></Card>
        </div>
        {result.classification && <div className="mt-4 text-sm">Klasifikasi: <Badge>{result.classification}</Badge></div>}
        <div className="mt-6">
          <h2 className="font-medium">Dimension Profile</h2>
          <BarChart data={result.dimensions.map((d) => ({ label: d.dimension.code, value: d.rawScore, max: 5 }))} />
          <div className="mt-3 grid gap-3">
            {result.dimensions.map((d) => (
              <Card key={d.id}><CardContent className="flex items-center justify-between p-4">
                <div><div className="text-sm font-medium">{d.dimension.name} ({d.dimension.code})</div><div className="text-xs text-slate-500">{d.category ?? "-"} · {d.interpretation ?? ""}</div>
                  <div className="mt-1 text-xs text-slate-600">{explainResult(d.rawScore, d.category)}</div>
                  <ul className="mt-1 list-disc pl-4 text-xs text-slate-600">{getRecommendations(d.dimension.code, d.rawScore, d.category).map((r) => <li key={r}>{r}</li>)}</ul>
                </div>
                <div className="text-lg font-semibold">{d.rawScore}</div>
              </CardContent></Card>
            ))}
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button asChild variant="outline"><a href={`/api/v1/results/${result.id}/export`}>Export CSV</a></Button>
          <Button asChild><Link href={`/api/v1/reports`} onClick={(e) => { e.preventDefault(); fetch("/api/v1/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resultId: result.id }) }).then((r) => r.blob()).then((b) => { const u = URL.createObjectURL(b); const a = document.createElement("a"); a.href = u; a.download = `report-${result.id}.pdf`; a.click(); }); }}>Download PDF</Link></Button>
        </div>
        <Card className="mt-6 bg-amber-50">
          <CardContent className="p-4 text-xs text-amber-800">Disclaimer: Skor bukan diagnosis. Methodology snapshot: {JSON.stringify(result.methodologySnapshot)}</CardContent>
        </Card>
        <div className="mt-6 text-xs text-slate-400">Report ID: {result.id} · Generated {new Date(result.generatedAt).toLocaleString("id-ID")}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
