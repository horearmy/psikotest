"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function PricingCta({
  plan,
  href,
  cta,
  popular,
  name,
  isLoggedIn,
}: {
  plan: "FREE" | "PRO" | "ENTERPRISE";
  href: string;
  cta: string;
  popular: boolean;
  name: string;
  isLoggedIn: boolean;
}) {
  const router = useRouter();

  function handleClick(e: React.MouseEvent) {
    if (plan === "ENTERPRISE") return; // biarkan ke /organization
    if (isLoggedIn) {
      e.preventDefault();
      // Sudah login → langsung ke checkout (tidak ke register, tidak looping login)
      if (plan === "FREE") router.push("/dashboard");
      else router.push(`/dashboard/billing/checkout?plan=${plan}`);
    }
    // Jika belum login, biarkan href default ke /register?plan=PRO
  }

  // Tentukan href yang benar untuk Link
  const targetHref = isLoggedIn
    ? plan === "FREE"
      ? "/dashboard"
      : plan === "ENTERPRISE"
        ? "/organization"
        : `/dashboard/billing/checkout?plan=${plan}`
    : href;

  const isFreePlan = plan === "FREE";

  return (
    <div className="w-full">
      <Button
        asChild
        className={`mt-6 w-full rounded-full ${popular ? "bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200" : name === "Organisasi" ? "bg-slate-900 hover:bg-slate-800" : "bg-white border border-green-200 text-green-700 hover:bg-green-50"}`}
      >
        <Link href={targetHref} onClick={handleClick}>
          {isLoggedIn && plan !== "FREE" && plan !== "ENTERPRISE" ? "Bayar Sekarang →" : cta} {popular && !isLoggedIn ? "→" : ""}
        </Link>
      </Button>
      {isFreePlan && <div className="mt-2 text-center text-[11px] text-slate-500">Tidak perlu kartu kredit • Auto 45 soal</div>}
      {isLoggedIn && plan !== "FREE" && <div className="mt-1 text-center text-[11px] text-green-600">Sudah login — langsung ke pembayaran, tanpa daftar ulang</div>}
    </div>
  );
}
