import { NextRequest, NextResponse } from "next/server";

function clear(res: NextResponse) {
  res.cookies.set("app_token", "", { httpOnly: true, path: "/", maxAge: 0 });
  res.cookies.set("csrf_token", "", { path: "/", maxAge: 0 });
  return res;
}

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ success: true });
  clear(res);
  const accept = req.headers.get("accept") || "";
  if (accept.includes("text/html")) {
    return NextResponse.redirect(new URL("/", req.url), { headers: res.headers });
  }
  return res;
}

export async function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/", req.url));
  clear(res);
  return res;
}
