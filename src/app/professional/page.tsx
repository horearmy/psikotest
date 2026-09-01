import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, FileCheck, Eye } from "lucide-react";

export default function ProfessionalPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <h1 className="text-3xl font-bold">Professional</h1>
        <p className="mt-1 text-sm text-slate-500">Workflow review, metodologi snapshot, dan report verifiable untuk penggunaan profesional.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="h-4 w-4" /> Review</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">DRAFT → REVIEW → REVISION_REQUESTED → APPROVED → PUBLISHED → ARCHIVED</CardContent></Card>
          <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><FileCheck className="h-4 w-4" /> Snapshot</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Setiap result simpan assessmentVersionId + scoring/norm/interpretation version + generatedAt.</CardContent></Card>
          <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Eye className="h-4 w-4" /> Audit</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Semua perubahan assessment & scoring tercatat di audit log.</CardContent></Card>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
