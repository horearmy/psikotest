import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const assessmentId = params?.id;
  const versionId = params?.versionId;
  if (!assessmentId || !versionId) return NextResponse.json({ error: "assessmentId/versionId wajib" }, { status: 400 });

  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.status !== "DRAFT" && version.status !== "REVISION_REQUESTED") {
    return NextResponse.json({ error: "Hanya bisa tambah section di versi DRAFT" }, { status: 400 });
  }

  const body = await req.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const sequence = Number(body.sequence);
  if (!name || !Number.isInteger(sequence) || sequence < 1) {
    return NextResponse.json({ error: "name dan sequence integer positif wajib" }, { status: 400 });
  }

  try {
    const section = await prisma.assessmentSection.create({
      data: {
        versionId,
        name,
        sequence,
        description: typeof body.description === "string" ? body.description.trim() : null,
        timeLimitSeconds: body.timeLimitSeconds ? Number(body.timeLimitSeconds) : null,
        navigationPolicy: typeof body.navigationPolicy === "string" ? body.navigationPolicy : "FREE",
        randomizeQuestions: Boolean(body.randomizeQuestions),
      },
    });
    await logAudit(session, "SECTION_CREATED", "ASSESSMENT", { newData: { sectionId: section.id, versionId, assessmentId } }, req as NextRequest);
    return NextResponse.json(section, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("Unique constraint") || message.includes("duplicate")) {
      return NextResponse.json({ error: "Duplicate sequence untuk version ini" }, { status: 409 });
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
});

export const GET = requireAuth("SUPER_ADMIN")(async (_req, _session, params) => {
  const versionId = params?.versionId;
  if (!versionId) return NextResponse.json({ error: "versionId wajib" }, { status: 400 });
  const sections = await prisma.assessmentSection.findMany({ where: { versionId }, orderBy: { sequence: "asc" } });
  return NextResponse.json(sections);
});
