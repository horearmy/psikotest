import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return NextResponse.json({ error: "CRON_SECRET not configured" }, { status: 500 });
  }
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized cron" }, { status: 401 });
  }
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const freeTenants = await prisma.tenant.findMany({ where: { plan: "FREE" }, select: { id: true } });
  const ids = freeTenants.map((t) => t.id);
  if (ids.length === 0) return NextResponse.json({ cleaned: 0 });
  const oldSessions = await prisma.assessmentSession.findMany({ where: { tenantId: { in: ids }, startedAt: { lt: cutoff } }, select: { id: true } });
  const sids = oldSessions.map((s) => s.id);
  if (sids.length === 0) return NextResponse.json({ cleaned: 0, cutoff });
  await prisma.answer.deleteMany({ where: { sessionId: { in: sids } } });
  await prisma.resultDimension.deleteMany({ where: { result: { sessionId: { in: sids } } } });
  await prisma.result.deleteMany({ where: { sessionId: { in: sids } } });
  const del = await prisma.assessmentSession.deleteMany({ where: { id: { in: sids } } });
  return NextResponse.json({ cleaned: del.count, cutoff });
}
