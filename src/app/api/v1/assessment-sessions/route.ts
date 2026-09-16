import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import { isTrialTenant, effectiveMaxSessions } from "@/lib/tenant-limits";

export const POST = requireAuth()(async (req, session) => {
  const { assessmentSlug, consentVersion } = await req.json();
  if (!assessmentSlug) return NextResponse.json({ error: "assessmentSlug wajib" }, { status: 400 });

  const assessment = await prisma.assessment.findFirst({ where: { slug: assessmentSlug, status: "PUBLISHED", OR: [{ tenantId: null }, { tenantId: session.tenantId }] } });
  if (!assessment || !assessment.currentVersionId) return NextResponse.json({ error: "Assessment tidak ditemukan/belum published" }, { status: 404 });

  // Trial gate: tenant trial/demo → gunakan 1.0-trial jika ada (IST 45 soal = 5 per subtes)
  let version: Awaited<ReturnType<typeof prisma.assessmentVersion.findFirst>> = null;
  let tenantIsTrial = false;
  try {
    if (session.tenantId) {
      const tenant = await prisma.tenant.findUnique({ where: { id: session.tenantId } });
      tenantIsTrial = isTrialTenant(tenant);
      if (tenantIsTrial) {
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
        // Deterministik per user + attempt agar tidak selalu sama tapi tersebar (tanpa Date.now() non-deterministik)
        const attemptCount = await prisma.assessmentSession.count({ where: { userId: session.id, assessmentVersion: { assessmentId: assessment.id } } });
        const idx = (attemptCount + session.id.charCodeAt(0)) % publishedVersions.length;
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
    const maxSessions = effectiveMaxSessions(t);
    const cnt = await prisma.assessmentSession.count({ where: { tenantId: session.tenantId } });
    if (cnt >= maxSessions) return NextResponse.json({ error: `Batas sesi ${maxSessions} tercapai — upgrade PRO` }, { status: 403 });
  }
  // Atomic maxAttempts + session creation to prevent TOCTOU
  const expiresAt = version.timeLimitMinutes ? new Date(Date.now() + version.timeLimitMinutes * 60 * 1000) : null;

  // Check existing IN_PROGRESS only (don't resume COMPLETED)
  const existing = await prisma.assessmentSession.findFirst({
    where: { userId: session.id, assessmentVersion: { assessmentId: assessment.id }, status: "IN_PROGRESS" },
    include: { assessmentVersion: { select: { version: true } } },
    orderBy: { startedAt: "desc" },
  });
  if (existing) {
    const expired = existing.expiresAt ? existing.expiresAt < new Date() : false;
    const onTrialVersion = existing.assessmentVersion?.version === "1.0-trial";
    if (expired || (!tenantIsTrial && onTrialVersion)) {
      // Expired, atau tenant sudah upgrade (PRO) tapi masih punya sesi trial → jangan resume sesi trial
      await prisma.assessmentSession.update({ where: { id: existing.id }, data: { status: "EXPIRED" } });
    } else {
      return NextResponse.json({ session: existing, resumed: true });
    }
  }

  // ME variant random (3 alternatif) — server-side aman, fallback ke draft 1.0.0 jika varian belum sync (demo/trial)
  let meVariant: string | null = null;
  let meVariantImageUrl: string | null = null;
  if (assessment.code === "IST_AMTHAUER") {
    try {
      let meSec = await prisma.assessmentSection.findFirst({ where: { versionId: version.id, name: { startsWith: "ME" } } });
      let variants = (meSec?.examples as unknown as { variants?: Array<{ id: string; petunjukImageUrl: string }> })?.variants;
      if (!variants || variants.length !== 3) {
        const draft = await prisma.assessmentVersion.findFirst({ where: { assessmentId: assessment.id, version: "1.0.0" } });
        if (draft && draft.id !== version.id) {
          const draftMe = await prisma.assessmentSection.findFirst({ where: { versionId: draft.id, name: { startsWith: "ME" } } });
          const draftVariants = (draftMe?.examples as unknown as { variants?: Array<{ id: string; petunjukImageUrl: string }> })?.variants;
          if (draftVariants && draftVariants.length === 3) {
            variants = draftVariants;
            meSec = draftMe;
          }
        }
      }
      if (variants && variants.length > 0) {
        if (variants.length === 3) {
          const { randomInt } = await import("crypto");
          const picked = variants[randomInt(variants.length)];
          meVariant = picked.id;
          meVariantImageUrl = picked.petunjukImageUrl ?? null;
        } else {
          meVariant = variants[0].id;
          meVariantImageUrl = variants[0].petunjukImageUrl ?? null;
        }
      }
    } catch {}
  }

  let created: Awaited<ReturnType<typeof prisma.assessmentSession.create>>;
  try {
    created = await prisma.$transaction(async (tx) => {
      if (version.maxAttempts) {
        const attemptCount = await tx.assessmentSession.count({ where: { userId: session.id, assessmentVersionId: version.id } });
        if (attemptCount >= version.maxAttempts) throw new Error(`Maksimum percobaan ${version.maxAttempts} tercapai`);
      }
      const metadata: Record<string, unknown> = {};
      if (meVariant) {
        metadata.meVariant = meVariant;
        if (meVariantImageUrl) metadata.meVariantImageUrl = meVariantImageUrl;
      }
      return tx.assessmentSession.create({
        data: {
          userId: session.id,
          assessmentVersionId: version.id,
          tenantId: session.tenantId,
          status: "IN_PROGRESS",
          expiresAt,
          consentVersion: consentVersion ?? (version.version === "1.0-trial" ? "1.0-trial" : "1.0"),
          consentAcceptedAt: new Date(),
          progress: 0,
          metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
        },
      });
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("Maksimum percobaan")) return NextResponse.json({ error: msg }, { status: 400 });
    throw e;
  }

  await logAudit(session, "SESSION_CREATED", "ASSESSMENT_SESSION", { newData: { sessionId: created.id, assessmentSlug, meVariant } }, req as NextRequest);
  try {
    const { createAssessmentNotification } = await import("@/lib/notifications");
    await createAssessmentNotification(session.id, session.tenantId, assessment.name, created.id, meVariant ?? undefined);
  } catch {}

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
