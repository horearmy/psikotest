This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## 🔐 Security & Environment

**File `.env` dilindungi berlapis:**

| Layer | Mekanisme |
|---|---|
| Git ignore | `.env*` di `.gitignore`, dengan negation `!.env.example` |
| NTFS ACL (Windows) | `.env` explicit allow untuk current user + SYSTEM + Admins saja (inheritance di-`/inheritance:r`) |
| Pre-commit hook | `npm run security:install-hooks` aktifkan `.git/hooks/pre-commit` |
| Security check script | `npm run security:check` scan: tracked .env, hardcoded secret pattern (AWS/GitHub/OpenAI/JWT/private key), `.env.example` tidak punya secret asli, `.env` tidak kekurangan key |
| Runtime protection | `src/lib/auth.ts` **throw** di production kalau `AUTH_SECRET` lemah; `email.ts` mask PII |

**Setup cepat untuk dev baru:**
```bash
cp .env.example .env          # lalu isi DATABASE_URL, AUTH_SECRET, SUPERADMIN_SECRET
# generate strong AUTH_SECRET:
node -e "console.log(require('crypto').randomBytes(32).toString('hex')+'-x')"
npm install
npm run security:install-hooks # aktifkan pre-commit hook
npm run security:check         # verifikasi
npm run db:migrate
npm run db:seed
npm run dev
```

**Bypass darurat:** `git commit --no-verify` (hindari kecuali urgent).

## Getting Started

Panduan lokal lengkap (env, DB, seed, port alternatif, akun demo, superadmin): [docs/QUICK_START_LOCAL.md](docs/QUICK_START_LOCAL.md)

Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

If port 3000 is already used by another app, run:

```bash
npm run dev:3002
```

Then open [http://localhost:3002](http://localhost:3002).

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
