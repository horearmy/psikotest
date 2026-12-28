import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";
import * as OTPAuth from "otpauth";
import crypto from "crypto";

function hashBackupCode(code: string): string {
  const key = process.env.AUTH_SECRET ?? "";
  return crypto.createHmac("sha256", key).update(code.trim().toUpperCase()).digest("hex");
}

function generateBackupCodes(count = 10): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const raw = crypto.randomBytes(6).toString("hex").toUpperCase();
    codes.push(`${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`);
  }
  return codes;
}

export const POST = requireAuth("SUPER_ADMIN")(async (req, session) => {
  const { token, secret } = await req.json();
  if (!token) return NextResponse.json({ error: "token wajib" }, { status: 400 });

  let secretToUse = secret as string | undefined;
  if (!secretToUse) {
    const user = await prisma.user.findUnique({ where: { id: session.id }, select: { totpSecret: true } });
    secretToUse = user?.totpSecret ?? undefined;
  }
  if (!secretToUse) return NextResponse.json({ error: "Secret tidak ditemukan" }, { status: 400 });

  const totp = new OTPAuth.TOTP({
    issuer: "Psikotest",
    label: session.username,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secretToUse),
  });

  const delta = totp.validate({ token: String(token), window: 1 });
  if (delta === null) return NextResponse.json({ error: "Kode salah" }, { status: 401 });

  if (secret) {
    const backupCodes = generateBackupCodes(10);
    const hashed = backupCodes.map(hashBackupCode);
    await prisma.user.update({
      where: { id: session.id },
      data: { totpSecret: secretToUse, totpEnabled: true, totpBackupCodes: hashed, totpEnabledAt: new Date() },
    });
    await logAudit(session, "MFA_ENABLED", "USER", { newData: { entityId: session.id, totpEnabled: true, backupCodesCount: backupCodes.length } }, req as unknown as NextRequest);
    return NextResponse.json({ success: true, backupCodes });
  }

  await logAudit(session, "MFA_VERIFIED", "USER", { newData: { entityId: session.id } }, req as unknown as NextRequest);
  return NextResponse.json({ success: true });
});
