"use client";
/* eslint-disable @next/next/no-img-element -- semua <img> di sini menampilkan uploaded stimulus (URL dinamis), tidak bisa di-optimize next/image */

import { useState, useEffect } from "react";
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
    <form onSubmit={(e) => { void submit(e); }} className="space-y-2">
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

function IstNormForm({ assessmentId, versionId, isDraft }: { assessmentId: string; versionId: string; isDraft: boolean }) {
  const [subtest, setSubtest] = useState("SE");
  const [raw, setRaw] = useState("");
  const [sw, setSw] = useState("");
  const [perc, setPerc] = useState("");
  const [edu, setEdu] = useState("");
  const [age, setAge] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg("");
    const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/norms`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
      body: JSON.stringify({ rawScore: Number(raw), standardScore: sw ? Number(sw) : undefined, percentile: perc ? Number(perc) : undefined, population: subtest, educationGroup: edu || undefined, ageBand: age || undefined }),
    });
    const data = await res.json();
    setMsg(res.ok ? `RW ${raw} → SW ${sw} untuk ${subtest} tersimpan` : data.error);
    setLoading(false);
    if (res.ok) window.location.reload();
  }
  return (
    <form onSubmit={(e) => { void submit(e); }} className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs">Subtes
          <select value={subtest} onChange={(e) => setSubtest(e.target.value)} className="w-full rounded-xl border px-2 py-2 text-sm">
            {["SE","WA","AN","GE","RA","ZR","FA","WU","ME","TOTAL"].map((c)=><option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="text-xs">RW (raw)<Input value={raw} onChange={(e)=>setRaw(e.target.value)} type="number" required /></label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs">SW (std, 100±10)<Input value={sw} onChange={(e)=>setSw(e.target.value)} type="number" placeholder="100" /></label>
        <label className="text-xs">Percentile<Input value={perc} onChange={(e)=>setPerc(e.target.value)} type="number" placeholder="0-100" /></label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs">EducationGroup<Input value={edu} onChange={(e)=>setEdu(e.target.value)} placeholder="SMA/S1" /></label>
        <label className="text-xs">AgeBand<Input value={age} onChange={(e)=>setAge(e.target.value)} placeholder="18-25" /></label>
      </div>
      <div className="text-[11px] text-slate-500">IST: <code>population</code>=subtes, <code>standardScore</code>=SW, <code>rawScore</code>=RW. Isi per subtes (minimal 0-20 atau 0-40 GE).</div>
      {msg && <div className="text-xs text-slate-600">{msg}</div>}
      <Button type="submit" size="sm" disabled={!isDraft || loading}>{loading?"...":"Simpan Norma IST"}</Button>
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
    <form onSubmit={(e) => { void submit(e); }} className="space-y-2">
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

type QOpt = { id?: string; label: string; value: string; sequence: number; isCorrect: boolean; scoreValue?: number; imageUrl?: string | null };
type QDetail = {
  id: string; prompt: string; sequence: number; responseType: string; stimulusType: string;
  stimulusAsset?: { url: string } | null; stimulusText?: string | null;
  scoringReference?: Record<string, unknown> | null; metadata?: Record<string, unknown> | null;
  options: QOpt[]; section: { id: string; name: string };
};

function QuestionPreview({ q, onClose }: { q: QDetail; onClose: () => void }) {
  const imgUrl = (q.stimulusAsset?.url as string) || (q.stimulusText as string) || "";
  const isImage = q.stimulusType === "IMAGE" && !!imgUrl;
  const correctNumeric = (q.scoringReference as { correctValue?: string } | null)?.correctValue;
  const isWU = q.section.name.includes("WU") || q.section.name.includes("FA") || q.responseType === "IMAGE_CHOICE";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => void onClose()}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-6" onClick={(e)=>e.stopPropagation()}>
        <div className="mb-2 flex items-center justify-between">
          <Badge variant="secondary">{q.section.name} • #{q.sequence} • {q.responseType} {isWU && "• gambar"}</Badge>
          <Button variant="ghost" size="sm" onClick={() => void onClose()}>Tutup</Button>
        </div>
        <div className="space-y-3">
          <div className="rounded-xl border bg-slate-50 p-4 text-sm leading-relaxed">{q.prompt}</div>
          {isImage && <div className="overflow-hidden rounded-xl border bg-white"><img src={imgUrl} alt="stimulus" className="max-h-[320px] w-full object-contain" /><div className="p-1 text-center text-[11px] text-slate-500">Soal — {imgUrl}</div></div>}
          {q.responseType === "TEXT" ? (
            <div className="rounded-xl border p-3"><textarea placeholder="Jawaban peserta (TEXT) — contoh GE 0/1/2" className="w-full rounded-xl border px-3 py-2 text-sm" rows={3} disabled /><div className="mt-1 text-[11px] text-slate-500">Kunci rubrik: {correctNumeric ?? "-"}</div></div>
          ) : q.responseType === "NUMERIC" ? (
            <div className="rounded-xl border p-3 space-y-2">
              <div className="text-xs font-medium">Jawaban angka (RA/ZR)</div>
              <Input type="text" placeholder="peserta ketik angka..." disabled value="" />
              <div className="text-xs text-emerald-600">Kunci: <code>{correctNumeric ?? "-"}</code> (cocok persis = 1 poin)</div>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o) => (
                <label key={o.value} className="flex flex-col items-center gap-2 rounded-xl border p-2 text-sm hover:bg-slate-50">
                  <div className="flex w-full items-center gap-2"><input type="radio" name={`prev-${q.id}`} disabled /> <span className="font-medium">{o.label}.</span> {o.isCorrect && <span className="ml-auto text-xs text-emerald-600">✓ kunci</span>}</div>
                  {o.imageUrl ? <img src={o.imageUrl} alt={`opsi ${o.label}`} className="h-24 w-full object-contain rounded-lg border bg-white" /> : <span className="text-xs text-slate-400">{o.value !== o.label ? o.value : o.label} — belum ada gambar</span>}
                </label>
              ))}
              {q.options.length===0 && <div className="text-xs text-slate-500">Tidak ada opsi</div>}
            </div>
          )}
          <div className="text-[11px] text-slate-400">Preview peserta — gambar dari <code>{imgUrl || "-"}</code> (public/uploads/ist/...)</div>
        </div>
      </div>
    </div>
  );
}

async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`/api/v1/superadmin/stimulus/upload`, { method: "POST", headers: { "x-csrf-token": getCsrf() }, body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Gagal upload");
  return data.url as string;
}

function EditDialog({ q, sections, assessmentId, versionId, onClose, onSaved }: { q: QDetail; sections: { id: string; name: string }[]; assessmentId: string; versionId: string; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    sectionId: q.section.id,
    sequence: String(q.sequence),
    prompt: q.prompt,
    responseType: q.responseType,
    stimulusUrl: (q.stimulusAsset?.url as string) || (q.stimulusText as string) || "",
    stimulusType: q.stimulusType,
    rubric: (q.scoringReference as { rubric?: string } | null)?.rubric ?? "",
    isCorrect: (q.scoringReference as { correctValue?: string } | null)?.correctValue ?? q.options.find((o)=>o.isCorrect)?.value ?? "A",
    scoreValue: "1",
    optionA: q.options[0]?.label ?? "",
    optionB: q.options[1]?.label ?? "",
    optionC: q.options[2]?.label ?? "",
    optionD: q.options[3]?.label ?? "",
    optionE: q.options[4]?.label ?? "",
    optionAImage: (q.options[0] as QOpt)?.imageUrl ?? "",
    optionBImage: (q.options[1] as QOpt)?.imageUrl ?? "",
    optionCImage: (q.options[2] as QOpt)?.imageUrl ?? "",
    optionDImage: (q.options[3] as QOpt)?.imageUrl ?? "",
    optionEImage: (q.options[4] as QOpt)?.imageUrl ?? "",
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const isGE = form.sectionId && sections.find((s)=>s.id===form.sectionId)?.name.includes("GE");
  const isNumeric = form.responseType === "NUMERIC";
  const isWU = form.sectionId && (sections.find((s)=>s.id===form.sectionId)?.name.includes("WU") || sections.find((s)=>s.id===form.sectionId)?.name.includes("FA")) || form.responseType === "IMAGE_CHOICE";
  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true); setMsg("");
    try { const url = await uploadImage(f); setForm((s)=>({ ...s, stimulusUrl: url })); setMsg(`Upload OK → ${url}`); } catch (err) { setMsg(err instanceof Error ? err.message : String(err)); } finally { setUploading(false); }
  }
  async function handleOptFile(label: "A"|"B"|"C"|"D"|"E", e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setUploading(true); setMsg("");
    try { const url = await uploadImage(f); setForm((s)=>({ ...s, [`option${label}Image` as const]: url, [`option${label}` as const]: label })); setMsg(`Opsi ${label} upload OK → ${url}`); } catch (err) { setMsg(err instanceof Error ? err.message : String(err)); } finally { setUploading(false); }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg("");
    const options = [
      { label: "A", value: "A", sequence: 1, isCorrect: form.isCorrect === "A", scoreValue: form.isCorrect === "A" ? 1 : 0, imageUrl: (form as unknown as Record<string,string>).optionAImage || undefined },
      { label: "B", value: "B", sequence: 2, isCorrect: form.isCorrect === "B", scoreValue: form.isCorrect === "B" ? 1 : 0, imageUrl: (form as unknown as Record<string,string>).optionBImage || undefined },
      { label: "C", value: "C", sequence: 3, isCorrect: form.isCorrect === "C", scoreValue: form.isCorrect === "C" ? 1 : 0, imageUrl: (form as unknown as Record<string,string>).optionCImage || undefined },
      { label: "D", value: "D", sequence: 4, isCorrect: form.isCorrect === "D", scoreValue: form.isCorrect === "D" ? 1 : 0, imageUrl: (form as unknown as Record<string,string>).optionDImage || undefined },
      { label: "E", value: "E", sequence: 5, isCorrect: form.isCorrect === "E", scoreValue: form.isCorrect === "E" ? 1 : 0, imageUrl: (form as unknown as Record<string,string>).optionEImage || undefined },
    ].filter((o)=> isWU ? true : (o.label==="A"?form.optionA:o.label==="B"?form.optionB:o.label==="C"?form.optionC:o.label==="D"?form.optionD:form.optionE));
    const body: Record<string, unknown> = {
      sectionId: form.sectionId,
      sequence: Number(form.sequence),
      prompt: form.prompt,
      responseType: form.responseType,
      stimulusType: form.stimulusUrl ? "IMAGE" : (form.stimulusType as string) || "NONE",
      stimulusUrl: form.stimulusUrl || null,
      stimulusText: form.stimulusUrl || null,
      scoringReference: isGE ? { correctValue: form.isCorrect, rubric: form.rubric || undefined, maxScore: 2 } : { correctValue: form.isCorrect, points: 1 },
      metadata: isGE ? { group: "GE", scoringMode: "rubric_0_1_2" } : { group: sections.find((s)=>s.id===form.sectionId)?.name.split(" —")[0]?.split(" ")[0] },
      options: form.responseType==="TEXT"||form.responseType==="NUMERIC" ? [] : options,
    };
    const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions/${q.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) setMsg(data.error || "Gagal");
    else { onSaved(); onClose(); window.location.reload(); }
    setLoading(false);
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => void onClose()}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-6" onClick={(e)=>e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Edit Soal #{q.sequence} — {q.section.name}</h3><Button variant="ghost" size="sm" onClick={() => void onClose()}>Tutup</Button></div>
        <form onSubmit={(e) => { void submit(e); }} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs">Section<select value={form.sectionId} onChange={(e)=>setForm({...form,sectionId:e.target.value})} className="w-full rounded-xl border px-3 py-2 text-sm">{sections.map((s)=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label className="text-xs">Sequence<Input value={form.sequence} onChange={(e)=>setForm({...form,sequence:e.target.value})} type="number" required /></label>
          </div>
          <label className="text-xs">Prompt<textarea value={form.prompt} onChange={(e)=>setForm({...form,prompt:e.target.value})} rows={2} className="w-full rounded-xl border px-3 py-2 text-sm" required /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs">Response Type<select value={form.responseType} onChange={(e)=>setForm({...form,responseType:e.target.value})} className="w-full rounded-xl border px-3 py-2 text-sm"><option value="SINGLE_CHOICE">SINGLE_CHOICE</option><option value="IMAGE_CHOICE">IMAGE_CHOICE</option><option value="TEXT">TEXT</option><option value="NUMERIC">NUMERIC</option><option value="MULTIPLE_CHOICE">MULTIPLE_CHOICE</option><option value="TRUE_FALSE">TRUE_FALSE</option></select></label>
            <label className="text-xs">Stimulus URL<Input value={form.stimulusUrl} onChange={(e)=>setForm({...form,stimulusUrl:e.target.value})} placeholder="/uploads/ist/wu-137.svg" /></label>
          </div>
          {form.responseType!=="TEXT" && !isNumeric && !isWU && (
            <div className="grid gap-3 sm:grid-cols-4">
              <label className="text-xs">Option A<Input value={form.optionA} onChange={(e)=>setForm({...form,optionA:e.target.value})} /></label>
              <label className="text-xs">Option B<Input value={form.optionB} onChange={(e)=>setForm({...form,optionB:e.target.value})} /></label>
              <label className="text-xs">Option C<Input value={form.optionC} onChange={(e)=>setForm({...form,optionC:e.target.value})} /></label>
              <label className="text-xs">Option D<Input value={form.optionD} onChange={(e)=>setForm({...form,optionD:e.target.value})} /></label>
            </div>
          )}
          {isWU && !isNumeric && (
            <div className="space-y-2">
              <div className="text-xs font-medium">Jawaban berupa Gambar — Upload per opsi (WU 5 opsi A-E)</div>
              <div className="grid gap-3 sm:grid-cols-2">
                {(["A","B","C","D","E"] as const).map((lbl)=>(
                  <div key={lbl} className="rounded-xl border p-2">
                    <div className="text-xs font-medium">Opsi {lbl} {form.isCorrect===lbl && <span className="text-emerald-600">● kunci</span>}</div>
                    <Input type="file" accept="image/*" onChange={(e)=>{ void handleOptFile(lbl,e); }} className="mt-1" />
                    {(form as unknown as Record<string,string>)[`option${lbl}Image`] && <img src={(form as unknown as Record<string,string>)[`option${lbl}Image`]} alt={`opsi ${lbl}`} className="mt-1 h-24 w-full object-contain rounded-lg border bg-white" />}
                    <Input value={(form as unknown as Record<string,string>)[`option${lbl}Image`] ?? ""} onChange={(e)=>setForm((s)=>({ ...s, [`option${lbl}Image` as const]: e.target.value }))} placeholder={`/uploads/ist/wu-${q.sequence}-${lbl.toLowerCase()}.png`} className="mt-1 text-xs" />
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-slate-500">Kunci: pilih A/B/C/D/E di atas. Untuk bulk semua soal WU, pakai tombol di bawah tabel.</div>
            </div>
          )}
          {isNumeric ? (
            <div>
              <label className="text-xs">Kunci Jawaban Angka (RA/ZR)<Input value={form.isCorrect} onChange={(e)=>setForm({...form,isCorrect:e.target.value})} placeholder="contoh: 42 atau 3.14" /></label>
              <div className="text-[11px] text-slate-500">Peserta ketik angka; cocok persis dengan kunci = 1 poin (engine <code>src/lib/assessment/ist/engine.ts:37</code>).</div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs">Kunci (A/B/C/D/E)<select value={form.isCorrect} onChange={(e)=>setForm({...form,isCorrect:e.target.value})} className="w-full rounded-xl border px-3 py-2 text-sm"><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option><option value="E">E</option></select></label>
              <div className="text-xs text-slate-500 pt-5">{isGE ? "GE: 0/1/2 via rubrik" : "WU 5 opsi, lainnya 0/1"}</div>
            </div>
          )}
          <div>
            <label className="text-xs">Upload Gambar Soal (Stimulus)</label>
            {isWU ? (
              <div className="rounded-xl border-2 border-green-200 bg-green-50 p-3">
                <div className="text-xs font-bold text-green-700">WU/FA — Soal Gambar Kubus/Figur (Stimulus)</div>
                <div className="mt-2 flex gap-2">
                  <Input type="file" accept="image/*" onChange={(e) => { void handleFile(e); }} disabled={uploading} className="flex-1" />
                  {uploading && <span className="text-xs text-green-600">Uploading...</span>}
                </div>
                {form.stimulusUrl ? (
                  <div className="mt-2 overflow-hidden rounded-xl border bg-white"><img src={form.stimulusUrl} alt="stimulus preview" className="max-h-48 w-full object-contain" /><div className="p-1 text-center text-[11px] text-slate-500">{form.stimulusUrl}</div></div>
                ) : (
                  <div className="mt-2 rounded-xl border border-dashed bg-white p-4 text-center text-xs text-slate-400">Belum ada gambar soal — pilih file kubus net di atas</div>
                )}
                <Input value={form.stimulusUrl} onChange={(e)=>setForm({...form,stimulusUrl:e.target.value})} placeholder="/uploads/ist/wu-soal-137.png" className="mt-2 text-xs" />
                <div className="mt-1 text-[11px] text-green-600">Pilih file → auto upload → URL terisi. Untuk 20 soal sekaligus pakai bulk di bawah tabel.</div>
              </div>
            ) : (
              <>
                <Input type="file" accept="image/*" onChange={(e) => { void handleFile(e); }} disabled={uploading} />
                {form.stimulusUrl && <div className="mt-1 overflow-hidden rounded-xl border"><img src={form.stimulusUrl} alt="preview" className="max-h-40 w-full object-contain" /></div>}
              </>
            )}
            <div className="text-[11px] text-slate-500">Pilih file → auto upload ke <code>public/uploads/ist/</code> → URL terisi otomatis. Max 5MB, image/*.</div>
          </div>
          {isGE && <label className="text-xs">Rubrik GE<textarea value={form.rubric} onChange={(e)=>setForm({...form,rubric:e.target.value})} rows={2} className="w-full rounded-xl border px-3 py-2 text-sm" placeholder="2=tepat,1=parsial,0=salah" /></label>}
          {msg && <div className="text-xs text-red-600">{msg}</div>}
          {uploading && <div className="text-xs text-green-600">Mengupload...</div>}
          <div className="flex gap-2"><Button type="submit" disabled={loading}>{loading?"Menyimpan...":"Simpan"}</Button><Button type="button" variant="outline" onClick={() => void onClose()}>Batal</Button></div>
        </form>
      </div>
    </div>
  );
}

function SectionInstructionsEditor({ assessmentId, versionId, sections, isDraft, isIST }: { assessmentId: string; versionId: string; sections: { id: string; name: string; sequence: number; instructions?: string | null; examples?: unknown; description?: string | null; timeLimitSeconds?: number | null }[]; isDraft: boolean; isIST?: boolean }) {
  void isIST; // IST flag untuk future, ME varian tetap dikelola
  const [editing, setEditing] = useState<string | null>(null);
  const [forms, setForms] = useState<Record<string, { instructions: string; examples: string; timeLimitSeconds: string }>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [msg, setMsg] = useState<Record<string, string>>({});
  useEffect(() => {
    const init: Record<string, { instructions: string; examples: string; timeLimitSeconds: string }> = {};
    for (const s of sections) {
      init[s.id] = {
        instructions: (s.instructions as string) ?? "",
        examples: s.examples ? JSON.stringify(s.examples, null, 2) : "",
        timeLimitSeconds: s.timeLimitSeconds ? String(s.timeLimitSeconds) : "",
      };
    }
    setForms(init);
  }, [sections]);
  async function save(sectionId: string) {
    const f = forms[sectionId];
    if (!f) return;
    setSaving(sectionId);
    setMsg((m) => ({ ...m, [sectionId]: "" }));
    let parsedExamples: unknown = undefined;
    const sec = sections.find((s) => s.id === sectionId);
    const isME = sec?.name.includes("ME") ?? false;
    if (isME && f.examples.trim()) {
      // ME: preserve variants — jika form ada JSON, pakai itu; jika kosong preserve existing
      try {
        parsedExamples = JSON.parse(f.examples);
      } catch {
        setMsg((m) => ({ ...m, [sectionId]: "Examples harus JSON valid" }));
        setSaving(null);
        return;
      }
    } else if (isME && !f.examples.trim()) {
      parsedExamples = sec?.examples ?? undefined;
    } else if (f.examples.trim()) {
      try {
        parsedExamples = JSON.parse(f.examples);
      } catch {
        setMsg((m) => ({ ...m, [sectionId]: "Examples harus JSON valid" }));
        setSaving(null);
        return;
      }
    }
    try {
      const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/sections/${sectionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({
          instructions: f.instructions || null,
          examples: parsedExamples ?? null,
          timeLimitSeconds: f.timeLimitSeconds ? Number(f.timeLimitSeconds) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) setMsg((m) => ({ ...m, [sectionId]: data.error || "Gagal simpan" }));
      else {
        setMsg((m) => ({ ...m, [sectionId]: "Tersimpan & auto-sync ke Published ✓" }));
        setEditing(null);
        setTimeout(() => window.location.reload(), 600);
      }
    } catch (e) {
      setMsg((m) => ({ ...m, [sectionId]: e instanceof Error ? e.message : String(e) }));
    } finally {
      setSaving(null);
    }
  }
  return (
    <Card className="border-green-200">
      <CardHeader><CardTitle className="text-base">Petunjuk per Seksi — Instructions & Examples (auto-sync ke Published)</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="rounded-xl bg-green-50 p-3 text-xs leading-relaxed text-green-700">Isi <b>instructions</b> (petunjuk pengerjaan seksi) & <b>examples</b> (JSON contoh soal) per seksi. Disimpan di <code>AssessmentSection.instructions/examples</code> dan auto-sync ke Published agar peserta langsung lihat — tampil di session sebagai modal & inline petunjuk (contoh ditampilkan mudah: prompt/cara/jawaban), dengan per-section timer. ME 3 varian gambar di atas.</div>
        {sections.map((s) => (
          <div key={s.id} className="rounded-xl border p-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">{s.sequence}. {s.name} {s.timeLimitSeconds ? <span className="text-xs text-slate-400">• {s.timeLimitSeconds}s</span> : <span className="text-xs text-amber-600">• timer belum set</span>}</div>
              <Button size="sm" variant={editing === s.id ? "default" : "outline"} onClick={() => setEditing(editing === s.id ? null : s.id)} disabled={!isDraft}>{editing === s.id ? "Tutup" : "Edit Petunjuk"}</Button>
            </div>
            {s.instructions && editing !== s.id && <div className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-2 text-xs leading-relaxed">{s.instructions}</div>}
            {(s.examples as unknown) != null && editing !== s.id && (
              <div className="mt-1 rounded-lg bg-white p-2 text-[11px]">
                {(() => {
                  const ex = s.examples as Record<string, unknown>;
                  const isME = s.name.includes("ME");
                  if (isME) {
                    const variants = (ex as Record<string, unknown>)?.variants as Array<{id:string, label:string, petunjukImageUrl:string}> | undefined;
                    const singleImg = (ex as Record<string, string>)?.petunjukImageUrl;
                    if (variants && variants.length>0) {
                      return <div className="space-y-2"><div className="text-[11px] font-medium text-green-700">3 Varian ME (random per peserta):</div><div className="grid grid-cols-3 gap-2">{variants.map(v=> <div key={v.id} className="text-center"><div className="text-[10px] font-semibold">{v.id}</div><img src={v.petunjukImageUrl} alt={v.id} className="max-h-24 w-full rounded border object-contain" /></div>)}</div><pre className="whitespace-pre-wrap text-[10px] text-slate-500">{JSON.stringify(s.examples as unknown as object, null, 2)}</pre></div>;
                    }
                    if (singleImg) return <div className="space-y-2"><div className="text-[11px] font-medium text-green-700">Gambar Petunjuk ME:</div><img src={singleImg} alt="Petunjuk ME" className="max-h-48 rounded-lg border object-contain" /><pre className="whitespace-pre-wrap text-[10px] text-slate-500">{JSON.stringify(s.examples as unknown as object, null, 2)}</pre></div>;
                  }
                  return <pre className="whitespace-pre-wrap">{typeof s.examples === "string" ? (s.examples as string) : JSON.stringify(s.examples as unknown as object, null, 2)}</pre>;
                })()}
              </div>
            )}
            {editing === s.id && (
              <div className="mt-3 space-y-2">
                <label className="text-xs font-medium">Timer seksi (detik)<Input value={forms[s.id]?.timeLimitSeconds ?? ""} onChange={(e) => setForms((f) => ({ ...f, [s.id]: { ...f[s.id], timeLimitSeconds: e.target.value } }))} type="number" placeholder="360" /></label>
                <label className="text-xs font-medium">Instructions (petunjuk seksi)<textarea value={forms[s.id]?.instructions ?? ""} onChange={(e) => setForms((f) => ({ ...f, [s.id]: { ...f[s.id], instructions: e.target.value } }))} rows={4} className="w-full rounded-xl border px-3 py-2 text-sm" placeholder="Tulis petunjuk lengkap seksi ini — akan tampil sebelum seksi dimulai" /></label>
                {s.name.includes("ME") && (
                  <div className="rounded-xl border-2 border-green-200 bg-green-50 p-3">
                    <div className="text-xs font-bold text-green-700">ME — 3 Varian Gambar Petunjuk (A/B/C) — Random per peserta</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">Upload <b>3 gambar</b> (satu per paket A/B/C). Saat peserta mulai sesi IST, server pilih <b>1 dari 3 secara acak & aman</b> (`crypto.randomInt`) dan simpan di `session.metadata.meVariant`. Gambar hanya tampil sekali di modal ME, setelah &quot;Saya Mengerti — Mulai & Kunci&quot; tidak dapat dilihat lagi. Soal ME 20 per varian (total 60 di DB, peserta hanya dapat 20). Validasi: tiap varian wajib 20 soal dengan kunci.</p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      {(["ME-A","ME-B","ME-C"] as const).map((variantId) => {
                        const label = variantId === "ME-A" ? "Paket A" : variantId === "ME-B" ? "Paket B" : "Paket C";
                        let imgUrl: string | null = null;
                        try {
                          const raw = forms[s.id]?.examples ? JSON.parse(forms[s.id].examples) as Record<string, unknown> : (s.examples as Record<string, unknown> | null) ?? {};
                          const variants = (raw as Record<string, unknown>)?.variants as Array<{id:string, petunjukImageUrl:string}> | undefined;
                          if (variants) {
                            imgUrl = variants.find(v=>v.id===variantId)?.petunjukImageUrl ?? null;
                          }
                          if (!imgUrl) {
                            const fallback = (raw as Record<string, string>)?.petunjukImageUrl;
                            if (fallback && variantId==="ME-A") imgUrl = fallback;
                          }
                          if (!imgUrl && variantId==="ME-A") imgUrl = "/images/ist-me-petunjuk.svg";
                        } catch {}
                        return (
                          <div key={variantId} className="rounded-xl border bg-white p-2">
                            <div className="text-center text-xs font-semibold text-green-700">{label} <span className="font-mono text-[10px] text-slate-400">({variantId})</span></div>
                            {imgUrl ? <img src={imgUrl} alt={`ME ${variantId}`} className="mt-1 max-h-32 w-full rounded-lg border object-contain bg-slate-50" /> : <div className="mt-1 flex h-32 items-center justify-center rounded-lg border border-dashed bg-slate-50 text-[11px] text-slate-400">Belum ada gambar</div>}
                            <label className="mt-2 flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-green-200 bg-green-50 px-2 py-2 text-[11px] hover:bg-green-100">
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                  void (async () => {
                                    const f = e.target.files?.[0];
                                    if (!f) return;
                                    setSaving(s.id);
                                    try {
                                      const url = await uploadImage(f);
                                      let cur: Record<string, unknown> = {};
                                      let raw: unknown = null;
                                      try { raw = forms[s.id]?.examples ? JSON.parse(forms[s.id].examples) : (s.examples ?? {}); } catch { raw = {}; }
                                      if (Array.isArray(raw)) {
                                        cur = { examples: raw, variants: [{id:"ME-A", label:"Paket A", petunjukImageUrl: variantId==="ME-A"?url:"/images/ist-me-petunjuk.svg"}, {id:"ME-B", label:"Paket B", petunjukImageUrl: variantId==="ME-B"?url:"/images/ist-me-petunjuk.svg"}, {id:"ME-C", label:"Paket C", petunjukImageUrl: variantId==="ME-C"?url:"/images/ist-me-petunjuk.svg"}], memorizationSeconds:180, questionSeconds:360 };
                                        const v = (cur.variants as Array<Record<string,string>>).find(x=>x.id===variantId);
                                        if(v) v.petunjukImageUrl = url;
                                      } else {
                                        cur = (raw as Record<string, unknown>) ?? {};
                                        const variants = (cur.variants as Array<{id:string, petunjukImageUrl:string, label:string}> | undefined) ?? [
                                          {id:"ME-A", label:"Paket A", petunjukImageUrl:"/images/ist-me-petunjuk.svg"},
                                          {id:"ME-B", label:"Paket B", petunjukImageUrl:"/images/ist-me-petunjuk.svg"},
                                          {id:"ME-C", label:"Paket C", petunjukImageUrl:"/images/ist-me-petunjuk.svg"},
                                        ];
                                        const existing = variants.find(v=>v.id===variantId);
                                        if(existing) existing.petunjukImageUrl = url;
                                        else variants.push({id:variantId, label, petunjukImageUrl:url});
                                        cur.variants = variants;
                                        if (!cur.memorizationSeconds) cur.memorizationSeconds = 180;
                                        if (!cur.questionSeconds) cur.questionSeconds = 360;
                                        // legacy single field sync untuk fallback
                                        if (variantId==="ME-A") cur.petunjukImageUrl = url;
                                      }
                                      setForms((prev) => ({ ...prev, [s.id]: { ...prev[s.id], examples: JSON.stringify(cur, null, 2) } }));
                                      setMsg((m) => ({ ...m, [s.id]: `${label} upload OK → ${url} — klik Simpan` }));
                                    } catch (err) {
                                      setMsg((m) => ({ ...m, [s.id]: err instanceof Error ? err.message : String(err) }));
                                    } finally { setSaving(null); }
                                  })();
                                }}
                              />
                              <span className="rounded-full bg-green-600 px-3 py-1 text-white">Upload {label}</span>
                              <span className="text-[10px] text-slate-500">PNG/JPG/WEBP 5MB</span>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                    {(() => {
                      try {
                        const raw = forms[s.id]?.examples ? JSON.parse(forms[s.id].examples) : s.examples;
                        const vars = (raw as Record<string, unknown>)?.variants as Array<unknown> | undefined;
                        if (!vars || vars.length !==3) return <div className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-center text-[11px] text-amber-700">⚠ Belum lengkap 3 varian — peserta akan fallback ke 1 varian</div>;
                      } catch {}
                      return <div className="mt-2 rounded-lg bg-emerald-50 px-2 py-1 text-center text-[11px] text-emerald-700">✓ 3 varian lengkap — random aman per sesi</div>;
                    })()}
                  </div>
                )}
                <label className="text-xs font-medium">Examples (JSON) {isIST && <span className="font-normal text-slate-400">— IST opsional, untuk contoh soal (tampil mudah di peserta)</span>}<textarea value={forms[s.id]?.examples ?? ""} onChange={(e) => setForms((f) => ({ ...f, [s.id]: { ...f[s.id], examples: e.target.value } }))} rows={4} className="w-full rounded-xl border px-3 py-2 font-mono text-xs" placeholder='[{"prompt":"Contoh WA","cara":"Cari sinonim","answer":"gesit"}]' /></label>
                {msg[s.id] && <div className="text-xs text-slate-600">{msg[s.id]}</div>}
                <div className="flex gap-2"><Button size="sm" onClick={() => { void save(s.id); }} disabled={saving === s.id}>{saving === s.id ? "Menyimpan..." : "Simpan"}</Button><Button size="sm" variant="outline" onClick={() => setEditing(null)}>Batal</Button></div>
              </div>
            )}
          </div>
        ))}
        {!isDraft && <div className="text-xs text-amber-700">Hanya DRAFT yang bisa edit petunjuk — Published auto-sync, tidak edit langsung.</div>}
      </CardContent>
    </Card>
  );
}

export function QuestionManager({
  assessmentId,
  versionId,
  versionStatus,
  sections,
  questions,
  isIST,
}: {
  assessmentId: string;
  versionId: string;
  versionStatus: string;
  sections: { id: string; name: string; sequence: number; timeLimitSeconds?: number | null; instructions?: string | null; examples?: unknown; description?: string | null }[];
  questions: Array<{ id: string; prompt: string; sequence: number; responseType: string; section: { id: string; name: string } }>;
  isIST?: boolean;
}) {
  const isDraft = versionStatus === "DRAFT" || versionStatus === "REVISION_REQUESTED";
  const [tab, setTab] = useState<"single" | "bulk">("single");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [sectionForm, setSectionForm] = useState({ name: "", sequence: String(sections.length + 1), timeLimitSeconds: "" });
  const [previewQ, setPreviewQ] = useState<QDetail | null>(null);
  const [editQ, setEditQ] = useState<QDetail | null>(null);

  const [form, setForm] = useState({
    sectionId: sections[0]?.id ?? "",
    sequence: String((questions.length ? Math.max(...questions.map((q) => q.sequence)) : 0) + 1),
    prompt: "",
    responseType: "SINGLE_CHOICE",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    optionE: "",
    isCorrect: "A",
    scoreValue: "1",
    stimulusUrl: "",
    rubric: "",
    optionAImage: "",
    optionBImage: "",
    optionCImage: "",
    optionDImage: "",
    optionEImage: "",
  });
  const selectedSection = sections.find((s) => s.id === form.sectionId);
  const isGE = isIST && selectedSection?.name.includes("GE");
  const isSingleWU = form.responseType === "IMAGE_CHOICE" || !!selectedSection?.name.includes("WU") || !!selectedSection?.name.includes("FA");
  const [uploadingSingle, setUploadingSingle] = useState(false);
  async function handleSingleOptUpload(label: "A"|"B"|"C"|"D"|"E", e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setUploadingSingle(true); setMsg("");
    try { const url = await uploadImage(f); setForm((s)=>({ ...s, [`option${label}Image` as const]: url, [`option${label}` as const]: label })); setMsg(`Opsi ${label} upload OK → ${url}`); } catch (err) { setMsg(err instanceof Error ? err.message : String(err)); } finally { setUploadingSingle(false); }
  }
  async function handleSingleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setUploadingSingle(true); setMsg("");
    try { const url = await uploadImage(f); setForm((s)=>({ ...s, stimulusUrl: url })); setMsg(`Upload OK → ${url}`); } catch (err) { setMsg(err instanceof Error ? err.message : String(err)); } finally { setUploadingSingle(false); }
  }

  async function handleSingle(e: React.FormEvent) {
    e.preventDefault();
    if (!isDraft) { setMsg("Hanya DRAFT yang bisa tambah soal"); return; }
    setLoading(true);
    setMsg("");
    try {
      const options = [
        { label: "A", value: "A", sequence: 1, isCorrect: form.isCorrect === "A", scoreValue: form.isCorrect === "A" ? Number(form.scoreValue) : 0, imageUrl: (form as unknown as Record<string,string>).optionAImage || undefined },
        { label: "B", value: "B", sequence: 2, isCorrect: form.isCorrect === "B", scoreValue: form.isCorrect === "B" ? Number(form.scoreValue) : 0, imageUrl: (form as unknown as Record<string,string>).optionBImage || undefined },
        { label: "C", value: "C", sequence: 3, isCorrect: form.isCorrect === "C", scoreValue: form.isCorrect === "C" ? Number(form.scoreValue) : 0, imageUrl: (form as unknown as Record<string,string>).optionCImage || undefined },
        { label: "D", value: "D", sequence: 4, isCorrect: form.isCorrect === "D", scoreValue: form.isCorrect === "D" ? Number(form.scoreValue) : 0, imageUrl: (form as unknown as Record<string,string>).optionDImage || undefined },
        { label: "E", value: "E", sequence: 5, isCorrect: form.isCorrect === "E", scoreValue: form.isCorrect === "E" ? Number(form.scoreValue) : 0, imageUrl: (form as unknown as Record<string,string>).optionEImage || undefined },
      ].filter((o) => isSingleWU ? true : (o.label === "A" ? form.optionA : o.label === "B" ? form.optionB : o.label === "C" ? form.optionC : o.label === "D" ? form.optionD : form.optionE));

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
            scoringReference: isGE ? { correctValue: form.isCorrect, rubric: form.rubric || undefined, maxScore: 2 } : { correctValue: form.isCorrect, points: Number(form.scoreValue) },
            metadata: isGE ? { group: "GE", scoringMode: "rubric_0_1_2" } : { group: selectedSection?.name.split(" —")[0]?.split(" ")[0] ?? undefined },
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

  async function openPreview(id: string) {
    const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions/${id}`, { headers: { "x-csrf-token": getCsrf() } });
    const data = await res.json();
    if (res.ok) setPreviewQ(data);
  }
  async function openEdit(id: string) {
    const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions/${id}`, { headers: { "x-csrf-token": getCsrf() } });
    const data = await res.json();
    if (res.ok) setEditQ(data);
  }
  async function handleDelete(id: string) {
    if (!confirm("Hapus soal ini?")) return;
    const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions/${id}`, { method: "DELETE", headers: { "x-csrf-token": getCsrf() } });
    const data = await res.json();
    if (!res.ok) alert(data.error || "Gagal hapus");
    else window.location.reload();
  }

  const [bulkWUUploading, setBulkWUUploading] = useState(false);
  const [bulkWUMsg, setBulkWUMsg] = useState("");
  const [bulkWUSoalUploading, setBulkWUSoalUploading] = useState(false);
  const [bulkWUSoalMsg, setBulkWUSoalMsg] = useState("");
  async function handleBulkWUSoalImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (files.length !== 20 && !confirm(`Kamu pilih ${files.length} file. WU soal butuh 20 gambar (WU-1..20). Lanjut dengan ${files.length} file (berurutan)?`)) return;
    setBulkWUSoalUploading(true); setBulkWUSoalMsg(`Mengupload ${files.length} soal...`);
    try {
      const wuQuestions = questions.filter((q) => q.section.name.includes("WU")).sort((a,b)=>a.sequence-b.sequence);
      const sortedFiles = Array.from(files).sort((a,b)=>a.name.localeCompare(b.name));
      const uploadedUrls: string[] = [];
      for (let i=0;i<sortedFiles.length;i++) { const url = await uploadImage(sortedFiles[i]); uploadedUrls.push(url); setBulkWUSoalMsg(`Upload soal ${i+1}/${sortedFiles.length} OK`); }
      for (let qi=0; qi<wuQuestions.length && qi<uploadedUrls.length; qi++) {
        const q = wuQuestions[qi];
        await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions/${q.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
          body: JSON.stringify({ stimulusType: "IMAGE", stimulusUrl: uploadedUrls[qi], stimulusText: uploadedUrls[qi] }),
        });
        setBulkWUSoalMsg(`Assign soal WU ${qi+1}/${wuQuestions.length} OK`);
      }
      setBulkWUSoalMsg(`Selesai — ${uploadedUrls.length} gambar soal ter-assign ke ${Math.min(wuQuestions.length, uploadedUrls.length)} soal WU. Refresh...`);
      setTimeout(()=>window.location.reload(), 800);
    } catch (err) { setBulkWUSoalMsg(err instanceof Error ? err.message : String(err)); }
    finally { setBulkWUSoalUploading(false); }
  }
  async function handleBulkWUImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const wuQuestions = questions.filter((q) => q.section.name.includes("WU")).sort((a,b)=>a.sequence-b.sequence);
    const isFiveMode = files.length === 5;
    if (files.length !== 100 && files.length !== 5 && !confirm(`Kamu pilih ${files.length} file. WU bisa: 5 gambar (sama untuk 20 soal) atau 100 gambar (20×5). Lanjut dengan ${files.length} file?`)) return;
    setBulkWUUploading(true); setBulkWUMsg(`Mengupload ${files.length} gambar...`);
    try {
      const sortedFiles = Array.from(files).sort((a,b)=>a.name.localeCompare(b.name));
      const uploadedUrls: string[] = [];
      for (let i=0;i<sortedFiles.length;i++) {
        const url = await uploadImage(sortedFiles[i]);
        uploadedUrls.push(url);
        setBulkWUMsg(`Upload ${i+1}/${sortedFiles.length} OK`);
      }
      if (isFiveMode) {
        // 5 gambar → pakai sama untuk 20 soal
        for (let qi=0; qi<wuQuestions.length; qi++) {
          const q = wuQuestions[qi];
          const resQ = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions/${q.id}`, { headers: { "x-csrf-token": getCsrf() } });
          const detail = await resQ.json() as QDetail;
          const opts = detail.options.length ? detail.options : [{label:"A",value:"A",sequence:1,isCorrect:false},{label:"B",value:"B",sequence:2,isCorrect:false},{label:"C",value:"C",sequence:3,isCorrect:false},{label:"D",value:"D",sequence:4,isCorrect:false},{label:"E",value:"E",sequence:5,isCorrect:false}] as QOpt[];
          const newOpts = opts.map((o, idx) => ({ label: o.label, value: o.value, sequence: o.sequence, isCorrect: o.isCorrect, scoreValue: o.scoreValue, imageUrl: uploadedUrls[idx] ?? (o as QOpt).imageUrl }));
          await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions/${q.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
            body: JSON.stringify({ options: newOpts }),
          });
          setBulkWUMsg(`Assign soal WU ${qi+1}/${wuQuestions.length} OK (5 gambar sama)`);
        }
        setBulkWUMsg(`Selesai — 5 gambar dipakai untuk 20 soal WU (100 opsi). Refresh...`);
      } else {
        // 100 gambar → 5 per soal berurutan
        for (let qi=0; qi<wuQuestions.length; qi++) {
          const q = wuQuestions[qi];
          const base = qi*5;
          const urls = uploadedUrls.slice(base, base+5);
          if (urls.length===0) break;
          const resQ = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions/${q.id}`, { headers: { "x-csrf-token": getCsrf() } });
          const detail = await resQ.json() as QDetail;
          const opts = detail.options.length ? detail.options : [{label:"A",value:"A",sequence:1,isCorrect:false},{label:"B",value:"B",sequence:2,isCorrect:false},{label:"C",value:"C",sequence:3,isCorrect:false},{label:"D",value:"D",sequence:4,isCorrect:false},{label:"E",value:"E",sequence:5,isCorrect:false}] as QOpt[];
          const newOpts = opts.map((o, idx) => ({ label: o.label, value: o.value, sequence: o.sequence, isCorrect: o.isCorrect, scoreValue: o.scoreValue, imageUrl: urls[idx] ?? (o as QOpt).imageUrl }));
          await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/questions/${q.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
            body: JSON.stringify({ options: newOpts }),
          });
          setBulkWUMsg(`Assign soal WU ${qi+1}/${wuQuestions.length} OK`);
        }
        setBulkWUMsg(`Selesai — ${uploadedUrls.length} gambar ter-assign ke ${wuQuestions.length} soal WU. Refresh...`);
      }
      setTimeout(()=>window.location.reload(), 800);
    } catch (err) { setBulkWUMsg(err instanceof Error ? err.message : String(err)); }
    finally { setBulkWUUploading(false); }
  }

  function downloadTemplate() {
    const csv = `prompt,responseType,sequence,optionA,optionB,optionC,optionD,isCorrect,scoreValue,stimulusUrl
"Soal contoh 1: pilih jawaban benar",SINGLE_CHOICE,6,Option A,Option B,Option C,Option D,A,1,
"Soal contoh 2: stimulus gambar",IMAGE_CHOICE,7,Opt A,Opt B,Opt C,Opt D,B,1,/uploads/ist/wu-137.svg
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
        <CardHeader><CardTitle className="text-base">Sections / Subtests {isIST && <span className="text-xs font-normal text-slate-500">— IST 71′ (ME: 180+360s)</span>}</CardTitle></CardHeader>
        <CardContent>
          <div className="mb-4 space-y-2">
            {sections.map((section) => <div key={section.id} className="flex items-center justify-between rounded-xl border border-green-100 bg-green-50/50 px-3 py-2 text-sm"><span>{section.sequence}. {section.name} <span className="text-xs text-slate-400">{section.timeLimitSeconds ? `${Math.round(section.timeLimitSeconds/60)}′ (${section.timeLimitSeconds}s)` : "timer belum set"}</span></span><Badge variant="secondary">{questions.filter((q) => q.section.name === section.name).length} soal</Badge></div>)}
            {sections.length === 0 && <p className="text-sm text-slate-500">Belum ada section. Buat section sebelum menambahkan soal.</p>}
          </div>
          <form onSubmit={(e) => { void handleSection(e); }} className="grid gap-3 sm:grid-cols-[1fr_120px_160px_auto] sm:items-end">
            <label className="text-xs font-medium">Nama section<Input value={sectionForm.name} onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })} placeholder="Section A" required /></label>
            <label className="text-xs font-medium">Urutan<Input type="number" min="1" value={sectionForm.sequence} onChange={(e) => setSectionForm({ ...sectionForm, sequence: e.target.value })} required /></label>
            <label className="text-xs font-medium">Timer (detik)<Input type="number" min="1" value={sectionForm.timeLimitSeconds} onChange={(e) => setSectionForm({ ...sectionForm, timeLimitSeconds: e.target.value })} placeholder="Opsional" /></label>
            <Button type="submit" disabled={loading || !isDraft}>Tambah Section</Button>
          </form>
        </CardContent>
      </Card>

      <SectionInstructionsEditor assessmentId={assessmentId} versionId={versionId} sections={sections as unknown as { id: string; name: string; sequence: number; instructions?: string | null; examples?: unknown; description?: string | null; timeLimitSeconds?: number | null }[]} isDraft={isDraft} isIST={isIST} />

      <Card>
        <CardHeader><CardTitle>Soal — {questions.length} soal di versi DRAFT ({versionStatus})</CardTitle></CardHeader>
        <CardContent>
          {questions.length === 0 ? <div className="text-sm text-slate-500">Belum ada soal</div> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">#</th><th>Section</th><th>Prompt</th><th>Type</th><th>Aksi</th></tr></thead>
                <tbody>
                  {questions.map((q) => (
                    <tr key={q.id} className="border-t">
                      <td className="py-2">{q.sequence}</td>
                      <td className="text-xs">{q.section.name.split(" —")[0]}</td>
                      <td className="max-w-[320px] truncate" title={q.prompt}>{q.prompt}</td>
                      <td><Badge variant="secondary" className="text-[11px]">{q.responseType}</Badge></td>
                      <td className="flex gap-1 py-2">
                        <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={()=>{ void openPreview(q.id); }}>Preview</Button>
                        <Button size="sm" variant="outline" className="h-7 px-2 text-xs" disabled={!isDraft} onClick={()=>{ void openEdit(q.id); }}>Edit</Button>
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-600" disabled={!isDraft} onClick={()=>{ void handleDelete(q.id); }}>Hapus</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
      {isIST && questions.some((q)=>q.section.name.includes("WU")) && (
        <>
          <Card className="border-green-200 bg-green-50/30">
            <CardHeader><CardTitle className="text-sm">WU — Upload Soal Gambar Sekaligus (20 gambar)</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <div className="text-xs text-slate-600">Pilih <b>20 gambar soal</b> (kubus net) sekaligus — urut WU-1..20 berdasarkan <code>nama file</code> sort alphabet. Akan di-upload ke <code>public/uploads/ist/</code> dan auto-set <code>stimulus</code> tiap soal.</div>
              <Input type="file" accept="image/*" multiple onChange={(e) => { void handleBulkWUSoalImages(e); }} disabled={bulkWUSoalUploading || !isDraft} />
              {bulkWUSoalUploading && <div className="text-xs text-green-600">{bulkWUSoalMsg}</div>}
              {!bulkWUSoalUploading && bulkWUSoalMsg && <div className="text-xs text-slate-600">{bulkWUSoalMsg}</div>}
            </CardContent>
          </Card>
          <Card className="border-amber-200 bg-amber-50/30">
            <CardHeader><CardTitle className="text-sm">WU — Upload Jawaban Gambar Sekaligus (5 atau 100 gambar)</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <div className="text-xs text-slate-600">
                <b>Opsi 1 — 5 gambar (kamu punya A,B,C,D,E saja):</b> pilih 5 file → otomatis dipakai ke <b>20 soal sekaligus</b> (WU-1 A-E ... WU-20 A-E sama).<br/>
                <b>Opsi 2 — 100 gambar (20×5):</b> pilih 100 file urut A-E per soal → 5 pertama → WU-1 A-E, 5 berikut → WU-2 A-E, dst.<br/>
                Urutan berdasarkan <code>nama file</code> sort alphabet — namai <code>a.png b.png c.png d.png e.png</code> atau <code>wu-1-a.png ...</code>.
              </div>
              <Input type="file" accept="image/*" multiple onChange={(e) => { void handleBulkWUImages(e); }} disabled={bulkWUUploading || !isDraft} />
              {bulkWUUploading && <div className="text-xs text-green-600">{bulkWUMsg}</div>}
              {!bulkWUUploading && bulkWUMsg && <div className="text-xs text-slate-600">{bulkWUMsg}</div>}
              <div className="text-[11px] text-slate-500">Juga bisa edit per soal via Edit (upload per opsi A-E). Stimulus soal juga bisa bulk di card atas.</div>
            </CardContent>
          </Card>
        </>
      )}
      {previewQ && <QuestionPreview q={previewQ} onClose={()=>setPreviewQ(null)} />}
      {editQ && <EditDialog q={editQ} sections={sections} assessmentId={assessmentId} versionId={versionId} onClose={()=>setEditQ(null)} onSaved={()=>setMsg("Tersimpan")} />}

      {!isDraft && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Versi ini {versionStatus}, tidak bisa edit/hapus. Clone ke DRAFT dulu.</div>}

      {isIST ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-sm">Norma IST — RW→SW per Subtes</CardTitle></CardHeader>
            <CardContent>
              <IstNormForm assessmentId={assessmentId} versionId={versionId} isDraft={isDraft} />
              <div className="mt-2 text-[11px] text-slate-500">Bulk: CSV header <code>rawScore,standardScore,percentile,population,educationGroup,ageBand</code> dengan <code>population</code>=SE/WA/... gunakan endpoint norms.</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Scoring IST — Status per Dimensi</CardTitle></CardHeader>
            <CardContent>
              <div className="text-xs text-slate-600">ScoringRule sudah terisi per dimensi (SE..ME,TOTAL) via modul <code>src/lib/assessment/ist/config.ts</code>. GE = rubrik 0/1/2 → butuh <code>HumanReviewTask</code> jika tanpa rubrik. Edit soal GE untuk isi <code>scoringReference.rubric</code>.</div>
              <div className="mt-2 text-[11px] text-slate-500">Config: <code>{"{ type: sum_correct }"}</code> (8 subtes) &amp; <code>{"{ type: rubric_0_1_2, maxScore:40 }"}</code> (GE).</div>
            </CardContent>
          </Card>
        </div>
      ) : (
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
      )}

      <div className="flex gap-2">
        <Button variant={tab === "single" ? "default" : "outline"} onClick={() => setTab("single")} disabled={!isDraft}>Satu per Satu</Button>
        <Button variant={tab === "bulk" ? "default" : "outline"} onClick={() => setTab("bulk")} disabled={!isDraft}>Bulk CSV</Button>
        <Button variant="ghost" onClick={() => void downloadTemplate()}>Download Template CSV</Button>
      </div>

      {tab === "single" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Tambah Soal Satu per Satu</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={(e) => { void handleSingle(e); }} className="space-y-3">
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
                  <Input value={form.stimulusUrl} onChange={(e) => setForm({ ...form, stimulusUrl: e.target.value })} placeholder="/uploads/ist/wu-137.svg" />
                  <Input type="file" accept="image/*" onChange={(e) => { void handleSingleUpload(e); }} disabled={uploadingSingle} className="mt-1" />
                  {uploadingSingle && <div className="text-[11px] text-green-600">Mengupload...</div>}
                  {form.stimulusUrl && <img src={form.stimulusUrl} alt="preview" className="mt-1 max-h-32 rounded-xl border object-contain" />}
                </div>
              </div>
              {form.responseType !== "TEXT" && form.responseType !== "NUMERIC" && !isSingleWU && (
                <div className="grid gap-3 sm:grid-cols-4">
                  <div><label className="text-xs font-medium">Option A</label><Input value={form.optionA} onChange={(e) => setForm({ ...form, optionA: e.target.value })} placeholder="Option A" /></div>
                  <div><label className="text-xs font-medium">Option B</label><Input value={form.optionB} onChange={(e) => setForm({ ...form, optionB: e.target.value })} placeholder="Option B" /></div>
                  <div><label className="text-xs font-medium">Option C</label><Input value={form.optionC} onChange={(e) => setForm({ ...form, optionC: e.target.value })} placeholder="Option C" /></div>
                  <div><label className="text-xs font-medium">Option D</label><Input value={form.optionD} onChange={(e) => setForm({ ...form, optionD: e.target.value })} placeholder="Option D" /></div>
                </div>
              )}
              {isSingleWU && form.responseType !== "NUMERIC" && form.responseType !== "TEXT" && (
                <div className="space-y-2">
                  <div className="text-xs font-medium">WU/FA — Soal & Jawaban berupa Gambar (5 opsi A-E)</div>
                  <div className="rounded-xl bg-amber-50 p-2 text-[11px] text-amber-700">Upload gambar soal di atas, lalu upload gambar tiap opsi A-E di bawah (jawaban kubus). Kunci tetap A/B/C/D/E.</div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(["A","B","C","D","E"] as const).map((lbl)=>(
                      <div key={lbl} className="rounded-xl border p-2">
                        <div className="text-xs font-medium">Opsi {lbl} {form.isCorrect===lbl && <span className="text-emerald-600">● kunci</span>}</div>
                        <Input type="file" accept="image/*" onChange={(e)=>{ void handleSingleOptUpload(lbl,e); }} className="mt-1" />
                        {(form as unknown as Record<string,string>)[`option${lbl}Image`] && <img src={(form as unknown as Record<string,string>)[`option${lbl}Image`]} alt={`opsi ${lbl}`} className="mt-1 h-24 w-full object-contain rounded-lg border bg-white" />}
                        <Input value={(form as unknown as Record<string,string>)[`option${lbl}Image`] ?? ""} onChange={(e)=>setForm((s)=>({ ...s, [`option${lbl}Image` as const]: e.target.value }))} placeholder={`/uploads/ist/wu-${form.sequence}-${lbl.toLowerCase()}.png`} className="mt-1 text-xs" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {form.responseType === "NUMERIC" ? (
                <div>
                  <label className="text-xs font-medium">Kunci Jawaban Angka (RA/ZR)<Input value={form.isCorrect} onChange={(e) => setForm({ ...form, isCorrect: e.target.value })} placeholder="contoh: 25 atau 144" /></label>
                  <div className="text-[11px] text-slate-500">RA/ZR: peserta ketik angka; engine cocokkan persis dengan kunci (1 poin). Section RA/ZR otomatis NUMERIC.</div>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-medium">IsCorrect (A/B/C/D/E)</label>
                    <select value={form.isCorrect} onChange={(e) => setForm({ ...form, isCorrect: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm">
                      <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option><option value="E">E</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium">Score Value</label>
                    <Input value={form.scoreValue} onChange={(e) => setForm({ ...form, scoreValue: e.target.value })} type="number" disabled={!!isGE} />
                  </div>
                </div>
              )}
              {isGE && (
                <div>
                  <label className="text-xs font-medium">Rubrik GE (0/1/2) — wajib untuk auto-score, kosong = butuh human review</label>
                  <textarea value={form.rubric} onChange={(e) => setForm({ ...form, rubric: e.target.value })} rows={2} className="w-full rounded-xl border px-3 py-2 text-sm" placeholder="Contoh: 2=konsep abstrak tepat, 1=parsial, 0=salah" />
                </div>
              )}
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
            <div className="mb-3 rounded-xl bg-green-50 p-3 text-xs text-green-700">
              Template header: <code>prompt,responseType,sequence,optionA,optionB,optionC,optionD,isCorrect,scoreValue,stimulusUrl</code><br />
              isCorrect = A/B/C/D (atau TRUE/FALSE untuk TRUE_FALSE). stimulusUrl opsional untuk IMAGE (= /uploads/ist/...).
            </div>
            <form onSubmit={(e) => { void handleBulk(e); }} className="space-y-3">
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
