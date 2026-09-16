import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan — Psikotest",
  description: "Syarat penggunaan platform asesmen psikologi online Psikotest.",
};

const sections: Array<{ title: string; body: string[] }> = [
  {
    title: "Layanan",
    body: [
      "Psikotest adalah platform asesmen psikologi online: Anda memilih instrumen, mengatur konfigurasi asesmen, mengundang peserta, memantau pengerjaan, dan mengunduh laporan PDF.",
      "Seluruh fitur, konten tes, skoring, norma, dan interpretasi dikelola sebagai konfigurasi tersimpan (AssessmentVersion) dan dirender oleh engine platform.",
    ],
  },
  {
    title: "Akun & Tanggung Jawab",
    body: [
      "Anda bertanggung jawab menjaga kerahasiaan kredensial akun dan seluruh aktivitas yang terjadi dalam akun Anda.",
      "Administrator tenant bertanggung jawab atas pembagian akses, undangan peserta, dan kepatuhan penggunaan terhadap kebijakan lembaga atau perusahaan Anda.",
    ],
  },
  {
    title: "Hasil Asesmen",
    body: [
      "Hasil asesmen adalah skor observasional yang dihitung deterministik berdasarkan konfigurasi dan norma tersimpan — bukan diagnosis klinis.",
      "Untuk keputusan yang berdampak pada individu, hasil harus ditinjau oleh profesional berlisensi yang kompeten.",
      "Disclaimer ini tampil pada setiap laporan yang dihasilkan platform.",
    ],
  },
  {
    title: "Akses Berbasis Peran",
    body: [
      "Platform menerapkan role-based access control. Setiap pengguna hanya dapat mengakses data sesuai perannya masing-masing.",
      "Data antar tenant diisolasi; Anda tidak dapat mengakses asesmen atau laporan tenant lain.",
    ],
  },
  {
    title: "Perilaku yang Dilarang",
    body: [
      "Dilarang memodifikasi jawaban, skor, atau laporan; mendistribusikan konten tes berlisensi tanpa izin; serta menyalahgunakan akses, termasuk mengeksploitasi kerentanan platform atau mengganggu layanan.",
      "Pelanggaran integritas tercatat dalam audit log dan dapat mengakibatkan suspensi akun.",
    ],
  },
  {
    title: "Batas Tanggung Jawab",
    body: [
      "Platform menyediakan layanan \"sebagaimana adanya\" sesuai dokumentasi. Kami berupaya menjaga keakuratan hasil melalui engine deterministik dan pengujian otomatis, tetapi tidak menjamin hasil menggantikan penilaian profesional.",
      "Kami tidak bertanggung jawab atas keputusan yang diambil semata-mata berdasarkan laporan tanpa peninjauan profesional.",
    ],
  },
  {
    title: "Penghentian & Retensi",
    body: [
      "Anda dapat menghentikan penggunaan kapan saja. Data mengikuti kebijakan retensi sesuai rencana layanan dan kebijakan privasi.",
      "Penyalahgunaan yang terbukti dapat menyebabkan penutupan akun.",
    ],
  },
  {
    title: "Perubahan & Hukum yang Berlaku",
    body: [
      "Ketentuan ini dapat diperbarui dari waktu ke waktu; perubahan penting akan diinformasikan melalui platform.",
      "Syarat ini berlaku sesuai hukum yang berlaku di wilayah Indonesia. Pembaruan terakhir: 15 September 2026.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <Link href="/" className="text-sm font-semibold text-emerald-700 hover:underline">
          ← Kembali ke beranda
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Syarat & Ketentuan</h1>
        <p className="mt-2 text-sm text-slate-500">
          Berlaku untuk penggunaan platform asesmen psikologi Psikotest. Terakhir diperbarui: 15 September 2026.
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