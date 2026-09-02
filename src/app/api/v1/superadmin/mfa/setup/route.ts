import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";

export const POST = requireAuth("SUPER_ADMIN")(async () => {
  const secret = new OTPAuth.Secret({ size: 20 });
  const totp = new OTPAuth.TOTP({
    issuer: "Psikotest",
    label: "superadmin",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret,
  });
  const uri = totp.toString();
  const qr = await QRCode.toDataURL(uri);
  return NextResponse.json({ secret: secret.base32, uri, qr });
});

export const GET = requireAuth("SUPER_ADMIN")(async (_req, session) => {
  const user = await prisma.user.findUnique({ where: { id: session.id }, select: { totpEnabled: true } });
  return NextResponse.json({ enabled: !!user?.totpEnabled });
});
