import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const GET = requireAuth("SUPER_ADMIN")(async () => {
  const epps = await prisma.assessment.findFirst({ where: { code: "EPPS" } });
  if (!epps) return NextResponse.json({ error: "EPPS tidak ditemukan" }, { status: 404 });
  const ver = await prisma.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
  if (!ver) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
  const norms = await prisma.normTable.findMany({ where: { versionId: ver.id }, orderBy: [{ population: "asc" }, { rawScore: "asc" }] });
  return NextResponse.json({ count: norms.length, norms: norms.slice(0, 20) });
});

export const POST = requireAuth("SUPER_ADMIN")(async (req, session) => {
  const ct = req.headers.get("content-type") || "";
  let rows: Array<{ population: string; rawScore: number; percentile: number }> = [];
  if (ct.includes("multipart/form-data")) {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "file Excel wajib" }, { status: 400 });
    const buf = Buffer.from(await file.arrayBuffer());
    const XLSX = await import("xlsx");
    const wb = XLSX.read(buf, { type: "buffer" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
    // header: population, rawScore, percentile
    for (let i = 1; i < json.length; i++) {
      const r = json[i] as (string | number)[];
      if (!r || r.length < 3) continue;
      const population = String(r[0]).trim().toUpperCase();
      const rawScore = Number(r[1]);
      const percentile = Number(r[2]);
      if (!population || isNaN(rawScore) || isNaN(percentile)) continue;
      rows.push({ population, rawScore, percentile });
    }
  } else {
    const body = await req.json().catch(() => null) as { rows?: typeof rows } | null;
    if (!body?.rows) return NextResponse.json({ error: "rows wajib" }, { status: 400 });
    rows = body.rows;
  }
  if (rows.length === 0) return NextResponse.json({ error: "Tidak ada baris valid" }, { status: 400 });
const epps = await prisma.assessment.findFirst({ where: { code: "EPPS" } });
   if (!epps) return NextResponse.json({ error: "EPPS tidak ditemukan" }, { status: 404 });
   const ver = await prisma.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
   if (!ver) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
   // Hapus norma lama dan buat baru
   await prisma.normTable.deleteMany({ where: { versionId: ver.id } });
  for (const r of rows) {
    await prisma.normTable.create({ data: { versionId: ver.id, population: r.population, rawScore: r.rawScore, percentile: r.percentile } });
  }
  await prisma.assessmentVersion.update({ where: { id: ver.id }, data: { normVersion: `NORM-${Date.now().toString(36).slice(0, 6).toUpperCase()}` } });
  await logAudit(session, "EPPS_NORMA_UPDATED", "ASSESSMENT", { newData: { count: rows.length } }, req as NextRequest);
  return NextResponse.json({ success: true, count: rows.length });
});
