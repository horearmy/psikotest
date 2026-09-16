import { FileCheck, History, Lock, ShieldCheck } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { DemoButton } from "@/components/demo-button";

const reportRows = [
  { k: "SE", label: "Melengkapi Kalimat", v: "20", max: "20" },
  { k: "WA", label: "Kata yang Sama", v: "12", max: "20" },
  { k: "AN", label: "Analogi", v: "10", max: "16" },
  { k: "GE", label: "Generalisasi", v: "12", max: "20" },
  { k: "RA", label: "Hitung", v: "14", max: "20" },
  { k: "ZR", label: "Deret Angka", v: "10", max: "20" },
  { k: "FA", label: "Memilih Figur", v: "10", max: "16" },
  { k: "WU", label: "Kubus", v: "11", max: "20" },
  { k: "ME", label: "Ingatan", v: "13", max: "24" },
];

const proofs = [
  { icon: ShieldCheck, title: "117 tes otomatis", desc: "Suite pengujian meliputi engine skor dan output PDF laporan." },
  { icon: FileCheck, title: "Report ID terverifikasi", desc: "Setiap laporan punya identitas unik yang dapat diperiksa." },
  { icon: History, title: "Metodologi tersimpan", desc: "Snapshot metode & norma per versi — tidak berubah diam-diam." },
  { icon: Lock, title: "Tanpa rekam kamera", desc: "Integritas dijaga kunci server, bukan pengawasan kamera." },
];

export function Proof() {
  return (
    <section id="bukti-produk" className="relative overflow-hidden bg-[#f5faf6] py-20 sm:py-24">
      <div className="pointer-events-none absolute left-1/2 top-0 -z-0 h-[420px] w-[860px] -translate-x-1/2 rounded-full bg-emerald-100/40 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative order-2 mx-auto w-full max-w-xl lg:order-1">
            <div className="absolute -inset-5 rounded-[32px] bg-gradient-to-br from-emerald-300/30 via-teal-200/20 to-cyan-200/30 blur-2xl" />
            <div className="relative overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl shadow-emerald-900/10">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-5 py-3 text-[11px] text-slate-400">
                <span className="font-semibold tracking-wider text-slate-500">PSIKOTEST PLATFORM</span>
                <span className="hidden sm:inline">Laporan Psikogram — IST Amthauer</span>
                <span className="font-mono">IST-2026-0001</span>
              </div>
              <div className="p-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200">
                  Ilustrasi format laporan
                </span>
                <div className="mt-4 rounded-2xl bg-emerald-950 p-5 text-white">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
                    Nilai Total
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
                    <span className="text-4xl font-black tracking-tight">112</span>
                    <span className="text-xl font-semibold text-emerald-200">/ 176</span>
                    <span className="ml-auto text-right">
                      <span className="block text-[10px] uppercase tracking-widest text-emerald-300">Klasifikasi</span>
                      <span className="text-lg font-bold text-emerald-300">Sedang</span>
                    </span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-emerald-900">
                    <div className="h-full w-[64%] rounded-full bg-gradient-to-r from-emerald-400 to-emerald-300" />
                  </div>
                </div>
                <div className="mt-4 overflow-hidden rounded-xl border border-slate-100">
                  <table className="w-full text-[11px]">
                    <thead>
                      <tr className="bg-slate-50 text-left text-[10px] uppercase tracking-wide text-slate-400">
                        <th className="px-3 py-2 font-semibold">Subtes</th>
                        <th className="px-3 py-2 font-semibold">Nama</th>
                        <th className="px-3 py-2 text-right font-semibold">Skor</th>
                        <th className="px-3 py-2 text-right font-semibold">Maks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportRows.map((r, i) => (
                        <tr key={r.k} className={i % 2 ? "bg-slate-50/50" : "bg-white"}>
                          <td className="px-3 py-1.5 font-mono font-semibold text-emerald-700">{r.k}</td>
                          <td className="px-3 py-1.5 text-slate-500">{r.label}</td>
                          <td className="px-3 py-1.5 text-right font-semibold text-slate-800">{r.v}</td>
                          <td className="px-3 py-1.5 text-right text-slate-400">{r.max}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[10px] text-slate-400">
                  <span>Psikogram IST · Halaman 1 dari 2</span>
                  <span>Deterministik · Metodologi v1.0</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
                {["Ringkasan Hasil", "Grafik Psikogram", "Interpretasi", "Rekomendasi", "Batasan Interpretasi", "Metadata"].map((c) => (
                  <span key={c} className="rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-slate-500 ring-1 ring-slate-100">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <SectionHeading
              align="left"
              eyebrow="Bukti Produk"
              title="Laporan yang rapi dan dapat diverifikasi"
              subtitle="Ini format nyata dari laporan PDF platform — nilai total menonjol, tabel tiap subtes, dan metadata audit. Tidak ada nilai yang diubah AI."
            />
            <div className="mt-8 space-y-3">
              {proofs.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <DemoButton className="rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-6 shadow-lg shadow-emerald-600/20" />
              <a href="#keamanan" className="text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline">
                Kenapa bisa dipercaya? ↓
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}