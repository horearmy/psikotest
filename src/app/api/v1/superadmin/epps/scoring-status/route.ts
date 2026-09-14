import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth("SUPER_ADMIN")(async () => {
  const epps = await prisma.assessment.findFirst({ where: { code: "EPPS" } });
  if (!epps) return NextResponse.json({ error: "EPPS tidak ditemukan" }, { status: 404 });
  const ver = await prisma.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
if (!ver) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  const version = ver as unknown as { scoringKey?: Record<string, { A: string | null; B: string | null }> | null };
  const keyEntries = version.scoringKey ? Object.keys(version.scoringKey) : [];
  let nullKeys = 0;
  for (const k of keyEntries) {
    const e = version.scoringKey?.[Number(k)];
    if (!e?.A || !e?.B) nullKeys++;
  }
  const keyCount = keyEntries.length;
  const keyComplete = keyCount === 225 && nullKeys === 0;
  const normCount = await prisma.normTable.count({ where: { versionId: ver.id } });
  const normComplete = normCount >= 15 * 5;
  return NextResponse.json({
    version: ver.version,
    scoringVersion: ver.scoringVersion,
    normVersion: ver.normVersion,
    keyCount,
    keyComplete,
    normCount,
    normComplete,
    ready: keyComplete && normComplete,
  });
});
