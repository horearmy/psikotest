#!/usr/bin/env node
/**
 * scripts/install-hooks.mjs — copy git hooks dari scripts/git-hooks/ ke .git/hooks/
 * Dipanggil via: npm run security:install-hooks
 */
import { existsSync, copyFileSync, chmodSync, mkdirSync, statSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const gitDir = resolve(root, ".git");
if (!existsSync(gitDir) || !statSync(gitDir).isDirectory()) {
  console.error("✗ .git directory tidak ditemukan — pastikan ini git repo.");
  process.exit(1);
}
const hooksSrc = resolve(root, "scripts/git-hooks");
const hooksDst = resolve(root, ".git/hooks");
if (!existsSync(hooksSrc)) {
  console.error("✗ scripts/git-hooks/ tidak ditemukan.");
  process.exit(1);
}
if (!existsSync(hooksDst)) mkdirSync(hooksDst, { recursive: true });

const files = ["pre-commit"];
for (const f of files) {
  const src = resolve(hooksSrc, f);
  const dst = resolve(hooksDst, f);
  if (!existsSync(src)) { console.warn(`⚠ ${f} tidak ada di scripts/git-hooks/ — skip`); continue; }
  if (existsSync(dst)) rmSync(dst);
  copyFileSync(src, dst);
  try { chmodSync(dst, 0o755); } catch { /* windows no-op */ }
  console.log(`✓ hook ${f} ter-install`);
}
console.log("\nGit hooks aktif. `npm run security:check` akan jalan otomatis sebelum commit.");
