import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import Papa from "papaparse";
import crypto from "crypto";

const VALID_RESPONSE = new Set(["SINGLE_CHOICE", "MULTIPLE_CHOICE", "TRUE_FALSE", "LIKERT", "RATING", "IMAGE_CHOICE", "MATRIX", "TEXT", "NUMERIC"]);

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const assessmentId = params?.id;
  const versionId = params?.versionId;
  if (!assessmentId || !versionId) return NextResponse.json({ error: "assessmentId/versionId wajib" }, { status: 400 });

  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.status !== "DRAFT" && version.status !== "REVISION_REQUESTED") {
    return NextResponse.json({ error: "Hanya bisa bulk di versi DRAFT" }, { status: 400 });
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  const sectionId = form.get("sectionId") as string | null;

  if (!file) return NextResponse.json({ error: "File CSV wajib (field file)" }, { status: 400 });
  if (file.size > 2 * 1024 * 1024) return NextResponse.json({ error: "File terlalu besar (maks 2MB)" }, { status: 400 });
  if (!file.name.toLowerCase().endsWith(".csv") && file.type !== "text/csv" && !file.type.includes("csv")) {
    return NextResponse.json({ error: "File harus CSV" }, { status: 400 });
  }

  let targetSectionId: string | null = sectionId ?? null;
  if (!targetSectionId) {
    const firstSection = await prisma.assessmentSection.findFirst({ where: { versionId }, orderBy: { sequence: "asc" } });
    if (!firstSection) return NextResponse.json({ error: "Belum ada section untuk version ini, buat section dulu" }, { status: 400 });
    targetSectionId = firstSection.id;
  } else {
    const sec = await prisma.assessmentSection.findFirst({ where: { id: targetSectionId, versionId } });
    if (!sec) return NextResponse.json({ error: "Section tidak ditemukan untuk version ini" }, { status: 404 });
  }

  const text = await file.text();
  const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true }) as unknown as { data: Record<string, string>[]; errors: { message: string }[] };

  if (parsed.errors.length > 0) {
    return NextResponse.json({ error: `CSV parse error: ${parsed.errors[0].message}` }, { status: 400 });
  }

  const rows = parsed.data.filter((r: Record<string, string>) => r.prompt && r.prompt.trim());
  if (rows.length === 0) return NextResponse.json({ error: "CSV kosong atau header tidak sesuai. Gunakan template." }, { status: 400 });
  if (rows.length > 200) return NextResponse.json({ error: "Maksimal 200 baris per upload" }, { status: 400 });

  const requiredHeaders = ["prompt", "responseType", "sequence"];
  for (const h of requiredHeaders) {
    if (!Object.keys(rows[0]).includes(h)) return NextResponse.json({ error: `Header wajib: ${requiredHeaders.join(", ")}` }, { status: 400 });
  }

  const targetSection = await prisma.assessmentSection.findUnique({ where: { id: targetSectionId } });
  const isME = targetSection?.name.startsWith("ME") ?? false;

  const errors: string[] = [];
  const toCreate: Array<{
    sequence: number;
    prompt: string;
    responseType: string;
    stimulusUrl?: string;
    optionA?: string;
    optionB?: string;
    optionC?: string;
    optionD?: string;
    isCorrect?: string;
    scoreValue?: string;
    variant?: string | null;
  }> = [];

  rows.forEach((r: Record<string, string>, idx: number) => {
    const line = idx + 2;
    if (!r.prompt || !r.prompt.trim()) errors.push(`Baris ${line}: prompt wajib`);
    if (!r.responseType || !VALID_RESPONSE.has(r.responseType.trim())) errors.push(`Baris ${line}: responseType tidak valid (${r.responseType})`);
    const seq = Number(r.sequence);
    if (!Number.isInteger(seq) || seq <= 0) errors.push(`Baris ${line}: sequence harus integer >0`);
    if (r.isCorrect && !["A", "B", "C", "D", "TRUE", "FALSE"].includes(String(r.isCorrect).trim().toUpperCase())) {
      errors.push(`Baris ${line}: isCorrect harus A/B/C/D atau TRUE/FALSE`);
    }
    const variantRaw = (r.variant ?? r.Variant ?? "").trim().toUpperCase();
    let variant: string | null = null;
    if (isME) {
      if (variantRaw && !["ME-A","ME-B","ME-C"].includes(variantRaw)) errors.push(`Baris ${line}: variant ME harus ME-A/ME-B/ME-C (dapat ${variantRaw})`);
      variant = variantRaw || null;
      if (!variant) errors.push(`Baris ${line}: ME wajib isi kolom variant (ME-A/B/C)`);
    } else if (variantRaw) {
      errors.push(`Baris ${line}: variant hanya untuk ME, kosongkan untuk seksi lain`);
    }
    toCreate.push({
      sequence: seq,
      prompt: r.prompt.trim(),
      responseType: r.responseType.trim(),
      stimulusUrl: r.stimulusUrl?.trim() || undefined,
      optionA: r.optionA?.trim(),
      optionB: r.optionB?.trim(),
      optionC: r.optionC?.trim(),
      optionD: r.optionD?.trim(),
      isCorrect: r.isCorrect?.trim().toUpperCase(),
      scoreValue: r.scoreValue?.trim(),
      variant,
    });
  });

  if (errors.length > 0) return NextResponse.json({ error: errors.slice(0, 10).join("; "), details: errors }, { status: 400 });

  // Duplicate check per variant (ME) atau global
  const seqVariantSet = new Set(toCreate.map((c) => `${c.variant ?? "null"}:${c.sequence}`));
  if (seqVariantSet.size !== toCreate.length) return NextResponse.json({ error: "Duplicate sequence+variant di CSV" }, { status: 400 });

  const existingQs = await prisma.question.findMany({ where: { sectionId: targetSectionId }, select: { sequence: true, variant: true } });
  const existingSet = new Set(existingQs.map((e) => `${e.variant ?? "null"}:${e.sequence}`));
  for (const c of toCreate) {
    if (existingSet.has(`${c.variant ?? "null"}:${c.sequence}`)) return NextResponse.json({ error: `Sequence ${c.sequence} varian ${c.variant ?? ""} sudah ada di section` }, { status: 409 });
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const out = [];
      for (const row of toCreate) {
        let stimulusAssetId: string | null = null;
        if (row.stimulusUrl) {
          const { assertResolvedStimulusUrl } = await import("@/lib/safe-url");
          const check = await assertResolvedStimulusUrl(row.stimulusUrl);
          if (!check.ok) throw new Error(`Baris ${row.sequence}: stimulusUrl tidak valid — ${check.reason}`);
          const asset = await tx.stimulusAsset.create({ data: { key: `stim-${crypto.randomUUID()}`, url: row.stimulusUrl, mimeType: "image/*" } });
          stimulusAssetId = asset.id;
        }

        const question = await tx.question.create({
          data: {
            versionId,
            sectionId: targetSectionId,
            sequence: row.sequence,
            prompt: row.prompt,
            responseType: row.responseType as never,
            stimulusType: row.stimulusUrl ? ("IMAGE" as never) : ("NONE" as never),
            stimulusAssetId,
            required: true,
            variant: row.variant ?? null,
            ...(row.isCorrect ? { scoringReference: { correctValue: row.isCorrect, points: row.scoreValue ? Number(row.scoreValue) : 1 } } : {}),
          },
        });

        const opts: Array<{ label: string; value: string; sequence: number; isCorrect: boolean; scoreValue: number }> = [];
        const optMap: Record<string, string | undefined> = { A: row.optionA, B: row.optionB, C: row.optionC, D: row.optionD };
        let seq = 1;
        for (const k of ["A", "B", "C", "D"] as const) {
          const val = optMap[k];
          if (val) {
            opts.push({ label: k, value: k, sequence: seq++, isCorrect: row.isCorrect === k, scoreValue: row.isCorrect === k ? (row.scoreValue ? Number(row.scoreValue) : 1) : 0 });
          }
        }
        if (opts.length > 0) {
          await tx.questionOption.createMany({ data: opts.map((o) => ({ ...o, questionId: question.id })) });
        }

        out.push(question);
      }
      return out;
    });

    await logAudit(session, "BULK_QUESTIONS_IMPORTED", "ASSESSMENT", { newData: { count: created.length, versionId, assessmentId } }, req as NextRequest);

    return NextResponse.json({ count: created.length, questions: created }, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("Unique constraint") || msg.includes("duplicate")) {
      return NextResponse.json({ error: "Duplicate sequence terdeteksi" }, { status: 409 });
    }
    return NextResponse.json({ error: "Gagal import CSV" }, { status: 400 });
  }
});
