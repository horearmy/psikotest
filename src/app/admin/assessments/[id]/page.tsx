import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const steps = ["Basic Information","Assessment Version","Sections / Subtests","Questions","Response Options","Dimensions","Scoring","Norms","Interpretation","Report","Preview","Validation","Professional Review","Publish"];

export default async function BuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || !["ADMIN","SUPER_ADMIN"].includes(session.role)) redirect("/login");
  const assessment = await prisma.assessment.findUnique({ where:{ id }, include:{ versions:{ include:{ sections:true, questions:true, dimensions:true } } } });
  if (!assessment) redirect("/admin/assessments");
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="text-xl font-bold">{assessment.name} — Builder</h1>
        <div className="mt-4 grid gap-6 lg:grid-cols-[240px_1fr]">
          <Card className="h-fit"><CardContent className="p-4"><ol className="space-y-2 text-sm">{steps.map((s,i)=><li key={s} className={`rounded-lg px-3 py-2 ${i===0?"bg-slate-900 text-white":"bg-slate-50"}`}>{i+1}. {s}</li>)}</ol></CardContent></Card>
          <div className="space-y-4">
            <Card><CardHeader><CardTitle className="text-base">1. Basic Information</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Code: {assessment.code} · Slug: {assessment.slug} · Status: {assessment.status}</CardContent></Card>
            <Card><CardHeader><CardTitle className="text-base">Versioning (immutable)</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">
              {assessment.versions.map(v=> <div key={v.id} className="flex justify-between border-b py-2"><span>v{v.version} — {v.status}</span><span className="text-xs text-slate-400">{v.id.slice(0,8)}</span></div>)}
              <div className="mt-2 text-xs text-slate-500">Never mutate published version. Buat v1.1 Draft / v2.0 Draft. Session lama tetap refer ke version yang dipakai.</div>
            </CardContent></Card>
            <Card><CardHeader><CardTitle className="text-base">Professional Review</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Workflow: Author → Reviewer → Approved / Revision Requested / Rejected. Record reviewer_id, reviewed_at, decision, comments per version.</CardContent></Card>
            <Button disabled>Publish (requires APPROVED + validation pass)</Button>
          </div>
        </div>
      </main>
    </div>
  );
}
