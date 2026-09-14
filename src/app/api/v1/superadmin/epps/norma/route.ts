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
    const arrayBuf = await file.arrayBuffer();
    const buf = Buffer.from(new Uint8Array(arrayBuf));
    try {
      const ExcelJS = await import("exceljs");
      const wb = new ExcelJS.Workbook();
      // exceljs bundles tipe Buffer legacy yang berbeda dari @types/node modern
      await wb.xlsx.load(buf as unknown as Parameters<typeof wb.xlsx.load>[0]);
      const ws = wb.worksheets[0];
      if (!ws) throw new Error("Sheet kosong");
      ws.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        const vals = Array.isArray(row.values) ? (row.values as unknown[]) : [];
        // row.values is 1-indexed, vals[1]=col A
        const population = String(vals[1] ?? "").trim().toUpperCase();
        const rawScore = Number(vals[2]);
        const percentile = Number(vals[3]);
        if (!population || isNaN(rawScore) || isNaN(percentile)) return;
        if (percentile < 0 || percentile > 100 || rawScore < 0 || rawScore > 45) return;
        rows.push({ population, rawScore, percentile });
      });
    } catch {
      return NextResponse.json({ error: "File Excel tidak valid atau format tidak didukung" }, { status: 400 });
    }
  } else {
    const body = await req.json().catch(() => null) as { rows?: typeof rows } | null;
    if (!body?.rows) return NextResponse.json({ error: "rows wajib" }, { status: 400 });
    rows = body.rows;
  }
  if (rows.length === 0) return NextResponse.json({ error: "Tidak ada baris valid (cek percentile 0-100, rawScore 0-45)" }, { status: 400 });
  if (rows.length > 5000) return NextResponse.json({ error: "Maksimal 5000 baris" }, { status: 400 });
  const allowedPop = new Set([...Array.from({ length: 15 }, (_, i) => ["ACH","DEF","ORD","EXH","AUT","AFF","INT","SUC","DOM","ABA","NUR","CHG","END","HET","AGG"][i]), "UMUM"]);
  for (const r of rows) if (!allowedPop.has(r.population)) return NextResponse.json({ error: `Population tidak valid: ${r.population}` }, { status: 400 });
const epps = await prisma.assessment.findFirst({ where: { code: "EPPS" } });
   if (!epps) return NextResponse.json({ error: "EPPS tidak ditemukan" }, { status: 404 });
   const ver = await prisma.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
   if (!ver) return NextResponse.json({ error: "Version tidak ditemukan" }, { status: 404 });
   // Hapus norma lama dan buat baru dalam transaction
   await prisma.$transaction(async (tx) => {
     await tx.normTable.deleteMany({ where: { versionId: ver.id } });
     for (const r of rows) {
       await tx.normTable.create({ data: { versionId: ver.id, population: r.population, rawScore: r.rawScore, percentile: r.percentile } });
     }
   });
  await prisma.assessmentVersion.update({ where: { id: ver.id }, data: { normVersion: `NORM-${Date.now().toString(36).slice(0, 6).toUpperCase()}` } });
  await logAudit(session, "EPPS_NORMA_UPDATED", "ASSESSMENT", { newData: { count: rows.length } }, req as NextRequest);
  return NextResponse.json({ success: true, count: rows.length });
});
