"use client";

export function PauliChartExport({ filenamePrefix = "PAULI", targetId = "pauli-performance-chart" }: { filenamePrefix?: string; targetId?: string }) {
  function exportSvg() {
    const svg = (document.getElementById(targetId)?.querySelector("svg") ?? document.querySelector(".chart-card svg")) as SVGElement | null;
    if (!svg) {
      alert("SVG tidak ditemukan — pastikan grafik telah dimuat");
      return;
    }
    const clone = svg.cloneNode(true) as SVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const blob = new Blob([clone.outerHTML], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filenamePrefix}-performance-curve.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="chart-toolbar flex gap-2">
      <button onClick={exportSvg} className="rounded-full border bg-white px-3 py-1.5 text-xs hover:bg-slate-50">
        Export SVG
      </button>
      <button onClick={() => window.print()} className="rounded-full border bg-white px-3 py-1.5 text-xs hover:bg-slate-50">
        Print
      </button>
    </div>
  );
}
