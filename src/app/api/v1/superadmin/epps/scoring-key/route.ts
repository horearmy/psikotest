import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import { EPPS_CONFIG } from "@/lib/assessment/epps/config";
import { SCORING_KEY_V1, CONSISTENCY_PAIRS } from "@/lib/assessment/epps/scoring-key";

type EPPSScoringKey = Record<number, { A: string | null; B: string | null }>;

export const GET = requireAuth("SUPER_ADMIN")(async () => {
  const epps = await prisma.assessment.findFirst({ where: { code: "EPPS" } });
  if (!epps) return NextResponse.json({ error: "EPPS tidak ditemukan" }, { status: 404 });
  const ver = await prisma.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
  if (!ver) return NextResponse.json({ error: "Version 1.0 tidak ditemukan" }, { status: 404 });
  const stored = (ver as unknown as { scoringKey?: EPPSScoringKey | null })?.scoringKey;
  const key = stored && Object.keys(stored).length > 0 ? stored : (SCORING_KEY_V1 as unknown as EPPSScoringKey);
  const normCount = await prisma.normTable.count({ where: { versionId: ver.id } });
  return NextResponse.json({ scoringKey: key, normCount, version: ver.version, scoringVersion: ver.scoringVersion, normVersion: ver.normVersion });
});

export const POST = requireAuth("SUPER_ADMIN")(async (req, session) => {
  let body: unknown = null;
  const sizeLimit = 100 * 1024;
  const ct = req.headers.get("content-type") || "";
  if (ct.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "file JSON wajib" }, { status: 400 });
    if (file.size > sizeLimit) return NextResponse.json({ error: "File terlalu besar (max 100KB)" }, { status: 400 });
    const txt = await file.text();
    try { body = JSON.parse(txt); } catch { return NextResponse.json({ error: "JSON tidak valid" }, { status: 400 }); }
  } else {
    body = await req.json().catch(() => null);
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "JSON 225 wajib" }, { status: 400 });
  let key: Record<string, { A: string; B: string }> = {};
  if (Array.isArray(body)) {
    key = Object.fromEntries(Object.entries(body as Record<number, { A: string; B: string }>));
  } else if ((body as { items?: Record<string, { A: string; B: string }> }).items) {
    key = (body as { items: Record<string, { A: string; B: string }> }).items;
  } else {
    key = body as Record<string, { A: string; B: string }>;
  }
  const count = Object.keys(key).length;
  if (count !== 225) return NextResponse.json({ error: `Harus 225 entri, dapat ${count}` }, { status: 400 });
  const scaleSet = new Set(EPPS_CONFIG.scales as unknown as string[]);
  if (JSON.stringify(key).length > sizeLimit) return NextResponse.json({ error: "Payload terlalu besar (max 100KB)" }, { status: 400 });
  for (let i = 1; i <= 225; i++) {
    const e = key[String(i)];
    if (!e || !e.A || !e.B) return NextResponse.json({ error: `Item ${i} A/B wajib` }, { status: 400 });
    if (e.A === e.B) return NextResponse.json({ error: `Item ${i} A dan B tidak boleh sama` }, { status: 400 });
    if (!scaleSet.has(e.A) || !scaleSet.has(e.B)) return NextResponse.json({ error: `Item ${i} skala tidak valid — harus salah satu dari ${[...scaleSet].join(",")}` }, { status: 400 });
  }

  const epps = await prisma.assessment.findFirst({ where: { code: "EPPS" } });
  if (!epps) return NextResponse.json({ error: "EPPS tidak ditemukan" }, { status: 404 });
  const ver = await prisma.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
  if (!ver) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });

  const normalized: Record<string, { A: string; B: string }> = {};
  for (let i = 1; i <= 225; i++) {
    const entry = key[String(i)];
    if (!entry || !entry.A || !entry.B) return NextResponse.json({ error: `Item ${i} A/B wajib` }, { status: 400 });
    normalized[String(i)] = { A: entry.A, B: entry.B };
  }
  const redLine = {
    redLineNumbers: EPPS_CONFIG.redLineNumbers,
    consistencyPairs: CONSISTENCY_PAIRS,
    threshold: EPPS_CONFIG.threshold,
    totalS: EPPS_CONFIG.totalS,
    maxS: EPPS_CONFIG.maxS,
    meanS: EPPS_CONFIG.meanS,
  };
  const scoringVersion = `1.0-${Date.now().toString(36).slice(0, 6)}`;
  await prisma.$transaction(async (tx) => {
    await tx.assessmentVersion.update({
      where: { id: ver.id },
      data: {
        scoringKey: normalized as unknown as never,
        redLine: redLine as unknown as never,
        scoringVersion,
      },
    });
  });
  await logAudit(session, "EPPS_SCORING_KEY_UPDATED", "ASSESSMENT", { newData: { count: 225 } }, req as NextRequest);
  return NextResponse.json({ success: true, count: 225, scoringVersion });
});