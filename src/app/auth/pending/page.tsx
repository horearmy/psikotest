import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ArrowRight, CheckCircle2, Clock, Home, ShieldCheck } from "lucide-react";

export default function PendingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="flex flex-col items-center px-4 py-16 sm:py-24">
        <div className="w-full max-w-lg overflow-hidden rounded-[24px] border border-green-100 bg-white shadow-xl shadow-green-900/5">
          <div className="relative overflow-hidden bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 px-6 py-8 text-center sm:px-10">
            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-lg">
              <Clock className="h-7 w-7" />
            </span>
            <h1 className="relative mt-4 text-2xl font-extrabold tracking-tight text-white">
              Akun Sedang Menunggu Verifikasi
            </h1>
            <p className="relative mt-2 text-sm leading-relaxed text-green-200">
              Pendaftaran kamu sudah diterima. Superadmin akan memverifikasi akun dan organisasi kamu sebelum dapat digunakan.
            </p>
          </div>

          <div className="space-y-5 px-6 py-8 sm:px-10">
            <div className="space-y-4">
              {[
                {
                  icon: ShieldCheck,
                  title: "Ditinjau superadmin",
                  text: "Pendaftar lewat Google atau form masuk ke antrean verifikasi yang sama, diverifikasi oleh administrator.",
                },
                {
                  icon: CheckCircle2,
                  title: "Setelah disetujui",
                  text: "Akun aktif otomatis (FREE 45 hari trial). Masuk kembali lewat Google dengan email yang sama — cukup sekali klik.",
                },
                {
                  icon: Home,
                  title: "Pertanyaan?",
                  text: "Hubungi administrator memakai alamat email yang kamu daftarkan sebagai referensi.",
                },
              ].map((s) => (
                <div key={s.title} className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-slate-800">{s.title}</div>
                    <div className="mt-0.5 text-xs leading-relaxed text-slate-500">{s.text}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <Button asChild size="lg" className="h-11 w-full rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-900/10 hover:bg-emerald-700">
                <Link href="/login">
                  Masuk Kembali
                  <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 w-full rounded-full">
                <Link href="/">
                  <Home className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Kembali ke Beranda
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}