const buckets = new Map<string, number[]>();

const WINDOW_MS = 60 * 1000;
const DEFAULT_MAX = 30;

export function checkRateLimit(
  key: string,
  max = DEFAULT_MAX,
  windowMs = WINDOW_MS
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => t > now - windowMs);
  if (hits.length >= max) {
    const oldest = hits[0];
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      const live = v.filter((t) => t > now - windowMs);
      if (live.length === 0) buckets.delete(k);
      else buckets.set(k, live);
    }
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}