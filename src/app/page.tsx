import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Hero } from "@/components/landing/hero";
import { TrustBar } from "@/components/landing/trust-bar";
import { Ecosystem } from "@/components/landing/ecosystem";
import { Features } from "@/components/landing/features";
import { Integrated } from "@/components/landing/integrated";
import { TestCatalog } from "@/components/landing/test-catalog";
import { Process } from "@/components/landing/process";
import { Segments } from "@/components/landing/segments";
import { Proof } from "@/components/landing/proof";
import { Security } from "@/components/landing/security";
import { Faq } from "@/components/landing/faq";
import { FreeTrial } from "@/components/landing/free-trial";

export const metadata: Metadata = {
  title: "Psikotes Online Terintegrasi — Pauli, IST, EPPS, CFIT | Platform Asesmen Psikologi",
  description:
    "Platform psikotes online untuk HR, biro psikologi, dan lembaga pendidikan: skoring deterministik server-side, laporan PDF profesional dengan Report ID, dan audit log berantai. Mulai gratis tanpa kartu kredit.",
  keywords: ["psikotes online", "platform asesmen", "IST", "Pauli", "EPPS", "CFIT", "psikogram", "rekrutmen", "asesmen klasikal"],
};

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <SiteHeader />
      <main className="relative flex-1">
        <Hero />
        <TrustBar />
        <Ecosystem />
        <Features />
        <Integrated />
        <TestCatalog />
        <Process />
        <Segments />
        <Proof />
        <Security />
        <Faq />
        <FreeTrial />
      </main>
      <SiteFooter />
    </div>
  );
}