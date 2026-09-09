import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

function clear(res: NextResponse) {
  res.cookies.set("__Host-app_token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  res.cookies.set("app_token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  res.cookies.set("csrf_token", "", { path: "/", maxAge: 0 });
  return res;
}

async function denylistFromRequest(req: NextRequest) {
  const token = req.cookies.get("__Host-app_token")?.value ?? req.cookies.get("app_token")?.value;
  if (!token || !process.env.AUTH_SECRET) return;
  try {
    const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
    const { payload } = await jwtVerify(token, secret);
    const jti = payload.jti as string | undefined;
    const exp = payload.exp as number | undefined;
    if (jti) {
      const { denylistAdd } = await import("@/lib/redis");
      const ttl = exp ? Math.max(1, exp - Math.floor(Date.now() / 1000)) : 12 * 60 * 60;
      await denylistAdd(jti, ttl);
    }
  } catch {}
}

export async function POST(req: NextRequest) {
  await denylistFromRequest(req);
  const res = NextResponse.json({ success: true });
  clear(res);
  const accept = req.headers.get("accept") || "";
  if (accept.includes("text/html")) {
    return NextResponse.redirect(new URL("/", req.url), { headers: res.headers });
  }
  return res;
}

export function GET() {
  return NextResponse.json({ error: "Gunakan POST dengan CSRF" }, { status: 405 });
}
