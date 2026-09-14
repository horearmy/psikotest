"use client";
/* eslint-disable react-hooks/set-state-in-effect -- muat awal + tombol "Muat Ulang" memakai fetch state; konsisten pola notification-bell */

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

type ReviewTask = {
  id: string;
  status: string;
  score: number | null;
  rubric: string | null;
  createdAt: string;
  session: {
    id: string;
    assessmentVersion: { id: string; version: string; assessment: { id: string; name: string; code: string } };
  };
  question: {
    id: string;
    sequence: number;
    prompt: string;
    responseType: string;
    scoringReference: Record<string, unknown> | null;
    variant: string | null;
  };
  answer: { id: string; response: unknown; score: number | null };
};

function getCsrf() { return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? ""; }

function displayResponse(resp: unknown): string {
  if (resp == null) return "—";
  if (typeof resp === "string") return resp;
  if (typeof resp === "number") return String(resp);
  if (Array.isArray(resp)) return resp.join(", ");
  try {
    const asRecord = resp as Record<string, unknown>;
    if (asRecord && Array.isArray(asRecord.value)) return asRecord.value.join(", ");
    return asRecord?.value != null ? String(asRecord.value) : JSON.stringify(resp);
  } catch {
    return JSON.stringify(resp);
  }
}

function ReviewTaskItem({ task, onResolved }: { task: ReviewTask; onResolved: (id: string) => void }) {
  const ref = (task.question.scoringReference ?? {}) as { maxScore?: number; rubric?: string };
  const maxScore = typeof ref.maxScore === "number" && ref.maxScore > 0 ? ref.maxScore : 2;
  const [score, setScore] = useState<string>(task.answer.score != null ? String(task.answer.score) : "0");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(async () => {
    const val = Number(score);
    if (!Number.isFinite(val) || val < 0 || val > maxScore) {
      setError(`Skor harus angka 0–${maxScore}`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/admin/review-tasks/${task.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ score: val }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Gagal menyimpan review");
      onResolved(task.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [score, maxScore, task.id, onResolved]);

  return (
    <Card className="border-slate-200">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-sm">
          {task.session.assessmentVersion.assessment.name}
          <span className="ml-2 text-xs font-normal text-slate-500">v{task.session.assessmentVersion.version} · soal #{task.question.sequence}{task.question.variant ? ` (${task.question.variant})` : ""}</span>
        </CardTitle>
        <Badge variant="secondary">{task.question.responseType}</Badge>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p className="text-slate-700">{task.question.prompt}</p>
        <p className="rounded bg-slate-50 p-2 text-slate-600">
          <span className="font-medium text-slate-500">Jawaban peserta:</span> {displayResponse(task.answer.response)}
        </p>
        {ref.rubric ? (
          <p className="rounded bg-amber-50 p-2 text-xs text-amber-800"><span className="font-medium">Rubrik:</span> {ref.rubric}</p>
        ) : null}
        <div className="flex items-center gap-2 pt-1">
          <Input
            type="number"
            min={0}
            max={maxScore}
            step={1}
            value={score}
            onChange={(e) => setScore(e.target.value)}
            className="w-24"
            aria-label="Skor"
          />
          <span className="text-xs text-slate-500">/ {maxScore}</span>
          <Button size="sm" onClick={() => void submit()} disabled={busy}>{busy ? "Menyimpan…" : "Simpan Skor"}</Button>
          {error ? <span className="text-xs text-red-600">{error}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}

export function ReviewTaskList() {
  const [tasks, setTasks] = useState<ReviewTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/admin/review-tasks?status=PENDING", { headers: { "x-csrf-token": getCsrf() } });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Gagal memuat task");
      setTasks((data?.data ?? []) as ReviewTask[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const resolved = useCallback((id: string) => setTasks((prev) => prev.filter((t) => t.id !== id)), []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">Task scoring manual (TEXT/GE) menunggu review admin.</p>
        <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>{loading ? "Memuat…" : "Muat Ulang"}</Button>
      </div>
      {loading ? <p className="text-sm text-slate-500">Memuat task…</p> : null}
      {!loading && error ? <p className="text-sm text-red-600">{error}</p> : null}
      {!loading && !error && tasks.length === 0 ? <p className="text-sm text-slate-500">Tidak ada task menunggu review.</p> : null}
      {tasks.map((t) => <ReviewTaskItem key={t.id} task={t} onResolved={resolved} />)}
    </div>
  );
}