import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";

export function StrengthCard({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <Card className="rounded-2xl border-emerald-100 bg-emerald-50/50">
      <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold text-emerald-700">KEKUATAN</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {items.map((s, i) => (
          <div key={i} className="flex gap-2 text-sm text-emerald-900">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{s}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
