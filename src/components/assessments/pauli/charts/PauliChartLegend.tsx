export function PauliChartLegend({ mean, trend }: { mean?: number | null; trend?: { type: string } | null }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-0.5 w-5 rounded bg-[var(--chart-performance)]" /> Performance
      </span>
      {mean != null && (
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-5 rounded bg-[var(--chart-mean)]" style={{ backgroundImage: "repeating-linear-gradient(90deg, var(--chart-mean) 0 6px, transparent 6px 10px)" }} /> Mean {mean.toFixed(1)}
        </span>
      )}
      {trend && (
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-5 rounded bg-[var(--chart-trend)]" style={{ borderTop: "1.5px dotted var(--chart-trend)" }} /> Trend {trend.type}
        </span>
      )}
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--chart-peak)]" /> Peak
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--chart-low)]" /> Lowest
      </span>
    </div>
  );
}
