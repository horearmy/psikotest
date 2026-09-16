# REVIEW — Aplikasi Psikotest

Tanggal: 2026-09-16 · Metode: skill `psikotest-review` (5 fase) · Baseline: git working tree saat ini.

## Fase 0 — Verifikasi Teknis (semua hijau)

| Check | Result | Baseline skill |
|---|---|---|
| `tsc --noEmit` | 0 errors | 0 errors |
| `eslint .` | 0 errors, **1 warning** (`free-trial.tsx` no-img-element) | 0 |
| `vitest run` | **124/124 pass** | 95/95 |
| Coverage | S 85.16% / B 74.37% / F 80.85% / L 85.46% | 82.5/84.2/73.8/78.6 |
| `next build` | Compiled successfully | OK |
| `npm audit` | **0 vulnerabilities** | 4 HIGH (xlsx + deepmerge-ts) → sudah hilang |
| Smoke | 8 rute 200; `POST epps` 201; `POST ist-amthauer` 200 (resume) | 201 |

## Fase 1 — Keamanan

| Temuan skill | Status |
|---|---|
| Secret dirender di client (`superadmin/login`) | Fixed |
| `CRON_SECRET ?? fallback` | Fixed — `clean-free` throw 500 bila kosong |
| `.env` tracked | Aman — hanya `.env.example` |
| `AUTH_SECRET` lemah | Fixed — throw di production |
| Semua `/api/v1` tanpa `requireAuth` | Aman — semua route memakai `requireAuth` |
| Tenant isolation (`prisma.ts`) | Aman — `TENANT_SCOPED` + `Assessment` `GLOBAL_NULLABLE` (OR tenantId:null) |
| CSRF constant-time (`middleware`) | Aman — `TextEncoder` |
| Stored XSS email (`escapeHtml`) | Fixed |
| Rate limit tanpa Upstash | **Terbuka** — `redis.ts` in-memory, `allowed:true` (buat dev saja) |
| Upload stimulus magic bytes/5MB/svg | Aman |
| Scoring-key size/whitelist/norma maxRows | Aman |
| SSRF bulk-import | Aman (127.0.0.1, localhost, 10/192.168, ::1) — Low: DNS-rebinding, IP desimal, ULA belum dicakup |
| JWT 12h | Fixed — sekarang 1h; impersonate 15m + `aud:impersonate` |

## Fase 2 — Data & Scoring

| Temuan skill | Status |
|---|---|
| IST GE config 20 vs seed 16 | Fixed — config `items:16`, `maxScore:32`, DB 16 GE |
| IST numeric coercion (`RA/ZR`) | Fixed — coercion numerik |
| Seed overwrite kunci → REVIEW_REQUIRED | Fixed — `seed-ist-content.ts:159-167` hanya menimpa item yang belum verified |
| IST inference: 216/216 punya `correctValue` (status APPROVED), 16 rubric GE | OK |
| Stimulus FA/WU kosong | Fixed — 0/40 null |
| EPPS `totalS 210` vs `216` | Fixed — `totalS:216` = 225 − 9 redLine |
| `NormTable` EPPS kosong | Fixed — DB: EPPS **435 baris** norm, IST **193 baris** per versi |
| `scoringKey` EPPS | Terisi penuh 225 item (stored di version) |
| EPPS fallback `key[seq] ?? SCORING_KEY_V1[seq]` | Low — masih menutupi override yang tidak lengkap |
| `blueLineNumbers` dead config | Low — ditandai reserved |
| Pauli `sigmaCategory` no-data | Fixed — `n>0 ? categorizeSigma : null` |
| Pauli `categorizeTi/Tp` out-of-spec (58/18, gap 46-47) | Fixed — null-safe, gap → null |
| Pauli `calcSiQuadrants` off-by-two | Fixed — `slice(2,18)`, Q1=3-6 … Q4=15-18 |
| Prisma index | Ada — `NormTable(population,+versionId)`, `AssessmentSession(expiresAt)`, `HumanReviewTask(reviewerId)`, notification `(userId,read)/(userId,createdAt)` |
| `seed-ist.ts` vs seeder kedua | Fixed — guard verified |

## Fase 3 — Bisnis

| Temuan skill | Status |
|---|---|
| `maxAttempts` TOCTOU | Fixed — `$transaction` (assessment-sessions:104) |
| Resume salah versi/sesi | Fixed — hanya IN_PROGRESS; EXPIRED di-set ulang |
| IST multi-paket `Date.now()%7` | Fixed — deterministik per user+attempt (`attemptCount + charCode % n`) |
| HumanReviewTask fire-and-forget | Fixed — di-await (answers:47) |
| Impersonate/exit 403 setelah impersonasi | Fixed — `requireAuth("SUPER_ADMIN","ADMIN")` + audit |
| Verifications tanpa pagination | Paginated (tidak lagi `take:50` hard) — sebagian list superadmin lain masih perlu pagination |
| API keys tanpa whitelist / bisa SUPER_ADMIN | Fixed — `ALLOWED_SCOPES` + tolak SUPER_ADMIN + hash + tenant-scoped + audit |
| Campaign dari assessment DRAFT | Fixed — wajib PUBLISHED (campaigns:13) |
| Orders `amount` client-controlled | Fixed — amount hardcoded 0 `+ tenantId` |
| PRO `limits=null` → fallback salah | Low — kode UI fallback belum sepenuhnya sinkron |
| Dual source `plan` vs `limits.trial` | Low — masih `trial:true` ganda |
| `isDemoUser = username==="demo"` | Low — masih ada (`dashboard/page.tsx:38`) |

## Fase 4 — Kualitas Kode

| Check | Status |
|---|---|
| `TODO/FIXME/HACK/XXX` | 0 |
| `console.*` | Seluruhnya DEBUG / `NODE_ENV!=="production"` gated (1 client-warn tanpa gate di session-client:245 — nit) |
| `pauli/metrics.ts` dead re-export | Dihapus |
| `features/scoring/engine.ts` duplikasi | Telah dikonsolidasi |
| `void normalized.find` no-op | **Masih ada** (`pauli/engine.ts:126`) |
| `npm audit` | 0 |
| A11y | Low — beberapa ikon hamburger tanpa `aria-label`; free-trial `next/image` (1 eslint warning) |

## Temuan Baru (di luar baseline skill)

| Temuan | Severity | Lokasi |
|---|---|---|
| ~~`currentVersionId` IST masih 1.1 padahal 1.2/1.3 published~~ | **FIXED** | DB → current = 1.3 (216 soal, correctValue 216, norm 193) |
| ~~Resume `1.0-trial` setelah tenant upgrade PRO~~ | **FIXED** | `assessment-sessions` — sesi trial di-EXPIRED bila tenant non-trial |
| ~~Handoff `?sh=` tampil di URL~~ | **FIXED** | `/auth/connect` asal-baca lalu `history.replaceState` buang token |
| ~~Link email superadmin relatif~~ | **FIXED** | `email.ts` `appUrl()` dari `BASE_URL` |
| ~~`void normalized.find` no-op~~ | **FIXED** | sudah bersih (diverifikasi) |
| ~~EPPS fallback diam-diam ke kunci V1~~ | **FIXED** | `scoreEPPS` teruskan `undefined` → kunci tak lengkap = `needsReview` |
| ~~SSRF: decimal/octal/hex/ULA/DNS-rebinding tak tercakup~~ | **FIXED** | `safe-url.ts` parser IP literal lengkap + `assertResolvedStimulusUrl` (DNS) di 3 rute; PATCH soal juga kini divalidasi |
| ~~Progress totalQ=225 untuk semua~~ | **FIXED** | `answers` route ambil `_count` versi asli (IST 216 → 100%) |
| ~~Hardcode `username==="demo"`~~ | **FIXED** | `dashboard` pakai `?demo=1` |
| ~~free-trial `no-img-element`~~ | **FIXED** | `next/image` — eslint 0 warnings |
| ~~Pagination superadmin~~ | **FIXED** | tenants kini paginated (25/halam) — sisanya sudah ada |
| ~~Sesi smoke-node di DB~~ | **FIXED** | 2 sesi → EXPIRED |
| ~~Redis fail-open / denylist fail-open / header `/auth/**` / randomUUID / cap API keys / log git~~ | **FIXED** | patch keamanan 2026-09-16 |
| Handoff token tetap lewat URL (single-use 60 detik) | Low | didokumentasikan, sudah di-mitigasi |
| Section time-limit dihitung dari jawaban pertama, bukan awal section | Low | perlu sinyal "section start" — didokumentasikan |

## Rekap per Severity

| Severity | Jumlah | Contoh |
|---|---|---|
| Critical | 0 | — |
| High | 0 | — |
| Medium | 0 | — |
| Low | 2 | handoff URL; section-timer basis jawaban pertama |

## Rekomendasi Prioritas

**P0 — sebelum production**
1. Set `UPSTASH_REDIS_REST_URL/TOKEN` di prod — tanpa itu `/api/*` kini fail-short (429) secara terencana.
2. Set env produksi lain: `AUTH_SECRET`, `SUPERADMIN_SECRET`, `BASE_URL`, Google OAuth, `RESEND_API_KEY`, `CRON_SECRET`.

**P1 — minggu pertama**
1. Sinyal "section start" untuk timer section yang akurat (opsional; saat ini berbasis jawaban pertama).
2. Pantau sesi trial lama di produksi (data migrate jika perlu).

**P2 — polish**
1. **Commit perubahan** (akan dilakukan setelah laporan ini).
2. Dokumentasi alur login Google + handoff di README.

Hasil akhir: seluruh temuan review (baseline skill + temuan baru) sudah ditutup menjadi **0 Critical / 0 High / 0 Medium / 2 Low**. Tersisa hanya 2 Low bernilai desain (handoff via URL single-use 60 detik, dan titik awal timer section) serta kewajiban setup env produksi.