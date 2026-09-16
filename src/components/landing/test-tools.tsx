import { CalendarClock, ImageUp, Library } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";

const tools = [
  {
    icon: Library,
    title: "Pilih Instrumen & Paket",
    desc: "Pilih dari katalog Pauli, IST, EPPS, dan CFIT, lalu susun paket sesuai kebutuhan.",
    points: ["Katalog 4+ instrumen", "Paket per kebutuhan"],
  },
  {
    icon: CalendarClock,
    title: "Atur Administrasi",
    desc: "Kendalikan durasi, timer per section, jadwal, dan batas akses peserta.",
    points: ["Durasi & timer per section", "Jadwal & batas akses"],
  },
  {
    icon: ImageUp,
    title: "Unggah Konten",
    desc: "Soal, opsi, dan gambar stimulus tersimpan sebagai data, bukan di hardcode.",
    points: ["Soal & opsi terkonfigurasi", "Stimulus gambar terkelola"],
  },
];

export function TestTools() {
  return (
    <section className="bg-[#f5faf6] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Kustomisasi"
          title="Kustomisasi Alat Tes Sesuai Kebutuhan"
          subtitle="Konfigurasikan administrasi asesmen — bukan mengubah substansi instrumen berlisensi."
        />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {tools.map(({ icon: Icon, title, desc, points }) => (
            <div key={title} className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700 ring-1 ring-emerald-600/10">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{desc}</p>
              <ul className="mt-4 space-y-2">
                {points.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 px-6 py-5 text-sm leading-relaxed text-amber-900">
          <p className="font-semibold">Catatan psikometri.</p>
          <p className="mt-1">
            Penyesuaian di sini adalah konfigurasi administratif — paket, durasi, jadwal, dan akses. Substansi
            instrumen, cara skor, norma, dan interpretasi tetap dibakukan per AssessmentVersion. Jangan
            memodifikasi soal berlisensi tanpa peninjauan validitas oleh profesional yang kompeten.
          </p>
        </div>
      </div>
    </section>
  );
}