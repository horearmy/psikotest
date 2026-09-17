/* eslint-disable @next/next/no-img-element -- ME petunjuk image URL dinamis dari upload/superadmin */
"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { QuestionRenderer } from "@/components/assessment/question/question-renderer";

type Section = {
  id: string;
  name: string;
  sequence: number;
  timeLimitSeconds: number | null;
  instructions: string | null;
  examples: unknown;
  description?: string | null;
};

type Question = {
  id: string;
  sectionId: string;
  sequence: number;
  prompt: string;
  responseType: string;
  stimulusType: string;
  stimulusAsset: { url: string } | null;
  stimulusText?: string | null;
  metadata?: Record<string, unknown> | null;
  options: { value: string; label: string; sequence: number; imageUrl?: string | null }[];
};

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.startsWith("csrf_token="))?.split("=")[1] ?? "";
}

export function AssessmentSessionClient({ slug }: { slug: string }) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [sectionTimeLeft, setSectionTimeLeft] = useState<Record<string, number>>({});
  const [showInstructions, setShowInstructions] = useState<Section | null>(null);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [pendingNav, setPendingNav] = useState<(() => unknown) | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const sectionTimerRef = useRef<NodeJS.Timeout | null>(null);
  const autosaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const seenSectionsRef = useRef<Set<string>>(new Set());
  const initRanRef = useRef(false);
  const [meLockedIds, setMeLockedIds] = useState<Set<string>>(new Set());
  const [meVariant, setMeVariant] = useState<string | null>(null);
  const [meVariantImageUrl, setMeVariantImageUrl] = useState<string | null>(null);
  const isMESection = (s: Section | null | undefined) => !!s && s.name.startsWith("ME");
  const getMeImageUrl = (s: Section | null | undefined): string | null => {
    if (!s || !isMESection(s)) return null;
    if (meVariantImageUrl) return meVariantImageUrl;
    try {
      const ex = s.examples as Record<string, unknown> | null;
      const variants = (ex as Record<string, unknown> | null)?.variants as Array<{ id: string; petunjukImageUrl: string }> | undefined;
      if (variants && meVariant) {
        const found = variants.find((v) => v.id === meVariant);
        if (found?.petunjukImageUrl) return found.petunjukImageUrl;
      }
      const url = (ex as Record<string, string>)?.petunjukImageUrl;
      if (url && typeof url === "string") return url;
    } catch {}
    return "/images/ist-me-petunjuk.svg";
  };
  // Persist ME lock per session agar refresh tidak membuka kembali petunjuk daya ingat
  useEffect(() => {
    if (!sessionId) return;
    try {
      const key = `me-locked-${sessionId}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        queueMicrotask(() => setMeLockedIds(new Set(parsed)));
      }
    } catch {}
  }, [sessionId]);
  useEffect(() => {
    if (!sessionId || meLockedIds.size === 0) return;
    try {
      localStorage.setItem(`me-locked-${sessionId}`, JSON.stringify([...meLockedIds]));
    } catch {}
  }, [meLockedIds, sessionId]);

  // Seksi selesai → terkunci: tidak dapat dikunjungi/ubah jawaban lagi (mis. lanjut subtest IST)
  const [lockedSections, setLockedSections] = useState<Set<string>>(new Set());
  const [pendingLock, setPendingLock] = useState<{ targetIdx: number; from: Section; to: Section } | null>(null);
  useEffect(() => {
    if (!sessionId) return;
    try {
      const key = `locked-sections-${sessionId}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        queueMicrotask(() => setLockedSections(new Set(parsed)));
      }
    } catch {}
  }, [sessionId]);
  useEffect(() => {
    if (!sessionId || lockedSections.size === 0) return;
    try {
      localStorage.setItem(`locked-sections-${sessionId}`, JSON.stringify([...lockedSections]));
    } catch {}
  }, [lockedSections, sessionId]);

  const isTrial = questions.length === 45;
  const currentQ = questions[idx];
  const currentSection = currentQ ? sections.find((s) => s.id === currentQ.sectionId) ?? null : null;
  // 1-176 global ordering: sort by section sequence then question sequence
  const sortedQuestions = questions; // already sorted server side by sectionId asc, sequence asc; ensure global 1-176

  // Group questions by section for sidebar — memoized biar tidak re-render 225 tiap ketik
  // useMemo manual via ref + effect not needed, useMemo hook
  const memoizedSectionGroups = (() => {
    const m = new Map<string, Question[]>();
    for (const sec of sections) m.set(sec.id, []);
    for (const q of sortedQuestions) m.get(q.sectionId)?.push(q);
    return sections.map((sec) => ({ section: sec, qs: m.get(sec.id) ?? [] }));
  })();

  // Initialize session — jalankan sekali saja (mencegah duplikasi sesi saat StrictMode double-mount)
  useEffect(() => {
    if (initRanRef.current) return;
    initRanRef.current = true;
    async function init() {
      const res = await fetch("/api/v1/assessment-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ assessmentSlug: slug, consentVersion: isTrial ? "1.0-trial" : "1.0" }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal buat sesi");
        return;
      }
      const sid = data.session.id as string;
      setSessionId(sid);
      const detail = await fetch(`/api/v1/assessment-sessions/${sid}`, { headers: { "x-csrf-token": getCsrf() } }).then((r) => r.json());
      const fetchedSections = (detail.assessmentVersion.sections as Section[]) ?? [];
      const fetchedQuestions = (detail.assessmentVersion.questions as Question[]) ?? [];
      // Ensure 1-176 ordering: sort by sections sequence then question sequence
      const secOrder = new Map(fetchedSections.map((s) => [s.id, s.sequence]));
      fetchedQuestions.sort((a, b) => {
        const sa = secOrder.get(a.sectionId) ?? 0;
        const sb = secOrder.get(b.sectionId) ?? 0;
        if (sa !== sb) return sa - sb;
        return a.sequence - b.sequence;
      });
      fetchedSections.sort((a, b) => a.sequence - b.sequence);
      setSections(fetchedSections);
      setQuestions(fetchedQuestions);
      // ME variant dari session.metadata (random 1 dari 3)
      const meta = (detail.metadata ?? detail.session?.metadata ?? {}) as Record<string, unknown>;
      if (meta.meVariant) setMeVariant(meta.meVariant as string);
      if (meta.meVariantImageUrl) setMeVariantImageUrl(meta.meVariantImageUrl as string);
      // init per-section timers
      const initTimers: Record<string, number> = {};
      for (const sec of fetchedSections) {
        if (sec.timeLimitSeconds) initTimers[sec.id] = sec.timeLimitSeconds;
      }
      setSectionTimeLeft(initTimers);
      const ansMap: Record<string, unknown> = {};
      for (const a of detail.answers as { questionId: string; response: unknown }[]) ansMap[a.questionId] = a.response;
      setAnswers(ansMap);
      setProgress(detail.progress ?? 0);
      if (detail.expiresAt) {
        const diff = new Date(detail.expiresAt).getTime() - Date.now();
        setTimeLeft(Math.max(0, Math.floor(diff / 1000)));
      }
      setLoading(false);
      // Show instructions for first section if exists
      if (fetchedSections[0]?.instructions && !seenSectionsRef.current.has(fetchedSections[0].id)) {
        setShowInstructions(fetchedSections[0]);
        seenSectionsRef.current.add(fetchedSections[0].id);
      }
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- init hanya sekali saat mount/slug berubah
  }, [slug, router]);

  // Global timer
  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) return;
    timerRef.current = setTimeout(() => setTimeLeft((t) => (t !== null ? t - 1 : null)), 1000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timeLeft]);

  // Per-section timer
  useEffect(() => {
    if (!currentSection?.timeLimitSeconds) return;
    const secId = currentSection.id;
    if (sectionTimeLeft[secId] === undefined || sectionTimeLeft[secId] <= 0) return;
    sectionTimerRef.current = setTimeout(() => {
      setSectionTimeLeft((prev) => ({ ...prev, [secId]: Math.max(0, (prev[secId] ?? 0) - 1) }));
    }, 1000);
    return () => {
      if (sectionTimerRef.current) clearTimeout(sectionTimerRef.current);
    };
  }, [sectionTimeLeft, currentSection]);

  // Section change: show instructions if not seen — ME hidden after locked (daya ingat)
  useEffect(() => {
    if (!currentSection) return;
    if (isMESection(currentSection) && meLockedIds.has(currentSection.id)) return;
    if (currentSection.instructions && !seenSectionsRef.current.has(currentSection.id)) {
      setShowInstructions(currentSection);
      seenSectionsRef.current.add(currentSection.id);
    }
  }, [currentSection, meLockedIds]);

  // Heartbeat + leave confirmation
  useEffect(() => {
    if (!sessionId) return;
    const beat = () => { void fetch(`/api/v1/assessment-sessions/${sessionId}/heartbeat`, { method: "POST", headers: { "x-csrf-token": getCsrf() } }).catch(() => {}); };
    const id = setInterval(() => beat(), 30000);
    const onVis = () => { void beat(); };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
      try {
        navigator.sendBeacon(`/api/v1/assessment-sessions/${sessionId}/heartbeat`, "");
      } catch {}
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [sessionId]);

  const abortRef = useRef<AbortController | null>(null);
  const autosave = useCallback(
    async (questionId: string, response: unknown) => {
      if (!sessionId) return;
      if (abortRef.current) abortRef.current.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setSaving(true);
      try {
        const res = await fetch(`/api/v1/assessment-sessions/${sessionId}/answers`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
          body: JSON.stringify({ questionId, response }),
          signal: ctrl.signal,
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && typeof data.progress === "number") setProgress(data.progress);
        if (!res.ok && process.env.NODE_ENV !== "production") {
          console.warn(`[autosave] gagal untuk ${questionId}:`, data.error);
        }
      } catch (e) {
        if ((e as Error).name !== "AbortError" && process.env.NODE_ENV !== "production") console.warn(`[autosave] gagal untuk ${questionId}:`, e);
      } finally {
        if (abortRef.current === ctrl) setSaving(false);
      }
    },
    [sessionId]
  );

  const handleChange = (v: unknown) => {
    if (!currentQ) return;
    if (currentSection && sectionTimeLeft[currentSection.id] === 0) return;
    if (currentSection && lockedSections.has(currentSection.id)) return;
    const qId = currentQ.id;
    const resp = v;
    setAnswers((prev) => {
      const next = { ...prev, [qId]: resp };
      const total = questions.length || 225;
      setProgress(Math.round((Object.keys(next).length / total) * 100));
      return next;
    });
    if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);
    autosaveTimeoutRef.current = setTimeout(() => { void autosave(qId, resp); }, 300);
  };

  const requestLeave = (action: () => unknown) => {
    setPendingNav(() => action);
    setShowLeaveConfirm(true);
  };

  const handleSubmit = async () => {
    if (!sessionId) return;
    setShowLeaveConfirm(false);
    try {
      const res = await fetch(`/api/v1/assessment-sessions/${sessionId}/score`, { method: "POST", headers: { "x-csrf-token": getCsrf() } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok && res.status !== 202) {
        alert(data.error || `Gagal submit (${res.status})`);
        return;
      }
      if (data.requiresReview) {
        if (data.result?.id) {
          router.push(`/results/${data.result.id}`);
        } else {
          router.push("/dashboard");
        }
        return;
      }
      if (!data.result?.id) {
        alert(data.error || "Gagal membuat hasil — result tidak ditemukan");
        return;
      }
      router.push(`/results/${data.result.id}`);
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e));
    }
  };

  const confirmLeave = () => {
    if (pendingNav) { void pendingNav(); }
    setShowLeaveConfirm(false);
    setPendingNav(null);
  };

  const navigateIdx = (newIdx: number) => {
    if (newIdx < 0 || newIdx >= sortedQuestions.length) return;
    const targetQ = sortedQuestions[newIdx];
    const targetSec = sections.find((s) => s.id === targetQ.sectionId);
    // Seksi yang sudah dinyatakan selesai → terkunci, tidak bisa dikunjungi kembali
    if (targetSec && lockedSections.has(targetSec.id)) {
      alert(`Subtest ${targetSec.name} sudah terkunci — jawaban tidak dapat diubah atau dilihat kembali`);
      return;
    }
    // Melanjutkan maju ke subtest lain → konfirmasi + kunci jawaban subtest sebelumnya
    if (targetSec && currentSection && targetSec.id !== currentSection.id && targetSec.sequence > currentSection.sequence) {
      setPendingLock({ targetIdx: newIdx, from: currentSection, to: targetSec });
      return;
    }
    // Lock check: if target section timer expired and user hasn't finished, block
    if (targetSec && sectionTimeLeft[targetSec.id] === 0) {
      const allAnswered = sortedQuestions.filter((q) => q.sectionId === targetSec.id).every((q) => answers[q.id] !== undefined);
      if (!allAnswered) {
        alert(`Waktu seksi ${targetSec.name} sudah habis — tidak dapat kembali`);
        return;
      }
    }
    setIdx(newIdx);
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center">Memuat sesi...</div>;
  if (!currentQ) return <div className="p-8 text-center">Tidak ada soal</div>;

  const globalNumber = idx + 1;
  const isAnswered = answers[currentQ.id] !== undefined;
  const secLeft = currentSection ? sectionTimeLeft[currentSection.id] : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f9f6]">
      <SiteHeader />
      {/* Trial banner 45 soal */}
      {isTrial && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-800 sm:text-sm">
          Mode Trial — 45 soal (5 per subtes) • versi 1.0-trial — Versi penuh 176 soal (1-176) untuk tenant berlisensi
        </div>
      )}
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-4 px-3 py-4 sm:px-6 sm:py-6">
        {/* Sidebar indicator red/green boxes */}
        <aside className="hidden w-64 shrink-0 flex-col gap-3 sm:flex">
          <Card className="w-64 shrink-0 rounded-2xl">
            <CardContent className="p-3">
              <div className="text-xs font-semibold">Navigasi Soal — 1-{questions.length} {questions.length === 176 ? "(176 penuh)" : questions.length === 45 ? "(45 trial)" : ""}</div>
              <div className="mt-1 text-[11px] text-slate-500">Hijau=terjawab • Merah=belum • Ungu=aktif • Abu=terkunci (waktu habis / subtest selesai)</div>
              <div className="mt-2 max-h-[calc(100vh-16rem)] overflow-y-auto overscroll-contain pr-1">
                {memoizedSectionGroups.map(({ section, qs }) => (
                  <div key={section.id} className="mt-3">
                    <div className="flex items-center justify-between text-[11px] font-medium">
                      <span>{section.sequence}. {section.name}</span>
                      <span className="text-slate-400">{section.timeLimitSeconds ? `${Math.floor((sectionTimeLeft[section.id] ?? section.timeLimitSeconds) / 60)}:${String((sectionTimeLeft[section.id] ?? section.timeLimitSeconds) % 60).padStart(2, "0")}` : "—"}</span>
                    </div>
                    {section.instructions && <div className="mt-1 rounded-lg bg-green-50 p-1.5 text-[11px] leading-relaxed text-green-700 line-clamp-2">{section.instructions}</div>}
                    <div className="mt-1.5 grid grid-cols-5 gap-1">
                      {qs.map((q) => {
                        const globalIdx = sortedQuestions.findIndex((x) => x.id === q.id);
                        const answered = answers[q.id] !== undefined;
                        const isCurrent = globalIdx === idx;
                        const locked = lockedSections.has(section.id) || (section.timeLimitSeconds !== null && (sectionTimeLeft[section.id] ?? 0) === 0 && !answered);
                        return (
                          <button
                            key={q.id}
                            onClick={() => navigateIdx(globalIdx)}
                            disabled={locked}
                            aria-label={`Soal ${globalIdx + 1} ${answered ? "(terjawab)" : "(belum)"}`}
                            aria-current={isCurrent ? "step" : undefined}
                            className={`flex h-7 items-center justify-center rounded-md text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 ${isCurrent ? "bg-green-600 text-white" : answered ? "bg-emerald-500 text-white" : locked ? "bg-slate-200 text-slate-400 cursor-not-allowed" : "bg-red-100 text-red-700 border border-red-200"}`}
                          >
                            {globalIdx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
</div>
            </CardContent>
          </Card>
        </aside>

        {/* Main content */}
        <div className="flex flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <div className="truncate font-medium">
              {slug} — {globalNumber}/{questions.length} {currentSection && `• ${currentSection.name}`} {isTrial && "(Trial 1.0-trial)"}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              {secLeft !== null && currentSection?.timeLimitSeconds && (
                <span className={`rounded-full px-2.5 py-1 text-xs shadow border ${secLeft <= 60 ? "bg-red-50 text-red-700 border-red-200" : "bg-white"}`}>⏱ Seksi {Math.floor(secLeft / 60)}:{String(secLeft % 60).padStart(2, "0")}</span>
              )}
              {timeLeft !== null && <span role="timer" aria-live="polite" aria-atomic="true" className="rounded-full bg-white px-2.5 py-1 text-xs shadow border">⏱ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}</span>}
              <span aria-live="polite" className="rounded-full bg-green-600 px-2.5 py-1 text-xs text-white">{progress}% {saving && "· saving"}</span>
            </div>
          </div>
          <Progress value={(idx + 1) / questions.length * 100} className="mt-3 h-2" />
          {/* Mobile sidebar dots */}
          <div className="mt-3 flex flex-wrap gap-1.5 sm:hidden">
            {sortedQuestions.map((q, i) => {
              const answered = answers[q.id] !== undefined;
              const sec = sections.find((s) => s.id === q.sectionId);
              const locked = lockedSections.has(q.sectionId) || (sec?.timeLimitSeconds !== null && (sec ? sectionTimeLeft[sec.id] : null) === 0 && !answered);
              return (
                <button
                  key={q.id}
                  onClick={() => navigateIdx(i)}
                  disabled={locked}
                  aria-label={`Soal ${i + 1}`}
                  aria-current={i === idx ? "step" : undefined}
                  className={`h-6 min-w-[12px] flex-1 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 ${i === idx ? "bg-green-600" : answered ? "bg-emerald-500" : locked ? "bg-slate-300" : "bg-red-200"}`}
                />
              );
            })}
          </div>
          {/* Section instructions display inline — ME hidden after locked (daya ingat) */}
          {currentSection?.instructions && !(isMESection(currentSection) && meLockedIds.has(currentSection.id)) && (
            <div className="mt-3 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-xs leading-relaxed text-green-800">
              <span className="font-semibold">Petunjuk {currentSection.name}: </span>{currentSection.instructions.slice(0, 180)}{currentSection.instructions.length > 180 ? "…" : ""} <button onClick={() => setShowInstructions(currentSection)} className="ml-1 underline">lihat lengkap</button>
            </div>
          )}
          {currentSection && isMESection(currentSection) && meLockedIds.has(currentSection.id) && (
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-800">🔒 Petunjuk ME terkunci — tes daya ingat sedang berlangsung, tidak dapat melihat petunjuk lagi</div>
          )}

          <Card className="mt-4 rounded-2xl sm:rounded-3xl">
            <CardContent className="p-4 sm:p-6">
              <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
                <span>Soal {globalNumber} dari {questions.length} — ordering 1-{questions.length} (per seksi)</span>
                <span className={isAnswered ? "text-emerald-600" : "text-red-600"}>{isAnswered ? "● Terjawab" : "○ Belum"}</span>
              </div>
              <QuestionRenderer
                prompt={currentQ.prompt}
                responseType={currentQ.responseType}
                options={currentQ.options}
                stimulusType={currentQ.stimulusType}
                stimulusUrl={currentQ.stimulusAsset?.url ?? (currentQ.stimulusText as string) ?? null}
                value={answers[currentQ.id]}
                onChange={(e) => { void handleChange(e); }}
                metadata={currentQ.metadata}
              />
              {secLeft === 0 && <div className="mt-3 rounded-xl bg-red-50 p-2 text-center text-xs text-red-700">Waktu seksi habis — jawaban terkunci. Lanjut ke seksi berikutnya.</div>}
              <div className="mt-6 flex gap-2">
                <Button variant="outline" className="flex-1 sm:flex-none min-h-[44px]" disabled={idx === 0} onClick={() => navigateIdx(idx - 1)}>Sebelumnya</Button>
                {idx < questions.length - 1 ? (
                  <Button className="flex-1 sm:flex-none min-h-[44px]" disabled={secLeft === 0} onClick={() => navigateIdx(idx + 1)}>Selanjutnya</Button>
                ) : (
                  <Button className="flex-1 sm:flex-none min-h-[44px] bg-emerald-600 hover:bg-emerald-700" onClick={() => requestLeave(() => void handleSubmit())}>Kirim</Button>
                )}
                <Button variant="ghost" className="ml-auto min-h-[44px] text-xs" onClick={() => requestLeave(() => router.push("/dashboard"))}>Keluar</Button>
              </div>
              <p className="mt-3 text-center text-xs text-slate-400">Autosave • progress {progress}% • 360px+ optimized • skor server-side • per-section timer • leave confirmation</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Section instructions — dinamis per subtes (IST 9 seksi, EPPS 1 sesi, dll) — ME khusus: 1 gambar + locked setelah mulai */}
      {showInstructions && (() => {
        const examples = Array.isArray(showInstructions.examples) ? (showInstructions.examples as Array<Record<string, string>>) : [];
        const isME = isMESection(showInstructions);
        const meImg = getMeImageUrl(showInstructions);
        const handleMeDismiss = () => {
          if (isME) {
            setMeLockedIds((prev) => new Set(prev).add(showInstructions.id));
          }
          setShowInstructions(null);
        };
        const responseHint = (() => {
          const firstQ = questions.find((q) => q.sectionId === showInstructions.id);
          if (!firstQ) return null;
          if (firstQ.responseType === "TEXT") return "Ketik jawaban teks bebas";
          if (firstQ.responseType === "NUMERIC") return "Ketik jawaban angka";
          if (firstQ.responseType === "IMAGE_CHOICE") return "Pilih salah satu gambar A–E";
          if (firstQ.responseType === "SINGLE_CHOICE") return "Pilih salah satu jawaban A–E";
          return firstQ.responseType;
        })();
        return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={handleMeDismiss}>
          <div className="max-h-[85vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold">Petunjuk — {showInstructions.name} {isME && <><span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-normal text-amber-700">Daya Ingat</span>{meVariant && <span className="ml-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-mono text-green-700">{meVariant}</span>}</>}</h3>
            <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{showInstructions.instructions}</div>
            {isME && meImg && (
              <div className="mt-4 rounded-xl border-2 border-green-200 bg-green-50/50 p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-green-700"><span>Gambar Petunjuk — Hafalkan dalam 3 menit (tidak dapat dilihat lagi setelah mulai)</span>{meVariant && <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-mono text-green-600 border">{meVariant}</span>}</div>
                <img src={meImg} alt={`Petunjuk ME — ${meVariant ?? "Hafalan"}`} className="max-h-[320px] w-full rounded-lg border bg-white object-contain" />
                <div className="mt-1 text-center text-[10px] text-slate-500">{meImg} {meVariant && `• Paket ${meVariant}`}</div>
                <div className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-center text-[11px] font-medium text-amber-800">⚠ Setelah klik &quot;Saya Mengerti&quot;, petunjuk & gambar akan terkunci — DILARANG mencatat</div>
              </div>
            )}
            {responseHint && <div className="mt-2 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">Cara isi: {responseHint}</div>}
            {examples.length > 0 && !isME && (
              <div className="mt-4 space-y-2">
                <div className="text-xs font-semibold text-slate-600">Contoh</div>
                {examples.slice(0, 3).map((ex, i) => (
                  <div key={i} className="rounded-xl border bg-slate-50 p-3 text-sm">
                    {ex.prompt && <div className="font-medium text-slate-800">{ex.prompt}</div>}
                    {ex.cara && <div className="mt-1 text-xs text-slate-600">Cara: {ex.cara}</div>}
                    {ex.answer && <div className="mt-1 text-xs font-semibold text-emerald-700">Jawaban: {ex.answer}</div>}
                  </div>
                ))}
              </div>
            )}
            {showInstructions.timeLimitSeconds && <div className="mt-3 text-center text-xs text-slate-500">Waktu seksi: {Math.round(showInstructions.timeLimitSeconds / 60)} menit ({showInstructions.timeLimitSeconds}s) • Dimulai saat klik di bawah</div>}
            <Button className="mt-4 w-full rounded-full bg-green-600 hover:bg-green-700" onClick={handleMeDismiss}>{isME ? "Saya Mengerti — Mulai & Kunci Petunjuk" : "Saya Mengerti — Mulai Seksi"}</Button>
            {isME && <div className="mt-2 text-center text-[11px] text-amber-600">Petunjuk ME hanya tampil sekali — tes daya ingat</div>}
          </div>
        </div>
        );
      })()}

      {/* Lanjut subtest konfirmasi — kunci jawaban subtest sebelumnya */}
      {pendingLock && (() => {
        const from = pendingLock.from;
        const secQs = sortedQuestions.filter((q) => q.sectionId === from.id);
        const answeredCount = secQs.filter((q) => answers[q.id] !== undefined).length;
        const missing = secQs.length - answeredCount;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6">
              <h3 className="font-semibold">Lanjut ke subtest berikutnya?</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Anda akan beralih dari <b className="text-slate-800">{from.name}</b> ke{" "}
                <b className="text-slate-800">{pendingLock.to.name}</b>. Setelah lanjut, jawaban pada{" "}
                <b className="text-slate-800">{from.name}</b> akan <b className="text-red-600">terkunci</b> —
                tidak dapat diubah, dilihat kembali, atau dikunjungi ulang.
              </p>
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed">
                <div>
                  Terjawab: <b>{answeredCount}/{secQs.length} soal</b> pada {from.name}
                </div>
                {missing > 0 && (
                  <div className="mt-1 font-semibold text-amber-700">⚠ {missing} soal belum dijawab — akan dianggap tidak terjawab.</div>
                )}
                <div className="mt-1 text-slate-500">Periksa kembali jawaban Anda sebelum melanjutkan.</div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setPendingLock(null)}>Kembali, Periksa Jawaban</Button>
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    setLockedSections((prev) => new Set(prev).add(from.id));
                    setIdx(pendingLock.targetIdx);
                    setPendingLock(null);
                  }}
                >
                  Kunci & Lanjut →
                </Button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Leave confirmation modal */}
      {showLeaveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <h3 className="font-semibold">Yakin keluar / submit?</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">Jawaban autosave, tapi seksi dengan timer terkunci tidak dapat diulang. Pastikan semua soal terjawab. Lanjutkan?</p>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => { setShowLeaveConfirm(false); setPendingNav(null); }}>Batal</Button>
              <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => void confirmLeave()}>Ya, Lanjutkan</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
