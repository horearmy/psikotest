import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Sparkles } from "lucide-react";

const nav = [
  { href: "/assessment", label: "Assessment" },
  { href: "/professional", label: "Professional" },
  { href: "/organization", label: "Organization" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-tight">Psikotest</span>
            <span className="text-[11px] tracking-widest text-slate-500">PLATFORM</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1 text-sm md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3.5 py-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 hover:shadow-sm">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" /> Psychometric Integrity
          </span>
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/login">Masuk</Link>
          </Button>
          <Button asChild size="sm" className="rounded-full px-5 shadow">
            <Link href="/assessment">Mulai Tes</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
