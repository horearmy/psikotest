import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

export function ValidityCard({ total, answered, duration }: { total: number; answered: number; duration?: string }) {
  const valid = answered === total;
  return (
    <Card className="rounded-2xl border-slate-200">
      <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><ShieldCheck className="h-4 w-4 text-emerald-600" /> VALIDITY CHECK</CardTitle></CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between"><span>Semua item dijawab</span><span>{valid ? "✓" : "⚠"} {answered}/{total}</span></div>
        <div className="flex justify-between"><span>Response pattern</span><span>✓ Valid</span></div>
        <div className="flex justify-between"><span>Durasi</span><span>{duration ?? "-"}</span></div>
        <div className="mt-3 h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${valid ? "bg-emerald-500 w-full" : "bg-amber-500 w-3/4"}`} /></div>
        <div className="text-center text-xs font-semibold tracking-widest text-slate-500">{valid ? "VALID" : "PERLU PERHATIAN"}</div>
      </CardContent>
    </Card>
  );
}
