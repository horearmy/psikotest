import Link from "next/link";
import { Database, EyeOff, FileCheck, Lock, ScrollText, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/landing/section-heading";

const items = [
  {
    icon: Lock,
    title: "Kunci di Server",
    desc: "Jawaban & skoring deterministik diproses server-side. AI tidak mengubah nilai.",
  },
  {
    icon: Users,
    title: "RBAC & Isolasi Data",
    desc: "Pembagian peran per pengguna; data antar tenant dipisahkan ketat.",
  },
  {
    icon: ScrollText,
    title: "Audit Log Berantai",
    desc: "Setiap aksi tercatat: jawaban, submit, ekspor, hingga revisi laporan.",
  },
  {
    icon: Database,
    title: "Retensi & Penghapusan",
    desc: "Data mengikuti kebijakan plan dan mekanisme penghapusan terdokumentasi.",
  },
  {
    icon: EyeOff,
    title: "Tanpa Rekaman Kamera",
    desc: "Tidak ada proctoring kamera/audio. Privasi peserta diutamakan.",
  },
  {
    icon: FileCheck,
    title: "Report ID Terverifikasi",
    desc: "Setiap laporan memiliki identitas unik yang dapat diverifikasi.",
  },
];

export function Security() {
  return (
    <section id="keamanan" className="bg-[#f5faf6] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Keamanan & Privasi"
          title="Integritas hasil dijaga, bukan sekadar diklaim"
          subtitle="Kami memperlakukan jawaban dan laporan Anda sebagai data sensitif yang tidak boleh diubah siapa pun."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 ring-1 ring-slate-800">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline" className="rounded-full border-emerald-200 bg-white">
            <Link href="/privacy">Kebijakan Privasi</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full border-emerald-200 bg-white">
            <Link href="/terms">Syarat & Ketentuan</Link>
          </Button>
          <Button asChild variant="ghost" className="rounded-full text-emerald-700">
            <Link href="/about">Ada pertanyaan? Hubungi Kami</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}