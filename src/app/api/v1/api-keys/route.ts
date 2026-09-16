import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import crypto from "crypto";

function hashKey(key: string) {
  return crypto.createHash("sha256").update(key).digest("hex");
}

export const GET = requireAuth("ADMIN")(async (req, session) => {
  const tenantId = session.tenantId;
  if (!tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const keys = await prisma.apiKey.findMany({ where: { tenantId }, select: { id: true, name: true, scopes: true, active: true, createdAt: true, expiresAt: true } });
  return NextResponse.json(keys);
});

const ALLOWED_SCOPES = new Set(["READ", "WRITE", "ADMIN", "VIEWER", "EXAMINER"]);
const ACTIVE_KEY_LIMIT = 10;

export const POST = requireAuth("ADMIN")(async (req, session) => {
  const tenantId = session.tenantId;
  if (!tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const { name, scopes = [], expiresAt } = await req.json();
  if (!name) return NextResponse.json({ error: "Name wajib" }, { status: 400 });
  if (!Array.isArray(scopes)) return NextResponse.json({ error: "scopes harus array" }, { status: 400 });
  for (const s of scopes) {
    if (!ALLOWED_SCOPES.has(s) || s === "SUPER_ADMIN") return NextResponse.json({ error: `Scope tidak diizinkan: ${s}` }, { status: 400 });
  }
  if (scopes.includes("SUPER_ADMIN")) return NextResponse.json({ error: "SUPER_ADMIN scope tidak diizinkan via API key" }, { status: 403 });
  if (expiresAt) {
    const exp = new Date(expiresAt);
    if (Number.isNaN(exp.getTime())) return NextResponse.json({ error: "expiresAt tidak valid" }, { status: 400 });
    if (exp <= new Date()) return NextResponse.json({ error: "expiresAt harus di masa depan" }, { status: 400 });
  }
  const activeCount = await prisma.apiKey.count({ where: { tenantId, active: true } });
  if (activeCount >= ACTIVE_KEY_LIMIT) return NextResponse.json({ error: `Maksimum ${ACTIVE_KEY_LIMIT} kunci aktif per tenant` }, { status: 400 });
  const rawKey = `psk_${crypto.randomBytes(24).toString("hex")}`;
  const keyHash = hashKey(rawKey);
  const created = await prisma.apiKey.create({ data: { tenantId, name, keyHash, scopes, expiresAt: expiresAt ? new Date(expiresAt) : null, createdBy: session.id } });
  await logAudit(session, "APIKEY_CREATED", "APIKEY", { newData: { name, scopes } }, req as NextRequest);
  return NextResponse.json({ id: created.id, key: rawKey, scopes: created.scopes }, { status: 201 });
});

export const DELETE = requireAuth("ADMIN")(async (req, session) => {
  const tenantId = session.tenantId;
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  if (!tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const key = await prisma.apiKey.findFirst({ where: { id, tenantId } });
  if (!key) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.apiKey.update({ where: { id }, data: { active: false, revokedAt: new Date() } });
  await logAudit(session, "APIKEY_REVOKED", "APIKEY", { oldData: { id } }, req as NextRequest);
  return NextResponse.json({ success: true });
});
