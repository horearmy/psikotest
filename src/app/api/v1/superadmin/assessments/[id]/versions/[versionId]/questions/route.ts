import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import crypto from "crypto";

const VALID_RESPONSE = new Set(["SINGLE_CHOICE", "MULTIPLE_CHOICE", "TRUE_FALSE", "LIKERT", "RATING", "IMAGE_CHOICE", "MATRIX", "TEXT", "NUMERIC"]);
const VALID_STIMULUS = new Set(["NONE", "TEXT", "IMAGE", "AUDIO", "VIDEO"]);

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const assessmentId = params?.id;
  const versionId = params?.versionId;
  if (!assessmentId || !versionId) return NextResponse.json({ error: "assessmentId/versionId wajib" }, { status: 400 });

  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.status !== "DRAFT" && version.status !== "REVISION_REQUESTED") {
    return NextResponse.json({ error: "Hanya bisa tambah soal di versi DRAFT" }, { status: 400 });
  }

  const body = await req.json() as Record<string, unknown>;
  const sectionId = body.sectionId as string | undefined;
  const sequence = body.sequence as number | undefined;
  const prompt = body.prompt as string | undefined;
  const responseType = body.responseType as string | undefined;
  const stimulusType = (body.stimulusType as string | undefined) ?? "NONE";
  const stimulusUrl = body.stimulusUrl as string | undefined;
  const stimulusText = body.stimulusText as string | undefined;
  const required = (body.required as boolean | undefined) ?? true;
  const scoringReference = body.scoringReference as unknown;
  const options = body.options as unknown;
  const variant = body.variant as string | null | undefined;

  if (!sectionId || !prompt || !responseType || sequence === undefined) {
    return NextResponse.json({ error: "sectionId, prompt, responseType, sequence wajib" }, { status: 400 });
  }
  if (!VALID_RESPONSE.has(responseType)) return NextResponse.json({ error: `responseType tidak valid: ${responseType}` }, { status: 400 });
  if (stimulusType && !VALID_STIMULUS.has(stimulusType)) return NextResponse.json({ error: `stimulusType tidak valid` }, { status: 400 });

  const section = await prisma.assessmentSection.findFirst({ where: { id: sectionId, versionId } });
  if (!section) return NextResponse.json({ error: "Section tidak ditemukan untuk version ini" }, { status: 404 });
  const isME = section.name.startsWith("ME");
  const cleanVariant = isME ? (typeof variant === "string" && ["ME-A","ME-B","ME-C"].includes(variant) ? variant : null) : null;
  if (isME && !cleanVariant) return NextResponse.json({ error: "ME wajib variant ME-A/B/C" }, { status: 400 });

  let stimulusAssetId: string | null = null;
  if (stimulusType === "IMAGE" && stimulusUrl) {
    const { assertResolvedStimulusUrl } = await import("@/lib/safe-url");
    const check = await assertResolvedStimulusUrl(String(stimulusUrl));
    if (!check.ok) return NextResponse.json({ error: `stimulusUrl tidak valid: ${check.reason}` }, { status: 400 });
    const asset = await prisma.stimulusAsset.create({ data: { key: `stim-${crypto.randomUUID()}`, url: String(stimulusUrl), mimeType: "image/*" } });
    stimulusAssetId = asset.id;
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const question = await tx.question.create({
        data: {
          versionId,
          sectionId,
          sequence: Number(sequence),
          prompt: String(prompt),
          responseType: responseType as never,
          stimulusType: stimulusType as never,
          stimulusAssetId,
          stimulusText: stimulusText ? String(stimulusText) : null,
          required: Boolean(required),
          scoringReference: (scoringReference as never) ?? null,
          variant: cleanVariant,
        },
      });

      if (Array.isArray(options) && options.length > 0) {
        const optData = options.map((o: { label: string; value: string; sequence: number; isCorrect?: boolean; scoreValue?: number; imageUrl?: string }, idx: number) => ({
          questionId: question.id,
          label: String(o.label ?? o.value),
          value: String(o.value),
          sequence: Number(o.sequence ?? idx + 1),
          isCorrect: Boolean(o.isCorrect),
          scoreValue: o.scoreValue !== undefined ? Number(o.scoreValue) : o.isCorrect ? 1 : 0,
          imageUrl: o.imageUrl ? String(o.imageUrl) : null,
        }));
        await tx.questionOption.createMany({ data: optData });
      }

      return question;
    });

    await logAudit(session, "QUESTION_CREATED", "ASSESSMENT", { newData: { questionId: result.id, versionId, assessmentId } }, req as NextRequest);

    const full = await prisma.question.findUnique({ where: { id: result.id }, include: { options: true, stimulusAsset: true } });
    return NextResponse.json(full, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("Unique constraint") || msg.includes("Unique constraint failed") || msg.includes("duplicate")) {
      return NextResponse.json({ error: "Duplicate sequence untuk section ini" }, { status: 409 });
    }
    return NextResponse.json({ error: msg }, { status: 400 });
  }
});

export const GET = requireAuth("SUPER_ADMIN")(async (_req, _session, params) => {
  const versionId = params?.versionId;
  if (!versionId) return NextResponse.json({ error: "versionId wajib" }, { status: 400 });
  const questions = await prisma.question.findMany({ where: { versionId }, include: { options: { orderBy: { sequence: "asc" } }, stimulusAsset: true }, orderBy: [{ sectionId: "asc" }, { sequence: "asc" }] });
  return NextResponse.json(questions);
});
