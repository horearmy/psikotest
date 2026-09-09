import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const GET = requireAuth()(async (req, session, params) => {
  const orgId = params?.id;
  if (!orgId) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const tenantId = session.tenantId;
  if (!tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const org = await prisma.organization.findFirst({ where: { id: orgId, tenantId } });
  if (!org) return NextResponse.json({ error: "Organization tidak ditemukan" }, { status: 404 });
  const members = await prisma.user.findMany({ where: { tenantId }, select: { id: true, name: true, username: true, email: true, role: true } });
  return NextResponse.json(members);
});

export const POST = requireAuth("ADMIN", "MANAGER")(async (req, session, params) => {
  const orgId = params?.id;
  if (!orgId) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const tenantId = session.tenantId;
  if (!tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const org = await prisma.organization.findFirst({ where: { id: orgId, tenantId } });
  if (!org) return NextResponse.json({ error: "Organization tidak ditemukan" }, { status: 404 });
  const { email, role = "PARTICIPANT" } = await req.json();
  if (!email) return NextResponse.json({ error: "Email wajib" }, { status: 400 });
  // FREE limits: maxUsers 3
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  const limits = tenant?.limits as unknown as { maxUsers?: number } | null;
  if (limits?.maxUsers) {
    const userCount = await prisma.user.count({ where: { tenantId } });
    if (userCount >= limits.maxUsers) return NextResponse.json({ error: `Batas anggota FREE ${limits.maxUsers} tercapai — upgrade PRO` }, { status: 403 });
  }
  // Invite: jika user belum ada, buat placeholder dengan invite token (simplified)
  const existing = await prisma.user.findFirst({ where: { email, tenantId } });
  if (existing) {
    await prisma.user.update({ where: { id: existing.id }, data: { role } });
    await logAudit(session, "MEMBER_ROLE_UPDATED", "ORGANIZATION", { newData: { email, role } }, req as NextRequest);
    return NextResponse.json(existing);
  }
  // Untuk demo, langsung buat user dengan password random
  const tempHash = "$2a$12$demo";
  const created = await prisma.user.create({ data: { name: email.split("@")[0], username: email, email, passwordHash: tempHash, role, tenantId } });
  await logAudit(session, "MEMBER_INVITED", "ORGANIZATION", { newData: { email, role } }, req as NextRequest);
  return NextResponse.json(created, { status: 201 });
});
