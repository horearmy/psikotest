"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getIntervalNumber } from "@/lib/assessment/pauli/config";

function op(a: number, b: number) {
  return (a + b) % 10;
}

type IntervalAgg = { intervalNumber: number; attempt: number; correct: number; incorrect: number; corrected: number };

export default function PauliSessionPage() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [seconds, setSeconds] = useState(3600);
  const [authChecked, setAuthChecked] = useState(false);
  const totalDuration = isDemo ? 900 : 3600;
  const totalIntervals = isDemo ? 5 : 20;
  const [a, setA] = useState(4);
  const [b, setB] = useState(8);
  const [answer, setAnswer] = useState("");
  const [stats, setStats] = useState({ attempt: 0, correct: 0, incorrect: 0, corrections: 0 });
  const [agg, setAgg] = useState<Record<number, IntervalAgg>>({});
  const elapsedRef = useRef(0);
  const statsRef = useRef(stats);
  const aggRef = useRef(agg);

  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);
  useEffect(() => {
    aggRef.current = agg;
  }, [agg]);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.user) {
          router.replace("/login");
          return;
        }
        if (d?.user?.username === "demo") {
          setIsDemo(true);
          setSeconds(900);
        }
        setAuthChecked(true);
      })
      .catch(() => {
        router.replace("/login");
      });
  }, [router]);

  const elapsed = useMemo(() => totalDuration - seconds, [seconds, totalDuration]);
  const intervalNumber = useMemo(() => (isDemo ? 1 : getIntervalNumber(elapsed)), [elapsed, isDemo]);

  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);

  // Timer — Sec 3.3: 60 menit tepat, tidak ada interval 21
  useEffect(() => {
    if (!started || seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [started, seconds]);

  // Auto-complete at 3600s
  useEffect(() => {
    if (started && seconds === 0) {
      // auto navigate handled by user action; keep status COMPLETED
    }
  }, [started, seconds]);

  const nextOp = useCallback(() => {
    const na = Math.floor(Math.random() * 9) + 1;
    const nb = Math.floor(Math.random() * 9) + 1;
    setA(na);
    setB(nb);
    setAnswer("");
  }, []);

  const handleSubmit = useCallback(
    (d: string) => {
      if (d === "⌫") {
        if (answer.length > 0) {
          setStats((s) => ({ ...s, corrections: s.corrections + 1 }));
          // track corrected per current interval
          const curInterval = getIntervalNumber(elapsedRef.current);
          setAgg((prev) => {
            const cur = prev[curInterval] ?? { intervalNumber: curInterval, attempt: 0, correct: 0, incorrect: 0, corrected: 0 };
            return { ...prev, [curInterval]: { ...cur, corrected: cur.corrected + 1 } };
          });
        }
        setAnswer((s) => s.slice(0, -1));
        return;
      }
      if (answer.length >= 1) return;
      const isCorrect = d === String(op(a, b));
      const curInterval = getIntervalNumber(elapsedRef.current);
      // defer stats update to ensure interval correctness, but batch synchronously
      setStats((s) => ({
        attempt: s.attempt + 1,
        correct: s.correct + (isCorrect ? 1 : 0),
        incorrect: s.incorrect + (isCorrect ? 0 : 1),
        corrections: s.corrections,
      }));
      setAgg((prev) => {
        const cur = prev[curInterval] ?? { intervalNumber: curInterval, attempt: 0, correct: 0, incorrect: 0, corrected: 0 };
        return {
          ...prev,
          [curInterval]: {
            intervalNumber: curInterval,
            attempt: cur.attempt + 1,
            correct: cur.correct + (isCorrect ? 1 : 0),
            incorrect: cur.incorrect + (isCorrect ? 0 : 1),
            corrected: cur.corrected,
          },
        };
      });
      // visual delay then next
      setAnswer(d);
      setTimeout(() => nextOp(), 120);
    },
    [answer, a, b, nextOp]
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!started) return;
      if (e.key >= "0" && e.key <= "9") handleSubmit(e.key);
      if (e.key === "Backspace") handleSubmit("⌫");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started, handleSubmit]);

  const hh = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  const buildIntervalsParam = useCallback(() => {
    // Build 20-entry array: per interval performance = correct additions, plus wrong/corrected
    const arr: Array<{ intervalNumber: number; performance: number | null; wrong: number | null; corrected: number | null }> = [];
    for (let n = 1; n <= 20; n++) {
      const rec = aggRef.current[n];
      if (rec) {
        // performance = attempt (total penjumlahan) — spec prestasi = total output per 3 menit
        // wrong = incorrect, corrected = corrected count
        arr.push({ intervalNumber: n, performance: rec.attempt, wrong: rec.incorrect, corrected: rec.corrected });
      } else {
        arr.push({ intervalNumber: n, performance: null, wrong: null, corrected: null });
      }
    }
    return encodeURIComponent(JSON.stringify(arr));
  }, []);

  const goReport = useCallback(() => {
    const param = buildIntervalsParam();
    // Persist hanya untuk user terdaftar (bukan demo) — demo 15′ tanpa DB, ringan untuk 100k
    if (!isDemo) {
      try {
        const periods = Array.from({ length: 20 }, (_, i) => aggRef.current[i + 1]?.attempt ?? 0);
        const wrongPerInterval = Array.from({ length: 20 }, (_, i) => aggRef.current[i + 1]?.incorrect ?? 0);
        const correctedPerInterval = Array.from({ length: 20 }, (_, i) => aggRef.current[i + 1]?.corrected ?? 0);
        const csrf = typeof document !== "undefined" ? (document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "") : "";
        fetch("/api/pauli/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-csrf-token": csrf },
          body: JSON.stringify({ manualData: { periods, wrongPerInterval, correctedPerInterval } }),
        }).catch(() => {});
      } catch {}
    }
    router.push(`/assessment/pauli/report?correct=${statsRef.current.correct}&attempt=${statsRef.current.attempt}&corrections=${statsRef.current.corrections}&intervals=${param}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish hanya dipanggil saat user submit, bukan reactive
  }, [router, buildIntervalsParam]);

  const goDemo = useCallback(() => {
    router.push(`/assessment/pauli/report?demo=1`);
  }, [router]);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-sm text-slate-500">Memeriksa akses...</div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="flex min-h-screen flex-col">
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-lg rounded-3xl border bg-white p-8 text-center shadow-xl">
            <h1 className="text-2xl font-bold">INSTRUKSI PAULI</h1>
            <p className="mt-3 text-sm text-slate-600">
              Jumlahkan dua angka berurutan, tulis <b>satuan</b>. Contoh: 7+8=15 → jawaban 5. Keypad 0-9 auto-submit. Timer {isDemo ? "15 menit = 5 interval × 3 menit (demo terbatas)" : "60 menit = 20 interval × 3 menit"}.
            </p>
            <Button onClick={() => setStarted(true)} size="lg" className="mt-6 w-full rounded-full">
              Mulai Tes — {isDemo ? "15:00" : "60:00"} {isDemo && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">Demo</span>}
            </Button>
            <p className="mt-3 text-xs text-slate-400">Full-screen, tanpa sidebar. Skor dihitung server-side deterministik. Interval: {intervalNumber}/{totalIntervals} {isDemo && "· Preview"}</p>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = Math.round((elapsed / totalDuration) * 100);

  return (
    <div className="flex h-screen max-h-screen flex-col overflow-hidden bg-[#f8f7ff]">
      <div className="flex h-12 shrink-0 items-center justify-between border-b bg-white px-3 sm:px-4">
        <div className="text-sm font-bold">
          TES PAULI <span className="hidden sm:inline text-xs font-normal text-slate-500">Continuous • {progressPct}%</span>
        </div>
        <div className="text-center">
          <div className="hidden text-[10px] tracking-widest text-slate-500 sm:block">WAKTU TERSISA — Interval {intervalNumber}/{totalIntervals} {isDemo && "· Demo"}</div>
          <div className={`text-base sm:text-lg font-mono font-bold ${seconds < 60 ? "text-red-600" : seconds < 300 ? "text-amber-600" : "text-slate-900"}`}>
            {hh}:{mm}:{ss}
          </div>
        </div>
        <div className="text-right text-xs">
          <div className="hidden sm:block font-medium">Peserta Demo</div>
          <div className="text-slate-500">
            Interval {intervalNumber} • {stats.attempt} soal
          </div>
        </div>
      </div>
      <div className="h-1 w-full bg-slate-100">
        <div className="h-1 bg-gradient-to-r from-violet-600 to-indigo-600 transition-all" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center overflow-hidden p-2 sm:p-4 lg:p-6">
        <div className="flex w-full max-w-md sm:max-w-lg lg:max-w-xl xl:max-w-2xl flex-col rounded-[20px] sm:rounded-[28px] border bg-white p-4 sm:p-6 lg:p-8 shadow-xl">
          <div className="text-center text-[11px] font-semibold tracking-widest text-violet-600">INTERVAL {intervalNumber} / {totalIntervals} — {(intervalNumber - 1) * 3}′–{intervalNumber * 3}′ {isDemo && <span className="ml-2 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-700">Demo 15′</span>}</div>
          <div className="mt-2 sm:mt-3 flex items-center justify-center gap-4 sm:gap-6 text-center">
            <div>
              <div className="text-[48px] sm:text-[64px] lg:text-[72px] font-bold leading-none tabular-nums">{a}</div>
              <div className="text-[10px] tracking-widest text-slate-400">ATAS</div>
            </div>
            <div className="text-2xl font-light text-slate-300">+</div>
            <div>
              <div className="text-[48px] sm:text-[64px] lg:text-[72px] font-bold leading-none tabular-nums">{b}</div>
              <div className="text-[10px] tracking-widest text-slate-400">BAWAH</div>
            </div>
            <div className="text-2xl text-slate-300">=</div>
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24 items-center justify-center rounded-2xl border-2 border-violet-300 bg-violet-50 text-2xl sm:text-3xl lg:text-4xl font-bold shadow-inner">
              {answer || <span className="text-violet-300">?</span>}
            </div>
          </div>
          <div className="mt-4 sm:mt-6 grid grid-cols-3 gap-2 sm:gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                onClick={() => handleSubmit(String(n))}
                className="flex h-12 sm:h-14 lg:h-16 items-center justify-center rounded-xl sm:rounded-2xl border bg-white text-lg sm:text-xl lg:text-2xl font-bold shadow-sm hover:bg-violet-50 active:bg-violet-100"
              >
                {n}
              </button>
            ))}
            <button onClick={() => handleSubmit("⌫")} className="flex h-12 sm:h-14 lg:h-16 items-center justify-center rounded-xl sm:rounded-2xl border bg-amber-100 text-lg sm:text-xl lg:text-2xl hover:bg-amber-200">
              ⌫
            </button>
            <button onClick={() => handleSubmit("0")} className="flex h-12 sm:h-14 lg:h-16 items-center justify-center rounded-xl sm:rounded-2xl border bg-white text-lg sm:text-xl lg:text-2xl font-bold shadow-sm hover:bg-violet-50 active:bg-violet-100">
              0
            </button>
            <div className="flex h-12 sm:h-14 lg:h-16 items-center justify-center rounded-xl sm:rounded-2xl bg-slate-50 text-[10px] sm:text-xs font-medium text-slate-500">Auto 120ms</div>
          </div>
          <div className="mt-3 flex justify-center gap-2 text-xs text-slate-500">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px]">Attempt: {stats.attempt} • Koreksi: {stats.corrections}</span>
            <span className="rounded-full bg-violet-50 px-3 py-1 text-[11px] text-violet-700">Interval 3′</span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Button variant="outline" size="sm" onClick={() => alert("Petunjuk: Jumlahkan satuan, mis 4+8=12 → 2. Backspace = koreksi.")}>
            Petunjuk
          </Button>
          <Button size="sm" className="bg-violet-600 hover:bg-violet-700 text-white" onClick={() => void goReport()}>
            Akhiri Tes — Lihat Laporan
          </Button>
          <Button variant="outline" size="sm" onClick={() => void goDemo()}>
            Demo 60 Menit Deterministik
          </Button>
        </div>
        {seconds === 0 && <div className="mt-2 text-xs font-semibold text-red-600">Waktu habis — {isDemo ? "15 menit selesai (5 interval, demo)" : "60 menit selesai (20 interval)"}. Silakan akhiri tes.</div>}
      </div>
    </div>
  );
}
