"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
}

export function EppsAdminClient() {
  const [status, setStatus] = useState<{ keyCount: number; keyComplete: boolean; normCount: number; normComplete: boolean; ready: boolean; version: string; scoringVersion?: string; normVersion?: string } | null>(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function fetchStatus() {
    const res = await fetch("/api/v1/superadmin/epps/scoring-status", { headers: { "x-csrf-token": getCsrf() } });
    const data = await res.json();
    setStatus(data);
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch status sekali saat mount; [] disengaja karena fetchStatus definisinya stabil
  useEffect(() => { fetchStatus(); }, []);

  async function uploadScoringKey(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true); setMsg("");
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/v1/superadmin/epps/scoring-key", { method: "POST", headers: { "x-csrf-token": getCsrf() }, body: form });
    const data = await res.json();
    setMsg(res.ok ? `Scoring key ${data.count} terupload` : data.error);
    setLoading(false);
    fetchStatus();
  }

  async function uploadNorma(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true); setMsg("");
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/v1/superadmin/epps/norma", { method: "POST", headers: { "x-csrf-token": getCsrf() }, body: form });
    const data = await res.json();
    setMsg(res.ok ? `Norma ${data.count} terupload` : data.error);
    setLoading(false);
    fetchStatus();
  }

  function downloadTemplateScoring() {
    const sample: Record<string, { A: string; B: string }> = {};
    for (let i = 1; i <= 5; i++) sample[String(i)] = { A: "ACH", B: "DEF" };
    const blob = new Blob([JSON.stringify(sample, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "epps-scoring-key-225-template.json"; a.click(); URL.revokeObjectURL(url);
  }
  function downloadTemplateNorma() {
    const csv = "population,rawScore,percentile\nACH,0,1\nACH,14,50\nACH,28,99\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "epps-norma-template.csv"; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <Card className={status?.ready ? "border-emerald-200 bg-emerald-50/50" : "border-amber-200 bg-amber-50/50"}>
        <CardHeader><CardTitle className="text-sm">Status Scoring Key & Norma — {status?.version ?? "-"}</CardTitle></CardHeader>
        <CardContent className="grid gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-3">
            <div className="font-semibold">Scoring Key 225</div>
            <div className={status?.keyComplete ? "text-emerald-600" : "text-amber-600"}>{status ? `${status.keyCount}/225 ${status.keyComplete ? "✓ Lengkap" : "○ Belum"}` : "Memuat..."}</div>
            <div className="text-[11px] text-slate-500">Version: {status?.scoringVersion ?? "pending"}</div>
          </div>
          <div className="rounded-xl border bg-white p-3">
            <div className="font-semibold">Norma</div>
            <div className={status?.normComplete ? "text-emerald-600" : "text-amber-600"}>{status ? `${status.normCount} baris ${status.normComplete ? "✓" : "○ Belum"}` : "Memuat..."}</div>
            <div className="text-[11px] text-slate-500">Version: {status?.normVersion ?? "pending"}</div>
          </div>
          <div className="rounded-xl border bg-white p-3">
            <div className="font-semibold">Siap Produksi</div>
            <div className={status?.ready ? "text-emerald-600" : "text-red-600"}>{status?.ready ? "✓ Ya" : "✗ Belum"}</div>
            <div className="text-[11px] text-slate-500">Perlu 225 + norma 75+ baris</div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Upload Scoring Key JSON 225</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div className="rounded-xl bg-green-50 p-2 text-[11px] text-green-700">Format: {"{ \"1\": {\"A\":\"ACH\",\"B\":\"DEF\"}, ... \"225\": {\"A\":\"...\",\"B\":\"...\"} }"} — 15 skala ACH/DEF/ORD/EXH/AUT/AFF/INT/SUC/DOM/ABA/NUR/CHG/END/HET/AGG</div>
            <input type="file" accept=".json" onChange={(e) => { void uploadScoringKey(e); }} disabled={loading} className="w-full rounded-xl border p-2 text-xs" />
            <Button size="sm" variant="outline" onClick={() => void downloadTemplateScoring()} className="w-full rounded-full">Download Template JSON (5 contoh)</Button>
            <Button size="sm" variant="outline" onClick={() => void (async () => {
              const res = await fetch("/api/v1/superadmin/epps/scoring-key", { headers: { "x-csrf-token": getCsrf() } });
              const data = await res.json();
              const blob = new Blob([JSON.stringify(data.scoringKey ?? {}, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a"); a.href = url; a.download = "epps-scoring-key-current.json"; a.click(); URL.revokeObjectURL(url);
            })()} className="w-full rounded-full">Download Current Key</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Upload Norma Excel</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div className="rounded-xl bg-teal-50 p-2 text-[11px] text-teal-700">Excel header: population | rawScore | percentile — 15 skala × raw 0-28 → 5 kategori (≥95,90-94,16-89,5-15,≤4)</div>
            <input type="file" accept=".xlsx,.xls,.csv" onChange={(e) => { void uploadNorma(e); }} disabled={loading} className="w-full rounded-xl border p-2 text-xs" />
            <Button size="sm" variant="outline" onClick={() => void downloadTemplateNorma()} className="w-full rounded-full">Download Template CSV</Button>
            <div className="text-[11px] text-slate-500">Atau upload JSON {"{ rows: [{population, rawScore, percentile}] }"} via API</div>
          </CardContent>
        </Card>
      </div>

      {msg && <div className="rounded-xl border bg-white p-3 text-xs text-slate-600">{msg}</div>}
      <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-700">Setelah upload 225 + norma, grafik EPPS akan tampil persentil (bukan raw 0 pending). PDF 7 halaman siap di <code>/api/v1/results/[id]/export?format=pdf</code></div>
    </div>
  );
}
