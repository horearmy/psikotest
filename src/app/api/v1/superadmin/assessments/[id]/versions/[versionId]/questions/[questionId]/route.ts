import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import crypto from "crypto";

const VALID_RESPONSE = new Set(["SINGLE_CHOICE", "MULTIPLE_CHOICE", "TRUE_FALSE", "LIKERT", "RATING", "IMAGE_CHOICE", "MATRIX", "TEXT", "NUMERIC"]);
const VALID_STIMULUS = new Set(["NONE", "TEXT", "IMAGE", "AUDIO", "VIDEO"]);

export const PATCH = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const { id: assessmentId, versionId, questionId } = params as { id: string; versionId: string; questionId: string };
  if (!assessmentId || !versionId || !questionId) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.status !== "DRAFT" && version.status !== "REVISION_REQUESTED") return NextResponse.json({ error: "Hanya DRAFT bisa edit soal" }, { status: 400 });

  const q = await prisma.question.findFirst({ where: { id: questionId, versionId } });
  if (!q) return NextResponse.json({ error: "Soal tidak ditemukan" }, { status: 404 });

  const body = await req.json();
  const { sectionId, sequence, prompt, responseType, stimulusType, stimulusUrl, stimulusText, scoringReference, metadata, options, required } = body;

  if (responseType && !VALID_RESPONSE.has(responseType)) return NextResponse.json({ error: `responseType tidak valid` }, { status: 400 });
  if (stimulusType && !VALID_STIMULUS.has(stimulusType)) return NextResponse.json({ error: `stimulusType tidak valid` }, { status: 400 });
  if (sectionId) {
    const sec = await prisma.assessmentSection.findFirst({ where: { id: sectionId, versionId } });
    if (!sec) return NextResponse.json({ error: "Section tidak ditemukan untuk version ini" }, { status: 404 });
  }

  let stimulusAssetId: string | null | undefined = undefined;
  if (stimulusUrl !== undefined) {
    if (stimulusUrl) {
      const { assertResolvedStimulusUrl } = await import("@/lib/safe-url");
      const check = await assertResolvedStimulusUrl(String(stimulusUrl));
      if (!check.ok) return NextResponse.json({ error: `stimulusUrl tidak valid: ${check.reason}` }, { status: 400 });
      const asset = await prisma.stimulusAsset.create({ data: { key: `stim-${crypto.randomUUID()}`, url: String(stimulusUrl), mimeType: "image/*" } });
      stimulusAssetId = asset.id;
    } else {
      stimulusAssetId = null;
    }
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const data: Record<string, unknown> = {};
      if (sectionId !== undefined) data.sectionId = sectionId;
      if (sequence !== undefined) data.sequence = Number(sequence);
      if (prompt !== undefined) data.prompt = String(prompt);
      if (responseType !== undefined) data.responseType = responseType as never;
      if (stimulusType !== undefined) data.stimulusType = stimulusType as never;
      if (stimulusText !== undefined) data.stimulusText = stimulusText ? String(stimulusText) : null;
      if (stimulusAssetId !== undefined) data.stimulusAssetId = stimulusAssetId;
      if (required !== undefined) data.required = Boolean(required);
      if (scoringReference !== undefined) data.scoringReference = scoringReference;
      if (metadata !== undefined) data.metadata = metadata;
      const qu = await tx.question.update({ where: { id: questionId }, data });
      if (Array.isArray(options)) {
        await tx.questionOption.deleteMany({ where: { questionId } });
        if (options.length > 0) {
          await tx.questionOption.createMany({
            data: options.map((o: { label: string; value: string; sequence: number; isCorrect?: boolean; scoreValue?: number; imageUrl?: string }, idx: number) => ({
              questionId,
              label: String(o.label ?? o.value),
              value: String(o.value),
              sequence: Number(o.sequence ?? idx + 1),
              isCorrect: Boolean(o.isCorrect),
              scoreValue: o.scoreValue !== undefined ? Number(o.scoreValue) : o.isCorrect ? 1 : 0,
              imageUrl: o.imageUrl ? String(o.imageUrl) : null,
            })),
          });
        }
      }
      return qu;
    });
    await logAudit(session, "QUESTION_UPDATED", "ASSESSMENT", { oldData: { questionId }, newData: { questionId, prompt: updated.prompt } }, req as NextRequest);
    const full = await prisma.question.findUnique({ where: { id: questionId }, include: { options: { orderBy: { sequence: "asc" } }, stimulusAsset: true, section: true } });
    return NextResponse.json(full);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("Unique constraint")) return NextResponse.json({ error: "Duplicate sequence untuk section ini" }, { status: 409 });
    return NextResponse.json({ error: msg }, { status: 400 });
  }
});

export const DELETE = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const { id: assessmentId, versionId, questionId } = params as { id: string; versionId: string; questionId: string };
  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.status !== "DRAFT" && version.status !== "REVISION_REQUESTED") return NextResponse.json({ error: "Hanya DRAFT bisa hapus soal" }, { status: 400 });
  const q = await prisma.question.findFirst({ where: { id: questionId, versionId } });
  if (!q) return NextResponse.json({ error: "Soal tidak ditemukan" }, { status: 404 });
  await prisma.question.delete({ where: { id: questionId } });
  await logAudit(session, "QUESTION_DELETED", "ASSESSMENT", { oldData: { questionId } }, req as NextRequest);
  return NextResponse.json({ success: true });
});

export const GET = requireAuth("SUPER_ADMIN")(async (_req, _session, params) => {
  const { questionId, versionId } = params as { questionId: string; versionId: string };
  const q = await prisma.question.findFirst({ where: { id: questionId, versionId }, include: { options: { orderBy: { sequence: "asc" } }, stimulusAsset: true, section: true } });
  if (!q) return NextResponse.json({ error: "Soal tidak ditemukan" }, { status: 404 });
  return NextResponse.json(q);
});
