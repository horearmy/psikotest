import { Redis } from "@upstash/redis";

let redis: InstanceType<typeof Redis> | null = null;
try {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = new Redis({ url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN });
  }
} catch {}

const memDenylist = new Map<string, number>();

export async function denylistAdd(jti: string, expSec: number) {
  if (redis) {
    await redis.set(`denylist:${jti}`, "1", { ex: expSec });
  } else {
    memDenylist.set(jti, Date.now() + expSec * 1000);
  }
}

export async function denylistHas(jti: string): Promise<boolean> {
  if (redis) {
    const v = await redis.get(`denylist:${jti}`);
    return v != null;
  }
  const exp = memDenylist.get(jti);
  if (!exp) return false;
  if (Date.now() > exp) {
    memDenylist.delete(jti);
    return false;
  }
  return true;
}

// Simple Redis rate limit fallback — sliding window via INCR + EXPIRE
export async function redisRateLimit(key: string, limit: number, windowSec: number): Promise<{ allowed: boolean; remaining: number; retryAfterSec: number }> {
  if (redis) {
    const now = Date.now();
    const windowKey = `ratelimit:${key}:${Math.floor(now / (windowSec * 1000))}`;
    const count = await redis.incr(windowKey);
    if (count === 1) await redis.expire(windowKey, windowSec);
    const ttl = await redis.ttl(windowKey);
    return { allowed: count <= limit, remaining: Math.max(0, limit - count), retryAfterSec: ttl > 0 ? ttl : windowSec };
  }
  return { allowed: true, remaining: limit, retryAfterSec: 0 };
}
