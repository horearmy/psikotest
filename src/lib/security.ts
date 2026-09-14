import { prisma } from "./prisma";

export async function checkBruteForce(
  username: string,
  ip: string
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const WINDOW_MS = 15 * 60 * 1000;
  const MAX_ATTEMPTS = 5;
  const since = new Date(Date.now() - WINDOW_MS);
  const usernameFilter = { username, success: false, createdAt: { gte: since } } as const;
  const ipFilter = ip ? ({ ip, success: false, createdAt: { gte: since } } as const) : null;
  const recentFailures = await prisma.loginAttempt.count({
    where: { OR: [usernameFilter, ...(ipFilter ? [ipFilter] : [])] },
  });
  if (recentFailures >= MAX_ATTEMPTS) {
    const last = await prisma.loginAttempt.findFirst({
      where: { OR: [usernameFilter, ...(ipFilter ? [ipFilter] : [])] },
      orderBy: { createdAt: "desc" },
    });
    const retryAfterSec = last
      ? Math.ceil((last.createdAt.getTime() + WINDOW_MS - Date.now()) / 1000)
      : 900;
    return { allowed: false, retryAfterSec: Math.max(1, retryAfterSec) };
  }
  return { allowed: true, retryAfterSec: 0 };
}
