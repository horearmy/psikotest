"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { QuestionRenderer } from "@/components/assessment/question/question-renderer";

type Question = {
  id: string;
  sequence: number;
  prompt: string;
  responseType: string;
  stimulusType: string;
  stimulusAsset: { url: string } | null;
  options: { value: string; label: string; sequence: number }[];
};

export function AssessmentSessionClient({ slug }: { slug: string }) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    async function init() {
      const res = await fetch("/api/v1/assessment-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ assessmentSlug: slug, consentVersion: "1.0" }),
      });
      if (res.status === 401) { router.push("/login"); return; }
      const data = await res.json();
      if (!res.ok) { alert(data.error || "Gagal buat sesi"); return; }
      const sid = data.session.id as string;
      setSessionId(sid);
      const detail = await fetch(`/api/v1/assessment-sessions/${sid}`, { headers: { "x-csrf-token": getCsrf() } }).then(r=>r.json());
      setQuestions(detail.assessmentVersion.questions as Question[]);
      const ansMap: Record<string, unknown> = {};
      for (const a of detail.answers as { questionId: string; response: unknown }[]) ansMap[a.questionId] = a.response;
      setAnswers(ansMap);
      setProgress(detail.progress ?? 0);
      if (detail.expiresAt) {
        const diff = new Date(detail.expiresAt).getTime() - Date.now();
        setTimeLeft(Math.max(0, Math.floor(diff/1000)));
      }
      setLoading(false);
    }
    init();
  }, [slug, router]);

  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) return;
    timerRef.current = setTimeout(()=> setTimeLeft(t=> t!==null ? t-1 : null), 1000);
    return ()=> { if(timerRef.current) clearTimeout(timerRef.current); };
  }, [timeLeft]);

  // Heartbeat 30s + visibility + beforeunload (P1)
  useEffect(() => {
    if (!sessionId) return;
    const beat = () => fetch(`/api/v1/assessment-sessions/${sessionId}/heartbeat`, { method: "POST", headers: { "x-csrf-token": getCsrf() } }).catch(()=>{});
    const id = setInterval(beat, 30000);
    const onVis = () => { if (document.visibilityState === "visible") beat(); };
    const onBeforeUnload = () => { try { navigator.sendBeacon(`/api/v1/assessment-sessions/${sessionId}/heartbeat`, ""); } catch {} };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVis); window.removeEventListener("beforeunload", onBeforeUnload); };
  }, [sessionId]);

  const q = questions[idx];
  function getCsrf(){ return document.cookie.split("; ").find(s=>s.startsWith("csrf_token="))?.split("=")[1] ?? ""; }

  const autosave = useCallback(async (questionId: string, response: unknown) => {
    if (!sessionId) return;
    setSaving(true);
    const res = await fetch(`/api/v1/assessment-sessions/${sessionId}/answers`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
      body: JSON.stringify({ questionId, response }),
    });
    const data = await res.json();
    if (res.ok) setProgress(data.progress);
    setSaving(false);
  }, [sessionId]);

  const handleChange = (v: unknown) => {
    if (!q) return;
    setAnswers(prev => ({ ...prev, [q.id]: v }));
    autosave(q.id, v);
  };

  const handleSubmit = async () => {
    if (!sessionId) return;
    if (!confirm("Yakin submit? Jawaban akan dinilai server-side dan tidak dapat diubah.")) return;
    const res = await fetch(`/api/v1/assessment-sessions/${sessionId}/score`, { method: "POST", headers: { "x-csrf-token": getCsrf() } });
    const data = await res.json();
    if (!res.ok) { alert(data.error); return; }
    router.push(`/results/${data.result.id}`);
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center">Loading session...</div>;
  if (!q) return <div className="p-8 text-center">Tidak ada soal</div>;

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f7ff]">
      <SiteHeader />
      <div className="mx-auto w-full max-w-3xl flex-1 px-3 py-4 sm:px-6 sm:py-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="truncate font-medium">{slug} — {idx+1}/{questions.length}</div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            {timeLeft !== null && <span role="timer" aria-live="polite" aria-atomic="true" className="rounded-full bg-white px-2.5 py-1 text-xs shadow border">⏱ {Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2,"0")}</span>}
            <span aria-live="polite" className="rounded-full bg-violet-600 px-2.5 py-1 text-xs text-white">{progress}% {saving && "· saving"}</span>
          </div>
        </div>
        <Progress value={(idx+1)/questions.length*100} className="mt-3 h-2" />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {questions.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)} aria-label={`Soal ${i + 1} ${answers[questions[i].id] !== undefined ? "(terjawab)" : "(belum)"}`} aria-current={i === idx ? "step" : undefined} className={`h-6 min-w-[12px] flex-1 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${i === idx ? "bg-violet-600" : answers[questions[i].id] !== undefined ? "bg-emerald-500" : "bg-slate-200"}`} />
          ))}
        </div>
        <Card className="mt-4 rounded-2xl sm:rounded-3xl">
          <CardContent className="p-4 sm:p-6">
            <QuestionRenderer
              prompt={q.prompt}
              responseType={q.responseType}
              options={q.options}
              stimulusType={q.stimulusType}
              stimulusUrl={q.stimulusAsset?.url ?? null}
              value={answers[q.id]}
              onChange={handleChange}
            />
            <div className="mt-6 flex gap-2">
              <Button variant="outline" className="flex-1 sm:flex-none min-h-[44px]" disabled={idx===0} onClick={()=> setIdx(i=> i-1)}>Previous</Button>
              {idx < questions.length-1 ? <Button className="flex-1 sm:flex-none min-h-[44px]" onClick={()=> setIdx(i=> i+1)}>Next</Button> : <Button className="flex-1 sm:flex-none min-h-[44px] bg-emerald-600 hover:bg-emerald-700" onClick={handleSubmit}>Submit</Button>}
            </div>
            <p className="mt-3 text-center text-xs text-slate-400">Autosave • progress {progress}% • 360px+ optimized • skor server-side</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
