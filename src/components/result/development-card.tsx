import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

export function DevelopmentCard({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <Card className="rounded-2xl border-amber-100 bg-amber-50/50">
      <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold text-amber-700">AREA PENGEMBANGAN</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {items.map((s, i) => (
          <div key={i} className="flex gap-2 text-sm text-amber-900">
            <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{s}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
