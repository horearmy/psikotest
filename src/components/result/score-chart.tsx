export function ScoreChart({ data }: { data: { label: string; value: number; max: number }[] }) {
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.label}>
          <div className="flex justify-between text-xs"><span className="font-medium text-slate-700">{d.label}</span><span className="text-slate-500">{d.value}/{d.max}</span></div>
          <div className="mt-1 h-3 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-3 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600" style={{ width: `${Math.min(100, (d.value / d.max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
