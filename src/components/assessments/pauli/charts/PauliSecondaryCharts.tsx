"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ScatterChart, Scatter, ReferenceLine } from "recharts";
import { PauliChartEmptyState } from "./PauliChartEmptyState";

function SmallLine({
  data,
  dataKey,
  stroke,
  yLabel,
  domain,
}: {
  data: unknown[];
  dataKey: string;
  stroke: string;
  yLabel: string;
  domain?: [number, number];
}) {
  if ((data as Array<Record<string, unknown>>).every((d) => d[dataKey] == null)) return <PauliChartEmptyState title="Belum ada data" />;
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data as never} margin={{ top: 8, right: 16, left: 0, bottom: 20 }}>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
          <XAxis dataKey="interval" tick={{ fontSize: 10 }} label={{ value: "Interval", position: "insideBottom", offset: -10, fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} domain={domain ?? (["auto", "auto"] as never)} label={{ value: yLabel, angle: -90, position: "insideLeft", fontSize: 10 }} />
          <Tooltip />
          <Line type="linear" dataKey={dataKey} connectNulls={false} stroke={stroke} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PauliErrorChart({ data }: { data: Array<{ interval: number; wrong: number | null }> }) {
  return (
    <div className="rounded-2xl border bg-white p-4 chart-card">
      <h4 className="text-sm font-semibold">Error Rate — Salah per Interval</h4>
      <p className="text-xs text-slate-500">X = interval · Y = wrong</p>
      <div className="mt-3">
        <SmallLine data={data as unknown[]} dataKey="wrong" stroke="var(--chart-error)" yLabel="Salah" />
      </div>
    </div>
  );
}
export function PauliCorrectionChart({ data }: { data: Array<{ interval: number; corrected: number | null }> }) {
  return (
    <div className="rounded-2xl border bg-white p-4 chart-card">
      <h4 className="text-sm font-semibold">Correction — Pembetulan</h4>
      <div className="mt-3">
        <SmallLine data={data as unknown[]} dataKey="corrected" stroke="var(--chart-correction)" yLabel="Koreksi" />
      </div>
    </div>
  );
}
export function PauliSpeedChart({ data }: { data: Array<{ interval: number; speed: number | null }> }) {
  return (
    <div className="rounded-2xl border bg-white p-4 chart-card">
      <h4 className="text-sm font-semibold">Speed</h4>
      <p className="text-xs text-slate-500">speed = pencapaian / 3</p>
      <div className="mt-3">
        <SmallLine data={data as unknown[]} dataKey="speed" stroke="var(--chart-speed)" yLabel="per menit" />
      </div>
    </div>
  );
}
export function PauliAccuracyChart({ data }: { data: Array<{ interval: number; accuracy: number | null }> }) {
  return (
    <div className="rounded-2xl border bg-white p-4 chart-card">
      <h4 className="text-sm font-semibold">Accuracy %</h4>
      <div className="mt-3">
        <SmallLine data={data as unknown[]} dataKey="accuracy" stroke="var(--chart-accuracy)" yLabel="%" domain={[0, 100]} />
      </div>
    </div>
  );
}

export function PauliDeviationChart({ distances }: { distances: Array<number | null> }) {
  const data = distances.map((v, i) => ({ point: i + 1, deviation: v }));
  if (data.every((d) => d.deviation == null)) {
    return (
      <div className="rounded-2xl border bg-white p-4">
        <h4 className="text-sm font-semibold">Deviation from Mean (16 titik)</h4>
        <PauliChartEmptyState title="Butuh 16 titik" />
      </div>
    );
  }
  return (
    <div className="rounded-2xl border bg-white p-4 chart-card">
      <h4 className="text-sm font-semibold">Deviation from Mean (16 titik)</h4>
      <div className="mt-3 h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data as never} margin={{ top: 8, right: 16, left: 0, bottom: 20 }}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
            <XAxis dataKey="point" tick={{ fontSize: 10 }} label={{ value: "Titik", position: "insideBottom", offset: -10, fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="deviation" fill="var(--chart-performance)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function PauliSpeedAccuracyMatrix({ speed, accuracy }: { speed: number | null; accuracy: number | null }) {
  const point = speed != null && accuracy != null ? [{ x: speed, y: accuracy }] : [];
  return (
    <div className="rounded-2xl border bg-white p-4 chart-card">
      <h4 className="text-sm font-semibold">Speed × Accuracy Matrix</h4>
      <p className="text-xs text-slate-500">Deskriptif — bukan diagnosis</p>
      <div className="mt-3 h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 12, right: 16, left: 8, bottom: 24 }}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
            <XAxis type="number" dataKey="x" name="Speed" tick={{ fontSize: 10 }} label={{ value: "Speed (per menit)", position: "insideBottom", offset: -12, fontSize: 10 }} domain={["auto", "auto"]} />
            <YAxis type="number" dataKey="y" name="Accuracy" tick={{ fontSize: 10 }} label={{ value: "Accuracy %", angle: -90, position: "insideLeft", fontSize: 10 }} domain={[0, 100]} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} />
            <ReferenceLine y={50} stroke="#e2e8f0" strokeDasharray="4 4" />
            <ReferenceLine x={50} stroke="#e2e8f0" strokeDasharray="4 4" />
            <Scatter data={point as never} fill="var(--chart-performance)" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-center text-xs">
        <div className="rounded-xl bg-emerald-50 p-2">High Speed + High Accuracy</div>
        <div className="rounded-xl bg-amber-50 p-2">High Speed + Low Accuracy</div>
        <div className="rounded-xl bg-teal-50 p-2">Low Speed + High Accuracy</div>
        <div className="rounded-xl bg-slate-50 p-2">Low Speed + Low Accuracy</div>
      </div>
    </div>
  );
}
