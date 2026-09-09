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

export function QuestionRenderer({ prompt, responseType, options = [], stimulusType, stimulusUrl, stimulusAlt, questionId, value, onChange, metadata }: Props) {
  const uid = useId();
  const groupName = questionId ? `q-${questionId}` : `q-${uid}`;
  const promptId = `prompt-${uid}`;
  const isEPPS = options.length === 2 && options.some((o) => o.value === "A") && options.some((o) => o.value === "B") && (metadata?.optionA || metadata?.optionB || prompt.includes("A.") || prompt.includes("| B."));
  const eppsA = (metadata?.optionA as string) || (metadata?.itemNo ? "" : "");
  const eppsB = (metadata?.optionB as string) || "";
  const hasImageOptions = options.some((o) => o.imageUrl);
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
                <label className={`flex cursor-pointer flex-col gap-3 rounded-2xl border-2 p-4 transition hover:shadow-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet-600 ${value === opt.value ? "border-violet-600 bg-violet-50 shadow-md" : "border-slate-200 bg-white hover:border-violet-200 hover:bg-violet-50/30"}`}>
                  <div className="flex items-center gap-2">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${value === opt.value ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-600"}`}>{label}</span>
                    <span className="text-xs font-semibold tracking-widest text-slate-500">PILIHAN {label}</span>
                    <input type="radio" name={groupName} value={opt.value} checked={value === opt.value} onChange={() => onChange(opt.value)} className="sr-only" />
                    {value === opt.value && <span className="ml-auto text-xs font-medium text-violet-600">✓ Dipilih</span>}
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
            <label key={o.value} className="flex min-h-[44px] items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 active:bg-violet-50 hover:bg-slate-50 cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet-600 has-[:focus-visible]:ring-offset-1">
              <input type="radio" name={groupName} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="h-4 w-4 shrink-0 accent-violet-600" />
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
              <label key={o.value} className="flex min-h-[44px] items-center gap-3 rounded-xl border bg-white p-3 active:bg-violet-50 hover:bg-slate-50 cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet-600">
                <input
                  type="checkbox"
                  checked={arr.includes(o.value)}
                  onChange={(e) => {
                    const next = e.target.checked ? [...arr, o.value] : arr.filter((v) => v !== o.value);
                    onChange(next);
                  }}
                  className="h-4 w-4 shrink-0 accent-violet-600"
                />
                <span className="text-sm leading-relaxed">{o.label}</span>
              </label>
            );
          })}
        </fieldset>
      ) : responseType === "LIKERT" ? (
        <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-labelledby={promptId}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`Rating ${n} dari 5`} onClick={() => onChange(n)} className={`flex min-h-[44px] items-center justify-center rounded-xl border py-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-1 ${value === n ? "bg-violet-600 text-white border-violet-600" : "bg-white hover:bg-violet-50"}`}>
              {n}
            </button>
          ))}
        </div>
      ) : responseType === "TEXT" ? (
        <div>
          <label htmlFor={`text-${uid}`} className="mb-1 block text-xs font-medium text-slate-700">Jawaban</label>
          <textarea id={`text-${uid}`} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border bg-white p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600" rows={3} placeholder="Ketik jawaban..." aria-describedby={`desc-${uid}`} />
          <span id={`desc-${uid}`} className="sr-only">Ketik jawaban teks</span>
        </div>
      ) : responseType === "NUMERIC" ? (
        <div>
          <label htmlFor={`num-${uid}`} className="mb-1 block text-xs font-medium text-slate-700">Jawaban angka</label>
          <Input id={`num-${uid}`} type="number" inputMode="numeric" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.valueAsNumber)} className="h-11" />
        </div>
      ) : (
        <div className="text-sm text-slate-500">Tipe {responseType} belum diimplementasikan</div>
      )}
    </div>
  );
}
