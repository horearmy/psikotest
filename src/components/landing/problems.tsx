import { Calculator, FileQuestion, FileSpreadsheet, Printer } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";

const problems = [
  {
    icon: Printer,
    title: "Cetak, kirim, ketik ulang",
    desc: "Lembar soal dicetak dan didistribusikan, jawaban dikoreksi lalu diketik ulang ke rekap. Rawan salah masuk kolom.",
  },
  {
    icon: Calculator,
    title: "Nilai ulang & ralat",
    desc: "Penjumlahan manual rentan salah hitung. Sekali revisi berarti menghitung ulang dari awal untuk semua peserta.",
  },
  {
    icon: FileSpreadsheet,
    title: "Laporan tidak seragam",
    desc: "Format berbeda antar asesor membuat hasil sulit dibandingkan antar kandidat atau periode asesmen.",
  },
  {
    icon: FileQuestion,
    title: "Tidak ada jejak audit",
    desc: "Perubahan jawaban atau penilaian tidak tercatat. Saat hasil dipertanyakan, tidak ada bukti yang bisa diperiksa.",
  },
];

export function Problems() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Masalah"
              title="Asesmen manual masih menyakitkan?"
              subtitle="Jika proses ini familiar, kemungkinan hasil asesmen Anda menghabiskan waktu lebih banyak daripada manfaatnya."
            />
            <a
              href="#solusi"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline"
            >
              Lihat solusinya di bawah ↓
            </a>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {problems.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-red-100 bg-red-50/40 p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}