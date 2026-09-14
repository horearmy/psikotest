import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getGoogleConfig, buildGoogleAuthUrl, encodeOAuthState } from "@/lib/google-auth";

export function GET(req: NextRequest) {
  const baseUrl = new URL(req.url).origin;
  const config = getGoogleConfig(baseUrl);
  if (!config) return NextResponse.redirect(new URL("/login?error=google_not_configured", req.url));

  const next = req.nextUrl.searchParams.get("next") || "/dashboard";
  const state = crypto.randomUUID();
  const encodedState = encodeOAuthState(state, next);
  const authUrl = buildGoogleAuthUrl(config, encodedState);

  const res = NextResponse.redirect(authUrl);
  res.cookies.set("oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}