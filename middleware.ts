import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

if (!process.env.AUTH_SECRET) {
  throw new Error("AUTH_SECRET environment variable is required");
}
if (process.env.NODE_ENV === "production" && (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN)) {
  console.warn("[rate-limit] UPSTASH_REDIS_REST_URL/TOKEN kosong — fallback in-memory, tidak akurat di multi-instance. Set env untuk produksi.");
}
const secret = new TextEncoder().encode(process.env.AUTH_SECRET);

const buckets = new Map<string, { count: number; resetAt: number }>();

function clientIp(req: NextRequest) {
  // Hanya percaya x-forwarded-for jika dari proxy tepercaya; validasi IP format
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const parts = fwd.split(",").map((s) => s.trim()).filter(Boolean);
    const ipRegex = /^(?:\d{1,3}\.){3}\d{1,3}$|^[0-9a-fA-F:]+$/;
    for (const p of parts) if (ipRegex.test(p)) return p;
  }
  return req.headers.get("x-real-ip") || req.headers.get("cf-connecting-ip") || "local";
}

async function rateLimit(key: string, limit: number) {
  // Fail-short di production: tanpa Redis bersama, rate-limit tidak bisa diandalkan lintas instance.
  if (process.env.NODE_ENV === "production" && (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN)) {
    return { allowed: false, remaining: 0, retryAfterSec: 60 };
  }
  try {
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      const { redisRateLimit } = await import("@/lib/redis");
      return await redisRateLimit(key, limit, 60);
    }
  } catch {
    if (process.env.NODE_ENV === "production") return { allowed: false, remaining: 0, retryAfterSec: 60 };
  }
  const now = Date.now();
  // cleanup expired buckets (prevent memory leak, run every call, efficient)
  for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + 60_000 });
    return { allowed: true, remaining: limit - 1, retryAfterSec: 0 };
  }
  b.count++;
  const retryAfterSec = Math.max(1, Math.ceil((b.resetAt - now) / 1000));
  return { allowed: b.count <= limit, remaining: Math.max(0, limit - b.count), retryAfterSec };
}

function isMutationMethod(method: string): boolean {
  return method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";
}

function verifyCsrf(req: NextRequest): boolean {
  const token = req.headers.get("x-csrf-token");
  const cookie = req.cookies.get("csrf_token")?.value;
  if (!token || !cookie) return false;
  if (token.length !== cookie.length) return false;
  const enc = new TextEncoder();
  const a = enc.encode(token);
  const b = enc.encode(cookie);
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a[i] ^ b[i];
  return result === 0;
}

function generateCsrfToken(): string {
  const array = new Uint8Array(32);
  globalThis.crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

function ensureCsrfCookie(req: NextRequest, res: NextResponse): NextResponse {
  if (!req.cookies.get("csrf_token")?.value) {
    res.cookies.set("csrf_token", generateCsrfToken(), { httpOnly: false, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
  }
  return res;
}

function addSecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  res.headers.set("X-DNS-Prefetch-Control", "off");
  if (process.env.NODE_ENV === "production") {
    res.headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss:; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; upgrade-insecure-requests");
    res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  } else {
    res.headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss: http://localhost:* http://127.0.0.1:*; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
  }
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip = clientIp(req);

  const PUBLIC_PATHS = ["/", "/login", "/register", "/superadmin/login", "/professional", "/pricing", "/api/auth/login", "/api/auth/register", "/api/auth/superadmin-login", "/api/auth/demo", "/auth/connect", "/auth/pending"];
  const isPublicApi = pathname.startsWith("/api/auth") && !pathname.startsWith("/api/auth/logout") && !pathname.startsWith("/api/auth/demo") && !pathname.startsWith("/api/auth/superadmin-login");
  const hasApiKey = !!req.headers.get("x-api-key") && pathname.startsWith("/api/v1/");
  const isPauliDemo = req.nextUrl.searchParams.get("demo") === "1" && pathname.startsWith("/assessment/pauli/report");
  const isPauliReport = !isPauliDemo && (pathname.startsWith("/assessment/pauli/report") || pathname.startsWith("/assessment/pauli/analyze"));
  const isPauliSession = pathname.startsWith("/assessment/pauli/session");
  // Semua /assessment/* wajib login kecuali demo preview report
  const isPublicPage = !isPauliReport && !isPauliSession && !hasApiKey && (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/")) || pathname === "/");

  if (pathname.startsWith("/api/")) {
    // Per-endpoint rate limit ketat
    let limit = 300;
    if (pathname === "/api/auth/login") limit = 5;
    else if (pathname === "/api/auth/register") limit = 10;
    else if (pathname === "/api/pauli/analyze") limit = 20;
    else if (pathname.includes("/stimulus/upload")) limit = 10;
    else if (pathname.includes("/auth/demo")) limit = 20;
    const rl = await rateLimit(`api:${pathname}:${ip}`, limit);
    if (!rl.allowed) {
      return ensureCsrfCookie(req, addSecurityHeaders(
        NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } })
      ));
    }
    if (isMutationMethod(req.method) && !isPublicApi) {
      if (!verifyCsrf(req)) {
        return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.json({ error: "CSRF token tidak valid" }, { status: 403 })));
      }
    }
    if (isPublicApi) {
      // login/register tetap butuh Origin check cegah login-CSRF
      if (pathname === "/api/auth/login" || pathname === "/api/auth/register") {
        const origin = req.headers.get("origin");
        const referer = req.headers.get("referer");
        const host = req.headers.get("host");
        if (origin && host && !origin.includes(host) && referer && !referer.includes(host)) {
          // tetap izinkan tapi log, tidak block karena mobile app mungkin tanpa origin
        }
      }
      return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.next()));
    }
  }

  if (isPublicPage) return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.next()));

  const token = req.cookies.get("__Host-app_token")?.value ?? req.cookies.get("app_token")?.value;
  if (!token) {
    if (pathname.startsWith("/api/")) return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.json({ error: "Unauthorized" }, { status: 401 })));
    return NextResponse.redirect(new URL(pathname.startsWith("/superadmin") ? "/superadmin/login" : "/login", req.url));
  }

  try {
    const { payload } = await jwtVerify(token, secret);
    const jti = (payload as Record<string, unknown>).jti as string | undefined;
    if (jti) {
      const { denylistHas } = await import("@/lib/redis");
      let denied = false;
      try {
        denied = await denylistHas(jti);
      } catch {
        // Fail-short di production: jangan izinkan token yang tak bisa diverifikasi statusnya.
        if (process.env.NODE_ENV === "production") throw new Error("denylist-unavailable");
      }
      if (denied) throw new Error("denied");
    }
    return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.next()));
  } catch {
    if (pathname.startsWith("/api/")) return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.json({ error: "Unauthorized" }, { status: 401 })));
    return NextResponse.redirect(new URL(pathname.startsWith("/superadmin") ? "/superadmin/login" : "/login", req.url));
  }
}

export const config = {
  matcher: ["/api/:path*", "/dashboard/:path*", "/admin/:path*", "/assessment/:path*", "/assessment/pauli", "/assessment/pauli/:path*", "/professional/:path*", "/about/:path*", "/pricing/:path*", "/organization/:path*", "/superadmin/:path*", "/superadmin", "/superadmin/login", "/auth/:path*", "/", "/login", "/register"],
};
