import type { NextResponse } from "next/server";
import { signToken, type SessionUser } from "@/lib/auth";

export async function setAuthCookies(res: NextResponse, user: SessionUser, maxAge = 60 * 60 * 12): Promise<NextResponse> {
  const token = await signToken(user);
  const isProd = process.env.NODE_ENV === "production";
  if (isProd) res.cookies.set("__Host-app_token", token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge });
  res.cookies.set("app_token", token, { httpOnly: true, secure: isProd, sameSite: "strict", path: "/", maxAge });
  res.cookies.set("csrf_token", crypto.randomUUID().replaceAll("-", ""), { httpOnly: false, secure: isProd, sameSite: "lax", path: "/" });
  return res;
}