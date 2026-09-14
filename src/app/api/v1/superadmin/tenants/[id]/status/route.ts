import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const PATCH = requireAuth("SUPER_ADMIN")(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const body = await req.json().catch(() => ({}));
  const { active, status, plan } = body as { active?: boolean; status?: string; plan?: string };
  const tenant = await prisma.tenant.findUnique({ where: { id } });
  if (!tenant) return NextResponse.json({ error: "Tenant tidak ditemukan" }, { status: 404 });
  const data: Record<string, unknown> = {};
  if (typeof active === "boolean") { data.active = active; data.status = active ? "ACTIVE" : "SUSPENDED"; }
  if (status) data.status = status;
  if (plan && ["FREE", "PRO", "ENTERPRISE"].includes(plan)) {
    if (plan === "FREE" && tenant.plan !== "FREE") {
      const userCount = await prisma.user.count({ where: { tenantId: id } });
      if (userCount > 25) return NextResponse.json({ error: `Downgrade ke FREE ditolak — tenant punya ${userCount} user (batas FREE 3/25). Kurangi anggota dulu.` }, { status: 400 });
    }
    data.plan = plan;
    data.status = "ACTIVE";
    data.active = true;
    if (plan === "FREE") data.limits = { trial: true, istMaxQuestions: 45, maxUsers: 3, maxSessions: 20 } as unknown as never;
    else if (plan === "PRO") data.limits = { trial: false, maxUsers: 25, maxSessions: 500, retentionDays: 365 } as unknown as never;
    else if (plan === "ENTERPRISE") data.limits = { trial: false, maxUsers: 100, maxSessions: 2000, retentionDays: 730 } as unknown as never;
    data.planUpdatedAt = new Date();
  }
  const updated = await prisma.tenant.update({ where: { id }, data });
  await logAudit(session, "TENANT_STATUS_UPDATED", "TENANT", { oldData: { status: tenant.status, plan: tenant.plan }, newData: { status: updated.status, plan: updated.plan } }, req as NextRequest);
  if (plan) {
    try {
      const { sendEmail } = await import("@/lib/email");
      if (updated.billingEmail) {
        const { verificationEmailTemplate } = await import("@/lib/email");
        const tpl = verificationEmailTemplate(updated.name, plan, "ACTIVE");
        await sendEmail({ to: updated.billingEmail, subject: tpl.subject, html: tpl.html });
      }
    } catch {}
  }
  return NextResponse.json(updated);
});
