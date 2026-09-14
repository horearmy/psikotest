import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-guard";

export const POST = requireAuth("SUPER_ADMIN", "ADMIN")(async (_req, _session) => {
  // Allow both SUPER_ADMIN and impersonated ADMIN (who has impersonate cookie) to exit
  // Real SUPER_ADMIN check is via original token; impersonated ADMIN still needs to exit
  await Promise.resolve();
  const res = NextResponse.json({ success: true });
  res.cookies.set("impersonate", "", { path: "/", maxAge: 0 });
  res.cookies.set("impersonate_tenant", "", { path: "/", maxAge: 0 });
  // kembalikan ke token superadmin asli tidak bisa tanpa re-login, arahkan ke login
  res.cookies.set("__Host-app_token", "", { httpOnly: true, path: "/", maxAge: 0 });
  res.cookies.set("app_token", "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
});
