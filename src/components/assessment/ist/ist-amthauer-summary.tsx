import Image from "next/image";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Calculator,
  Eye,
  Layers,
  Languages,
  Lightbulb,
  ListChecks,
  MemoryStick,
  Scale,
  ShieldCheck,
  Sparkles,
  Table,
  Wrench,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const groups = [
  { code: "SE", sub: "Satzergänzung", nama: "Melengkapi kalimat", items: 20, tipe: "Verbal • Pilihan ganda", focus: "Pembentukan keputusan praktis, pemahaman realitas, berpikir praktis" },
  { code: "WA", sub: "Wortwahl", nama: "Pemilihan kata", items: 20, tipe: "Verbal • Pilihan ganda", focus: "Daya bahasa, sensitivitas linguistik, diferensiasi konsep" },
  { code: "AN", sub: "Analogien", nama: "Analogi verbal", items: 20, tipe: "Verbal • Pilihan ganda", focus: "Fleksibilitas berpikir, logika analogi, penggabungan ide" },
  { code: "GE", sub: "Gemeinsamkeiten", nama: "Persamaan konsep", items: 16, tipe: "Verbal • Isian teks (0/1/2)", focus: "Abstraksi verbal, pembentukan konsep, berpikir analitis-logis" },
  { code: "RA", sub: "Rechenaufgaben", nama: "Aritmetika", items: 20, tipe: "Numerik • Pilihan ganda", focus: "Berpikir matematis praktis, problem kuantitatif sehari-hari" },
  { code: "ZR", sub: "Zahlenreihen", nama: "Deret angka", items: 20, tipe: "Numerik • Pilihan ganda", focus: "Penalaran numerik induktif, logika pola & deret" },
  { code: "FA", sub: "Figurenauswahl", nama: "Pemilihan gambar", items: 20, tipe: "Figural • Gambar", focus: "Visualisasi konstruktif, pengolahan bentuk, sintesis objek" },
  { code: "WU", sub: "Würfelaufgaben", nama: "Tugas kubus", items: 20, tipe: "Spasial • Gambar 3D", focus: "Rotasi mental, visualisasi spasial, penalaran 3D" },
  { code: "ME", sub: "Merkaufgaben", nama: "Mengingat (memori)", items: 20, tipe: "Memori • Fase hafalan → tes", focus: "Memori jangka pendek, retensi, konsentrasi di bawah tekanan" },
];

const clusters = [
  { icon: Languages, name: "Verbal", code: "SE + WA + AN + GE", note: "Bahasa, penalaran konseptual & praktis", subs: ["SE", "WA", "AN", "GE"] },
  { icon: Calculator, name: "Numerikal", code: "RA + ZR", note: "Matematika praktis & pola deret angka", subs: ["RA", "ZR"] },
  { icon: Eye, name: "Figural / Spasial", code: "FA + WU", note: "Visualisasi bentuk, sintesis objek & rotasi mental 3D", subs: ["FA", "WU"] },
  { icon: MemoryStick, name: "Memori", code: "ME", note: "Daya ingat jangka pendek & konsentrasi", subs: ["ME"] },
];

const pipeline = [
  { step: "1", title: "Jawaban item", note: "Disimpan server-side, tidak pernah diekspos ke browser (termasuk kunci jawaban)." },
  { step: "2", title: "Skor mentah per subtes", note: "Benar = 1, salah/kosong = 0. GE memakai rubrik semantik 0/1/2. Maksimum 192 dari 176 item." },
  { step: "3", title: "Norm resmi → skor terboboti", note: "Raw tidak pernah diubah langsung menjadi IQ; wajib memakai tabel norma resmi yang disetujui." },
  { step: "4", title: "Profil & analisis antar-subtes", note: "Agregasi verbal, numerikal, figural-spasial, memori; bandingkan pasangan subtes dan pola M/W." },
  { step: "5", title: "Total → IQ & klasifikasi", note: "Total skor terboboti dikonversi lewat tabel IQ resmi. Tanpa norma yang disetujui, IQ tidak dikeluarkan." },
];

const iqBands = [
  { range: "> 130", label: "Very Superior" },
  { range: "120 – 129", label: "Superior" },
  { range: "110 – 119", label: "Above Average" },
  { range: "90 – 109", label: "Average / Normal" },
  { range: "80 – 89", label: "Below Average" },
  { range: "< 80", label: "Belum didefinisikan dalam kerangka yang tersedia" },
];

const comparisons = [
  { pair: "SE vs GE", practical: "SE lebih tinggi → kecenderungan verbal praktis/konkret", conceptual: "GE lebih tinggi → kecenderungan verbal konseptual/abstrak", balanced: "Seimbang → pengolahan verbal relatif seimbang" },
  { pair: "RA vs ZR", practical: "RA lebih tinggi → kecenderungan numerik praktis", conceptual: "ZR lebih tinggi → kecenderungan induktif/pola", balanced: "Seimbang → penalaran numerik relatif seimbang" },
  { pair: "FA vs WU", practical: "FA lebih tinggi → kecenderungan figural konstruktif", conceptual: "WU lebih tinggi → kecenderungan spasial/rotasi 3D", balanced: "Seimbang → pengolahan visual-relatif seimbang" },
];

export function IstAmthauerSummary() {
  return (
    <div className="mx-auto mt-6 w-full max-w-6xl">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-8 text-white shadow-lg">
        <div className="text-xs tracking-widest text-green-100">DRAFT • INTELLIGENCE</div>
        <div className="mt-1 text-sm font-semibold text-green-100">IST — Intelligenz-Struktur-Test</div>
        <h1 className="mt-2 text-3xl font-bold">IST Amthauer — Struktur Inteligensi</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-green-100">
          Instrumen klasik Rudolf Amthauer (1953, adaptasi Indonesia UNPAD 1971) untuk mengukur struktur inteligensi melalui 9 subtes: verbal, numerikal, figural-spasial, dan memori. Cocok untuk keperluan seleksi & penempatan profesional.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-white/20 px-3 py-1 font-semibold">176 item</span>
          <span className="rounded-full bg-white/20 px-3 py-1 font-semibold">9 subtes</span>
          <span className="rounded-full bg-white/20 px-3 py-1 font-semibold">±72 menit</span>
          <span className="rounded-full bg-white/20 px-3 py-1 font-semibold">Skor maks 192</span>
          <span className="rounded-full bg-white/20 px-3 py-1 font-semibold">Skala IQ 100 / SD 10</span>
          <span className="rounded-full bg-white/20 px-3 py-1 font-semibold">Audience: Professional</span>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Layers className="h-4 w-4 text-emerald-600" /> Struktur</CardTitle></CardHeader>
          <CardContent className="text-sm text-slate-600">Satu sesi berurutan 9 subtes; FA & WU berbentuk gambar, GE isian teks, ME diawali fase hafalan.</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><BarChart3 className="h-4 w-4 text-emerald-600" /> Skoring</CardTitle></CardHeader>
          <CardContent className="text-sm text-slate-600">Benar = 1, salah/kosong = 0, GE 0/1/2. Skor maksimum 192 (176 item). Scoring murni server-side dan reproducible.</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Scale className="h-4 w-4 text-emerald-600" /> Interpretasi</CardTitle></CardHeader>
          <CardContent className="text-sm text-slate-600">Profil verbal / numerik / figural-spasial / memori, pola kecenderungan praktis-konseptual, dan IQ berbasis norma.</CardContent>
        </Card>
      </div>

      <Card className="mt-6 overflow-hidden border-green-200">
        <CardHeader className="border-b border-green-100 bg-green-50/60">
          <CardTitle className="flex items-center gap-2 text-sm font-bold text-green-900"><BookOpen className="h-4 w-4 text-emerald-600" /> Infografis — Panduan Lengkap Tes Inteligensi IST</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <a href="/images/ist-infographic-1832.webp" target="_blank" rel="noopener noreferrer" aria-label="Buka infografis Panduan Lengkap Tes Inteligensi IST di tab baru" className="group block">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-green-50 ring-1 ring-green-200">
              <Image
                src="/images/ist-infographic-1832.webp"
                alt="Infografis Panduan Lengkap Tes Inteligensi IST — 9 subtes, dimensi, skoring, dan interpretasi"
                fill
                sizes="(min-width: 1280px) 1152px, 100vw"
                className="object-contain transition group-hover:opacity-95"
              />
            </div>
          </a>
          <p className="mt-3 text-xs text-slate-500">Gambar dioptimasi agar cepat dimuat (WebP responsif) dan mempertahankan rasio 16:9 tanpa menggeser tata letak. Klik gambar untuk melihat ukuran penuh di tab baru.</p>
        </CardContent>
      </Card>

      <Card className="mt-6 overflow-hidden border-green-200">
        <CardHeader className="border-b border-green-100 bg-green-50/60">
          <CardTitle className="flex items-center gap-2 text-sm font-bold text-green-900"><Table className="h-4 w-4 text-emerald-600" /> Struktur 9 Subtes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-green-200 bg-green-50/60 text-xs uppercase tracking-wide text-green-800">
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Subtes</th>
                  <th className="px-4 py-3">Nama Indonesia</th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Tipe</th>
                  <th className="px-4 py-3">Fokus Pengukuran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-green-100">
                {groups.map((g) => (
                  <tr key={g.code} className="hover:bg-green-50/40">
                    <td className="px-4 py-3"><span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 ring-1 ring-green-200">{g.code}</span></td>
                    <td className="px-4 py-3 font-semibold text-green-900">{g.sub}</td>
                    <td className="px-4 py-3 text-slate-600">{g.nama}</td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">{g.items}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{g.tipe}</td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-slate-500">{g.focus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-2 border-t border-green-100 bg-amber-50/60 p-4 text-xs leading-relaxed text-amber-800">
            <p>• <b>176 = jumlah item</b>, sedangkan <b>skor maksimum = 192</b> karena GE dinilai 0/1/2 (rubrik semantik, bukan pencocokan string).</p>
            <p>• FA (117–136) dan WU (137–156) memakai stimulus gambar — tidak dapat disajikan text-only; aset visual wajib diverifikasi terhadap versi sumber.</p>
            <p>• ME (157–176) diawali fase hafalan (memorization) selama 180 detik sebelum fase tes; materi hafalan tidak boleh tampil kembali saat mengerjakan.</p>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6 overflow-hidden border-green-200">
        <CardHeader className="border-b border-green-100 bg-green-50/60">
          <CardTitle className="flex items-center gap-2 text-sm font-bold text-green-900"><Layers className="h-4 w-4 text-emerald-600" /> Empat Dimensi Laporan</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
          {clusters.map((c) => (
            <div key={c.name} className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2"><c.icon className="h-4 w-4 text-emerald-600" /><span className="text-xs font-bold tracking-wide text-green-900">{c.name}</span></div>
              <div className="mt-2 font-mono text-[11px] font-bold text-teal-700">{c.code}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{c.note}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {c.subs.map((s) => (
                  <span key={s} className="rounded-md bg-green-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 ring-1 ring-green-200">{s}</span>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden border-green-200">
          <CardHeader className="border-b border-green-100 bg-green-50/60">
            <CardTitle className="flex items-center gap-2 text-sm font-bold text-green-900"><ListChecks className="h-4 w-4 text-emerald-600" /> Alur Skoring & Interpretasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-6">
            {pipeline.map((p, i) => (
              <div key={p.step} className="relative flex gap-3">
                {i < pipeline.length - 1 && <span className="absolute left-[13px] top-8 h-full w-px bg-green-200" />}
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">{p.step}</span>
                <div>
                  <div className="text-sm font-semibold text-green-900">{p.title}</div>
                  <p className="text-xs leading-relaxed text-slate-500">{p.note}</p>
                </div>
              </div>
            ))}
            <div className="rounded-xl bg-green-50 p-3 text-xs leading-relaxed text-emerald-800">
              Aturan kunci: <b>IQ tidak pernah dihitung langsung dari skor mentah</b>, dan hasil tanpa norma resmi yang disetujui hanya berstatus raw score.
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-green-200">
          <CardHeader className="border-b border-green-100 bg-green-50/60">
            <CardTitle className="flex items-center gap-2 text-sm font-bold text-green-900"><BarChart3 className="h-4 w-4 text-emerald-600" /> Klasifikasi IQ</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <p className="mb-3 text-xs text-slate-500">Skala inteligensi rata-rata 100, simpangan baku 10. Klasifikasi diterapkan dari skor terboboti lewat tabel konversi resmi.</p>
            <div className="space-y-2">
              {iqBands.map((b) => (
                <div key={b.range} className="flex items-center justify-between gap-3 rounded-xl border border-green-100 bg-white px-3 py-2">
                  <span className="font-mono text-xs font-bold text-emerald-700">{b.range}</span>
                  <span className="text-xs font-medium text-slate-600">{b.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-amber-700">Label di bawah 80 sengaja tidak diinvensi — harus didefinisikan oleh manual/norma resmi.</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 overflow-hidden border-green-200">
        <CardHeader className="border-b border-green-100 bg-green-50/60">
          <CardTitle className="flex items-center gap-2 text-sm font-bold text-green-900"><Sparkles className="h-4 w-4 text-emerald-600" /> Dua Pola Kecenderungan & Analisis Antar-Subtes</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 p-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-teal-100 bg-teal-50/50 p-4">
            <div className="flex items-center gap-2"><Lightbulb className="h-4 w-4 text-teal-600" /><span className="text-sm font-bold text-teal-900">M — Teoretis / Konseptual</span></div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">Cenderung kuat pada <b className="font-mono text-teal-700">GE / ZR / WU</b>. Abstrak, teoretis, logis, analitis. Contoh konteks: akademik/riset, perencanaan strategis, kerja ilmiah.</p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
            <div className="flex items-center gap-2"><Wrench className="h-4 w-4 text-emerald-600" /><span className="text-sm font-bold text-emerald-900">W — Praktis / Aplikatif</span></div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">Cenderung kuat pada <b className="font-mono text-emerald-700">SE / RA / FA</b>. Praktis, konkret, fungsional, pemecahan masalah. Contoh konteks: operasional, kerja teknis, manajemen taktis, kewirausahaan.</p>
          </div>
          <div className="rounded-2xl border border-green-100 bg-white p-4 lg:col-span-2">
            <div className="text-xs font-bold tracking-wide text-green-900">Perbandingan Antar-Subtes</div>
            <div className="mt-3 space-y-3">
              {comparisons.map((c) => (
                <div key={c.pair} className="rounded-xl border border-green-100 bg-green-50/40 p-3">
                  <div className="font-mono text-xs font-bold text-emerald-700">{c.pair}</div>
                  <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs leading-relaxed text-slate-600">
                    <li>{c.practical}</li>
                    <li>{c.conceptual}</li>
                    <li>{c.balanced}</li>
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900">
        <div className="flex items-center gap-2 font-bold"><AlertTriangle className="h-4 w-4 text-amber-600" /> Status & Disclaimer</div>
        <ul className="mt-2 list-inside list-disc space-y-1 text-xs leading-relaxed">
          <li>Halaman ini <b>sedang dalam pengembangan</b> (DRAFT). Konten resmi, kunci jawaban, norma, dan tabel konversi IQ memerlukan validasi psikolog/instrument owner dan approval sebelum produksi.</li>
          <li>Skor online <b>bukan diagnosis</b> dan <b>bukan dasar keputusan klinis maupun keputusan kerja tunggal</b>. Konsultasikan hasil kepada psikolog berlisensi.</li>
          <li>Kunci dan norma tersimpan server-side; browser tidak pernah menerima data jawaban benar, rubrik, maupun tabel norma.</li>
          <li>Karena membutuhkan persetujuan psikometrik (REVIEW_REQUIRED / APPROVED_REQUIRED), hasil IQ hanya dirilis setelah norma resmi disetujui.</li>
        </ul>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/60 p-3 text-xs text-slate-600">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          Skoring & interpretasi harus bernuansa profesional dan memerlukan pengawasan manusia yang berkualifikasi — bukan teks hasil AI tanpa persetujuan konten.
        </div>
      </div>
    </div>
  );
}