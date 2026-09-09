import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("ADMIN", "SUPER_ADMIN")(async (req, session) => {
  const tenantId = session.tenantId;
  const { name, slug } = await req.json();
  if (!name || !slug) return NextResponse.json({ error: "name slug wajib" }, { status: 400 });
  if (!tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const org = await prisma.organization.create({ data: { name, slug, tenantId } });
  await logAudit(session, "ORGANIZATION_CREATED", "ORGANIZATION", { newData: org }, req as NextRequest);
  return NextResponse.json(org, { status: 201 });
});

export const GET = requireAuth()(async (_req, session) => {
  const tenantId = session.tenantId;
  if (!tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const orgs = await prisma.organization.findMany({ where: { tenantId }, orderBy: { createdAt: "desc" } });
  return NextResponse.json(orgs);
});
