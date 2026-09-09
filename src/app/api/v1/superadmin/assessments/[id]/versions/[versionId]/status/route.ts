import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

const ALLOWED_REVERT: Record<string, string[]> = {
  PUBLISHED: ["DRAFT", "ARCHIVED"],
  ARCHIVED: ["DRAFT"],
  APPROVED: ["DRAFT"],
  REVIEW: ["DRAFT"],
};

export const PATCH = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const assessmentId = params?.id;
  const versionId = params?.versionId;
  if (!assessmentId || !versionId) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const { status } = await req.json();
  if (!status) return NextResponse.json({ error: "status wajib" }, { status: 400 });

  const version = await prisma.assessmentVersion.findFirst({ where: { id: versionId, assessmentId } });
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });

  const allowed = ALLOWED_REVERT[version.status] ?? [];
  if (!allowed.includes(status)) {
    return NextResponse.json({ error: `Tidak bisa ubah ${version.status} → ${status}. Izin: ${allowed.join(", ") || "-"}` }, { status: 400 });
  }

  // Jika revert PUBLISHED yang aktif, clear currentVersionId
  const assessment = await prisma.assessment.findUnique({ where: { id: assessmentId } });
  const isCurrent = assessment?.currentVersionId === versionId;

  await prisma.$transaction(async (tx) => {
    await tx.assessmentVersion.update({ where: { id: versionId }, data: { status: status as never, effectiveFrom: status === "DRAFT" ? null : undefined, effectiveUntil: null } });
    if (isCurrent && (status === "DRAFT" || status === "ARCHIVED")) {
      await tx.assessment.update({ where: { id: assessmentId }, data: { status: "DRAFT", currentVersionId: null } });
    }
  });

  await logAudit(session, "VERSION_STATUS_REVERTED", "ASSESSMENT", { oldData: { versionId, from: version.status }, newData: { versionId, to: status } }, req as NextRequest);
  return NextResponse.json({ success: true, status });
});
