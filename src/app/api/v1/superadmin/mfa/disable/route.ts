import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import * as OTPAuth from "otpauth";

export const POST = requireAuth("SUPER_ADMIN")(async (req, session) => {
  const body = await req.json().catch(() => ({}));
  const code = String((body as { code?: unknown }).code ?? "").trim();
  const user = await prisma.user.findUnique({ where: { id: session.id }, select: { totpSecret: true, totpEnabled: true } });
  if (!user?.totpEnabled || !user.totpSecret) {
    return NextResponse.json({ error: "MFA belum aktif" }, { status: 400 });
  }
  if (!code) return NextResponse.json({ error: "Kode MFA wajib untuk menonaktifkan" }, { status: 400 });

  const totp = new OTPAuth.TOTP({
    issuer: "Psikotest",
    label: session.username,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(user.totpSecret),
  });
  const delta = totp.validate({ token: code.replace(/\s/g, ""), window: 1 });
  if (delta === null) return NextResponse.json({ error: "Kode MFA salah" }, { status: 401 });

  await prisma.user.update({
    where: { id: session.id },
    data: { totpEnabled: false, totpSecret: null, totpBackupCodes: [], totpEnabledAt: null },
  });
  await logAudit(session, "MFA_DISABLED", "USER", { newData: { entityId: session.id, totpEnabled: false } }, req as unknown as NextRequest);
  return NextResponse.json({ success: true });
});
