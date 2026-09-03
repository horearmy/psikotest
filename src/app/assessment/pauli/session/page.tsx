"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";

function op(a: number, b: number) {
  return (a + b) % 10;
}

export default function PauliSessionPage() {
  const [started, setStarted] = useState(false);
  const [seconds, setSeconds] = useState(3600);
  const [a, setA] = useState(4);
  const [b, setB] = useState(8);
  const [answer, setAnswer] = useState("");
  const [stats, setStats] = useState({ attempt: 0, correct: 0, incorrect: 0, corrections: 0, omissions: 0 });
  const [col, setCol] = useState(1);
  const [intervals, setIntervals] = useState<Array<{ attempt: number; correct: number; incorrect: number }>>([]);
  const [colAttempts, setColAttempts] = useState<Record<number, { attempt: number; correct: number }>>({});

  useEffect(() => {
    if (!started || seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [started, seconds]);

  const nextOp = useCallback(() => {
    const na = Math.floor(Math.random() * 9) + 1;
    const nb = Math.floor(Math.random() * 9) + 1;
    setA(na);
    setB(nb);
    setAnswer("");
    setCol((c) => (c % 10 === 0 ? c + 1 : c + 1));
  }, []);

  function submit(d: string) {
    if (d === "⌫") {
      if (answer.length > 0) setStats((s) => ({ ...s, corrections: s.corrections + 1 }));
      setAnswer((s) => s.slice(0, -1));
      return;
    }
    if (answer.length >= 1) return;
    const newAnswer = d;
    setAnswer(newAnswer);
    const correct = String(op(a, b));
    const isCorrect = newAnswer === correct;
    // Otomatis muat jawaban di kolom sebelum next, tanpa animasi/notifikasi
    setTimeout(() => {
      setStats((s) => ({ ...s, attempt: s.attempt + 1, correct: s.correct + (isCorrect ? 1 : 0), incorrect: s.incorrect + (isCorrect ? 0 : 1) }));
      setColAttempts((prev) => {
        const cur = prev[col] ?? { attempt: 0, correct: 0 };
        return { ...prev, [col]: { attempt: cur.attempt + 1, correct: cur.correct + (isCorrect ? 1 : 0) } };
      });
      if ((colAttempts[col]?.attempt ?? 0) % 10 === 9) {
        setIntervals((prev) => [...prev, { attempt: 1, correct: isCorrect ? 1 : 0, incorrect: isCorrect ? 0 : 1 }]);
      }
      nextOp();
    }, 120);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!started) return;
      if (e.key >= "0" && e.key <= "9") submit(e.key);
      if (e.key === "Backspace") submit("⌫");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started, a, b]);

  if (!started) {
    return (
      <div className="flex min-h-screen flex-col">
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-lg rounded-3xl border bg-white p-8 text-center shadow-xl">
            <h1 className="text-2xl font-bold">INSTRUKSI PAULI</h1>
            <p className="mt-3 text-sm text-slate-600">Jumlahkan dua angka berurutan, tulis <b>satuan</b>. Contoh: 7+8=15 → jawaban 5. Keypad 0-9 auto-submit. Timer di header.</p>
            <Button onClick={() => setStarted(true)} size="lg" className="mt-6 w-full rounded-full">Mulai Tes — 60:00</Button>
            <p className="mt-3 text-xs text-slate-400">Full-screen, tanpa sidebar, tanpa progress. Fokus pada operasi aktif.</p>
          </div>
        </div>
      </div>
    );
  }

  const hh = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="flex h-screen max-h-screen flex-col overflow-hidden bg-[#f8f7ff]">
      <div className="flex h-12 shrink-0 items-center justify-between border-b bg-white px-3 sm:px-4">
        <div className="text-sm font-bold">TES PAULI <span className="hidden sm:inline text-xs font-normal text-slate-500">Continuous</span></div>
        <div className="text-center">
          <div className="hidden text-[10px] tracking-widest text-slate-500 sm:block">WAKTU TERSISA</div>
          <div className={`text-base sm:text-lg font-mono font-bold ${seconds < 60 ? "text-red-600" : seconds < 300 ? "text-amber-600" : "text-slate-900"}`}>{hh}:{mm}:{ss}</div>
        </div>
        <div className="text-right text-xs">
          <div className="hidden sm:block font-medium">Peserta Demo</div>
          <div className="text-slate-500">Kolom {col} • {stats.attempt} soal</div>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center overflow-hidden p-2 sm:p-4 lg:p-6">
        <div className="flex w-full max-w-md sm:max-w-lg lg:max-w-xl xl:max-w-2xl flex-col rounded-[20px] sm:rounded-[28px] border bg-white p-4 sm:p-6 lg:p-8 shadow-xl">
          <div className="text-center text-[11px] font-semibold tracking-widest text-violet-600">KOLOM {col} — ISI KOLOM SEBELUM NEXT</div>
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
              <button key={n} onClick={() => submit(String(n))} className="flex h-12 sm:h-14 lg:h-16 items-center justify-center rounded-xl sm:rounded-2xl border bg-white text-lg sm:text-xl lg:text-2xl font-bold shadow-sm hover:bg-violet-50 active:bg-violet-100">
                {n}
              </button>
            ))}
            <button onClick={() => submit("⌫")} className="flex h-12 sm:h-14 lg:h-16 items-center justify-center rounded-xl sm:rounded-2xl border bg-amber-100 text-lg sm:text-xl lg:text-2xl hover:bg-amber-200">⌫</button>
            <button onClick={() => submit("0")} className="flex h-12 sm:h-14 lg:h-16 items-center justify-center rounded-xl sm:rounded-2xl border bg-white text-lg sm:text-xl lg:text-2xl font-bold shadow-sm hover:bg-violet-50 active:bg-violet-100">0</button>
            <div className="flex h-12 sm:h-14 lg:h-16 items-center justify-center rounded-xl sm:rounded-2xl bg-slate-50 text-[10px] sm:text-xs font-medium text-slate-500">Auto</div>
          </div>
          <div className="mt-3 flex justify-center gap-2 text-xs text-slate-500">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px]">Attempt: {stats.attempt} • Koreksi: {stats.corrections}</span>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Button variant="outline" size="sm" onClick={() => alert("Petunjuk: Jumlahkan satuan, mis 4+8=12 → 2")}>Petunjuk</Button>
          <Button size="sm" className="bg-violet-600 hover:bg-violet-700 text-white" onClick={() => window.location.assign(`/assessment/pauli/report?correct=${stats.correct}&attempt=${stats.attempt}&corrections=${stats.corrections}&intervals=${encodeURIComponent(JSON.stringify(intervals))}`)}>Akhiri Tes — Lihat Laporan</Button>
          <Button variant="outline" size="sm" onClick={() => window.location.assign(`/assessment/pauli/report?demo=1`)}>Demo 60 Menit Acak</Button>
        </div>
      </div>
    </div>
  );
}
