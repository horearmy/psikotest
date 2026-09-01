import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function OrganizationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <h1 className="text-3xl font-bold">Organization Campaign</h1>
        <p className="mt-1 text-sm text-slate-500">Buat campaign → undang bulk via email → peserta kerjakan → lihat aggregate analytics (individual hanya dengan consent).</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Card><CardHeader><CardTitle>Buat Campaign</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Pilih assessment (mis. cfit-sample), atur jadwal, undang via CSV. Tenant isolation memastikan data antar org tidak bocor.</CardContent></Card>
          <Card><CardHeader><CardTitle>Aggregate Analytics</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Lihat distribusi skor, rata-rata, persentil — tanpa expose jawaban individual kecuali diberi izin.</CardContent></Card>
        </div>
        <Button asChild className="mt-6"><Link href="/admin/assessments">Ke Admin Builder</Link></Button>
      </main>
      <SiteFooter />
    </div>
  );
}
