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
    <div className="flex min-h-screen flex-col bg-[#fcfcf9]">
      <SiteHeader />
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <div className="flex items-center justify-between text-sm">
          <div className="font-medium">{slug} — {idx+1}/{questions.length}</div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            {timeLeft !== null && <span>⏱ {Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2,"0")}</span>}
            <span>{progress}% {saving && "· saving..."}</span>
          </div>
        </div>
        <Progress value={(idx+1)/questions.length*100} className="mt-2" />
        <Card className="mt-6">
          <CardContent className="p-6">
            <QuestionRenderer
              prompt={q.prompt}
              responseType={q.responseType}
              options={q.options}
              stimulusType={q.stimulusType}
              stimulusUrl={q.stimulusAsset?.url ?? null}
              value={answers[q.id]}
              onChange={handleChange}
            />
            <div className="mt-6 flex justify-between">
              <Button variant="outline" disabled={idx===0} onClick={()=> setIdx(i=> i-1)}>Previous</Button>
              {idx < questions.length-1 ? <Button onClick={()=> setIdx(i=> i+1)}>Next</Button> : <Button onClick={handleSubmit}>Submit</Button>}
            </div>
            <p className="mt-4 text-xs text-slate-400">Autosave tiap jawaban · progress {progress}% · navigasi FREE (konfigurabel per section) · skor dihitung server-side</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
