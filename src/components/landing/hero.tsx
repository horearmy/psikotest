import Link from "next/link";
import { ArrowRight, CalendarCheck, FileText, ScrollText, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const RAXIS = 90;
function pt(i: number, r: number): [number, number] {
  const a = ((90 + i * 72) * Math.PI) / 180;
  return [100 + Math.cos(a) * r, 100 - Math.sin(a) * r];
}
const rings = [25, 50, 75, 100].map((p) =>
  [0, 1, 2, 3, 4].map((i) => pt(i, (RAXIS * p) / 100).join(",")).join(" "),
);
const data = [0.85, 0.7, 0.6, 0.75, 0.65];
const dataPts = data.map((v, i) => pt(i, RAXIS * v).join(",")).join(" ");
const labels = ["Kognitif", "Kepribadian", "Sosial", "Emosional", "Kepemimpinan"];
const labelPts = [0, 1, 2, 3, 4].map((i) => pt(i, RAXIS + 28));

const heroStats = [
  { value: "4+", label: "Instrumen Terstandar", desc: "Pauli • IST • EPPS • CFIT", note: "Katalog /assessment" },
  { value: "9", label: "Subtes IST", desc: "Psikogram dari 176 soal", note: "SE • WA • AN • GE • RA" },
  { value: "15", label: "Skala EPPS", desc: "Dari 225 pasangan A/B", note: "termasuk 15 pasang konsistensi" },
  { value: "100%", label: "Skor Deterministik", desc: "Perhitungan server-side", note: "tanpa intervensi AI" },
];

const sectorPills = ["Perusahaan & HR", "Biro Psikologi", "Lembaga Pendidikan", "Administrator Tes"];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#071c17] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(16,185,129,0.09)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.09)_1px,transparent_1px)] bg-[size:38px_38px]" />
        <div className="absolute left-[-8%] top-[-20%] h-[520px] w-[520px] rounded-full bg-emerald-500/20 blur-[110px]" />
        <div className="absolute right-[-8%] top-[8%] h-[480px] w-[480px] rounded-full bg-cyan-500/15 blur-[110px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16 lg:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Platform Psikotes Online Terintegrasi
            </div>
            <h1 className="mt-6 text-4xl font-black leading-[1.05] tracking-tight sm:text-[50px]">
              Mengungkap{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                Potensi
              </span>
              ,<br />
              Membangun Masa Depan
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-emerald-100/75">
              Platform psikotes online yang akurat, aman, dan terpercaya untuk mendukung seleksi,
              pengembangan, dan pengambilan keputusan berbasis data psikologis.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 px-7 text-emerald-950 shadow-lg shadow-emerald-500/30 hover:from-emerald-300 hover:to-teal-300">
                <Link href="/register">
                  Coba Gratis Sekarang <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full border-emerald-400/40 bg-emerald-400/10 px-6 text-white hover:bg-emerald-400/20">
                <Link href="/about">
                  <CalendarCheck className="mr-1.5 h-4 w-4" /> Jadwalkan Demo
                </Link>
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
              <span className="font-semibold text-emerald-100">Melayani:</span>
              {sectorPills.map((p) => (
                <span key={p} className="rounded-full border border-emerald-400/20 bg-white/5 px-3 py-1 text-emerald-100/80">
                  {p}
                </span>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-8 -z-10 rounded-[40px] bg-gradient-to-br from-emerald-400/20 via-teal-400/10 to-cyan-400/20 blur-2xl" />
            <div className="grid items-center gap-5 lg:grid-cols-[minmax(232px,260px)_1fr]">
              <div className="hidden flex-col gap-5 lg:flex">
                <RadarCard />
                <SecurityCard />
              </div>
              <ProductCard />
            </div>
            <div className="pointer-events-none mt-6 hidden flex-col items-end xl:flex">
              <div className="text-right font-serif">
                {["People", "Insights", "Better", "Tomorrow"].map((w) => (
                  <div key={w} className="text-xl italic tracking-tight text-emerald-200/70">
                    {w}
                  </div>
                ))}
                <svg width="120" height="34" viewBox="0 0 120 34" fill="none" className="mt-1 ml-auto">
                  <path d="M6 30 C 38 4, 82 4, 114 28" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-emerald-400/20 bg-emerald-400/10 backdrop-blur sm:grid-cols-4">
            {heroStats.map((s) => (
              <div key={s.label} className="bg-[#0a2b22]/90 px-6 py-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black tracking-tight text-white">{s.value}</span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-200/80">{s.label}</span>
                </div>
                <div className="mt-1 text-xs text-emerald-100/70">{s.desc}</div>
                <div className="mt-0.5 text-[11px] text-emerald-200/45">{s.note}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 pb-2 text-[11px] text-emerald-200/45">
            Semua angka adalah kondisi produk saat ini dan dapat diverifikasi langsung di platform; bukan klaim bisnis.
          </p>
        </div>
      </div>
      <div className="relative h-px w-full bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
    </section>
  );
}

function RadarCard() {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0a2b22]/95 shadow-2xl shadow-black/50 backdrop-blur">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
        <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" /> Hasil Psikogram</span>
        <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[9px] normal-case text-emerald-200">ilustrasi</span>
      </div>
      <div className="p-3">
        <svg viewBox="0 0 200 210" className="w-full" role="img" aria-label="Radar gagasan Hasil Psikogram">
          {rings.map((p) => (
            <polygon key={p} points={p} fill="none" stroke="rgba(16,185,129,0.22)" strokeWidth="1" />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={100} y1={100} x2={pt(i, RAXIS)[0]} y2={pt(i, RAXIS)[1]} stroke="rgba(16,185,129,0.22)" strokeWidth="1" />
          ))}
          <polygon points={dataPts} fill="rgba(52,211,153,0.25)" stroke="#34d399" strokeWidth="2" strokeLinejoin="round" />
          {data.map((v, i) => {
            const [x, y] = pt(i, RAXIS * v);
            return <circle key={i} cx={x} cy={y} r="3" fill="#34d399" />;
          })}
          {labels.map((l, i) => {
            const [x, y] = labelPts[i];
            return (
              <text key={l} x={x} y={y} fontSize="9" fill="#d1fae5" textAnchor="middle" dominantBaseline="middle" style={{ fontStyle: "italic" }}>
                {l}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function SecurityCard() {
  const items = ["Skor dikunci di server", "Audit log berantai", "Tanpa rekam kamera"];
  return (
    <div className="w-full rounded-2xl border border-white/10 bg-[#0a2b22]/95 px-4 py-3.5 shadow-2xl shadow-black/50 backdrop-blur">
      <div className="flex items-center justify-between text-xs font-semibold text-white">
        <span>Keamanan &amp; Integritas</span>
        <span className="flex items-center gap-1.5 text-[10px] text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Aktif
        </span>
      </div>
      <ul className="mt-2.5 space-y-1.5">
        {items.map((t) => (
          <li key={t} className="flex items-center gap-2 text-[11px] text-emerald-100/75">
            <ScrollText className="h-3 w-3 text-emerald-300" /> {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductCard() {
  return (
    <div className="relative mx-auto max-w-md">
      <div className="overflow-hidden rounded-[26px] border border-emerald-400/25 bg-[#0a2b22] shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between bg-gradient-to-r from-emerald-500/90 via-teal-500/80 to-cyan-500/70 px-5 py-3.5 text-sm">
          <div>
            <p className="font-semibold text-white">Sesi Tes Kognitif</p>
            <p className="text-xs text-emerald-50/90">IST Amthauer · Trial 45 soal</p>
          </div>
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold text-white">9 subtes</span>
        </div>
        <div className="space-y-4 p-5">
          <div>
            <div className="flex items-center justify-between text-xs text-emerald-200/80">
              <span>Progress</span>
              <span>12 / 45</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-emerald-900/80">
              <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-400/15 bg-[#0d3328] p-4">
            <p className="text-sm font-semibold text-white">Manakah pola yang melengkapi urutan berikut?</p>
            <p className="mt-1 text-xs text-emerald-200/60">Subtes FA · Memilih Figur</p>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {["A", "B", "C", "D", "E"].map((k, i) => (
                <div
                  key={k}
                  className={`flex h-8 items-center justify-center rounded-lg text-sm ${
                    i === 2
                      ? "bg-emerald-400 font-bold text-emerald-950 ring-2 ring-emerald-300"
                      : "border border-emerald-400/20 bg-emerald-900/40 text-emerald-200"
                  }`}
                >
                  {k}
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-emerald-400/15 bg-[#0d3328] px-4 py-3 text-xs text-emerald-200/80">
            <span>Jawaban terkunci di server</span>
            <span>Audit log aktif</span>
          </div>
        </div>
      </div>
    </div>
  );
}