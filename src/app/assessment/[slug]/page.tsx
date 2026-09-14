import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IstAmthauerSummary } from "@/components/assessment/ist/ist-amthauer-summary";

type EPPSMetadata = {
  instructions?: string;
  examples?: Array<{ prompt: string; cara: string; answer: string }>;
};

export default async function AssessmentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { prisma } = await import("@/lib/prisma");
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
          <IstAmthauerSummary />
        ) : (
          <>
            <Badge variant="secondary">{isEPPS ? "Kepribadian • EPPS" : "Kecerdasan • Sample"}</Badge>
            <h1 className="mt-2 text-3xl font-bold">{isEPPS ? "EPPS — Edwards Personal Preference Schedule" : slug}</h1>
            <p className="mt-2 max-w-2xl text-slate-600">{isEPPS ? "225 pasangan A/B • 15 kebutuhan • 40-60 menit • Forced choice — pilih yang paling menggambarkan diri Anda" : "Detail asesmen dibaca dari AssessmentVersion konfigurasi. Placeholder — konten resmi, norma, dan interpretasi memerlukan spesifikasi berlisensi."}</p>
          </>
        )}
        {isEPPS && eppsInstr && (
          <Card className="mt-6 overflow-hidden border-green-200 bg-gradient-to-br from-green-50 via-white to-teal-50">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 px-4 py-3 text-white">
              <div className="flex items-center gap-2 text-sm font-bold">📋 INSTRUKSI TES EPPS</div>
              <div className="text-xs text-green-100">Edwards Personal Preference Schedule — 225 Pasang • Pilih A atau B • 40-60 menit</div>
            </div>
            <CardContent className="space-y-4 p-6">
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{eppsInstr}</div>
              <div className="rounded-xl bg-green-50 p-3 text-sm leading-relaxed text-green-700">
                <span className="font-semibold">Cara menjawab (seperti soal sesungguhnya):</span> Pilih <b>A</b> jika pernyataan A lebih mirip diri Anda, <b>B</b> jika B lebih mirip. Tetap pilih satu meski keduanya mirip/tidak mirip — pilih yang <i>lebih</i> mirip. Tidak ada benar/salah.
              </div>
              <div className="space-y-3">
                {[
                  { no: 1, A: "Saya suka berbicara tentang diri saya dengan orang lain", B: "Saya suka bekerja untuk suatu tujuan yang telah saya tentukan bagi diri saya" },
                  { no: 2, A: "Saya bersusah hati, bila gagal dalam sesuatu.", B: "Saya merasa gugup bila harus bicara di depan orang banyak." },
                ].map((ex) => (
                  <div key={ex.no} className="rounded-2xl border bg-white p-4 shadow-sm">
                    <div className="text-xs font-bold text-green-700">Contoh Soal {ex.no} — Tampilan seperti soal tes</div>
                    <div className="mt-2 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
                      <label className="flex cursor-pointer flex-col gap-2 rounded-2xl border-2 border-slate-200 bg-white p-3 hover:border-green-200 hover:bg-green-50/30">
                        <div className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold">A</span><span className="text-xs font-semibold">PILIHAN A</span></div>
                        <p className="flex-1 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">{ex.A}</p>
                      </label>
                      <div className="hidden sm:flex flex-col items-center justify-center gap-1">
                        <div className="h-8 w-px bg-green-200" />
                        <span className="rounded-full bg-green-600 px-2 py-1 text-[10px] font-bold text-white">ATAU</span>
                        <div className="h-8 w-px bg-green-200" />
                      </div>
                      <label className="flex cursor-pointer flex-col gap-2 rounded-2xl border-2 border-slate-200 bg-white p-3 hover:border-green-200 hover:bg-green-50/30">
                        <div className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold">B</span><span className="text-xs font-semibold">PILIHAN B</span></div>
                        <p className="flex-1 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">{ex.B}</p>
                      </label>
                    </div>
                    <div className="mt-2 text-center text-[11px] text-slate-400">Contoh — pilih A atau B seperti pada 225 soal sesungguhnya (tidak dinilai)</div>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-amber-50 p-3 text-center text-xs font-medium text-amber-800">Ini bukan tes benar/salah — pilih yang paling mirip diri Anda saat ini • Jangan ada yang terlewati • 225 pasangan • Waktu 40-60 menit (tidak mutlak)</div>
            </CardContent>
          </Card>
        )}
        {!isIST && (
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
        {isIST && (
          <div className="mx-auto mt-8 w-full max-w-6xl">
            <Card className="p-6">
              <div className="text-sm font-medium">Start Assessment — IST</div>
              <p className="mt-1 text-xs text-slate-500">IST versi 1.0.0 • Perlu consent & auth. Autosave & progress dilacak. Status versi saat ini DRAFT.</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Button asChild><Link href={`/assessment/${slug}/session`}>Mulai Tes IST</Link></Button>
                <Button variant="outline" asChild><Link href="/assessment">Kembali ke Katalog</Link></Button>
              </div>
              <div className="mt-3 text-xs text-slate-400">States: Start / Continue / View Result / Locked / Unavailable</div>
            </Card>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
