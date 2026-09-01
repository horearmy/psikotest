import { prisma } from "./prisma";
import type { SessionUser } from "./auth";

export async function audit(session: SessionUser | null, action: string, module: string, data: unknown) {
  await prisma.auditLog.create({
    data: {
      userId: session?.id ?? null,
      action,
      module,
      newData: data ? JSON.stringify(data) : null,
      tenantId: session?.tenantId ?? null,
    },
  });
}
