/* eslint-disable @next/next/no-img-element -- imageUrl adalah dynamic uploaded image */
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
  imageUrl?: string;
};

const accent: Record<string, string> = {
  Intelligence: "from-violet-600 to-blue-500",
  "Mechanical Reasoning": "from-indigo-500 to-violet-500",
  Personality: "from-violet-500 to-fuchsia-500",
};

export function AssessmentCard({ slug, category, name, purpose, duration, itemCount, audience, availability, imageUrl }: AssessmentCardProps) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-3xl border-violet-100 transition hover:-translate-y-0.5 hover:shadow-lg hover:border-violet-200">
      <div className={`h-1.5 w-full bg-gradient-to-r ${accent[category] ?? "from-violet-600 to-blue-600"}`} />
      {imageUrl && <div className="h-32 w-full overflow-hidden bg-slate-50"><img src={imageUrl} alt={name} className="h-full w-full object-cover" /></div>}
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary" className="rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-2.5 py-1 text-[11px] tracking-widest text-white">{category}</Badge>
          <ArrowUpRight className="h-4 w-4 text-violet-300 transition group-hover:text-violet-600" />
        </div>
        <CardTitle className="mt-3 text-[16px] leading-tight">{name}</CardTitle>
        <CardDescription className="line-clamp-2 text-[13px] leading-relaxed">{purpose}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-0">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-2.5 py-2 text-violet-700"><Clock className="h-3.5 w-3.5" />{duration ?? "—"}</span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-2.5 py-2 text-blue-700"><FileText className="h-3.5 w-3.5" />{itemCount ?? "—"} butir</span>
          <span className="col-span-2 inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-2.5 py-2 text-violet-700"><Users className="h-3.5 w-3.5" />{audience ?? "—"}</span>
        </div>
        {availability && <div className="text-[11px] leading-relaxed text-violet-500">{availability}</div>}
        <Button asChild variant="outline" className="w-full rounded-full border-violet-200 group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:text-white group-hover:border-transparent">
          <Link href={`/assessment/${slug}`}>Lihat Asesmen</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
