import { SectionHeading } from "@/components/landing/section-heading";

const faqs = [
  { q: "Apakah hasil asesmen adalah diagnosis?", a: "Tidak. Hasil adalah skor observasional berbasis norma resmi instrumen. Untuk keputusan klinis, konsultasikan dengan profesional berlisensi. Disclaimer tampil di setiap report." },
  { q: "Apakah soalnya hardcode di UI?", a: "Tidak. Semua pertanyaan, opsi, stimulus, scoring rule, norma, dan interpretasi disimpan di database sebagai AssessmentVersion. UI hanya merender konfigurasi." },
  { q: "Bagaimana skor dijamin akurat?", a: "Engine deterministik: responses + scoring config + norm config menghasilkan hasil yang sama setiap kali. AI tidak mengubah skor, hanya menjelaskan dengan katalog rekomendasi yang disetujui. Snapshot methodology disimpan." },
  { q: "Apa bedanya dengan kuis online biasa?", a: "Kuis online umumnya hardcode dan hasilnya sekadar jumlah benar/salah. Di sini pertanyaan, opsi, skor, norma, dan interpretasi tersimpan sebagai AssessmentVersion dengan skoring server-side; laporan mengikuti format instrumen standar." },
  { q: "Bagaimana data dihapus setelah plan berakhir?", a: "Data mengikuti kebijakan retensi sesuai rencana (FREE 30 hari). Permintaan penghapusan dapat diajukan lewat halaman Hubungi Kami — detail di halaman Kebijakan Privasi." },
  { q: "Apakah ada rekaman kamera saat tes?", a: "Tidak. Kami tidak merekam kamera atau audio. Integritas dijaga dengan kunci server-side dan audit log, bukan pengawasan perekaman." },
];

export function Faq() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="FAQ"
          title="Pertanyaan yang sering diajukan"
          subtitle="Jawaban singkat seputar integritas hasil, konfigurasi, akurasi skor, dan keamanan data."
        />
        <div className="mt-10 space-y-3">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group rounded-2xl border border-emerald-100 bg-white p-5 open:shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-900">
                {f.q}
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-slate-50 text-xs text-emerald-700 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}