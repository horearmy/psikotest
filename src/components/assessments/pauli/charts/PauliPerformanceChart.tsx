"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ReferenceDot, ResponsiveContainer } from "recharts";
import { PauliChartTooltip } from "./PauliChartTooltip";
import { PauliChartLegend } from "./PauliChartLegend";
import { PauliChartEmptyState, PauliChartPartialBanner, PauliChartMismatchBanner } from "./PauliChartEmptyState";
import type { PauliChartViewModel } from "@/lib/assessment/pauli/chart-adapter";

export function PauliPerformanceChart({
  vm,
  sourceTotal,
  calculated,
  diff,
}: {
  vm: PauliChartViewModel;
  sourceTotal?: number | null;
  calculated?: number;
  diff?: number | null;
}) {
  if (vm.performance.every((p) => p.value == null)) {
    return <PauliChartEmptyState />;
  }

  const isPartial = vm.dataStatus.missingIntervals > 0 && vm.dataStatus.missingIntervals < vm.dataStatus.expectedIntervals;
  const isMismatch = vm.validation === "MISMATCH";

  const data = vm.performance.map((p) => ({
    interval: p.interval,
    value: p.value,
    wrong: p.wrong,
    corrected: p.corrected,
    timeLabel: p.timeLabel,
  }));

  const yDomain: [number, number] = vm.yDomain;

  // Trend as segment for ReferenceLine
  const trendSegment = vm.trend ? [{ x: 1, y: vm.trend.start }, { x: 20, y: vm.trend.end }] as unknown as { x: number; y: number }[] : null;

  return (
    <section id="pauli-performance-chart" aria-label="Grafik performa Tes Pauli" className="chart-card rounded-2xl border bg-white p-3 sm:p-4 print:break-inside-avoid">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Performance Curve — X: Interval · Y: Pencapaian</h3>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold text-white ${vm.validation === "VALID" ? "bg-emerald-600" : vm.validation === "INCOMPLETE" ? "bg-amber-500" : vm.validation === "MISMATCH" ? "bg-red-600" : "bg-slate-400"}`}
        >
          {vm.validation === "VALID" ? "● Data Valid" : vm.validation === "INCOMPLETE" ? "● Data Parsial" : vm.validation === "MISMATCH" ? "● Perlu Verifikasi" : `● ${vm.validation}`}
        </span>
      </div>

      {isPartial && <PauliChartPartialBanner available={vm.dataStatus.availableIntervals} expected={vm.dataStatus.expectedIntervals} />}
      {isMismatch && sourceTotal != null && calculated != null && diff != null && (
        <div className="mt-2">
          <PauliChartMismatchBanner sourceTotal={sourceTotal} calculated={calculated} diff={diff} />
        </div>
      )}

      <div className="mt-3">
        <div className="h-[420px] w-full sm:h-[440px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 24, right: 32, left: 8, bottom: 40 }}>
              <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
              <XAxis
                dataKey="interval"
                tick={{ fontSize: 11 }}
                interval={0}
                label={{ value: "Interval (3 menit)", position: "insideBottom", offset: -18, style: { fontSize: 11, fill: "#64748b" } }}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                domain={yDomain}
                label={{ value: "Pencapaian", angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#64748b" } }}
              />
              <Tooltip content={<PauliChartTooltip mean={vm.mean} peakPositions={vm.peak?.positions ?? []} lowestPositions={vm.lowest?.positions ?? []} />} />

              {vm.mean != null && (
                <ReferenceLine y={vm.mean} stroke="var(--chart-mean)" strokeDasharray="6 4" strokeWidth={1.2} label={{ value: `Mean ${vm.mean.toFixed(1)}`, position: "right", fontSize: 11, fill: "var(--chart-mean)" }} />
              )}

              <Line type="linear" dataKey="value" connectNulls={false} stroke="var(--chart-performance)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: "var(--chart-performance)", stroke: "white", strokeWidth: 1.5 }} />

              {trendSegment && <ReferenceLine segment={trendSegment as never} stroke="var(--chart-trend)" strokeDasharray="5 5" strokeWidth={1.6} />}

              {vm.peak &&
                vm.peak.positions.map((pos) => (
                  <ReferenceDot key={`peak-${pos}`} x={pos} y={vm.peak!.value} r={6} fill="var(--chart-peak)" stroke="white" strokeWidth={1.5} />
                ))}
              {vm.lowest &&
                vm.lowest.positions.map((pos) => (
                  <ReferenceDot key={`low-${pos}`} x={pos} y={vm.lowest!.value} r={5} fill="var(--chart-low)" stroke="white" strokeWidth={1.5} />
                ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 flex flex-wrap justify-between gap-2 border-t pt-2 text-[10px] text-slate-500">
          <span className="font-medium">FASE AWAL 1–5</span>
          <span className="font-medium">FASE TENGAH 6–15</span>
          <span className="font-medium">FASE AKHIR 16–20</span>
        </div>

        <div className="mt-3 chart-toolbar">
          <PauliChartLegend mean={vm.mean} trend={vm.trend} />
        </div>

        <p className="sr-only">
          Grafik menunjukkan {vm.dataStatus.availableIntervals} dari {vm.dataStatus.expectedIntervals} interval. Performa tertinggi {vm.peak?.value ?? "-"} pada interval {vm.peak?.positions.join(", ") ?? "-"} . Performa terendah {vm.lowest?.value ?? "-"} pada interval {vm.lowest?.positions.join(", ") ?? "-"} .
        </p>
      </div>
    </section>
  );
}
