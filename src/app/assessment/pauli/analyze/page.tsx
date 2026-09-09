"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function PauliAnalyzePage() {
  const [periods, setPeriods] = useState<string[]>(Array(20).fill(""));
  const [nama, setNama] = useState("");
  const [jumlah, setJumlah] = useState("");
  const [salah, setSalah] = useState("0");
  const [dibbetulkan, setDibetulkan] = useState("3");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");

  async function handleAnalyze() {
    setError("");
    setLoading(true);
    const nums = periods.map((v) => Number(v));
    if (nums.some((n) => isNaN(n) || n < 0)) {
      setError("Isi 20 periode dengan angka valid");
      setLoading(false);
      return;
    }
    if (nums.length !== 20) {
      setError("Harus 20 periode");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/pauli/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          manualData: {
            periods: nums,
            nama: nama || "[tidak terbaca]",
            jumlah: jumlah ? Number(jumlah) : nums.reduce((a, b) => a + b, 0),
            salah: Number(salah),
            dibetulkan: Number(dibbetulkan),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error);
      else setResult(data.analysis as Record<string, unknown>);
    } catch {
      setError("Gagal analisis");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div className="rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-600 p-6 text-white">
        <h1 className="text-2xl font-bold">Analisis Grafik Kerja Pauli</h1>
        <p className="text-sm text-violet-100">Upload gambar/PDF atau isi 20 periode manual — prompt A-K, validasi & audit trail</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Upload (Opsional) — PDF check dilewati</CardTitle></CardHeader>
        <CardContent className="text-sm text-slate-500">Jika OCR tidak tersedia, gunakan input manual 20 periode di bawah. File yang sudah terhapus tidak dicek lagi.</CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Identitas & Ringkasan</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs">Nama<Input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama peserta" /></label>
          <label className="text-xs">Jumlah<Input value={jumlah} onChange={(e) => setJumlah(e.target.value)} placeholder="3187" /></label>
          <label className="text-xs">Salah<Input value={salah} onChange={(e) => setSalah(e.target.value)} /></label>
          <label className="text-xs">Dibetulkan<Input value={dibbetulkan} onChange={(e) => setDibetulkan(e.target.value)} /></label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Data Periode — 20 Periode (3 menit per periode)</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {periods.map((v, i) => (
              <label key={i} className="text-xs">
                P{i + 1}
                <Input value={v} onChange={(e) => { const c = [...periods]; c[i] = e.target.value; setPeriods(c); }} placeholder="0" className="mt-1 h-9 text-sm" />
              </label>
            ))}
          </div>
          <div className="mt-3 text-xs text-slate-500">Contoh demo: 133,144,155,193,146,205,198,137,174,139,205,205,158,161,152,144,135,132,136,133</div>
          <Button onClick={() => setPeriods(["133","144","155","193","146","205","198","137","174","139","205","205","158","161","152","144","135","132","136","133"])} variant="outline" size="sm" className="mt-2">Isi Contoh</Button>
        </CardContent>
      </Card>

      {error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</div>}

      <Button onClick={() => void handleAnalyze()} disabled={loading} className="w-full rounded-full">{loading ? "Menganalisis..." : "Analisis Grafik"}</Button>

      {result && (
        <Card>
          <CardHeader><CardTitle>Hasil Analisis (DRAFT — perlu review asesor)</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <pre className="overflow-auto rounded-xl bg-slate-50 p-3 text-xs">{JSON.stringify(result, null, 2)}</pre>
            <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Hasil ini merupakan interpretasi berbasis data Grafik Kerja Pauli dan perlu dipadukan dengan norma alat tes, observasi, wawancara, serta hasil asesmen lain oleh pemeriksa yang kompeten. Tingkat keyakinan: {periods.every((p) => p !== "") ? "Tinggi" : "Sedang"}</div>
            <div className="flex gap-2">
              <a href={`/assessment/pauli/report?correct=${(result as { ringkasan: { jumlah: number } }).ringkasan?.jumlah ?? 0}&attempt=${(result as { ringkasan: { jumlah: number } }).ringkasan?.jumlah ?? 0}`} className="rounded-full bg-violet-600 px-4 py-2 text-xs font-medium text-white">Lihat Laporan Pauli</a>
              <a href="/superadmin/audit" className="rounded-full border px-4 py-2 text-xs">Lihat Audit Trail</a>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
