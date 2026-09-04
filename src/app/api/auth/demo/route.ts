import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST() {
  // Cari atau buat akun demo tanpa password (untuk "Coba Demo Tanpa Login")
  let user = await prisma.user.findFirst({ where: { username: "demo" } });
  if (!user) {
    const tenant = await prisma.tenant.findFirst({ where: { slug: "demo" } });
    if (!tenant) return NextResponse.json({ error: "Tenant demo tidak tersedia" }, { status: 500 });
    const hash = await bcrypt.hash("demo123", 12);
    user = await prisma.user.create({
      data: { name: "Demo User", username: "demo", email: "demo@psikotest.local", passwordHash: hash, role: "PARTICIPANT", tenantId: tenant.id },
    });
  }
  const token = await signToken({ id: user.id, name: user.name, username: user.username, role: user.role, tenantId: user.tenantId });
  const res = NextResponse.json({ success: true, demo: true });
  res.cookies.set("app_token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 2 });
  res.cookies.set("csrf_token", crypto.randomUUID().replaceAll("-", ""), { httpOnly: false, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
  return res;
}
