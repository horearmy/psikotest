"use client";
/* eslint-disable @next/next/no-img-element -- semua <img> di sini menampilkan stimulus/opsi URL dinamis dari upload */
import { useId } from "react";
import { Input } from "@/components/ui/input";

type Option = { value: string; label: string; imageUrl?: string | null };
type Props = {
  prompt: string;
  responseType: string;
  options?: Option[];
  stimulusType?: string;
  stimulusUrl?: string | null;
  stimulusAlt?: string | null;
  questionId?: string;
  value: unknown;
  onChange: (v: unknown) => void;
  metadata?: Record<string, unknown> | null;
};

function NumericKeypad({ display, onChange }: { display: string; onChange: (v: unknown) => void }) {
  const typeDigit = (d: string) => onChange((display + d).slice(0, 3));
  const backspace = () => onChange(display.slice(0, -1));
  const clear = () => onChange("");
  const keys: Array<Array<string>> = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["C", "0", "⌫"],
  ];
  return (
    <div tabIndex={0} onKeyDown={(e) => {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); typeDigit(e.key); }
      else if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); backspace(); }
    }}>
      <label className="mb-1 block text-xs font-medium text-slate-700">Jawaban angka — gunakan tombol numerik</label>
      <div className="flex min-h-[52px] items-center justify-center rounded-xl border bg-slate-50 p-2 text-center text-2xl font-bold tabular-nums" aria-live="polite">{display ? display : <span className="text-sm font-normal text-slate-400">Ketik jawaban</span>}</div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {keys.flat().map((k) =>
          k === "C" ? (
            <button key={k} type="button" onClick={clear} className="flex min-h-[52px] items-center justify-center rounded-xl border border-red-100 bg-red-50 text-xs font-semibold text-red-600 active:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500" aria-label="Hapus semua">C</button>
          ) : k === "⌫" ? (
            <button key={k} type="button" onClick={backspace} className="flex min-h-[52px] items-center justify-center rounded-xl border bg-white text-lg text-slate-600 active:bg-red-50 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600" aria-label="Hapus satu digit">⌫</button>
          ) : (
            <button key={k} type="button" onClick={() => typeDigit(k)} className="flex min-h-[52px] items-center justify-center rounded-xl border bg-white text-xl font-semibold text-slate-800 active:bg-green-50 hover:bg-green-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600" aria-label={`Angka ${k}`}>{k}</button>
          ),
        )}
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-400">Hanya angka — tombol keyboard 0-9, hapus: ⌫ / Delete</p>
    </div>
  );
}

export function QuestionRenderer({ prompt, responseType, options = [], stimulusType, stimulusUrl, stimulusAlt, questionId, value, onChange, metadata }: Props) {
  const uid = useId();
  const groupName = questionId ? `q-${questionId}` : `q-${uid}`;
  const promptId = `prompt-${uid}`;
  const isEPPS = options.length === 2 && options.some((o) => o.value === "A") && options.some((o) => o.value === "B") && (metadata?.optionA || metadata?.optionB || prompt.includes("A.") || prompt.includes("| B."));
  const eppsA = (metadata?.optionA as string) || (metadata?.itemNo ? "" : "");
  const eppsB = (metadata?.optionB as string) || "";
  const hasImageOptions = options.some((o) => o.imageUrl);
  const group = (metadata?.group as string) ?? "";
  const isNumericRAZR = responseType === "NUMERIC" && (group === "RA" || group === "ZR");
  const toDigits = (v: unknown) => {
    if (v === null || v === undefined || v === "") return "";
    return String(v).replace(/\D/g, "");
  };
  return (
    <div className="space-y-4">
      <h2 id={promptId} className="text-base sm:text-lg font-medium leading-relaxed">{prompt}</h2>
      {stimulusType === "IMAGE" && stimulusUrl && (
        <img src={stimulusUrl} alt={stimulusAlt ?? prompt} className="max-h-64 w-full object-contain rounded-xl border bg-white" loading="lazy" />
      )}
      {isEPPS ? (
        <fieldset className="relative" aria-labelledby={promptId}>
          <legend className="sr-only">{prompt}</legend>
          <div className="flex flex-col gap-0">
            {(["A", "B"] as const).flatMap((label) => {
              const opt = options.find((o) => o.value === label);
              if (!opt) return [];
              const text = (label === "A" ? eppsA : eppsB) || `Pilihan ${label}`;
              return [{ opt, text, label }];
            }).map(({ opt, text, label }, idx) => (
              <div key={opt.value} className="contents">
                <label className={`flex cursor-pointer flex-col gap-3 rounded-2xl border-2 p-4 transition hover:shadow-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-green-600 ${value === opt.value ? "border-green-600 bg-green-50 shadow-md" : "border-slate-200 bg-white hover:border-green-200 hover:bg-green-50/30"}`}>
                  <div className="flex items-center gap-2">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${value === opt.value ? "bg-green-600 text-white" : "bg-slate-100 text-slate-600"}`}>{label}</span>
                    <span className="text-xs font-semibold tracking-widest text-slate-500">PILIHAN {label}</span>
                    <input type="radio" name={groupName} value={opt.value} checked={value === opt.value} onChange={() => onChange(opt.value)} className="sr-only" />
                    {value === opt.value && <span className="ml-auto text-xs font-medium text-green-600">✓ Dipilih</span>}
                  </div>
                  <p className="flex-1 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">{text || opt.label}</p>
                </label>
                {idx === 0 && <div className="my-3 flex items-center justify-center"><div className="h-px w-full bg-slate-200" /></div>}
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-400">Pilih satu yang paling menggambarkan diri Anda saat ini — tidak ada benar/salah</p>
        </fieldset>
      ) : responseType === "SINGLE_CHOICE" || responseType === "TRUE_FALSE" || responseType === "IMAGE_CHOICE" ? (
        <fieldset className={hasImageOptions ? "grid gap-2 sm:grid-cols-2" : "grid gap-2"} aria-labelledby={promptId}>
          <legend className="sr-only">{prompt}</legend>
          {options.map((o) => (
            <label key={o.value} className="flex min-h-[44px] items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 active:bg-green-50 hover:bg-slate-50 cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-green-600 has-[:focus-visible]:ring-offset-1">
              <input type="radio" name={groupName} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="h-4 w-4 shrink-0 accent-green-600" />
              {o.imageUrl ? (
                <span className="flex flex-1 items-center gap-2">
                  <img src={o.imageUrl} alt={`opsi ${o.label}`} className="h-20 w-20 shrink-0 rounded-lg border bg-white object-contain" loading="lazy" />
                  <span className="text-sm font-medium">{o.label}</span>
                </span>
              ) : (
                <span className="text-sm leading-relaxed">{o.label}</span>
              )}
            </label>
          ))}
        </fieldset>
      ) : responseType === "MULTIPLE_CHOICE" ? (
        <fieldset className="grid gap-2" aria-labelledby={promptId}>
          <legend className="sr-only">{prompt}</legend>
          {options.map((o) => {
            const arr = Array.isArray(value) ? (value as string[]) : [];
            return (
              <label key={o.value} className="flex min-h-[44px] items-center gap-3 rounded-xl border bg-white p-3 active:bg-green-50 hover:bg-slate-50 cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-green-600">
                <input
                  type="checkbox"
                  checked={arr.includes(o.value)}
                  onChange={(e) => {
                    const next = e.target.checked ? [...arr, o.value] : arr.filter((v) => v !== o.value);
                    onChange(next);
                  }}
                  className="h-4 w-4 shrink-0 accent-green-600"
                />
                <span className="text-sm leading-relaxed">{o.label}</span>
              </label>
            );
          })}
        </fieldset>
      ) : responseType === "LIKERT" ? (
        <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-labelledby={promptId}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`Rating ${n} dari 5`} onClick={() => onChange(n)} className={`flex min-h-[44px] items-center justify-center rounded-xl border py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-1 ${value === n ? "bg-green-600 text-white border-green-600" : "bg-white hover:bg-green-50"}`}>
              {n}
            </button>
          ))}
        </div>
      ) : responseType === "TEXT" ? (
        <div>
          <label htmlFor={`text-${uid}`} className="mb-1 block text-xs font-medium text-slate-700">Jawaban</label>
          <textarea id={`text-${uid}`} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border bg-white p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600" rows={3} placeholder="Ketik jawaban..." aria-describedby={`desc-${uid}`} />
          <span id={`desc-${uid}`} className="sr-only">Ketik jawaban teks</span>
        </div>
      ) : responseType === "NUMERIC" ? (
        <div>
          {isNumericRAZR ? (
            <NumericKeypad display={toDigits(value)} onChange={onChange} />
          ) : (
            <>
              <label htmlFor={`num-${uid}`} className="mb-1 block text-xs font-medium text-slate-700">Jawaban angka</label>
              <Input id={`num-${uid}`} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3} value={toDigits(value)} onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))} className="h-11" />
            </>
          )}
        </div>
      ) : (
        <div className="text-sm text-slate-500">Tipe {responseType} belum diimplementasikan</div>
      )}
    </div>
  );
}
