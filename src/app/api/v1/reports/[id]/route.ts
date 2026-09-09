import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const GET = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const report = await prisma.report.findUnique({ where: { reportId: id }, include: { result: true } });
  if (!report || report.result.userId !== session.id) return NextResponse.json({ error: "Report tidak ditemukan" }, { status: 404 });
  await logAudit(session, "REPORT_VERIFIED", "REPORT", { newData: { reportId: id } }, req as NextRequest);
  return NextResponse.json({ report: { reportId: report.reportId, resultId: report.resultId, createdAt: report.createdAt } });
});
