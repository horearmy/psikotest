import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const trialFacts = [
  ["Siapa yang memenuhi syarat", "Semua pengguna baru; cukup daftar akun."],
  ["Apa yang dibatasi", "1 asesmen sample, 3 anggota, 20 sesi, retensi 30 hari."],
  ["Kartu kredit", "Tidak diperlukan."],
  ["Setelah masa FREE", "Tingkatkan rencana kapan pun; data mengikuti kebijakan retensi."],
];

export function FreeTrial() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#071c17] via-emerald-900 to-teal-800 text-white shadow-2xl shadow-emerald-900/30">
        <Mountains />
        <div className="relative grid items-center gap-10 p-8 sm:p-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
              Mulai perjalanan asesmen Anda
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
              Siap Mengungkap Potensi Tim Anda?
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-emerald-100/85">
              Mulai perjalanan asesmen psikologi yang lebih mudah, aman, dan terukur bersama platform
              Psikotest. Tanpa kartu kredit, tanpa komitmen.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full bg-white px-7 text-emerald-900 shadow-lg hover:bg-emerald-50">
                <Link href="/register">
                  Coba Gratis Sekarang <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full border-emerald-300/40 bg-transparent px-6 text-white hover:bg-white/10">
                <Link href="/about">
                  <MessageCircle className="mr-1.5 h-4 w-4" /> Hubungi Kami
                </Link>
              </Button>
            </div>
          </div>

          <PersonIllustration />
        </div>

        <div className="relative grid gap-px border-t border-emerald-300/15 bg-emerald-300/15 sm:grid-cols-2 lg:grid-cols-4">
          {trialFacts.map(([k, v]) => (
            <div key={k} className="bg-[#071c17]/80 px-6 py-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                <Check className="h-3.5 w-3.5" /> {k}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/75">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Mountains() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[180px] w-full" viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden>
      <path d="M0 200 L0 120 L140 52 L260 128 L420 30 L560 122 L700 60 L800 124 L800 200 Z" fill="rgba(52,211,153,0.16)" />
      <path d="M0 200 L0 150 L180 92 L320 160 L520 86 L680 150 L800 110 L800 200 Z" fill="rgba(45,212,191,0.12)" />
      <path d="M0 200 L0 178 L220 138 L420 168 L640 120 L800 158 L800 200 Z" fill="rgba(16,185,129,0.20)" />
    </svg>
  );
}

function PersonIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[380px]">
      <Image
        src="/images/1-psikotest.png"
        alt="Ilustrasi profesional menyusuri puncak gunung — Psikotest"
        className="w-full rounded-3xl border border-emerald-300/20 shadow-2xl shadow-black/40 object-cover"
        width={760}
        height={500}
        priority
      />
      <div className="absolute -right-4 top-2 text-right">
        {["Better People", "Brighter", "Future"].map((w) => (
          <div key={w} className="text-xl font-serif italic tracking-tight text-emerald-100">
            {w}
          </div>
        ))}
      </div>
    </div>
  );
}