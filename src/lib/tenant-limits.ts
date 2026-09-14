export type TenantWithMeta = {
  plan?: string | null;
  slug?: string | null;
  limits?: unknown;
} | null | undefined;

export type TenantLimits = {
  trial?: boolean;
  maxUsers?: number;
  maxSessions?: number;
  istMaxQuestions?: number;
  retentionDays?: number;
};

export function getLimits(tenant: TenantWithMeta): TenantLimits {
  const raw = (tenant?.limits ?? {}) as Record<string, unknown>;
  const num = (k: string) => (typeof raw[k] === "number" ? (raw[k] as number) : undefined);
  return {
    trial: raw.trial === true,
    maxUsers: num("maxUsers"),
    maxSessions: num("maxSessions"),
    istMaxQuestions: num("istMaxQuestions"),
    retentionDays: num("retentionDays"),
  };
}

const DEFAULT_MAX_USERS: Record<string, number> = { FREE: 3, PRO: 25, ENTERPRISE: 100 };
const DEFAULT_MAX_SESSIONS: Record<string, number> = { FREE: 20, PRO: 500, ENTERPRISE: 2000 };

export function effectiveMaxUsers(tenant: TenantWithMeta): number {
  const lim = getLimits(tenant);
  if (typeof lim.maxUsers === "number" && lim.maxUsers > 0) return lim.maxUsers;
  const plan = (tenant?.plan ?? "FREE").toUpperCase();
  return DEFAULT_MAX_USERS[plan] ?? DEFAULT_MAX_USERS.FREE;
}

export function effectiveMaxSessions(tenant: TenantWithMeta): number {
  const lim = getLimits(tenant);
  if (typeof lim.maxSessions === "number" && lim.maxSessions > 0) return lim.maxSessions;
  const plan = (tenant?.plan ?? "FREE").toUpperCase();
  return DEFAULT_MAX_SESSIONS[plan] ?? DEFAULT_MAX_SESSIONS.FREE;
}

/**
 * Satu sumber kebenaran flag trial:
 * `limits.trial === true` ATAU tenant slug "demo" (akun demo seeded tanpa limits eksplisit).
 * Ini menghapus ambiguitas demo = full vs demo = trial di semua pengecekan.
 */
export function isTrialTenant(tenant: TenantWithMeta): boolean {
  return getLimits(tenant).trial === true || tenant?.slug === "demo";
}