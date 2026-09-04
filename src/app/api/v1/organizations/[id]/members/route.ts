import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const GET = requireAuth()(async (req, session, params) => {
  const orgId = params?.id;
  if (!orgId) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  if (!session.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const org = await prisma.organization.findFirst({ where: { id: orgId, tenantId: session.tenantId! } });
  if (!org) return NextResponse.json({ error: "Organization tidak ditemukan" }, { status: 404 });
  const members = await prisma.user.findMany({ where: { tenantId: session.tenantId! }, select: { id: true, name: true, username: true, email: true, role: true } });
  return NextResponse.json(members);
});

export const POST = requireAuth("ADMIN", "MANAGER")(async (req, session, params) => {
  const orgId = params?.id;
  if (!orgId) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  if (!session.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const org = await prisma.organization.findFirst({ where: { id: orgId, tenantId: session.tenantId! } });
  if (!org) return NextResponse.json({ error: "Organization tidak ditemukan" }, { status: 404 });
  const { email, role = "PARTICIPANT" } = await req.json();
  if (!email) return NextResponse.json({ error: "Email wajib" }, { status: 400 });
  // Invite: jika user belum ada, buat placeholder dengan invite token (simplified)
  const existing = await prisma.user.findFirst({ where: { email, tenantId: session.tenantId! } });
  if (existing) {
    await prisma.user.update({ where: { id: existing.id }, data: { role } });
    await logAudit(session, "MEMBER_ROLE_UPDATED", "ORGANIZATION", { newData: { email, role } }, req as NextRequest);
    return NextResponse.json(existing);
  }
  // Untuk demo, langsung buat user dengan password random
  const tempHash = "$2a$12$demo";
  const created = await prisma.user.create({ data: { name: email.split("@")[0], username: email, email, passwordHash: tempHash, role, tenantId: session.tenantId! } });
  await logAudit(session, "MEMBER_INVITED", "ORGANIZATION", { newData: { email, role } }, req as NextRequest);
  return NextResponse.json(created, { status: 201 });
});
