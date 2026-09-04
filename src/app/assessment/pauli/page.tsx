import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Timer, ShieldCheck, BarChart3 } from "lucide-react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function PauliPage({ searchParams }: { searchParams?: Promise<Record<string, string>> }) {
  const session = await getSession().catch(() => null);
  const params = searchParams ? await searchParams : {};
  const isDemo = params.demo === "1";
  if (!session && !isDemo) redirect("/login");
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">
        <div className="rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-600 p-8 text-white">
          <div className="text-xs tracking-widest">DRAFT • PAULI</div>
          <h1 className="mt-2 text-3xl font-bold">Tes Pauli — Continuous Performance</h1>
          <p className="mt-2 max-w-xl text-sm text-violet-100">Uji kecepatan, ketelitian, konsistensi, dan daya tahan via operasi penjumlahan berurutan. Full-screen, keypad besar, auto-submit.</p>
          <div className="mt-4 flex gap-2 text-xs">
            <span className="rounded-full bg-white/20 px-3 py-1">60 menit</span>
            <span className="rounded-full bg-white/20 px-3 py-1">20 interval × 3 menit</span>
            <span className="rounded-full bg-white/20 px-3 py-1">DESCRIPTIVE_ONLY</span>
            <span className="rounded-full bg-white/20 px-3 py-1">v1.0</span>
          </div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Card><CardHeader><CardTitle className="text-sm flex items-center gap-2"><Timer className="h-4 w-4" /> Cara Kerja</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Lihat 4 + 8, tulis satuan (2). Auto next. Tombol 0-9 + Backspace.</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm flex items-center gap-2"><BarChart3 className="h-4 w-4" /> Laporan</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">25 bagian: Cover → Executive Summary → KPI → Interval Table → Curve → Consistency/Fluctuation/Endurance → Interpretasi.</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Validitas</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Raw tidak dihapus, reproducible, norma terpisah, bukan diagnosis.</CardContent></Card>
        </div>
        <div className="mt-6 flex gap-3">
          <Button asChild size="lg" className="rounded-full"><Link href="/assessment/pauli/session">Mulai Tes Pauli</Link></Button>
          <Button asChild variant="outline" size="lg"><Link href="/assessment">Katalog</Link></Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
