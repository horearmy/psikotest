export function isSafeStimulusUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (!["http:", "https:"].includes(u.protocol)) return false;
    const host = u.hostname.toLowerCase();
    const blocked = ["169.254.169.254", "metadata.google.internal", "127.0.0.1", "localhost", "0.0.0.0", "::1"];
    if (blocked.includes(host)) return false;
    if (host.startsWith("10.")) return false;
    if (host.startsWith("192.168.")) return false;
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) return false;
    if (/^0x[0-9a-f]+\./i.test(host)) return false;
    if (host.includes(":") && host.includes("::ffff:")) return false;
    return true;
  } catch {
    return false;
  }
}
