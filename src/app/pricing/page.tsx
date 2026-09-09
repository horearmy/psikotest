import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Check, Sparkles, Crown, Building2, Zap, ShieldCheck, Award, BarChart3 } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "Rp 0",
    period: "/ selamanya",
    description: "Coba platform dengan batasan wajar",
    features: ["1 assessment sample (Pauli/IST 45 trial)", "Basic report • Simpan otomatis", "1 tenant • 3 anggota • 20 sesi", "Retensi 30 hari"],
    cta: "Mulai Gratis",
    href: "/register",
    popular: false,
    accent: "from-violet-100 via-indigo-50 to-blue-50",
  },
  {
    name: "Profesional",
    price: "Rp 199k",
    period: "/ bulan",
    description: "Untuk psikolog & praktisi mandiri",
    features: ["Semua assessment 176/225 penuh", "PDF terverifikasi + QR + hash", "Riwayat & laporan lengkap", "Isolasi tenant • Audit log", "Prioritas support"],
    cta: "Pilih Profesional",
    href: "/register?plan=PRO",
    popular: true,
    accent: "from-blue-600 via-violet-600 to-indigo-600",
  },
  {
    name: "Organisasi",
    price: "Hubungi",
    period: "",
    description: "Untuk klinik, universitas, perusahaan",
    features: ["Campaign + bulk invitations", "Aggregate analytics + export", "Isolasi tenant + SSO Ready", "SLA & onboarding <60 detik"],
    cta: "Hubungi Sales",
    href: "/organization",
    popular: false,
    accent: "from-slate-900 to-violet-900",
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f7ff]">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-600 via-violet-600 to-indigo-700" />
          <div className="absolute -right-20 -top-20 h-[400px] w-[400px] rounded-full bg-blue-400/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-[300px] w-[300px] rounded-full bg-violet-400/20 blur-3xl" />
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="mx-auto max-w-2xl text-center text-white">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-wide text-violet-700 shadow">
                <Sparkles className="h-3 w-3" /> Harga Transparan • Tanpa biaya tersembunyi
              </div>
              <h1 className="mt-4 inline-block rounded-2xl bg-white px-6 py-3 text-4xl font-black tracking-tight text-violet-700 shadow-lg sm:text-5xl">Harga yang Jelas, Nilai yang Nyata</h1>
              <p className="mx-auto mt-4 max-w-xl rounded-2xl bg-white px-4 py-3 text-sm font-medium leading-relaxed text-violet-700 shadow-lg">Mulai gratis, upgrade saat butuh laporan lengkap & kapasitas enterprise. Semua paket termasuk scoring deterministik & versioning immutable.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
                <span className="rounded-full bg-white px-3 py-1 font-bold text-violet-700 shadow">45 soal trial (FREE)</span>
                <span className="rounded-full bg-white px-3 py-1 font-medium text-indigo-700 shadow">176/225 penuh (PRO)</span>
                <span className="rounded-full bg-amber-400 px-3 py-1 font-bold text-amber-900 shadow">Retensi 30 hari (FREE)</span>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((p) => (
              <Card key={p.name} className={`relative flex flex-col overflow-hidden rounded-[28px] border-0 shadow-xl ${p.popular ? "ring-2 ring-violet-600 shadow-violet-200" : "shadow-lg"}`}>
                {p.popular && <div className="absolute right-4 top-4 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-amber-900">PALING POPULER</div>}
                <div className={`h-2 w-full bg-gradient-to-r ${p.accent}`} />
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${p.popular ? "bg-violet-600 text-white" : p.name === "Organisasi" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}>
                      {p.name === "Free" ? <Award className="h-4 w-4" /> : p.name === "Profesional" ? <Crown className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}
                    </span>
                    <CardTitle className="text-lg">{p.name}</CardTitle>
                  </div>
                  <CardDescription className="text-xs leading-relaxed">{p.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black tracking-tight">{p.price}</span>
                    <span className="text-xs text-slate-500">{p.period}</span>
                  </div>
                  <ul className="mt-4 flex-1 space-y-2">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                          <Check className="h-3 w-3" />
                        </span>
                        <span className="leading-relaxed text-slate-700">{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Button asChild className={`mt-6 w-full rounded-full ${p.popular ? "bg-violet-600 hover:bg-violet-700 shadow-lg shadow-violet-200" : p.name === "Organisasi" ? "bg-slate-900 hover:bg-slate-800" : "bg-white border border-violet-200 text-violet-700 hover:bg-violet-50"}`}>
                    <Link href={p.href}>{p.cta} {p.popular && "→"}</Link>
                  </Button>
                  {p.name === "Free" && <div className="mt-2 text-center text-[11px] text-slate-500">Tidak perlu kartu kredit • Auto 45 soal</div>}
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="mt-8 overflow-hidden rounded-[24px] border-violet-100 shadow-sm">
            <CardHeader className="bg-gradient-to-r from-violet-50 to-indigo-50">
              <CardTitle className="flex items-center gap-2 text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-violet-600 text-white"><BarChart3 className="h-4 w-4" /></span>
                Perbandingan Paket — Enterprise
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full text-sm">
                <thead className="bg-gradient-to-r from-violet-50 to-indigo-50 text-left text-xs">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-slate-700">Fitur</th>
                    <th className="px-4 py-3 text-center font-semibold text-slate-600">Free</th>
                    <th className="px-4 py-3 text-center font-bold bg-violet-600 text-white">Profesional</th>
                    <th className="px-4 py-3 text-center font-semibold text-slate-700">Organisasi</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {[
                    ["Soal IST", "45 (5/subtes)", "176 penuh", "176 + custom"],
                    ["Soal EPPS", "225 (laporan terkunci)", "225 + laporan", "225 + laporan + SLA"],
                    ["Anggota", "3", "Unlimited", "Unlimited + SSO"],
                    ["Sesi", "20", "Unlimited", "Unlimited"],
                    ["Retensi", "30 hari", "1 tahun", "Custom"],
                    ["PDF Laporan", "—", "✓ Verifiable", "✓ + Branding"],
                  ].map(([f, free, pro, org]) => (
                    <tr key={f} className="border-t hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 font-medium text-slate-700">{f}</td>
                      <td className="px-4 py-2.5 text-center text-slate-600">{free}</td>
                      <td className="px-4 py-2.5 text-center bg-violet-50 font-semibold text-violet-700">{pro}</td>
                      <td className="px-4 py-2.5 text-center text-slate-600">{org}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Card className="rounded-2xl border-violet-100 bg-violet-50/50">
              <CardContent className="p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600 text-white"><ShieldCheck className="h-4 w-4" /></div>
                <div className="mt-2 text-sm font-semibold">Aman & Teraudit</div>
                <div className="text-xs leading-relaxed text-slate-600">Tenant isolation, audit log, scoring deterministik, versioning immutable.</div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-blue-100 bg-blue-50/50">
              <CardContent className="p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white"><Zap className="h-4 w-4" /></div>
                <div className="mt-2 text-sm font-semibold">Onboarding &lt; 60 detik</div>
                <div className="text-xs leading-relaxed text-slate-600">Daftar, verifikasi superadmin (PRO), langsung tes 176/225.</div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-emerald-100 bg-emerald-50/50">
              <CardContent className="p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white"><Award className="h-4 w-4" /></div>
                <div className="mt-2 text-sm font-semibold">Support Enterprise</div>
                <div className="text-xs leading-relaxed text-slate-600">Bantuan migrasi, training, dan SLA untuk Organisasi.</div>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6 rounded-[24px] bg-gradient-to-br from-blue-700 via-violet-700 to-indigo-800 p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold">Siap upgrade?</h3>
                <p className="text-sm text-violet-200">FREE 45 soal untuk coba, PRO buka 176/225 + laporan. Hubungi sales untuk Organisasi custom.</p>
              </div>
              <div className="flex gap-2">
                <Button asChild className="rounded-full bg-white text-violet-700 hover:bg-violet-50"><Link href="/register?plan=PRO">Daftar PRO →</Link></Button>
                <Button asChild variant="outline" className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20"><Link href="/organization">Hubungi Sales</Link></Button>
              </div>
            </div>
          </Card>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
