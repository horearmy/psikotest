import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ConsentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
        <h1 className="text-2xl font-bold">Consent & Informasi</h1>
        <p className="mt-1 text-sm text-slate-500">Sebelum memulai {slug}, harap baca dengan seksama.</p>
        <div className="mt-6 space-y-4">
          <Card><CardHeader><CardTitle className="text-base">Tujuan</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Asesmen mengukur konstruk psikologis untuk insight pengembangan diri, bukan diagnosis.</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Data yang Dikumpulkan</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Jawaban, waktu pengerjaan, progress, dan metadata sesi. Jawaban tidak dikirim ke analytics.</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Penggunaan & Akses</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Hanya kamu dan profesional/organisasi yang diberi akses eksplisit. Tenant isolation ditegakkan di service layer.</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">Retensi & Hak</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Kamu dapat minta export/hapus data sesuai kebijakan. Consent disimpan dengan `policy_version`.</CardContent></Card>
          <form className="rounded-xl border bg-white p-4">
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" required className="mt-1" />
              <span>Saya memahami tujuan, batasan, dan menyetujui pemrosesan data untuk asesmen ini. Saya tahu skor bukan diagnosis klinis.</span>
            </label>
            <div className="mt-4 flex gap-2">
              <Button asChild className="flex-1"><Link href={`/assessment/${slug}/session`}>Setuju & Mulai</Link></Button>
              <Button asChild variant="outline" className="flex-1"><Link href={`/assessment/${slug}`}>Kembali</Link></Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
