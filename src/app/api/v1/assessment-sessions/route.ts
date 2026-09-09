import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth()(async (req, session) => {
  const { assessmentSlug, consentVersion } = await req.json();
  if (!assessmentSlug) return NextResponse.json({ error: "assessmentSlug wajib" }, { status: 400 });

  const assessment = await prisma.assessment.findFirst({ where: { slug: assessmentSlug, status: "PUBLISHED", OR: [{ tenantId: null }, { tenantId: session.tenantId }] } });
  if (!assessment || !assessment.currentVersionId) return NextResponse.json({ error: "Assessment tidak ditemukan/belum published" }, { status: 404 });

  // Trial gate: demo tenant or limits.trial → use 1.0-trial if exists (IST 45 soal = 5 per subtes)
  let version: Awaited<ReturnType<typeof prisma.assessmentVersion.findFirst>> = null;
  try {
    if (session.tenantId) {
      const tenant = await prisma.tenant.findUnique({ where: { id: session.tenantId } });
      const isTrial = tenant?.slug === "demo" || (tenant?.limits as unknown as Record<string, unknown> | null)?.["trial"] === true;
      if (isTrial) {
        const trialVersion = await prisma.assessmentVersion.findFirst({ where: { assessmentId: assessment.id, version: "1.0-trial", status: "PUBLISHED" } });
        if (trialVersion) {
          version = trialVersion;
        }
      }
    }
  } catch {}
  if (!version) {
    // Multi-versi IST: pilih acak antar published (kecuali trial) agar peserta tidak hanya 1 paket
    if (assessment.code === "IST_AMTHAUER") {
      const publishedVersions = await prisma.assessmentVersion.findMany({ where: { assessmentId: assessment.id, status: "PUBLISHED", version: { not: "1.0-trial" } }, orderBy: { version: "asc" } });
      if (publishedVersions.length > 1) {
        // Deterministik per user + attempt agar tidak selalu sama tapi tersebar
        const attemptCount = await prisma.assessmentSession.count({ where: { userId: session.id, assessmentVersion: { assessmentId: assessment.id } } });
        const idx = (attemptCount + session.id.charCodeAt(0) + Date.now() % 7) % publishedVersions.length;
        version = publishedVersions[idx];
      } else if (publishedVersions.length === 1) {
        version = publishedVersions[0];
      }
    }
    if (!version) {
      version = await prisma.assessmentVersion.findFirst({ where: { id: assessment.currentVersionId, status: "PUBLISHED" } });
    }
  }
  if (!version) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  if (version.status !== "PUBLISHED") return NextResponse.json({ error: "Version belum published" }, { status: 400 });
  if (version.effectiveFrom && version.effectiveFrom > new Date()) return NextResponse.json({ error: "Assessment belum efektif" }, { status: 400 });
  if (version.effectiveUntil && version.effectiveUntil < new Date()) return NextResponse.json({ error: "Assessment sudah kadaluarsa" }, { status: 400 });
  if (session.tenantId) {
    const t = await prisma.tenant.findUnique({ where: { id: session.tenantId } });
    const lim = t?.limits as unknown as { maxSessions?: number } | null;
    if (lim?.maxSessions) {
      const cnt = await prisma.assessmentSession.count({ where: { tenantId: session.tenantId } });
      if (cnt >= lim.maxSessions) return NextResponse.json({ error: `Batas sesi FREE ${lim.maxSessions} tercapai — upgrade PRO` }, { status: 403 });
    }
  }
  if (version.maxAttempts) {
    const attemptCount = await prisma.assessmentSession.count({ where: { userId: session.id, assessmentVersionId: version.id } });
    if (attemptCount >= version.maxAttempts) return NextResponse.json({ error: `Maksimum percobaan ${version.maxAttempts} tercapai` }, { status: 400 });
  }

  const existing = await prisma.assessmentSession.findFirst({
    where: { userId: session.id, assessmentVersion: { assessmentId: assessment.id }, status: { in: ["IN_PROGRESS", "COMPLETED"] } },
    orderBy: { startedAt: "desc" },
  });
  if (existing && existing.status === "IN_PROGRESS") {
    if (existing.expiresAt && existing.expiresAt < new Date()) {
      await prisma.assessmentSession.update({ where: { id: existing.id }, data: { status: "EXPIRED" } });
    } else {
      return NextResponse.json({ session: existing, resumed: true });
    }
  }

  const expiresAt = version.timeLimitMinutes ? new Date(Date.now() + version.timeLimitMinutes * 60 * 1000) : null;

  const created = await prisma.assessmentSession.create({
    data: {
      userId: session.id,
      assessmentVersionId: version.id,
      tenantId: session.tenantId,
      status: "IN_PROGRESS",
      expiresAt,
      consentVersion: consentVersion ?? (version.version === "1.0-trial" ? "1.0-trial" : "1.0"),
      consentAcceptedAt: new Date(),
      progress: 0,
    },
  });

  await logAudit(session, "SESSION_CREATED", "ASSESSMENT_SESSION", { newData: { sessionId: created.id, assessmentSlug } }, req as NextRequest);

  return NextResponse.json({ session: created }, { status: 201 });
});

export const GET = requireAuth()(async (req, session) => {
  const sessions = await prisma.assessmentSession.findMany({
    where: { userId: session.id },
    include: { assessmentVersion: { include: { assessment: true } } },
    orderBy: { startedAt: "desc" },
    take: 20,
  });
  return NextResponse.json(sessions);
});
