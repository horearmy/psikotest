import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";
import * as OTPAuth from "otpauth";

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
    await prisma.user.update({ where: { id: session.id }, data: { totpSecret: secretToUse, totpEnabled: true } });
  }

  return NextResponse.json({ success: true });
});
