import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST() {
  // Demo: selalu user "demo" yang sama, tapi bersihkan sesi lama agar tidak lihat hasil demo sebelumnya
  let user = await prisma.user.findFirst({ where: { username: "demo" } });
  if (!user) {
    const tenant = await prisma.tenant.findFirst({ where: { slug: "demo" } });
    if (!tenant) return NextResponse.json({ error: "Tenant demo tidak tersedia" }, { status: 500 });
    const hash = await bcrypt.hash("demo123", 12);
    user = await prisma.user.create({
      data: { name: "Demo User", username: "demo", email: "demo@psikotest.local", passwordHash: hash, role: "PARTICIPANT", tenantId: tenant.id },
    });
  } else {
    // Bersihkan sesi & hasil demo sebelumnya agar isolasi per login (preview, tidak persisten)
    const oldSessions = await prisma.assessmentSession.findMany({ where: { userId: user.id }, select: { id: true } });
    const sids = oldSessions.map((s) => s.id);
    if (sids.length > 0) {
      await prisma.answer.deleteMany({ where: { sessionId: { in: sids } } });
      await prisma.resultDimension.deleteMany({ where: { result: { sessionId: { in: sids } } } });
      await prisma.result.deleteMany({ where: { sessionId: { in: sids } } });
      await prisma.assessmentSession.deleteMany({ where: { id: { in: sids } } });
    }
  }
  const token = await signToken({ id: user.id, name: user.name, username: user.username, role: user.role, tenantId: user.tenantId });
  const res = NextResponse.json({ success: true, demo: true });
  const isProd = process.env.NODE_ENV === "production";
  if (isProd) res.cookies.set("__Host-app_token", token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 2 });
  res.cookies.set("app_token", token, { httpOnly: true, secure: isProd, sameSite: "strict", path: "/", maxAge: 60 * 60 * 2 });
  res.cookies.set("csrf_token", crypto.randomUUID().replaceAll("-", ""), { httpOnly: false, secure: isProd, sameSite: "lax", path: "/" });
  return res;
}
