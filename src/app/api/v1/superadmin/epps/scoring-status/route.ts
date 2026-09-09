import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";
import fs from "fs";
import path from "path";

export const GET = requireAuth("SUPER_ADMIN")(async () => {
  const epps = await prisma.assessment.findFirst({ where: { code: "EPPS" } });
  if (!epps) return NextResponse.json({ error: "EPPS tidak ditemukan" }, { status: 404 });
  const ver = await prisma.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
  if (!ver) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  let keyCount = 0;
  let keyComplete = false;
  try {
    const txt = fs.readFileSync(path.join(process.cwd(), "src/lib/assessment/epps/scoring-key.ts"), "utf8");
    const m = txt.match(/"(\d+)":\s*\{\s*"A":/g);
    keyCount = m ? m.length : 0;
    keyComplete = keyCount === 225 && !txt.includes('"A": null');
  } catch {}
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
