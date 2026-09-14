import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const PATCH = requireAuth()(async (_req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const notif = await prisma.notification.findFirst({ where: { id, userId: session.id } });
  if (!notif) return NextResponse.json({ error: "Notifikasi tidak ditemukan" }, { status: 404 });
  const updated = await prisma.notification.update({ where: { id }, data: { read: true, readAt: new Date() } });
  return NextResponse.json(updated);
});

export const POST = requireAuth()(async (_req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const notif = await prisma.notification.findFirst({ where: { id, userId: session.id } });
  if (!notif) return NextResponse.json({ error: "Notifikasi tidak ditemukan" }, { status: 404 });
  const updated = await prisma.notification.update({ where: { id }, data: { read: true, readAt: new Date() } });
  return NextResponse.json(updated);
});
