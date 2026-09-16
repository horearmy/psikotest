import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setAuthCookies } from "@/lib/auth-cookies";
import { verifyOauthHandoff } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { token } = await req.json().catch(() => ({}));
  if (typeof token !== "string" || !token) {
    return NextResponse.json({ error: "Token handoff wajib" }, { status: 400 });
  }

  const handoff = await verifyOauthHandoff(token);
  if (!handoff) {
    return NextResponse.json({ error: "Sesi login Google kedaluwarsa — coba lagi" }, { status: 401 });
  }

  try {
    const { denylistAdd, denylistHas } = await import("@/lib/redis");
    if (await denylistHas(handoff.jti)) {
      return NextResponse.json({ error: "Sesi login Google sudah terpakai — coba lagi" }, { status: 401 });
    }
    await denylistAdd(handoff.jti, 180);
  } catch {}

  const user = await prisma.user.findUnique({ where: { id: handoff.id } }).catch(() => null);
  if (!user) {
    return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });
  }
  if (user.status === "PENDING") {
    return NextResponse.json({ error: "pending", pending: true }, { status: 403 });
  }
  if (user.tenantId) {
    const tenant = await prisma.tenant.findUnique({ where: { id: user.tenantId } }).catch(() => null);
    if (tenant) {
      if (tenant.status === "PENDING") {
        return NextResponse.json({ error: "pending_tenant", pending: true }, { status: 403 });
      }
      if (tenant.status === "SUSPENDED") {
        return NextResponse.json({ error: "Organisasi/wilayah kerja ditangguhkan" }, { status: 403 });
      }
      if (tenant.status === "REJECTED") {
        return NextResponse.json({ error: "Organisasi/wilayah kerja ditolak" }, { status: 403 });
      }
    }
  }

  const res = NextResponse.json({ ok: true });
  await setAuthCookies(res, { id: user.id, name: user.name, username: user.username, role: user.role, tenantId: user.tenantId });
  return res;
}