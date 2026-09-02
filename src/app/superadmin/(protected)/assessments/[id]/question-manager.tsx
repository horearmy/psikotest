"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
}

function NormForm({ assessmentId, versionId, isDraft }: { assessmentId: string; versionId: string; isDraft: boolean }) {
  const [raw, setRaw] = useState("");
  const [standard, setStandard] = useState("");
  const [perc, setPerc] = useState("");
  const [pop, setPop] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/norms`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
      body: JSON.stringify({ rawScore: Number(raw), standardScore: standard ? Number(standard) : undefined, percentile: perc ? Number(perc) : undefined, population: pop || undefined }),
    });
    const data = await res.json();
    setMsg(res.ok ? `Norm raw ${raw} → percentile ${perc || "-"} tersimpan` : data.error);
    setLoading(false);
    if (res.ok) window.location.reload();
  }
  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs">Raw Score<Input value={raw} onChange={(e) => setRaw(e.target.value)} type="number" required /></label>
        <label className="text-xs">Percentile<Input value={perc} onChange={(e) => setPerc(e.target.value)} type="number" placeholder="0-100" /></label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs">Standard Score<Input value={standard} onChange={(e) => setStandard(e.target.value)} type="number" /></label>
        <label className="text-xs">Population<Input value={pop} onChange={(e) => setPop(e.target.value)} placeholder="Umum" /></label>
      </div>
      {msg && <div className="text-xs text-slate-600">{msg}</div>}
      <Button type="submit" size="sm" disabled={!isDraft || loading}>{loading ? "..." : "Simpan Norm"}</Button>
    </form>
  );
}

function ScoringForm({ assessmentId, versionId, isDraft }: { assessmentId: string; versionId: string; isDraft: boolean }) {
  const [scope, setScope] = useState("TOTAL");
  const [dim, setDim] = useState("TOTAL");
  const [priority, setPriority] = useState("0");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/scoring`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
      body: JSON.stringify({ scope, dimensionCode: dim || undefined, config: { type: "sum_correct", perCorrect: 1 }, priority: Number(priority) }),
    });
    const data = await res.json();
    setMsg(res.ok ? "Scoring rule tersimpan" : data.error);
    setLoading(false);
    if (res.ok) window.location.reload();
  }
  return (
    <form onSubmit={submit} className="space-y-2">
      <label className="text-xs">Scope<Input value={scope} onChange={(e) => setScope(e.target.value)} placeholder="TOTAL" required /></label>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs">Dimension Code<Input value={dim} onChange={(e) => setDim(e.target.value)} placeholder="TOTAL" /></label>
        <label className="text-xs">Priority<Input type="number" value={priority} onChange={(e) => setPriority(e.target.value)} /></label>
      </div>
      <div className="text-xs text-slate-500">Config: {"{ type: sum_correct }"} — validasi akan cek missing scoring.</div>
      {msg && <div className="text-xs text-slate-600">{msg}</div>}
      <Button type="submit" size="sm" disabled={!isDraft || loading}>{loading ? "..." : "Simpan Scoring"}</Button>
    </form>
  );
}

export function QuestionManager({
  assessmentId,
  versionId,
  versionStatus,
  sections,
  questions,
}: {
  assessmentId: string;
  versionId: string;
  versionStatus: string;
  sections: { id: string; name: string; sequence: number }[];
  questions: Array<{ id: string; prompt: string; sequence: number; responseType: string; section: { name: string } }>;
}) {
  const isDraft = versionStatus === "DRAFT" || versionStatus === "REVISION_REQUESTED";
  const [tab, setTab] = useState<"single" | "bulk">("single");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [sectionForm, setSectionForm] = useState({ name: "", sequence: String(sections.length + 1), timeLimitSeconds: "" });

  const [form, setForm] = useState({
    sectionId: sections[0]?.id ?? "",
    sequence: String((questions.length ? Math.max(...questions.map((q) => q.sequence)) : 0) + 1),
    prompt: "",
    responseType: "SINGLE_CHOICE",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    isCorrect: "A",
    scoreValue: "1",
    stimulusUrl: "",
  });

  async function handleSingle(e: React.FormEvent) {
    e.preventDefault();
    if (!isDraft) { setMsg("Hanya DRAFT yang bisa tambah soal"); return; }
    setLoading(true);
    setMsg("");
    try {
      const options = [
        { label: "A", value: "A", sequence: 1, isCorrect: form.isCorrect === "A", scoreValue: form.isCorrect === "A" ? Number(form.scoreValue) : 0 },
        { label: "B", value: "B", sequence: 2, isCorrect: form.isCorrect === "B", scoreValue: form.isCorrect === "B" ? Number(form.scoreValue) : 0 },
        { label: "C", value: "C", sequence: 3, isCorrect: form.isCorrect === "C", scoreValue: form.isCorrect === "C" ? Number(form.scoreValue) : 0 },
        { label: "D", value: "D", sequence: 4, isCorrect: form.isCorrect === "D", scoreValue: form.isCorrect === "D" ? Number(form.scoreValue) : 0 },
      ].filter((o) => (o.label === "A" ? form.optionA : o.label === "B" ? form.optionB : o.label === "C" ? form.optionC : form.optionD));

      const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({
          sectionId: form.sectionId,
          sequence: Number(form.sequence),
          prompt: form.prompt,
          responseType: form.responseType,
          stimulusType: form.stimulusUrl ? "IMAGE" : "NONE",
          stimulusUrl: form.stimulusUrl || undefined,
          scoringReference: { correctValue: form.isCorrect, points: Number(form.scoreValue) },
          options,
        }),
      });
      const data = await res.json();
      if (!res.ok) setMsg(data.error || "Gagal");
      else { setMsg(`Berhasil tambah soal #${data.sequence ?? form.sequence}`); window.location.reload(); }
    } catch { setMsg("Error jaringan"); } finally { setLoading(false); }
  }

  async function handleSection(e: React.FormEvent) {
    e.preventDefault();
    if (!isDraft) return;
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/sections`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({
          name: sectionForm.name,
          sequence: Number(sectionForm.sequence),
          timeLimitSeconds: sectionForm.timeLimitSeconds ? Number(sectionForm.timeLimitSeconds) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) setMsg(data.error || "Gagal membuat section");
      else window.location.reload();
    } catch { setMsg("Error jaringan"); } finally { setLoading(false); }
  }

  async function handleBulk(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isDraft) { setMsg("Hanya DRAFT yang bisa bulk"); return; }
    setLoading(true);
    setMsg("");
    const file = (e.currentTarget.elements.namedItem("file") as HTMLInputElement)?.files?.[0];
    if (!file) { setMsg("Pilih file CSV"); setLoading(false); return; }
    const sectionId = (e.currentTarget.elements.namedItem("sectionId") as HTMLSelectElement)?.value || form.sectionId;
    const fd = new FormData();
    fd.append("file", file);
    if (sectionId) fd.append("sectionId", sectionId);
    try {
      const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions/bulk`, {
        method: "POST",
        headers: { "x-csrf-token": getCsrf() },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) setMsg(data.error || "Gagal bulk");
      else { setMsg(`Berhasil bulk ${data.count} soal`); window.location.reload(); }
    } catch { setMsg("Error jaringan"); } finally { setLoading(false); }
  }

  function downloadTemplate() {
    const csv = `prompt,responseType,sequence,optionA,optionB,optionC,optionD,isCorrect,scoreValue,stimulusUrl
"Soal contoh 1: pilih jawaban benar",SINGLE_CHOICE,6,Option A,Option B,Option C,Option D,A,1,
"Soal contoh 2: stimulus gambar",SINGLE_CHOICE,7,Opt A,Opt B,Opt C,Opt D,B,1,https://example.com/image.png
`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template-soal.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Sections / Subtests</CardTitle></CardHeader>
        <CardContent>
          <div className="mb-4 space-y-2">
            {sections.map((section) => <div key={section.id} className="flex items-center justify-between rounded-xl border border-violet-100 bg-violet-50/50 px-3 py-2 text-sm"><span>{section.sequence}. {section.name}</span><Badge variant="secondary">{questions.filter((q) => q.section.name === section.name).length} soal</Badge></div>)}
            {sections.length === 0 && <p className="text-sm text-slate-500">Belum ada section. Buat section sebelum menambahkan soal.</p>}
          </div>
          <form onSubmit={handleSection} className="grid gap-3 sm:grid-cols-[1fr_120px_160px_auto] sm:items-end">
            <label className="text-xs font-medium">Nama section<Input value={sectionForm.name} onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })} placeholder="Section A" required /></label>
            <label className="text-xs font-medium">Urutan<Input type="number" min="1" value={sectionForm.sequence} onChange={(e) => setSectionForm({ ...sectionForm, sequence: e.target.value })} required /></label>
            <label className="text-xs font-medium">Timer (detik)<Input type="number" min="1" value={sectionForm.timeLimitSeconds} onChange={(e) => setSectionForm({ ...sectionForm, timeLimitSeconds: e.target.value })} placeholder="Opsional" /></label>
            <Button type="submit" disabled={loading || !isDraft}>Tambah Section</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Soal — {questions.length} soal di versi DRAFT ({versionStatus})</CardTitle></CardHeader>
        <CardContent>
          {questions.length === 0 ? <div className="text-sm text-slate-500">Belum ada soal</div> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">#</th><th>Section</th><th>Prompt</th><th>Type</th></tr></thead>
                <tbody>
                  {questions.map((q) => (
                    <tr key={q.id} className="border-t">
                      <td className="py-2">{q.sequence}</td>
                      <td className="text-xs">{q.section.name}</td>
                      <td className="max-w-[320px] truncate">{q.prompt}</td>
                      <td><Badge variant="secondary">{q.responseType}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {!isDraft && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Versi ini {versionStatus}, tidak bisa tambah soal. Buat versi DRAFT baru dulu.</div>}

      <div className="grid gap-3 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Norm Mapping (raw → percentile)</CardTitle></CardHeader>
          <CardContent>
            <NormForm assessmentId={assessmentId} versionId={versionId} isDraft={isDraft} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Scoring Rule</CardTitle></CardHeader>
          <CardContent>
            <ScoringForm assessmentId={assessmentId} versionId={versionId} isDraft={isDraft} />
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2">
        <Button variant={tab === "single" ? "default" : "outline"} onClick={() => setTab("single")} disabled={!isDraft}>Satu per Satu</Button>
        <Button variant={tab === "bulk" ? "default" : "outline"} onClick={() => setTab("bulk")} disabled={!isDraft}>Bulk CSV</Button>
        <Button variant="ghost" onClick={downloadTemplate}>Download Template CSV</Button>
      </div>

      {tab === "single" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Tambah Soal Satu per Satu</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSingle} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium">Section</label>
                  <select value={form.sectionId} onChange={(e) => setForm({ ...form, sectionId: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm">
                    {sections.map((s) => <option key={s.id} value={s.id}>{s.name} #{s.sequence}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium">Sequence</label>
                  <Input value={form.sequence} onChange={(e) => setForm({ ...form, sequence: e.target.value })} type="number" required />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium">Prompt</label>
                <textarea value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} required rows={2} className="w-full rounded-xl border px-3 py-2 text-sm" placeholder="Tulis soal..." />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium">Response Type</label>
                  <select value={form.responseType} onChange={(e) => setForm({ ...form, responseType: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm">
                    <option value="SINGLE_CHOICE">SINGLE_CHOICE</option>
                    <option value="MULTIPLE_CHOICE">MULTIPLE_CHOICE</option>
                    <option value="TRUE_FALSE">TRUE_FALSE</option>
                    <option value="LIKERT">LIKERT</option>
                    <option value="TEXT">TEXT</option>
                    <option value="NUMERIC">NUMERIC</option>
                    <option value="IMAGE_CHOICE">IMAGE_CHOICE</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium">Stimulus URL (opsional, untuk IMAGE)</label>
                  <Input value={form.stimulusUrl} onChange={(e) => setForm({ ...form, stimulusUrl: e.target.value })} placeholder="https://..." />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <div><label className="text-xs font-medium">Option A</label><Input value={form.optionA} onChange={(e) => setForm({ ...form, optionA: e.target.value })} placeholder="Option A" /></div>
                <div><label className="text-xs font-medium">Option B</label><Input value={form.optionB} onChange={(e) => setForm({ ...form, optionB: e.target.value })} placeholder="Option B" /></div>
                <div><label className="text-xs font-medium">Option C</label><Input value={form.optionC} onChange={(e) => setForm({ ...form, optionC: e.target.value })} placeholder="Option C" /></div>
                <div><label className="text-xs font-medium">Option D</label><Input value={form.optionD} onChange={(e) => setForm({ ...form, optionD: e.target.value })} placeholder="Option D" /></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium">IsCorrect (A/B/C/D)</label>
                  <select value={form.isCorrect} onChange={(e) => setForm({ ...form, isCorrect: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm">
                    <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium">Score Value</label>
                  <Input value={form.scoreValue} onChange={(e) => setForm({ ...form, scoreValue: e.target.value })} type="number" />
                </div>
              </div>
              {msg && <div className="text-sm text-slate-600">{msg}</div>}
              <Button type="submit" disabled={loading || !isDraft}>{loading ? "Menyimpan..." : "Tambah Soal"}</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "bulk" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Bulk CSV Import</CardTitle></CardHeader>
          <CardContent>
            <div className="mb-3 rounded-xl bg-violet-50 p-3 text-xs text-violet-700">
              Template header: <code>prompt,responseType,sequence,optionA,optionB,optionC,optionD,isCorrect,scoreValue,stimulusUrl</code><br />
              isCorrect = A/B/C/D (atau TRUE/FALSE untuk TRUE_FALSE). stimulusUrl opsional untuk IMAGE.
            </div>
            <form onSubmit={handleBulk} className="space-y-3">
              <div>
                <label className="text-xs font-medium">Section</label>
                <select name="sectionId" defaultValue={form.sectionId} className="w-full rounded-xl border px-3 py-2 text-sm">
                  {sections.map((s) => <option key={s.id} value={s.id}>{s.name} #{s.sequence}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium">File CSV</label>
                <Input type="file" name="file" accept=".csv" required />
              </div>
              {msg && <div className="text-sm text-slate-600">{msg}</div>}
              <Button type="submit" disabled={loading || !isDraft}>{loading ? "Mengupload..." : "Upload Bulk"}</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
