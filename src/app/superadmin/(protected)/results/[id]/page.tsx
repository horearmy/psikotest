import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { EPPSAnswerSheet } from "@/components/assessment/epps/EPPSAnswerSheet";
import { EPPSReport } from "@/components/assessment/epps/EPPSReport";
import { Card, CardContent } from "@/components/ui/card";
import { DownloadPdfButton } from "@/components/result/download-pdf-button";
import Link from "next/link";

export default async function SuperadminResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "SUPER_ADMIN") redirect("/superadmin/login");
  const result = await prisma.result.findUnique({
    where: { id },
    include: {
      assessmentVersion: { include: { assessment: true } },
      dimensions: { include: { dimension: true } },
      session: { include: { user: true, tenant: true, assessmentVersion: { include: { sections: { include: { questions: true } } } } } },
    },
  });
  if (!result) return <div className="p-6">Result tidak ditemukan</div>;

  const isEPPS = result.assessmentVersion.assessment.code === "EPPS";
  if (isEPPS) {
    const answers = await prisma.answer.findMany({ where: { sessionId: result.sessionId }, orderBy: { question: { sequence: "asc" } }, include: { question: true } });
    const eppsAnswers = answers.map((a) => ({ item_no: (a.question as unknown as { sequence: number }).sequence, selected: (a.response as unknown as string) as "A" | "B", answered_at: a.answeredAt.toISOString() }));
    const eppsMeta = (result.metadata as unknown as { epps?: { r?: Record<string, number>; c?: Record<string, number>; profile?: Record<string, string>; consistency?: number; validity?: string } })?.epps;
    const scales = result.dimensions.map((d) => ({ code: d.dimension.code, name: d.dimension.name, raw: d.rawScore, percentile: d.percentile, category: d.category, r: eppsMeta?.r?.[d.dimension.code] ?? null, c: eppsMeta?.c?.[d.dimension.code] ?? null, profile: eppsMeta?.profile?.[d.dimension.code] as "+" | "-" | "0" | null ?? null }));
    const consistency = eppsMeta;
    return (
      <div className="space-y-4">
        <Link href="/superadmin/results" className="text-sm text-slate-500 hover:text-slate-900">← Kembali ke Results</Link>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">Hasil EPPS — {result.session.user.name} <span className="text-sm font-normal text-slate-500">({result.session.user.username} • {result.session.tenant?.slug ?? "-"})</span></h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-green-600 px-3 py-1 text-xs text-white">{result.assessmentVersion.assessment.name} • {result.session.tenant?.plan ?? "-"}</span>
            <DownloadPdfButton resultId={result.id} label="Unduh PDF" />
          </div>
        </div>
        <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-700">Tampilan superadmin — langsung lihat hasil tanpa masuk dashboard user • Tenant: {result.session.tenant?.name ?? "-"} • Status: {result.session.status} • FREE tetap tampil (tidak terkunci untuk superadmin)</div>
        <EPPSAnswerSheet answers={eppsAnswers} participant={{ name: result.session.user.name, testDate: new Date(result.generatedAt).toLocaleDateString("id-ID"), testId: result.id }} />
        <EPPSReport participant={{ name: result.session.user.name, testDate: new Date(result.generatedAt).toLocaleDateString("id-ID"), testId: result.id }} instrument={{ name: result.assessmentVersion.assessment.name, version: result.assessmentVersion.version, scoringKeyVersion: (result.methodologySnapshot as { scoringVersion?: string })?.scoringVersion, normVersion: (result.methodologySnapshot as { normVersion?: string })?.normVersion }} consistency={consistency ? { score: consistency.consistency ?? null, status: consistency.validity ?? "pending", pairsChecked: 15 } : undefined} scales={scales.length ? scales : ["ACH","DEF","ORD","EXH","AUT","AFF","INT","SUC","DOM","ABA","NUR","CHG","END","HET","AGG"].map((c) => ({ code: c, name: c, raw: null, percentile: null, category: null }))} total={scales.reduce((a, s) => a + (s.raw ?? 0), 0)} />
        <Card><CardContent className="p-4 text-xs"><div className="font-semibold">Report ID: {result.id}</div><div className="text-slate-500">Generated {new Date(result.generatedAt).toLocaleString("id-ID")} • User {result.session.user.username} • Tenant {result.session.tenant?.slug}</div></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Link href="/superadmin/results" className="text-sm text-slate-500 hover:text-slate-900">← Kembali</Link>
      <h1 className="text-xl font-bold">Hasil — {result.session.user.name}</h1>
      <Card><CardContent className="p-6 text-sm">Asesmen: {result.assessmentVersion.assessment.name} • Skor: {result.rawScore ?? "-"} • Klasifikasi: {result.classification ?? "-"} • <span className="text-xs text-slate-500">Halaman superadmin — tetap di /superadmin</span></CardContent></Card>
    </div>
  );
}
