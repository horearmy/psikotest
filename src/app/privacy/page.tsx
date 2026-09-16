import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Kebijakan Privasi — Psikotest",
  description: "Bagaimana platform psikotes online Psikotest mengelola, melindungi, dan menghapus data Anda.",
};

const sections: Array<{ title: string; body: string[] }> = [
  {
    title: "Data yang Kami Simpan",
    body: [
      "Akun: nama, nama pengguna, peran, dan data keanggotaan tenant tempat Anda terdaftar.",
      "Aktivitas asesmen: sesi tes, jawaban, perhitungan skor, konversi norma, interpretasi, dan file yang Anda unggah sebagai stimulus.",
      "Laporan: hasil PDF yang dihasilkan beserta identitas laporan (Report ID) dan metadata versi metodologi.",
      "Kami tidak meminta data pribadi lain di luar keperluan layanan. Isi jawaban tes adalah data sensitif yang hanya diakses pengguna yang berhak sesuai peran.",
    ],
  },
  {
    title: "Penggunaan Data",
    body: [
      "Data digunakan untuk menjalankan asesmen: merender soal, menghitung skor secara deterministik, menghasilkan laporan, dan menyediakan dasbor riwayat.",
      "Skor dihitung oleh engine di server-side berdasarkan konfigurasi tersimpan; tidak ada campur tangan AI yang mengubah nilai.",
      "Data analitik yang kami kumpulkan tidak berisi isi jawaban, token, laporan psikologis, atau data kamera — karena kami memang tidak merekam kamera atau audio.",
    ],
  },
  {
    title: "Keamanan",
    body: [
      "Data jawaban dan skor dikunci server-side; integritas perhitungan dijaga dengan log audit berantai.",
      "Akses dibatasi dengan role-based access control (RBAC) dan isolasi data antar tenant.",
      "Setiap laporan memiliki Report ID yang dapat diverifikasi bersama snapshot metodologi pada saat pembuatan.",
    ],
  },
  {
    title: "Retensi & Penghapusan",
    body: [
      "Data disimpan selama akun aktif sesuai rencana layanan yang Anda pilih (misal rencana FREE menyimpan 30 hari).",
      "Anda dapat meminta penghapusan akun dan data terkait melalui halaman Hubungi Kami.",
      "Snapshot metodologi dan laporan yang sudah dibuat tetap dapat diverifikasi identitasnya namun tidak menghalangi permintaan penghapusan data pribadi.",
    ],
  },
  {
    title: "Tidak Ada Rekaman Kamera",
    body: [
      "Platform tidak merekam kamera, audio, atau layar peserta selama asesmen.",
      "Kepatuhan dan integritas dijaga melalui kunci server-side, log audit, dan akses berbasis peran — bukan pengawasan perekaman.",
    ],
  },
  {
    title: "Pihak Ketiga",
    body: [
      "Kami menggunakan penyedia hosting dan basis data untuk menjalankan layanan; data tetap diatur oleh kebijakan ini.",
      "Kami tidak menjual data peserta atau laporan asesmen kepada pihak lain.",
    ],
  },
  {
    title: "Kontak",
    body: [
      "Pertanyaan atau permintaan terkait privasi dapat disampaikan melalui halaman Hubungi Kami.",
      "Kebijakan ini diperbarui pada 15 September 2026.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <Link href="/" className="text-sm font-semibold text-emerald-700 hover:underline">
          ← Kembali ke beranda
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Kebijakan Privasi</h1>
        <p className="mt-2 text-sm text-slate-500">
          Berlaku untuk platform asesmen psikologi Psikotest. Terakhir diperbarui: 15 September 2026.
        </p>
        <div className="mt-8 space-y-8">
          {sections.map((s, i) => (
            <section key={s.title}>
              <h2 className="text-lg font-semibold text-slate-900">
                {i + 1}. {s.title}
              </h2>
              <div className="mt-2 space-y-2">
                {s.body.map((p) => (
                  <p key={p} className="text-sm leading-relaxed text-slate-600">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}