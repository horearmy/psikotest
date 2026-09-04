import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const GET = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const result = await prisma.result.findUnique({ where: { id }, include: { dimensions: { include: { dimension: true } }, assessmentVersion: { include: { assessment: true } } } });
  if (!result || result.userId !== session.id) return NextResponse.json({ error: "Result tidak ditemukan" }, { status: 404 });

  await logAudit(session, "RESULT_EXPORTED", "RESULT", { newData: { resultId: id } }, req as NextRequest);
  const header = "dimension,code,rawScore,standardized,percentile,category\n";
  const rows = result.dimensions.map((d) => `${d.dimension.name},${d.dimension.code},${d.rawScore},${d.standardizedScore ?? ""},${d.percentile ?? ""},${d.category ?? ""}`).join("\n");
  const csv = header + rows;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="result-${result.id}.csv"`,
    },
  });
});
