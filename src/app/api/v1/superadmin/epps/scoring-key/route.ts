import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import fs from "fs";
import path from "path";

export const GET = requireAuth("SUPER_ADMIN")(async () => {
  const epps = await prisma.assessment.findFirst({ where: { code: "EPPS" } });
  if (!epps) return NextResponse.json({ error: "EPPS tidak ditemukan" }, { status: 404 });
  const ver = await prisma.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
  if (!ver) return NextResponse.json({ error: "Version 1.0 tidak ditemukan" }, { status: 404 });
  let key: unknown = null;
  try {
    key = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/assessment/epps/scoring-key.ts"), "utf8").split("SCORING_KEY_V1:")[1] ?? "null");
  } catch {}
  const normCount = await prisma.normTable.count({ where: { versionId: ver.id } });
  return NextResponse.json({ scoringKey: key, normCount, version: ver.version, scoringVersion: ver.scoringVersion, normVersion: ver.normVersion });
});

export const POST = requireAuth("SUPER_ADMIN")(async (req, session) => {
  let body: unknown = null;
  const ct = req.headers.get("content-type") || "";
  if (ct.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "file JSON wajib" }, { status: 400 });
    const txt = await file.text();
    try { body = JSON.parse(txt); } catch { return NextResponse.json({ error: "JSON tidak valid" }, { status: 400 }); }
  } else {
    body = await req.json().catch(() => null);
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "JSON 225 wajib" }, { status: 400 });
// Support both { "1": {A:"ACH",B:"DEF"} } and { items: {1: {A,B}} } and array
   let key: Record<string, { A: string; B: string }> = {};
  if (Array.isArray(body)) {
    // array with index
  } else if ((body as { items?: Record<string, { A: string; B: string }> }).items) {
    key = (body as { items: Record<string, { A: string; B: string }> }).items;
  } else {
    key = body as Record<string, { A: string; B: string }>;
  }
  const count = Object.keys(key).length;
  if (count !== 225) return NextResponse.json({ error: `Harus 225 entri, dapat ${count}` }, { status: 400 });
  const { EPPS_SCALES } = await import("@/lib/assessment/epps/config");
  const scaleSet = new Set(EPPS_SCALES as unknown as string[]);
  if (JSON.stringify(key).length > 100 * 1024) return NextResponse.json({ error: "Payload terlalu besar (max 100KB)" }, { status: 400 });
  for (let i = 1; i <= 225; i++) {
    const e = key[String(i)];
    if (!e || !e.A || !e.B) return NextResponse.json({ error: `Item ${i} A/B wajib` }, { status: 400 });
    if (e.A === e.B) return NextResponse.json({ error: `Item ${i} A dan B tidak boleh sama` }, { status: 400 });
    if (!scaleSet.has(e.A) || !scaleSet.has(e.B)) return NextResponse.json({ error: `Item ${i} skala tidak valid — harus salah satu dari ${[...scaleSet].join(",")}` }, { status: 400 });
  }
  // Tulis ke file scoring-key.ts
  const fileContent = `import { EPPS_SCALES } from "./config";
export const SCORING_KEY_V1: Record<number, { A: string; B: string }> = ${JSON.stringify(key, null, 2)} as unknown as Record<number, { A: string; B: string }>;
export const CONSISTENCY_PAIRS: Array<[number, number]> = [[1,151],[26,101],[51,201],[7,157],[32,107],[57,207],[13,163],[38,113],[63,213],[19,169],[44,119],[69,219],[25,175],[50,125],[75,225]];
`;
  const fp = path.join(process.cwd(), "src/lib/assessment/epps/scoring-key.ts");
  fs.writeFileSync(fp, fileContent);
  // Update version
  const epps = await prisma.assessment.findFirst({ where: { code: "EPPS" } });
  if (!epps) return NextResponse.json({ error: "EPPS tidak ditemukan" }, { status: 404 });
  const ver = await prisma.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
  if (ver) await prisma.assessmentVersion.update({ where: { id: ver.id }, data: { scoringVersion: `1.0-${Date.now().toString(36).slice(0, 6)}` } });
  await logAudit(session, "EPPS_SCORING_KEY_UPDATED", "ASSESSMENT", { newData: { count: 225 } }, req as NextRequest);
  return NextResponse.json({ success: true, count: 225 });
});
