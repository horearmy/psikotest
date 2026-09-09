import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth("SUPER_ADMIN")(async (req) => {
  const status = new URL(req.url).searchParams.get("status") || "PENDING";
  const vers = await prisma.verificationRequest.findMany({ where: { status: status as never }, include: { tenant: true }, orderBy: { createdAt: "desc" }, take: 50 });
  return NextResponse.json(vers);
});
