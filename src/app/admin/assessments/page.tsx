import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminAssessmentsPage() {
  const session = await getSession();
  if (!session || !["ADMIN", "SUPER_ADMIN"].includes(session.role)) redirect("/login");
  const assessments = await prisma.assessment.findMany({ include: { category: true, versions: true }, orderBy: { createdAt: "desc" } });
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Admin — Assessment Builder</h1>
          <div className="flex items-center gap-3">
            <Badge variant="secondary">14-step wizard</Badge>
            <Link href="/admin/review-tasks" className="text-sm text-slate-500 underline">Review Task Manual →</Link>
          </div>
        </div>
        <p className="mt-1 text-sm text-slate-500">Wizard: Basic → Version → Sections → Questions → Options → Dimensions → Scoring → Norms → Interpretation → Report → Preview → Validation → Review → Publish</p>

        <div className="mt-6 grid gap-4">
          {assessments.map(a=> (
            <Card key={a.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">{a.name} <span className="text-xs font-normal text-slate-500">({a.code})</span></CardTitle>
                <Badge>{a.status}</Badge>
              </CardHeader>
              <CardContent className="text-sm text-slate-600">
                <div>Slug: {a.slug} · Domain: {a.domain} · Versions: {a.versions.length}</div>
                <div className="mt-2 flex gap-2">
                  <Button asChild size="sm" variant="outline"><Link href={`/admin/assessments/${a.id}`}>Open Builder</Link></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="mt-6 border-dashed">
          <CardContent className="p-4 text-sm text-slate-500">
            Validasi otomatis: missing questions, duplicate sequence, missing answer key, invalid scoring reference, overlapping interpretation ranges, missing norm mappings.
            <br/>Publish hanya setelah Professional Review APPROVED dan semua checklist Definition of Done terpenuhi.
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
