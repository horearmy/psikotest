export function BarChart({ data }: { data: { label: string; value: number; max: number }[] }) {
  return (
    <div className="space-y-2">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-3">
          <div className="w-24 text-xs text-slate-600">{d.label}</div>
          <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-slate-900" style={{ width: `${Math.min(100, (d.value / d.max) * 100)}%` }} />
          </div>
          <div className="w-8 text-xs font-medium">{d.value}</div>
        </div>
      ))}
    </div>
  );
}
