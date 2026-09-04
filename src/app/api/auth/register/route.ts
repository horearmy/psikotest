import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { name, username, email, password } = await req.json();
  if (!name || !username || !password) return NextResponse.json({ error: "Nama, username, password wajib" }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password minimal 8 karakter" }, { status: 400 });

  const exists = await prisma.user.findFirst({ where: { OR: [{ username }, ...(email ? [{ email }] : [])] } });
  if (exists) return NextResponse.json({ error: "Username/email sudah dipakai" }, { status: 409 });

  const tenant = await prisma.tenant.findFirst({ where: { slug: "demo" } });
  if (!tenant) return NextResponse.json({ error: "Tenant demo tidak tersedia — hubungi admin" }, { status: 500 });
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, username, email: email || null, passwordHash, role: "PARTICIPANT", tenantId: tenant.id },
  });

  const token = await signToken({ id: user.id, name: user.name, username: user.username, role: user.role, tenantId: user.tenantId });
  const res = NextResponse.json({ success: true, user: { id: user.id, username: user.username } }, { status: 201 });
  res.cookies.set("app_token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
  res.cookies.set("csrf_token", crypto.randomUUID().replaceAll("-", ""), { httpOnly: false, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
  return res;
}
