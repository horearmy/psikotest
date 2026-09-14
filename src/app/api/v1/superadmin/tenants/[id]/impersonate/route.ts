import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import { signImpersonateToken } from "@/lib/auth";

export const POST = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const tenant = await prisma.tenant.findUnique({ where: { id } });
  if (!tenant) return NextResponse.json({ error: "Tenant tidak ditemukan" }, { status: 404 });
  const adminUser = await prisma.user.findFirst({ where: { tenantId: id, role: "ADMIN" } });
  if (!adminUser) return NextResponse.json({ error: "Tidak ada ADMIN di tenant" }, { status: 404 });
  const token = await signImpersonateToken({ id: adminUser.id, name: adminUser.name, username: adminUser.username, role: adminUser.role, tenantId: adminUser.tenantId });
  const res = NextResponse.json({ success: true, tenant: tenant.name });
  res.cookies.set("impersonate", "true", { httpOnly: false, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 15 });
  res.cookies.set("impersonate_tenant", tenant.slug, { httpOnly: false, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 15 });
  const isProd = process.env.NODE_ENV === "production";
  if (isProd) res.cookies.set("__Host-app_token", token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 60 * 15 });
  res.cookies.set("app_token", token, { httpOnly: true, secure: isProd, sameSite: "strict", path: "/", maxAge: 60 * 15 });
  res.cookies.set("csrf_token", crypto.randomUUID().replaceAll("-", ""), { httpOnly: false, secure: isProd, sameSite: "lax", path: "/" });
  await logAudit(session, "IMPERSONATE", "TENANT", { newData: { tenantId: id, adminUserId: adminUser.id } }, req as NextRequest);
  return res;
});
