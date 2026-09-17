import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IstAmthauerSummary } from "@/components/assessment/ist/ist-amthauer-summary";
import { EppsSummary } from "@/components/assessment/epps/epps-summary";
import { getSession } from "@/lib/auth";
import { isTrialTenant } from "@/lib/tenant-limits";

type EPPSMetadata = {
  instructions?: string;
  examples?: Array<{ prompt: string; cara: string; answer: string }>;
};

export default async function AssessmentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { prisma } = await import("@/lib/prisma");
  const session = await getSession().catch(() => null);
  const loggedIn = !!session;
  let plan: "FREE" | "PRO" | "ENTERPRISE" | null = null;
  let trial = false;
  if (session?.tenantId) {
    const tenant = await prisma.tenant.findUnique({ where: { id: session.tenantId } });
    plan = (tenant?.plan as "FREE" | "PRO" | "ENTERPRISE" | null | undefined) ?? null;
    trial = isTrialTenant(tenant);
  }
  const assessment = await prisma.assessment.findFirst({ where: { slug }, include: { versions: { where: { status: "PUBLISHED" }, orderBy: { createdAt: "desc" }, include: { sections: true } } } });
  const isEPPS = slug === "epps" || assessment?.code === "EPPS";
  const isIST = slug === "ist-amthauer" || assessment?.code === "IST_AMTHAUER";
  const eppsSection = isEPPS ? assessment?.versions[0]?.sections[0] : null;
  const eppsInstr = (eppsSection as EPPSMetadata | null)?.instructions;
  
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="w-full flex-1 px-4 py-8 sm:px-6">
        {isIST ? (
          <IstAmthauerSummary slug={slug} loggedIn={loggedIn} plan={plan} trial={trial} />
        ) : isEPPS ? (
          <EppsSummary slug={slug} loggedIn={loggedIn} plan={plan} trial={trial} instructions={eppsInstr ?? null} />
        ) : (
          <>
            <Badge variant="secondary">Kecerdasan • Sample</Badge>
            <h1 className="mt-2 text-3xl font-bold">{slug}</h1>
            <p className="mt-2 max-w-2xl text-slate-600">Detail asesmen dibaca dari AssessmentVersion konfigurasi. Placeholder — konten resmi, norma, dan interpretasi memerlukan spesifikasi berlisensi.</p>
          </>
        )}
        {!isIST && !isEPPS && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Card><CardHeader><CardTitle>Purpose</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Mengukur konstruk psikologis sesuai manual instrumen. Engine mendukung subtes, timing, dan stimulus image.</CardContent></Card>
            <Card><CardHeader><CardTitle>Who It Is For</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Audience dikonfigurasi per assessment (professional/individual, education/workplace).</CardContent></Card>
            <Card><CardHeader><CardTitle>Format & Duration</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Format: multiple sections. Duration & item count dibaca dari version. Navigation policy & randomization konfigurabel.</CardContent></Card>
            <Card><CardHeader><CardTitle>Administration Notes</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Ikuti prosedur resmi. Jangan expose answer keys ke browser. Scoring dilakukan server-side.</CardContent></Card>
            <Card><CardHeader><CardTitle>Disclaimer</CardTitle></CardHeader><CardContent className="text-sm text-amber-800 bg-amber-50 rounded-xl p-4">Skor online bukan diagnosis. Untuk keputusan klinis, konsultasikan profesional.</CardContent></Card>
          </div>
          <div className="space-y-4">
            <Card className="p-6">
              <div className="text-sm font-medium">Start Assessment</div>
              <p className="mt-1 text-xs text-slate-500">Perlu consent & auth. Autosave & progress dilacak.</p>
              <div className="mt-4 space-y-2">
                <Button className="w-full" asChild><Link href={`/assessment/${slug}/session`}>Start Assessment</Link></Button>
                <Button variant="outline" className="w-full" asChild><Link href="/assessment">Back to Catalog</Link></Button>
              </div>
              <div className="mt-3 text-xs text-slate-400">States: Start / Continue / View Result / Locked / Unavailable</div>
            </Card>
            <Card><CardHeader><CardTitle className="text-sm">Result Overview</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Overall score, dimension profile, interpretation, methodology snapshot.</CardContent></Card>
          </div>
        </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
