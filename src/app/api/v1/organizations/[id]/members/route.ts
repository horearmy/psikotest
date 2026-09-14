import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import { effectiveMaxUsers } from "@/lib/tenant-limits";

const MEMBER_ROLES = ["STAFF", "VIEWER", "EXAMINER", "PARTICIPANT"] as const;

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
  if (!MEMBER_ROLES.includes(role)) return NextResponse.json({ error: "Role tidak diizinkan untuk invite manual — hubungi ADMIN/Superadmin" }, { status: 400 });
  // Batas anggota sesuai plan (FREE 3, PRO 25, ENTERPRISE 100) — fallback ke default plan
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  const maxUsers = effectiveMaxUsers(tenant);
  const userCount = await prisma.user.count({ where: { tenantId } });
  if (userCount >= maxUsers) return NextResponse.json({ error: `Batas anggota ${maxUsers} tercapai — upgrade PRO` }, { status: 403 });
  // Invite: jika user belum ada, buat placeholder dengan invite token (simplified)
  const existing = await prisma.user.findFirst({ where: { email, tenantId } });
  if (existing) {
    if (existing.id === session.id) return NextResponse.json({ error: "Tidak boleh mengubah role sendiri" }, { status: 400 });
    await prisma.user.update({ where: { id: existing.id }, data: { role } });
    await logAudit(session, "MEMBER_ROLE_UPDATED", "ORGANIZATION", { newData: { email, role } }, req as NextRequest);
    return NextResponse.json(existing);
  }
  // Buat user placeholder dengan password acak (harus di-reset via jalur invite penuh)
  const tempPassword = randomBytes(24).toString("hex");
  const tempHash = await bcrypt.hash(tempPassword, 12);
  const created = await prisma.user.create({ data: { name: email.split("@")[0], username: email, email, passwordHash: tempHash, role, tenantId } });
  await logAudit(session, "MEMBER_INVITED", "ORGANIZATION", { newData: { email, role } }, req as NextRequest);
  return NextResponse.json(created, { status: 201 });
});
