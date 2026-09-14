import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("ADMIN", "MANAGER")(async (req, session) => {
  const { organizationId, assessmentId, name, participants } = await req.json();
  if (!organizationId || !assessmentId || !name) return NextResponse.json({ error: "organizationId assessmentId name wajib" }, { status: 400 });
  const org = await prisma.organization.findUnique({ where: { id: organizationId } });
  if (!org || org.tenantId !== session.tenantId) return NextResponse.json({ error: "Organisasi tidak valid untuk tenant" }, { status: 403 });
  const assessment = await prisma.assessment.findUnique({ where: { id: assessmentId } });
  if (!assessment || (assessment.tenantId && assessment.tenantId !== session.tenantId)) return NextResponse.json({ error: "Asesmen tidak valid untuk tenant" }, { status: 403 });
  if (assessment.status !== "PUBLISHED") return NextResponse.json({ error: "Asesmen harus PUBLISHED untuk campaign" }, { status: 400 });
  const campaign = await prisma.campaign.create({ data: { organizationId, assessmentId, name, status: "DRAFT" } });
  if (Array.isArray(participants) && participants.length > 0) {
    await prisma.campaignParticipant.createMany({
      data: participants.map((email: string) => ({ campaignId: campaign.id, email })),
      skipDuplicates: true,
    });
  }
  await logAudit(session, "CAMPAIGN_CREATED", "CAMPAIGN", { newData: campaign }, req as NextRequest);
  return NextResponse.json(campaign, { status: 201 });
});

export const GET = requireAuth()(async (req, session) => {
  if (!session.tenantId) return NextResponse.json({ error: "Tenant wajib" }, { status: 403 });
  const orgId = new URL(req.url).searchParams.get("organizationId");
  if (orgId) {
    const org = await prisma.organization.findUnique({ where: { id: orgId } });
    if (!org || org.tenantId !== session.tenantId) return NextResponse.json({ error: "Organisasi tidak valid" }, { status: 403 });
    const campaigns = await prisma.campaign.findMany({ where: { organizationId: orgId }, include: { participants: true }, orderBy: { createdAt: "desc" } });
    return NextResponse.json(campaigns);
  }
  const orgs = await prisma.organization.findMany({ where: { tenantId: session.tenantId }, select: { id: true } });
  const orgIds = orgs.map((o) => o.id);
  const campaigns = await prisma.campaign.findMany({ where: { organizationId: { in: orgIds } }, include: { participants: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(campaigns);
});
