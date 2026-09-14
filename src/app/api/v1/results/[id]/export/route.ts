import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import { isTrialTenant } from "@/lib/tenant-limits";

export const GET = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const result = await prisma.result.findUnique({ where: { id }, include: { dimensions: { include: { dimension: true } }, assessmentVersion: { include: { assessment: true } }, session: true } });
  const isSuperAdmin = session.role === "SUPER_ADMIN";
  const isTenantAdmin = session.role === "ADMIN" && result?.session?.tenantId === session.tenantId;
  if (!result || (result.userId !== session.id && !isSuperAdmin && !isTenantAdmin)) return NextResponse.json({ error: "Result tidak ditemukan" }, { status: 404 });
  const tenant = session.tenantId ? await prisma.tenant.findUnique({ where: { id: session.tenantId } }) : null;
  const isFreeEpps = (tenant?.plan === "FREE" || isTrialTenant(tenant)) && result.assessmentVersion.assessment.code === "EPPS";
  if (isFreeEpps) return NextResponse.json({ error: "Laporan EPPS terkunci untuk FREE — upgrade ke PRO" }, { status: 403 });

  await logAudit(session, "RESULT_EXPORTED", "RESULT", { newData: { resultId: id } }, req as NextRequest);
  const format = new URL(req.url).searchParams.get("format") || "pdf";
  if (format === "pdf") {
    const isEpps = result.assessmentVersion.assessment.code === "EPPS";
    if (isEpps) {
      const { generateEppsPdf } = await import("@/lib/epps-pdf");
      const eppsMeta = result.metadata as unknown as { epps?: { r?: Record<string, number>; c?: Record<string, number>; profile?: Record<string, string>; consistency?: number; validity?: string; consistencyDetails?: unknown } } | null;
      const user = await prisma.user.findUnique({ where: { id: result.userId } });
      const sessionMeta = result.session?.metadata as { sexGroup?: string | null; educationGroup?: string | null; ageBand?: string | null } | null;
      const answers = await prisma.answer.findMany({ where: { sessionId: result.sessionId }, include: { question: true }, orderBy: { question: { sequence: "asc" } } });
      const ans = answers.map((a) => ({ item_no: (a.question as unknown as { sequence: number }).sequence, selected: (a.response as unknown as string) as string | null }));
      const scales = result.dimensions.map((d) => ({
        code: d.dimension.code,
        name: d.dimension.name,
        r: eppsMeta?.epps?.r?.[d.dimension.code] ?? null,
        c: eppsMeta?.epps?.c?.[d.dimension.code] ?? null,
        raw: d.rawScore,
        percentile: d.percentile,
        category: d.category,
        profile: eppsMeta?.epps?.profile?.[d.dimension.code] as string | null ?? null,
      }));
      const total = eppsMeta?.epps ? (Object.values(eppsMeta.epps.r ?? {}).reduce((a: number, b: unknown) => a + (b as number ?? 0), 0) + Object.values(eppsMeta.epps.c ?? {}).reduce((a: number, b: unknown) => a + (b as number ?? 0), 0)) || result.rawScore : result.rawScore;
      const pdfBytes = await generateEppsPdf({
        reportId: result.id,
        participant: {
          name: user?.name ?? "Peserta",
          gender: sessionMeta?.sexGroup ?? null,
          education: sessionMeta?.educationGroup ?? null,
          ageBand: sessionMeta?.ageBand ?? null,
          birthDate: null,
        },
        testDate: new Date(result.generatedAt).toLocaleDateString("id-ID"),
        generatedAt: new Date(result.generatedAt).toLocaleString("id-ID"),
        duration: result.session ? `${Math.round((new Date(result.session.completedAt ?? result.generatedAt).getTime() - new Date(result.session.startedAt).getTime()) / 60000)} menit` : "-",
        answers: ans as Array<{ item_no: number; selected: string | null }>,
        scales: scales as never,
        consistency: { score: eppsMeta?.epps?.consistency ?? null, status: eppsMeta?.epps?.validity ?? "pending" },
        total: total as number | null,
        instrument: {
          name: result.assessmentVersion.assessment.name,
          version: result.assessmentVersion.version,
          scoringKeyVersion: (result.methodologySnapshot as { scoringVersion?: string | null })?.scoringVersion ?? null,
          normVersion: (result.methodologySnapshot as { normVersion?: string | null })?.normVersion ?? null,
        },
        methodology: result.methodologySnapshot,
      });
      return new NextResponse(Buffer.from(pdfBytes), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="EPPS-${result.id}.pdf"`,
        },
      });
    }
    const { generateReportPdf } = await import("@/lib/report");
    const participant = (await prisma.user.findUnique({ where: { id: result.userId } }))?.name ?? "Peserta";
    const isIST = result.assessmentVersion.assessment.code === "IST_AMTHAUER" || result.assessmentVersion.assessment.code === "IST";
    let istData: { profile: Array<{ code: string; name: string; raw: number; max: number }>; groups: { verbal: number; numerical: number; spatial: number; memory: number }; mw: "M" | "W" | "BALANCED"; inter: { seVsGe: number; raVsZr: number; faVsWu: number } } | undefined;
    if (isIST) {
      const getRaw = (code: string) => result.dimensions.find((d) => d.dimension.code === code)?.rawScore ?? 0;
      const se = getRaw("SE"), wa = getRaw("WA"), an = getRaw("AN"), ge = getRaw("GE"), ra = getRaw("RA"), zr = getRaw("ZR"), fa = getRaw("FA"), wu = getRaw("WU"), me = getRaw("ME");
      istData = {
        profile: (["SE","WA","AN","GE","RA","ZR","FA","WU","ME"] as const).map((code) => {
          const meta: Record<string, number> = { SE:20, WA:20, AN:20, GE:32, RA:20, ZR:20, FA:20, WU:20, ME:20 };
          const names: Record<string, string> = { SE:"Satzergänzung", WA:"Wortauswahl", AN:"Analogien", GE:"Gemeinsamkeiten", RA:"Rechenaufgaben", ZR:"Zahlenreihen", FA:"Figurenauswahl", WU:"Würfelaufgaben", ME:"Merkaufgaben" };
          return { code, name: names[code], raw: getRaw(code), max: meta[code] };
        }),
        groups: { verbal: se+wa+an+ge, numerical: ra+zr, spatial: fa+wu, memory: me },
        mw: (ge+zr+wu) - (se+ra+fa) >5 ? "M" : (ge+zr+wu) - (se+ra+fa) < -5 ? "W" : "BALANCED",
        inter: { seVsGe: se-ge, raVsZr: ra-zr, faVsWu: fa-wu },
      };
    }
    const pdfBytes = await generateReportPdf({
      reportId: result.id,
      participant,
      assessmentName: `${result.assessmentVersion.assessment.name}`,
      generatedAt: new Date(result.generatedAt).toLocaleString("id-ID"),
      rawScore: result.rawScore,
      classification: result.classification,
      dimensions: result.dimensions.map((d) => ({
        code: d.dimension.code,
        name: d.dimension.name,
        raw: d.rawScore,
        category: d.category,
      })),
      methodology: result.methodologySnapshot,
      isIST,
      istData,
    });
    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${result.assessmentVersion.assessment.code}-${result.id}.pdf"`,
      },
    });
  }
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
