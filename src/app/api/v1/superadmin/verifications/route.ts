import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth("SUPER_ADMIN")(async (req) => {
  const url = new URL(req.url);
  const status = url.searchParams.get("status") || "PENDING";
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const take = 50;
  const skip = (page - 1) * take;
  const [vers, total] = await Promise.all([
    prisma.verificationRequest.findMany({ where: { status: status as never }, include: { tenant: true }, orderBy: { createdAt: "desc" }, take, skip }),
    prisma.verificationRequest.count({ where: { status: status as never } }),
  ]);
  return NextResponse.json({ data: vers, page, total, totalPages: Math.ceil(total / take) });
});
