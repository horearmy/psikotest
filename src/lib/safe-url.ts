import { lookup } from "node:dns/promises";

type IpClass = "unspecified" | "loopback" | "private" | "linklocal" | "cg-nat" | "multicast" | "testnet" | "public" | "invalid";

function classifyIPv4Literal(host: string): IpClass {
  const parts = host.split(".");
  if (parts.length > 4 || parts.length === 0) return "invalid";
  const bytes: number[] = [];
  for (const p of parts) {
    if (!/^[0-9a-fx]+$/i.test(p)) return "invalid";
    let v: number;
    if (/^0x[0-9a-f]+$/i.test(p)) v = parseInt(p, 16);
    else if (/^0[0-7]+$/.test(p)) v = parseInt(p, 8);
    else if (/^\d+$/.test(p)) v = parseInt(p, 10);
    else return "invalid";
    if (Number.isNaN(v) || v < 0 || v > 255) return "invalid";
    bytes.push(v);
  }
  // Bentuk pendek: "127.1", "2130706433" dst → pad nol di byte DEPAN (big-endian)
  while (bytes.length < 4) bytes.unshift(0);
  const [b0, b1, b2, b3] = bytes;
  if (b0 === 0 && b1 === 0 && b2 === 0 && b3 === 0) return "unspecified";
  if (b0 === 127) return "loopback";
  if (b0 === 10) return "private";
  if (b0 === 192 && b1 === 168) return "private";
  if (b0 === 172 && b1 >= 16 && b1 <= 31) return "private";
  if (b0 === 169 && b1 === 254) return "linklocal";
  if (b0 === 100 && b1 >= 64 && b1 <= 127) return "cg-nat"; // 100.64.0.0/10 CGNAT
  if (b0 === 192 && b1 === 0 && b2 === 2) return "testnet"; // TEST-NET-1
  if (b0 === 198 && b1 === 51 && b2 === 100) return "testnet"; // TEST-NET-2
  if (b0 === 203 && b1 === 0 && b2 === 113) return "testnet"; // TEST-NET-3
  if (b0 === 198 && b1 === 18) return "testnet"; // 198.18.0.0/15 benchmark
  if (b0 >= 224) return "multicast"; // 224/4 termasuk broadcast 255.x
  return "public";
}

function v4MappedSuffix(host: string): string | null {
  // ::ffff:a.b.c.d dan ::127.0.0.1 (IPv4-compatible)
  const m = host.match(/:(?:\d{1,3}\.){1,3}\d{1,3}$/i);
  return m ? m[0].slice(1) : null;
}

function hexBefore(host: string, idx: number): number {
  const hex = host.split(":")[idx];
  if (hex == null || hex === "") return 0;
  if (hex.includes(".")) return -1; // IPv4-embedded, bukan hextet
  const v = parseInt(hex, 16);
  return Number.isNaN(v) ? -1 : v;
}

function classifyIPv6Literal(rawHost: string): IpClass {
  const mapped = v4MappedSuffix(rawHost);
  if (mapped) return classifyIPv4Literal(mapped);
  const h = rawHost.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "::" || /^0(:0){7}$/.test(h)) return "unspecified";
  if (h === "::1" || /^0(:0){6}:1$/.test(h)) return "loopback";
  const first = hexBefore(h, 0);
  if (first < 0) return "invalid";
  if ((first & 0xfe00) === 0xfc00) return "private"; // fc00::/7 ULA
  if (first === 0xfe80) {
    const second = hexBefore(h, 1);
    if (second >= 0 && (second & 0xc000) === 0x8000) return "linklocal"; // fe80::/10
  }
  if ((first & 0xff00) === 0xff00) return "multicast"; // ff00::/8
  if (first === 0x2001 && hexBefore(h, 1) === 0x0db8) return "testnet"; // 2001:db8::/32 doc
  return "public";
}

function looksLikeIpLiteral(host: string): boolean {
  if (host.includes(":")) return true; // IPv6 (bracketed maupun tidak)
  const parts = host.split(".");
  if (parts.length > 4) return false;
  return parts.every((p) => p.length > 0 && /^[0-9a-fx]+$/i.test(p));
}

function blockHost(host: string): boolean {
  const h = host.toLowerCase();
  const nameBlocked =
    h === "localhost" || h === "metadata" || h === "metadata.google.internal" || h === "instance-data" ||
    h.endsWith(".internal") || h.endsWith(".localhost") || h.endsWith(".home.arpa") || h.endsWith(".corp") ||
    h.endsWith(".lan") || h.endsWith(".local");
  if (nameBlocked) return true;
  const candidate = h.replace(/^\[(.*)\]$/, "$1");
  // Hanya klasifikasi IP-literal bila host memang berbentuk angka/hex — jangan memblokir nama DNS biasa.
  if (!looksLikeIpLiteral(candidate)) return false;
  const cls = candidate.includes(":") ? classifyIPv6Literal(candidate) : classifyIPv4Literal(candidate);
  return cls === "invalid" || cls !== "public";
}

export function isSafeStimulusUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (!["http:", "https:"].includes(u.protocol)) return false;
    return !blockHost(u.hostname);
  } catch {
    return false;
  }
}

export async function assertResolvedStimulusUrl(raw: string): Promise<{ ok: true; host: string } | { ok: false; reason: string }> {
  if (!isSafeStimulusUrl(raw)) return { ok: false, reason: "URL/host terblokir (literal IP non-publik, loopback, atau nama internal)" };
  let host = "";
  try {
    host = new URL(raw).hostname;
    if (!host) return { ok: false, reason: "host kosong" };
  } catch {
    return { ok: false, reason: "URL tidak valid" };
  }
  // Resolusi di domain asal mempersulit DNS-rebinding (dua resolusi berlainan):
  // semua alamat hasil lookup harus lolos klasifikasi publik.
  try {
    const addresses = await lookup(host, { all: true });
    if (addresses.length === 0) return { ok: false, reason: "host tidak me-resolve ke alamat apa pun" };
    for (const addr of addresses) {
      if (blockHost(addr.address)) return { ok: false, reason: `resolusi ${host} → ${addr.address} masuk alamat non-publik` };
    }
    return { ok: true, host };
  } catch {
    return { ok: false, reason: "host tidak dapat di-resolve (tidak valid / potensi DNS-rebinding)" };
  }
}