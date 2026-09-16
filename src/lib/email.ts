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
      if (DEBUG) console.error("Resend failed", res.status, txt.slice(0, 200));
      return false;
    }
    return true;
  } catch (e) {
    if (DEBUG) console.error("sendEmail error", e instanceof Error ? e.message : "unknown");
    return false;
  }
}

function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return "***";
  return `${user?.slice(0, 2) ?? ""}***@${domain}`;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function appUrl(path: string): string {
  const base = process.env.BASE_URL || "https://psikotest.id";
  return `${base.replace(/\/+$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export function verificationEmailTemplate(tenantName: string, plan: string, status: string, reason?: string) {
  const safeName = escapeHtml(tenantName);
  const safePlan = escapeHtml(plan);
  const safeReason = reason ? escapeHtml(reason) : "-";
  if (status === "PENDING") {
    return {
      subject: `Pendaftaran ${safePlan} menunggu verifikasi — ${safeName}`,
      html: `<p>Halo ${safeName},</p><p>Pendaftaran plan <b>${safePlan}</b> Anda sedang menunggu verifikasi superadmin. FREE 45 soal trial sudah aktif, PRO/ENTERPRISE akan aktif setelah disetujui.</p><p>Terima kasih.</p>`,
    };
  }
  if (status === "ACTIVE") {
    return {
      subject: `Akun ${safePlan} disetujui — ${safeName} aktif`,
      html: `<p>Selamat! Akun <b>${safeName}</b> plan <b>${safePlan}</b> telah disetujui. Anda kini dapat mengakses 176 soal penuh IST + semua asesmen.</p>`,
    };
  }
  return {
    subject: `Pendaftaran ${safePlan} ditolak — ${safeName}`,
    html: `<p>Mohon maaf, pendaftaran <b>${safeName}</b> plan <b>${safePlan}</b> ditolak.</p><p>Alasan: ${safeReason}</p>`,
  };
}

export function superadminNotifyTemplate(tenantName: string, plan: string, billingEmail?: string | null) {
  const safeName = escapeHtml(tenantName);
  const safePlan = escapeHtml(plan);
  const safeEmail = billingEmail ? escapeHtml(billingEmail) : "";
  return {
    subject: `Pendaftar baru perlu verifikasi — ${safeName} (${safePlan})`,
    html: `<p>Ada pendaftar baru <b>${safeName}</b> plan <b>${safePlan}</b> ${safeEmail ? `(${safeEmail})` : ""} menunggu verifikasi di <a href="${appUrl("/superadmin/verifications")}">panel verifikasi</a>.</p>`,
  };
}
