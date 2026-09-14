"use client";
/* eslint-disable react-hooks/set-state-in-effect -- muat awal status kunci via fetch; konsisten pola notification-bell */

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type VersionStatus = {
  id: string;
  version: string;
  status: string;
  total: number;
  withKey: number;
  missing: number;
};

function getCsrf() { return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? ""; }

export function AnswerKeyClient({ assessmentId }: { assessmentId: string }) {
  const [versions, setVersions] = useState<VersionStatus[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [versionId, setVersionId] = useState<string>("");
  const [raw, setRaw] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/answer-key?assessmentId=${assessmentId}`, { headers: { "x-csrf-token": getCsrf() } });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Gagal memuat status");
      const list = (data?.data ?? []) as VersionStatus[];
      setVersions(list);
      const draft = list.find((v) => v.status !== "PUBLISHED") ?? list[0];
      if (draft) setVersionId(draft.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoaded(true);
    }
  }, [assessmentId]);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = useCallback(async () => {
    const version = versions.find((v) => v.id === versionId);
    if (!version) { setError("Pilih versi draft"); return; }
    const entries = raw
      .split("\n")
      .map((line) => line.trim())
      .filter((l) => l && !l.startsWith("#"))
      .map((line) => {
        const parts = line.split(/[;,\t]/).map((p) => p.trim());
        const seq = Number(parts[0]);
        const correctValue = (parts[1] ?? "").toLowerCase();
        return { sequence: Number.isFinite(seq) ? seq : undefined, correctValue };
      })
      .filter((e) => e.sequence != null && e.correctValue);
    if (entries.length === 0) { setError("Format: setiap baris `nomor_soal;kunci` (mis. 1;b)"); return; }
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/v1/admin/answer-key", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ assessmentId, versionId, bySequence: entries }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Gagal import kunci");
      setResult(`Kunci tersimpan: ${data.applied} soal.${data.skipped?.length ? ` Skip: ${JSON.stringify(data.skipped)}` : ""}`);
      setRaw("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [assessmentId, versionId, raw, versions, load]);

  const totalMissing = versions.reduce((a, v) => (v.status !== "PUBLISHED" ? a + v.missing : a), 0);

  return (
    <Card className="rounded-2xl border-green-100 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-sm">
          Kunci Jawaban (Import)
          <Badge variant={totalMissing === 0 ? "default" : "outline"}>{totalMissing} soal belum berkunci (draft)</Badge>
        </CardTitle>
        <Button size="sm" variant="outline" onClick={() => void load()}>{loaded ? "Muat Ulang" : "Memuat…"}</Button>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {!loaded ? <p className="text-slate-500">Memuat status…</p> : null}
        {loaded && error ? <p className="text-red-600">{error}</p> : null}
        {loaded && !error && versions.length === 0 ? <p className="text-slate-500">Belum ada versi.</p> : null}
        {versions.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            <label className="flex items-center gap-1 text-xs text-slate-600">
              Versi draft:
              <select
                value={versionId}
                onChange={(e) => setVersionId(e.target.value)}
                className="rounded-lg border px-2 py-1 text-sm"
                aria-label="Versi draft untuk kunci"
              >
                {versions.filter((v) => v.status !== "PUBLISHED").map((v) => (
                  <option key={v.id} value={v.id}>{v.version} ({v.withKey}/{v.total} berisi kunci)</option>
                ))}
              </select>
            </label>
          </div>
        ) : null}
        <div>
          <p className="text-xs text-slate-500">Tempel kunci jawaban, satu per baris: <code className="rounded bg-slate-100 px-1">nomor_soal;kunci</code> (mis. <code className="rounded bg-slate-100 px-1">1;b</code>). Dibaca dari draft (belum PUBLISHED).</p>
          <textarea
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            rows={6}
            placeholder={"1;c\n2;a\n15;b"}
            className="mt-1 w-full rounded-lg border bg-white px-3 py-2 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-green-200"
            aria-label="Daftar kunci jawaban"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={() => void submit()} disabled={busy || !versionId}>{busy ? "Menyimpan…" : "Simpan Kunci"}</Button>
          {result ? <span className="text-xs text-emerald-700">{result}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}