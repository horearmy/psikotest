"use client";
import { Input } from "@/components/ui/input";

type Option = { value: string; label: string };
type Props = {
  prompt: string;
  responseType: string;
  options?: Option[];
  stimulusType?: string;
  stimulusUrl?: string | null;
  value: unknown;
  onChange: (v: unknown) => void;
};

export function QuestionRenderer({ prompt, responseType, options = [], stimulusType, stimulusUrl, value, onChange }: Props) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-medium">{prompt}</h2>
      {stimulusType === "IMAGE" && stimulusUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={stimulusUrl} alt="stimulus" className="max-h-64 w-full object-contain rounded-xl border" />
      )}
      {responseType === "SINGLE_CHOICE" || responseType === "TRUE_FALSE" || responseType === "IMAGE_CHOICE" ? (
        <div className="grid gap-2">
          {options.map((o) => (
            <label key={o.value} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50 cursor-pointer">
              <input type="radio" name="q" value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
              <span className="text-sm">{o.label}</span>
            </label>
          ))}
        </div>
      ) : responseType === "MULTIPLE_CHOICE" ? (
        <div className="grid gap-2">
          {options.map((o) => {
            const arr = Array.isArray(value) ? (value as string[]) : [];
            return (
              <label key={o.value} className="flex items-center gap-3 rounded-xl border p-3 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={arr.includes(o.value)}
                  onChange={(e) => {
                    const next = e.target.checked ? [...arr, o.value] : arr.filter((v) => v !== o.value);
                    onChange(next);
                  }}
                />
                <span className="text-sm">{o.label}</span>
              </label>
            );
          })}
        </div>
      ) : responseType === "LIKERT" ? (
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => onChange(n)} className={`flex-1 rounded-xl border py-3 text-sm ${value === n ? "bg-slate-900 text-white" : "bg-white"}`}>
              {n}
            </button>
          ))}
        </div>
      ) : responseType === "TEXT" ? (
        <textarea value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border p-3 text-sm" rows={3} />
      ) : responseType === "NUMERIC" ? (
        <Input type="number" value={(value as string) ?? ""} onChange={(e) => onChange(e.target.valueAsNumber)} />
      ) : (
        <div className="text-sm text-slate-500">Tipe {responseType} belum diimplementasikan</div>
      )}
    </div>
  );
}
