"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Answer = { item_no: number; selected: "A" | "B" | null; answered_at?: string };

export function EPPSAnswerSheet({
  answers,
  participant,
}: {
  answers: Answer[];
  participant?: { name?: string; birthDate?: string; gender?: string; education?: string; testDate?: string; testId?: string };
}) {
  const byNo = new Map(answers.map((a) => [a.item_no, a.selected]));
  const blocks: Array<{ title: string; range: [number, number] }> = [
    { title: "BLOK 1", range: [1, 75] },
    { title: "BLOK 2", range: [76, 150] },
    { title: "BLOK 3", range: [151, 225] },
  ];
  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-violet-700 to-indigo-600 px-4 py-3 text-white">
          <div className="text-sm font-bold tracking-wide">EDWARD&#39;S PERSONAL PREFERENCE SCHEDULE</div>
          <div className="text-xs text-violet-100">Lembar Jawaban Digital — 225 Item</div>
        </div>
        <CardContent className="p-4">
          <div className="grid gap-3 text-xs sm:grid-cols-5">
            <div><span className="text-slate-500">Nama:</span> <span className="font-medium">{participant?.name ?? "-"}</span></div>
            <div><span className="text-slate-500">Tgl Lahir:</span> <span className="font-medium">{participant?.birthDate ?? "-"}</span></div>
            <div><span className="text-slate-500">Kelamin:</span> <span className="font-medium">{participant?.gender ?? "-"}</span></div>
            <div><span className="text-slate-500">Pendidikan:</span> <span className="font-medium">{participant?.education ?? "-"}</span></div>
            <div><span className="text-slate-500">Tgl Tes:</span> <span className="font-medium">{participant?.testDate ?? "-"}</span></div>
          </div>
          {participant?.testId && <div className="mt-2 text-[11px] text-slate-400">ID: {participant.testId}</div>}
        </CardContent>
      </Card>

      {blocks.map((b) => (
        <Card key={b.title} className="overflow-hidden">
          <CardHeader className="bg-violet-50 py-2">
            <CardTitle className="text-sm">
              {b.title} <span className="font-normal text-slate-500">— {b.range[0]} s.d. {b.range[1]}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <div className="grid grid-cols-5 gap-1 sm:grid-cols-10 lg:grid-cols-15">
              {Array.from({ length: b.range[1] - b.range[0] + 1 }, (_, i) => {
                const no = b.range[0] + i;
                const sel = byNo.get(no);
                const isAnswered = sel === "A" || sel === "B";
                return (
                  <div key={no} className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 text-[11px] ${isAnswered ? "bg-white" : "bg-amber-50 border-amber-200"}`}>
                    <span className="font-mono text-[10px] text-slate-500">{no}</span>
                    <div className="flex gap-1">
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold ${sel === "A" ? "bg-violet-600 text-white border-violet-600" : "bg-white border-slate-200 text-slate-600"}`}>A</span>
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold ${sel === "B" ? "bg-violet-600 text-white border-violet-600" : "bg-white border-slate-200 text-slate-600"}`}>B</span>
                    </div>
                    {!isAnswered && <span className="text-[9px] text-amber-600">kosong</span>}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ))}

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
        Total terjawab: <b>{answers.filter((a) => a.selected === "A" || a.selected === "B").length}/225</b> • Belum: {225 - answers.filter((a) => a.selected === "A" || a.selected === "B").length} • Harus 225 sebelum Submit
      </div>
    </div>
  );
}
