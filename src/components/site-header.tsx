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
    <header className="sticky top-0 z-40 w-full border-b border-violet-200/50 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="bg-gradient-to-r from-violet-700 to-indigo-600 bg-clip-text text-[15px] font-bold tracking-tight text-transparent">Psikotest</span>
            <span className="text-[11px] tracking-widest text-violet-500">PLATFORM</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 rounded-full border border-violet-200 bg-violet-50/70 p-1 text-sm md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3.5 py-1.5 text-slate-600 transition hover:bg-white hover:text-violet-700 hover:shadow-sm">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-violet-200 bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow sm:inline-flex">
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
