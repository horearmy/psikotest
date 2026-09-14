import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("ADMIN", "SUPER_ADMIN")(async (req, session) => {
  const { versionId, decision, comments } = await req.json();
  if (!versionId || !decision) return NextResponse.json({ error: "versionId decision wajib" }, { status: 400 });
  if (!["APPROVED", "REVISION_REQUESTED", "REJECTED"].includes(decision)) return NextResponse.json({ error: "decision invalid" }, { status: 400 });

  const version = await prisma.assessmentVersion.findUnique({
    where: { id: versionId },
    select: { id: true, assessment: { select: { tenantId: true } } },
  });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.assessment.tenantId == null) {
    if (session.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Version global hanya boleh direview oleh Superadmin" }, { status: 403 });
  } else if (version.assessment.tenantId !== session.tenantId) {
    return NextResponse.json({ error: "Bukan version milik tenant Anda" }, { status: 403 });
  }

  const review = await prisma.assessmentReview.create({ data: { versionId, reviewerId: session.id, decision, comments: comments ?? null } });

  const statusMap: Record<string, string> = { APPROVED: "APPROVED", REVISION_REQUESTED: "REVISION_REQUESTED", REJECTED: "REJECTED" };
  await prisma.assessmentVersion.update({ where: { id: versionId }, data: { status: statusMap[decision] as never } });

  await logAudit(session, "REVIEW_CREATED", "REVIEW", { newData: review }, req as NextRequest);
  return NextResponse.json(review, { status: 201 });
});
