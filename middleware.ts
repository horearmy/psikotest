import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

if (!process.env.AUTH_SECRET) {
  throw new Error("AUTH_SECRET environment variable is required");
}
const secret = new TextEncoder().encode(process.env.AUTH_SECRET);

const buckets = new Map<string, { count: number; resetAt: number }>();

function clientIp(req: NextRequest) {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const parts = fwd.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[0];
  }
  return req.headers.get("x-real-ip") || "local";
}

async function rateLimit(key: string, limit: number) {
  const now = Date.now();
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
  let result = 0;
  for (let i = 0; i < token.length; i++) result |= token.charCodeAt(i) ^ cookie.charCodeAt(i);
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
  if (process.env.NODE_ENV === "production") {
    res.headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss:; img-src 'self' data: blob:; font-src 'self' data:");
    res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  } else {
    res.headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss: http://localhost:* http://127.0.0.1:*; img-src 'self' data: blob:; font-src 'self' data:");
  }
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip = clientIp(req);

  const PUBLIC_PATHS = ["/", "/login", "/register", "/superadmin/login", "/api/auth/login", "/api/auth/register", "/api/auth/superadmin-login", "/assessment"];
  const isPublicApi = pathname.startsWith("/api/auth");
  const isPublicPage = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/")) || pathname === "/";

  if (pathname.startsWith("/api/")) {
    const rl = await rateLimit(`api:${ip}`, 300);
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
    if (isPublicApi) return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.next()));
  }

  if (isPublicPage) return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.next()));

  const token = req.cookies.get("app_token")?.value;
  if (!token) {
    if (pathname.startsWith("/api/")) return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.json({ error: "Unauthorized" }, { status: 401 })));
    return NextResponse.redirect(new URL(pathname.startsWith("/superadmin") ? "/superadmin/login" : "/login", req.url));
  }

  try {
    await jwtVerify(token, secret);
    return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.next()));
  } catch {
    if (pathname.startsWith("/api/")) return ensureCsrfCookie(req, addSecurityHeaders(NextResponse.json({ error: "Unauthorized" }, { status: 401 })));
    return NextResponse.redirect(new URL(pathname.startsWith("/superadmin") ? "/superadmin/login" : "/login", req.url));
  }
}

export const config = {
  matcher: ["/api/:path*", "/dashboard/:path*", "/admin/:path*", "/assessment/:path*", "/professional/:path*", "/about/:path*", "/pricing/:path*", "/organization/:path*", "/superadmin/:path*", "/superadmin", "/superadmin/login", "/", "/login", "/register"],
};
