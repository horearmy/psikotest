import { Badge } from "@/components/ui/badge";

export function ResultScore({ score, category, instrument }: { score: number | null; category: string | null; instrument: string }) {
  return (
    <div className="rounded-[28px] border border-violet-100 bg-white p-8 text-center shadow-sm">
      <div className="text-xs font-semibold tracking-widest text-violet-600">HASIL ASESMEN • {instrument}</div>
      <div className="mt-3 text-6xl font-bold tracking-tight sm:text-7xl">{score ?? "-"}</div>
      {category && <div className="mt-2 inline-flex rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-1 text-sm font-semibold text-white">{category}</div>}
      <div className="mt-6 h-2 rounded-full bg-slate-100">
        <div className="h-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600" style={{ width: `${score !== null ? Math.min(100, (score / 5) * 100) : 0}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-[10px] tracking-widest text-slate-400">
        <span>Very Low</span><span>Low</span><span>Average</span><span>High</span><span>Very High</span>
      </div>
    </div>
  );
}
