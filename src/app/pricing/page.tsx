import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const plans = [
  { name: "Free", price: "Rp 0", features: ["1 assessment sample", "Basic report"], cta: "Mulai Gratis" },
  { name: "Professional", price: "Rp 199k", features: ["Semua assessment", "PDF verifiable", "History"], cta: "Pilih Professional" },
  { name: "Organization", price: "Hubungi", features: ["Campaign + bulk", "Aggregate analytics", "Tenant isolation"], cta: "Hubungi Sales" },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <h1 className="text-3xl font-bold">Pricing</h1>
        <p className="text-sm text-slate-500">Akses assessment dikontrol via Order/Payment — status Locked/Purchase Required di detail assessment.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {plans.map((p) => (
            <Card key={p.name}><CardHeader><CardTitle>{p.name}</CardTitle><CardDescription>{p.price}</CardDescription></CardHeader><CardContent><ul className="space-y-1 text-sm text-slate-600">{p.features.map((f) => <li key={f}>• {f}</li>)}</ul><Button asChild className="mt-4 w-full"><Link href="/assessment">{p.cta}</Link></Button></CardContent></Card>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
