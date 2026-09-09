type EmailOpts = { to: string; subject: string; html: string; text?: string };

const DEBUG = process.env.DEBUG === "true";

export async function sendEmail(opts: EmailOpts): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Psikotest <noreply@psikotest.id>";
  if (!apiKey) {
    // Mock mode (dev only) — jangan log email body karena mengandung PII
    if (DEBUG) console.log(`[email:mock] to=${maskEmail(opts.to)} subject=${opts.subject}`);
    return true;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [opts.to], subject: opts.subject, html: opts.html, text: opts.text }),
    });
    if (!res.ok) {
      const txt = await res.text();
      console.error("Resend failed", res.status, txt.slice(0, 200));
      return false;
    }
    return true;
  } catch (e) {
    console.error("sendEmail error", e instanceof Error ? e.message : "unknown");
    return false;
  }
}

function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return "***";
  return `${user?.slice(0, 2) ?? ""}***@${domain}`;
}

export function verificationEmailTemplate(tenantName: string, plan: string, status: string, reason?: string) {
  if (status === "PENDING") {
    return {
      subject: `Pendaftaran ${plan} menunggu verifikasi — ${tenantName}`,
      html: `<p>Halo ${tenantName},</p><p>Pendaftaran plan <b>${plan}</b> Anda sedang menunggu verifikasi superadmin. FREE 45 soal trial sudah aktif, PRO/ENTERPRISE akan aktif setelah disetujui.</p><p>Terima kasih.</p>`,
    };
  }
  if (status === "ACTIVE") {
    return {
      subject: `Akun ${plan} disetujui — ${tenantName} aktif`,
      html: `<p>Selamat! Akun <b>${tenantName}</b> plan <b>${plan}</b> telah disetujui. Anda kini dapat mengakses 176 soal penuh IST + semua asesmen.</p>`,
    };
  }
  return {
    subject: `Pendaftaran ${plan} ditolak — ${tenantName}`,
    html: `<p>Mohon maaf, pendaftaran <b>${tenantName}</b> plan <b>${plan}</b> ditolak.</p><p>Alasan: ${reason ?? "-"}</p>`,
  };
}

export function superadminNotifyTemplate(tenantName: string, plan: string, billingEmail?: string | null) {
  return {
    subject: `Pendaftar baru perlu verifikasi — ${tenantName} (${plan})`,
    html: `<p>Ada pendaftar baru <b>${tenantName}</b> plan <b>${plan}</b> ${billingEmail ? `(${billingEmail})` : ""} menunggu verifikasi di <a href="/superadmin/verifications">/superadmin/verifications</a>.</p>`,
  };
}
