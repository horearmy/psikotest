export function PauliChartEmptyState({ title = "No chart data" }: { title?: string }) {
  return (
    <div className="flex h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed bg-slate-50/60 p-6 text-center">
      <div className="text-sm font-semibold text-slate-500">{title}</div>
      <div className="mt-1 text-xs text-slate-400">Data performa belum tersedia. Grafik akan muncul setelah scoring.</div>
    </div>
  );
}
export function PauliChartPartialBanner({ available, expected }: { available: number; expected: number }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
      ⚠ Data belum lengkap — {available} dari {expected} interval tersedia. Grafik menampilkan data yang tersedia tanpa garis palsu.
    </div>
  );
}
export function PauliChartMismatchBanner({ sourceTotal, calculated, diff }: { sourceTotal: number; calculated: number; diff: number }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
      ⚠ Perlu verifikasi — Total sumber: {sourceTotal.toLocaleString("id-ID")} · Total interval: {calculated.toLocaleString("id-ID")} · Selisih: {diff.toLocaleString("id-ID")}
    </div>
  );
}
