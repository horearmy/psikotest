import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const POST = requireAuth()(async (_req, session) => {
  await prisma.notification.updateMany({ where: { userId: session.id, read: false } as never, data: { read: true, readAt: new Date() } });
  return NextResponse.json({ success: true });
});

export const PATCH = requireAuth()(async (_req, session) => {
  await prisma.notification.updateMany({ where: { userId: session.id, read: false } as never, data: { read: true, readAt: new Date() } });
  return NextResponse.json({ success: true });
});
