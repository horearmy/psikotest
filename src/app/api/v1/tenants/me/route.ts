import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const GET = requireAuth("ADMIN", "MANAGER")(async (req, session) => {
  if (!session.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const tenant = await prisma.tenant.findUnique({ where: { id: session.tenantId } });
  return NextResponse.json(tenant);
});

export const PATCH = requireAuth("ADMIN")(async (req, session) => {
  if (!session.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const { name, billingEmail } = await req.json();
  const updated = await prisma.tenant.update({ where: { id: session.tenantId }, data: { name, billingEmail } });
  await logAudit(session, "TENANT_UPDATED", "TENANT", { oldData: { name }, newData: { name: updated.name } }, req as NextRequest);
  return NextResponse.json(updated);
});

export const POST = requireAuth("ADMIN")(() =>
  Promise.resolve(NextResponse.json({ error: "Upgrade plan harus melalui POST /api/v1/billing/checkout lalu disetujui Superadmin" }, { status: 400 }))
);
