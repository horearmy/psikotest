#!/usr/bin/env node
/**
 * scripts/security-check.mjs — validasi sebelum commit
 *
 * Pure Node.js (no shell pipes, cross-platform Windows/Linux/macOS).
 *
 * Checks:
 *  1. .env (non-example) TIDAK tracked ATAU staged di git
 *  2. .env.example tidak boleh punya nilai secret asli
 *  3. .env punya semua keys yang didokumentasikan di .env.example
 *  4. Secret pattern (AWS/GitHub/OpenAI/JWT/private key) tidak ada di file yang staged
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const errors = [];
const warnings = [];
const info = [];

function sh(cmd) {
  try { return execSync(cmd, { cwd: root, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim(); }
  catch { return ""; }
}

/** Regex-only replacement for grep pipelines. */
function filterBy(list, re) { return list.split(/\r?\n/).map((s) => s.trim()).filter((s) => s && re.test(s)); }

// ── Check 1: .env tidak boleh tracked ATAU staged ────────────────
const ENV_RE = /^\.env($|\..*)$/;
const ENV_EXAMPLE_RE = /^\.env\.example$/;
const isEnvFile = (p) => ENV_RE.test(p) && !ENV_EXAMPLE_RE.test(p);

const trackedFiles = filterBy(sh("git ls-files"), /.*/);
const stagedFiles = filterBy(sh("git diff --cached --name-only"), /.*/);

const trackedEnv = trackedFiles.filter(isEnvFile);
const stagedEnv = stagedFiles.filter(isEnvFile);

if (trackedEnv.length) errors.push(`.env TER-TRACK di git:\n${trackedEnv.map((f) => `  ${f}`).join("\n")}\nJalankan: git rm --cached <file>`);
if (stagedEnv.length) errors.push(`.env TER-STAGE untuk commit (BAHAYA bocor secret!):\n${stagedEnv.map((f) => `  ${f}`).join("\n")}\nJalankan: git restore --staged <file>`);
if (!trackedEnv.length && !stagedEnv.length) info.push("✓ .env (non-example) tidak tracked & tidak staged");

// ── Check 2: .env.example ada & tidak punya secret asli ───────────
const examplePath = resolve(root, ".env.example");
if (existsSync(examplePath)) {
  const lines = readFileSync(examplePath, "utf8").split(/\r?\n/);
  const secretKeys = ["AUTH_SECRET", "SUPERADMIN_SECRET", "UPSTASH_REDIS_REST_TOKEN", "RESEND_API_KEY", "CRON_SECRET"];
  for (const line of lines) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)="?([^"]*)"?\s*$/);
    if (!m) continue;
    const [, key, val] = m;
    if (!secretKeys.includes(key) || !val) continue;
    const isPlaceholder = val.startsWith("<") || val.includes("your-") || val.includes("example") || /^change[-_]/i.test(val);
    if (!isPlaceholder && val.length > 8) {
      errors.push(`.env.example: ${key} punya nilai real "${val}" — harus kosong atau placeholder`);
    }
  }
  info.push("✓ .env.example ada & tidak mengandung secret asli");
} else {
  errors.push(".env.example tidak ditemukan — buat file ini untuk onboarding dev baru.");
}

// ── Check 3: .env ada semua key yang didokumentasikan ─────────────
const envPath = resolve(root, ".env");
if (existsSync(envPath) && existsSync(examplePath)) {
  const get = (p) => new Set(readFileSync(p, "utf8").split(/\r?\n/).map((l) => l.match(/^([A-Z_][A-Z0-9_]*)=/)?.[1]).filter(Boolean));
  const envKeys = get(envPath);
  const exampleKeys = get(examplePath);
  const missing = [...exampleKeys].filter((k) => !envKeys.has(k));
  if (missing.length) warnings.push(`.env kekurangan key dari .env.example: ${missing.join(", ")}`);
  const extra = [...envKeys].filter((k) => !exampleKeys.has(k));
  if (extra.length) info.push(`(info) .env punya key tambahan: ${extra.join(", ")}`);
}

// --- Check 3b: required keys must be non-empty in .env ---
const requiredNonEmpty = ["DATABASE_URL", "AUTH_SECRET", "SUPERADMIN_SECRET"];
if (existsSync(envPath)) {
  const raw = readFileSync(envPath, "utf8");
  for (const key of requiredNonEmpty) {
    const m = raw.match(new RegExp("^" + key + "=\"?([^\"\n]*)\"?\\s*$", "m"));
    const val = m ? m[1].trim() : "";
    if (!m) errors.push(`.env: ${key} belum ada (wajib untuk menjalankan aplikasi)`);
    else if (!val) errors.push(`.env: ${key} kosong (wajib diisi)`);
  }
} else {
  warnings.push(".env belum ada. Salin dari .env.example lalu isi nilai wajib.");
}

// ── Check 4: staged file tidak mengandung secret pattern ──────────
if (stagedFiles.length) {
  const suspicious = [];
  const patterns = [
    [/AKIA[0-9A-Z]{16}/g, "AWS Access Key"],
    [/ghp_[A-Za-z0-9]{36}/g, "GitHub PAT"],
    [/github_pat_[A-Za-z0-9_]{22,}/g, "GitHub fine-grained PAT"],
    [/sk-[A-Za-z0-9]{32,}/g, "OpenAI/Anthropic Secret"],
    [/xoxb-[0-9]+-[A-Za-z0-9]+/g, "Slack Bot Token"],
    [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g, "Private Key"],
    [/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/g, "JWT"],
    [/sk_live_[A-Za-z0-9]{20,}/g, "Stripe live key"],
    [/sk_test_[A-Za-z0-9]{20,}/g, "Stripe test key"],
  ];
  for (const f of stagedFiles) {
    if (!existsSync(resolve(root, f))) continue;
    if (/^(node_modules|\.next|coverage)\//.test(f)) continue;
    let c;
    try { c = readFileSync(resolve(root, f), "utf8"); } catch { continue; }
    for (const [re, label] of patterns) {
      re.lastIndex = 0;
      if (re.test(c)) suspicious.push(`${f}: ${label}`);
    }
    // hardcoded AUTH_SECRET non-empty (excluding test placeholder)
    if (/\.(ts|tsx|js|mjs)$/.test(f)) {
      const hardcoded = [...c.matchAll(/AUTH_SECRET\s*=\s*["'`]([^"'`]{20,})["'`]/g)].map((m) => m[1]);
      const bad = hardcoded.filter((h) => !/^dev-secret-min-32-chars-please-change-in-prod-123456$/.test(h));
      if (bad.length) suspicious.push(`${f}: hardcoded AUTH_SECRET`);
    }
  }
  if (suspicious.length) errors.push(`Secret terdeteksi di staged files:\n${suspicious.map((s) => `  ${s}`).join("\n")}`);
  else info.push(`✓ Tidak ada secret pattern di ${stagedFiles.length} staged files`);
}

// ── Output ────────────────────────────────────────────────────────
for (const m of info) console.log(m);
for (const m of warnings) console.warn(`⚠ ${m}`);
for (const m of errors) console.error(`✗ ${m}`);
if (errors.length) { console.error(`\n✗ ${errors.length} error(s) — perbaiki sebelum commit.`); process.exit(1); }
if (warnings.length) console.log(`\n${warnings.length} warning(s) — review manual.`);
console.log("\nSecurity check OK.");
