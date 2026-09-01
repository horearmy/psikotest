import Link from "next/link";
import { Shield, Award, Lock } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-slate-50 px-3 py-1.5"><Shield className="h-3.5 w-3.5" /> Deterministic scoring</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-slate-50 px-3 py-1.5"><Lock className="h-3.5 w-3.5" /> Tenant isolation</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-slate-50 px-3 py-1.5"><Award className="h-3.5 w-3.5" /> Professional review</span>
        </div>
        <div className="mt-8 grid gap-8 sm:grid-cols-4">
          <div>
            <div className="font-semibold">Psikotest</div>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">Platform asesmen psikologi terpercaya — Psychometric Integrity &gt; Visual Polish &gt; Feature Quantity. Engine terpisah dari konten.</p>
          </div>
          <div>
            <div className="text-sm font-medium">Assessment</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link href="/assessment" className="hover:text-slate-900">Katalog</Link></li>
              <li><Link href="/assessment/category/intelligence" className="hover:text-slate-900">Intelligence</Link></li>
              <li><Link href="/assessment/category/personality" className="hover:text-slate-900">Personality</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-medium">Platform</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link href="/professional" className="hover:text-slate-900">Professional</Link></li>
              <li><Link href="/organization" className="hover:text-slate-900">Organization</Link></li>
              <li><Link href="/pricing" className="hover:text-slate-900">Pricing</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-medium">Legal</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link href="/privacy" className="hover:text-slate-900">Privacy</Link></li>
              <li><Link href="/terms" className="hover:text-slate-900">Terms</Link></li>
              <li><Link href="/faq" className="hover:text-slate-900">FAQ</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Psikotest. Hasil asesmen bukan diagnosis klinis.</span>
          <span>WCAG 2.2 AA · Mobile-first · Audit log</span>
        </div>
      </div>
    </footer>
  );
}
