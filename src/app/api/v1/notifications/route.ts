import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth()(async (req, session) => {
  const url = new URL(req.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const take = Math.min(50, Math.max(1, parseInt(url.searchParams.get("take") || "20", 10) || 20));
  const skip = (page - 1) * take;
  const unreadOnly = url.searchParams.get("unread") === "true";
  const type = url.searchParams.get("type");

  const where: Record<string, unknown> = { userId: session.id };
  if (unreadOnly) where.read = false;
  if (type) where.type = type;

  const [data, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({ where: where as never, orderBy: { createdAt: "desc" }, take, skip }),
    prisma.notification.count({ where: where as never }),
    prisma.notification.count({ where: { userId: session.id, read: false } as never }),
  ]);

  return NextResponse.json({ data, page, take, total, totalPages: Math.ceil(total / take), unreadCount });
});

export const POST = requireAuth()(async (req, session) => {
  const body = await req.json().catch(() => null) as { type?: string; title?: string; message?: string; data?: Record<string, unknown>; priority?: string; actionUrl?: string } | null;
  if (!body?.title || !body?.message) return NextResponse.json({ error: "title & message wajib" }, { status: 400 });
  const { createNotification } = await import("@/lib/notifications");
  const notif = await createNotification({
    userId: session.id,
    tenantId: session.tenantId ?? null,
    type: (body.type as never) ?? "SYSTEM",
    title: body.title,
    message: body.message,
    data: body.data,
    priority: (body.priority as never) ?? "MEDIUM",
    actionUrl: body.actionUrl,
  });
  return NextResponse.json(notif, { status: 201 });
});

export const DELETE = requireAuth()(async (req, session) => {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (id) {
    const notif = await prisma.notification.findFirst({ where: { id, userId: session.id } });
    if (!notif) return NextResponse.json({ error: "Notifikasi tidak ditemukan" }, { status: 404 });
    await prisma.notification.delete({ where: { id } });
    return NextResponse.json({ success: true });
  }
  // Bulk delete read
  const del = await prisma.notification.deleteMany({ where: { userId: session.id, read: true } as never });
  return NextResponse.json({ success: true, deleted: del.count });
});
