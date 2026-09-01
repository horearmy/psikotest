import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("ADMIN", "MANAGER")(async (req, session) => {
  const { organizationId, assessmentId, name, participants } = await req.json();
  if (!organizationId || !assessmentId || !name) return NextResponse.json({ error: "organizationId assessmentId name wajib" }, { status: 400 });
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

export const GET = requireAuth()(async (req) => {
  const orgId = new URL(req.url).searchParams.get("organizationId");
  const where = orgId ? { organizationId: orgId } : {};
  const campaigns = await prisma.campaign.findMany({ where, include: { participants: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(campaigns);
});
