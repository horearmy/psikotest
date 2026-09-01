import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
        <h1 className="text-3xl font-bold">About Psikotest</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">Platform asesmen psikologi konfigurabel dengan psychometric integrity sebagai prioritas utama. Engine terpisah dari konten — tidak ada hardcode norma di UI.</p>
        <Card className="mt-6"><CardContent className="p-6 text-sm text-slate-600">CFIT, IST, Army Alpha, C3, EPP, MPPI diperlakukan sebagai konten berlisensi. Placeholder engine tersedia, konten resmi dimuat setelah authorized specification.</CardContent></Card>
      </main>
      <SiteFooter />
    </div>
  );
}
