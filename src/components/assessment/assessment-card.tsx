import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, FileText, Users, ArrowUpRight } from "lucide-react";

export type AssessmentCardProps = {
  slug: string;
  category: string;
  name: string;
  purpose: string;
  duration?: string;
  itemCount?: number;
  audience?: string;
  availability?: string;
};

const accent: Record<string, string> = {
  Intelligence: "from-sky-500 to-indigo-500",
  "Mechanical Reasoning": "from-teal-500 to-emerald-500",
  Personality: "from-violet-500 to-fuchsia-500",
};

export function AssessmentCard({ slug, category, name, purpose, duration, itemCount, audience, availability }: AssessmentCardProps) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-3xl border-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className={`h-1.5 w-full bg-gradient-to-r ${accent[category] ?? "from-slate-800 to-slate-600"}`} />
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary" className="rounded-full bg-slate-900 px-2.5 py-1 text-[11px] tracking-widest text-white">{category}</Badge>
          <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:text-slate-900" />
        </div>
        <CardTitle className="mt-3 text-[16px] leading-tight">{name}</CardTitle>
        <CardDescription className="line-clamp-2 text-[13px] leading-relaxed">{purpose}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-0">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-2.5 py-2 text-slate-600"><Clock className="h-3.5 w-3.5" />{duration ?? "—"}</span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-2.5 py-2 text-slate-600"><FileText className="h-3.5 w-3.5" />{itemCount ?? "—"} butir</span>
          <span className="col-span-2 inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-2.5 py-2 text-slate-600"><Users className="h-3.5 w-3.5" />{audience ?? "—"}</span>
        </div>
        {availability && <div className="text-[11px] leading-relaxed text-slate-400">{availability}</div>}
        <Button asChild variant="outline" className="w-full rounded-full border-slate-200 group-hover:bg-slate-900 group-hover:text-white">
          <Link href={`/assessment/${slug}`}>View Assessment</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
