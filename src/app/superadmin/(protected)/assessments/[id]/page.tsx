import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { QuestionManager } from "./question-manager";
import { CloneVersionButton } from "./clone-version";

export default async function AssessmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const assessment = await prisma.assessment.findUnique({
    where: { id },
    include: { category: true, tenant: true, versions: { orderBy: { createdAt: "desc" }, include: { sections: true, _count: { select: { questions: true } } } } },
  });
  if (!assessment) return <div className="p-6">Assessment tidak ditemukan</div>;

  const draftVersion = assessment.versions.find((v) => v.status === "DRAFT" || v.status === "REVISION_REQUESTED") ?? assessment.versions[0];
  const sections = draftVersion ? await prisma.assessmentSection.findMany({ where: { versionId: draftVersion.id }, orderBy: { sequence: "asc" } }) : [];
  const questions = draftVersion ? await prisma.question.findMany({ where: { versionId: draftVersion.id }, include: { options: { orderBy: { sequence: "asc" } }, section: true }, orderBy: [{ sectionId: "asc" }, { sequence: "asc" }] }) : [];

  return (
    <div className="space-y-6">
      <Link href="/superadmin/assessments" className="text-sm text-slate-500 hover:text-slate-900">← Kembali</Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{assessment.name} <span className="text-sm font-normal text-slate-500">({assessment.code})</span></h1>
          <p className="text-sm text-slate-500">{assessment.domain} • {assessment.category?.name ?? "-"} • Tenant: {assessment.tenant?.slug ?? "-"} • Status: <Badge>{assessment.status}</Badge></p>
          <p className="mt-1 text-xs text-slate-500">Hanya versi DRAFT yang bisa tambah soal. Jika PUBLISHED, buat versi baru dulu.</p>
        </div>
        <Button asChild variant="outline"><Link href="/superadmin/assessments">Kembali ke Assessments</Link></Button>
      </div>

      <Card>
        <CardHeader><CardTitle>Versions</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">Version</th><th>Status</th><th>Sections</th><th>Questions</th></tr></thead>
              <tbody>
                {assessment.versions.map((v) => (
                  <tr key={v.id} className="border-t">
                    <td className="py-2 font-mono text-xs">{v.version}</td>
                    <td><Badge variant={v.status === "DRAFT" ? "default" : "secondary"}>{v.status}</Badge></td>
                    <td>{v._count.questions}</td>
                    <td>{v._count.questions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {draftVersion && (draftVersion.status === "DRAFT" || draftVersion.status === "REVISION_REQUESTED") ? (
        <QuestionManager
          assessmentId={assessment.id}
          versionId={draftVersion.id}
          versionStatus={draftVersion.status}
          sections={sections}
          questions={questions}
        />
      ) : assessment.versions[0] ? (
        <Card><CardContent className="flex flex-wrap items-center justify-between gap-4 p-6"><div><div className="font-medium">Assessment sudah published</div><p className="text-sm text-slate-500">Versi published immutable. Clone versi {assessment.versions[0].version} menjadi DRAFT untuk menambahkan soal.</p></div><CloneVersionButton assessmentId={assessment.id} sourceVersionId={assessment.versions[0].id} /></CardContent></Card>
      ) : (
        <Card><CardContent className="p-6 text-sm text-slate-500">Belum ada version untuk assessment ini.</CardContent></Card>
      )}
    </div>
  );
}
