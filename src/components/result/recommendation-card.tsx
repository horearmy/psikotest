import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

export function RecommendationCard({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <Card className="rounded-2xl border-violet-100 bg-violet-50/50">
      <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold text-violet-700">REKOMENDASI</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {items.map((s, i) => (
          <div key={i} className="flex gap-2 text-sm text-violet-900">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
            <span>{s}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
