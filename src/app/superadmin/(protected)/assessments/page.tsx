import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AssessmentsPage() {
  const assessments = await prisma.assessment.findMany({ orderBy: { createdAt: "desc" }, include: { category: true, tenant: true, _count: { select: { versions: true } } } });

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Assessments</h1><p className="text-sm text-slate-500">Semua assessment lintas tenant</p></div>
      <div className="grid gap-4">
        {assessments.map((a) => (
          <Card key={a.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">{a.name} <span className="text-xs font-normal text-slate-500">({a.code})</span></CardTitle>
              <Badge>{a.status}</Badge>
            </CardHeader>
            <CardContent className="text-sm text-slate-600">
              <div>{a.domain} • {a.category?.name ?? "-"} • Tenant: {a.tenant?.slug ?? "-"} • {a._count.versions} versions</div>
              <Button asChild size="sm" variant="outline" className="mt-2"><Link href={`/superadmin/assessments/${a.id}`}>Open Builder</Link></Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
