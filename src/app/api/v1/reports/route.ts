import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import { generateReportPdf } from "@/lib/report";

export const POST = requireAuth()(async (req, session) => {
  const { resultId } = await req.json();
  if (!resultId) return NextResponse.json({ error: "resultId wajib" }, { status: 400 });
  const result = await prisma.result.findUnique({
    where: { id: resultId },
    include: { assessmentVersion: { include: { assessment: true } }, dimensions: { include: { dimension: true } }, session: { include: { user: true } } },
  });
  if (!result || result.userId !== session.id) return NextResponse.json({ error: "Result tidak ditemukan" }, { status: 404 });

  let report = await prisma.report.findUnique({ where: { resultId } });
  if (!report) {
    const reportId = `RPT-${Date.now().toString(36).toUpperCase()}-${resultId.slice(0, 6).toUpperCase()}`;
    report = await prisma.report.create({ data: { resultId, reportId, content: result.methodologySnapshot as object } });
  }

  const pdfBytes = await generateReportPdf({
    reportId: report.reportId,
    participant: result.session.user.name,
    assessmentName: result.assessmentVersion.assessment.name,
    generatedAt: new Date(result.generatedAt).toLocaleString("id-ID"),
    rawScore: result.rawScore,
    classification: result.classification,
    dimensions: result.dimensions.map((d) => ({ code: d.dimension.code, name: d.dimension.name, raw: d.rawScore, category: d.category })),
    methodology: result.methodologySnapshot,
  });

  await logAudit(session, "REPORT_GENERATED", "REPORT", { newData: { reportId: report.reportId, resultId } }, req as NextRequest);

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=\"${report.reportId}.pdf\"`,
    },
  });
});
