"use client";

type TooltipProps = {
  active?: boolean;
  payload?: Array<{ payload: { interval: number; value: number | null; wrong?: number | null; corrected?: number | null; timeLabel?: string }; value?: number }>;
  label?: number;
  mean?: number | null;
  peakPositions?: number[];
  lowestPositions?: number[];
};

export function PauliChartTooltip({ active, payload, mean, peakPositions = [], lowestPositions = [] }: TooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  const isPeak = peakPositions.includes(d.interval);
  const isLow = lowestPositions.includes(d.interval);
  const delta = d.value != null && mean != null ? d.value - mean : null;
  return (
    <div className="rounded-2xl border bg-white px-3 py-2.5 text-xs shadow-xl">
      <div className="font-semibold text-slate-900">Interval {d.interval}</div>
      <div className="text-[11px] text-slate-500">{d.timeLabel ?? `${(d.interval - 1) * 3}:00–${d.interval * 3}:00`}</div>
      <div className="mt-2 space-y-0.5">
        <div className="flex justify-between gap-4">
          <span className="text-slate-500">Prestasi</span>
          <span className="font-semibold">{d.value ?? "—"}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-500">Mean</span>
          <span>{mean != null ? mean.toFixed(1) : "—"}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-500">Δ Mean</span>
          <span className={delta != null && delta > 0 ? "text-emerald-600" : delta != null && delta < 0 ? "text-red-600" : ""}>
            {delta != null ? `${delta > 0 ? "+" : ""}${delta.toFixed(1)}` : "—"}
          </span>
        </div>
        {(d.wrong != null || d.corrected != null) && (
          <>
            {d.wrong != null && (
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Salah</span>
                <span>{d.wrong}</span>
              </div>
            )}
            {d.corrected != null && (
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Pembetulan</span>
                <span>{d.corrected}</span>
              </div>
            )}
          </>
        )}
        {(isPeak || isLow) && (
          <div className={`mt-1 rounded-full px-2 py-0.5 text-center text-[11px] font-semibold ${isPeak ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
            {isPeak ? "Puncak" : "Terendah"}
          </div>
        )}
      </div>
    </div>
  );
}
