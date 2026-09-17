import { prisma } from "@/lib/prisma";

const DEBUG = process.env.DEBUG === "true";

export type NotificationType = "BILLING" | "ASSESSMENT" | "VERIFICATION" | "SYSTEM" | "SECURITY" | "ME_VARIANT";
export type NotificationPriority = "LOW" | "MEDIUM" | "HIGH";

export const NOTIFICATION_CONFIG: Record<NotificationType, { icon: string; color: string; bg: string; label: string }> = {
  BILLING: { icon: "CreditCard", color: "text-green-600", bg: "bg-green-50", label: "Billing" },
  ASSESSMENT: { icon: "FileCheck", color: "text-teal-600", bg: "bg-teal-50", label: "Asesmen" },
  VERIFICATION: { icon: "ShieldCheck", color: "text-emerald-600", bg: "bg-emerald-50", label: "Verifikasi" },
  SYSTEM: { icon: "Sparkles", color: "text-slate-600", bg: "bg-slate-50", label: "Sistem" },
  SECURITY: { icon: "Lock", color: "text-amber-600", bg: "bg-amber-50", label: "Keamanan" },
  ME_VARIANT: { icon: "Layers", color: "text-green-600", bg: "bg-green-50", label: "ME Varian" },
};

export async function createNotification(opts: {
  userId: string;
  tenantId?: string | null;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  priority?: NotificationPriority;
  category?: string;
  actionUrl?: string;
}) {
  try {
    return await prisma.notification.create({
      data: {
        userId: opts.userId,
        tenantId: opts.tenantId ?? null,
        type: opts.type,
        title: opts.title,
        message: opts.message,
        data: opts.data ?? undefined,
        priority: opts.priority ?? "MEDIUM",
        category: opts.category ?? null,
        actionUrl: opts.actionUrl ?? null,
      },
    });
  } catch (e) {
    if (DEBUG) console.error("[notification] create failed", e);
    return null;
  }
}

export async function createBillingNotification(userId: string, tenantId: string | null, plan: string, status: "PENDING" | "PAID" | "CANCELLED", orderId: string) {
  const messages = {
    PENDING: { title: `Order ${plan} menunggu verifikasi`, message: `Order ${orderId.slice(0, 8)} untuk paket ${plan} sedang menunggu verifikasi superadmin.`, priority: "MEDIUM" as const, actionUrl: "/dashboard/billing" },
    PAID: { title: `Pembayaran ${plan} disetujui`, message: `Order ${orderId.slice(0, 8)} telah disetujui. Tenant aktif dengan paket ${plan}.`, priority: "HIGH" as const, actionUrl: "/dashboard" },
    CANCELLED: { title: `Order ${plan} ditolak`, message: `Order ${orderId.slice(0, 8)} ditolak. Silakan hubungi superadmin.`, priority: "HIGH" as const, actionUrl: "/dashboard/billing" },
  };
  const m = messages[status];
  return createNotification({ userId, tenantId, type: "BILLING", title: m.title, message: m.message, data: { orderId, plan, status }, priority: m.priority, category: plan, actionUrl: m.actionUrl });
}

export async function createAssessmentNotification(userId: string, tenantId: string | null, assessmentName: string, assessmentSlug: string, sessionId: string, meVariant?: string) {
  return createNotification({
    userId,
    tenantId,
    type: "ASSESSMENT",
    title: `Sesi ${assessmentName} dibuat`,
    message: meVariant ? `Varian ${meVariant} dipilih secara acak. Sesi ${sessionId.slice(0, 8)} siap dikerjakan.` : `Sesi ${sessionId.slice(0, 8)} untuk ${assessmentName} siap.`,
    data: { sessionId, assessmentName, meVariant },
    priority: "MEDIUM",
    actionUrl: `/assessment/${assessmentSlug}/session`,
  });
}

export async function createResultReadyNotification(userId: string, tenantId: string | null, sessionId: string, resultId: string, assessmentName: string, requiresReview: boolean) {
  const existing = await prisma.notification.findFirst({
    where: { userId, type: "ASSESSMENT", data: { path: ["sessionId"], equals: sessionId } },
  });
  if (existing) return existing;
  return createNotification({
    userId,
    tenantId,
    type: "ASSESSMENT",
    title: requiresReview ? `Hasil ${assessmentName} menunggu review` : `Hasil ${assessmentName} siap dilihat`,
    message: requiresReview ? "Skor sementara tersedia — verifikasi manusia untuk jawaban GE sedang diproses." : `Skor akhir ${assessmentName} telah dihitung dan siap dilihat.`,
    data: { sessionId, resultId },
    priority: "MEDIUM",
    actionUrl: `/results/${resultId}`,
  });
}

export async function createMELockedNotification(userId: string, tenantId: string | null, variant: string) {
  return createNotification({
    userId,
    tenantId,
    type: "ME_VARIANT",
    title: `Varian ME ${variant} terkunci`,
    message: `Petunjuk ME ${variant} telah terkunci. Gambar tidak dapat dilihat lagi — tes daya ingat dimulai.`,
    data: { variant },
    priority: "HIGH",
    actionUrl: undefined,
  });
}

export async function notifyTenantUsers(tenantId: string, type: NotificationType, title: string, message: string, data?: Record<string, unknown>) {
  const users = await prisma.user.findMany({ where: { tenantId }, select: { id: true } });
  for (const u of users) {
    await createNotification({ userId: u.id, tenantId, type, title, message, data, priority: "MEDIUM" });
  }
}

export async function notifySuperadmins(title: string, message: string, data?: Record<string, unknown>, type: NotificationType = "SYSTEM") {
  const supers = await prisma.user.findMany({ where: { role: "SUPER_ADMIN" }, select: { id: true } });
  for (const u of supers) {
    await createNotification({ userId: u.id, type, title, message, data, priority: "HIGH" });
  }
}
