# Deploy — Psikotest

## Env Prod
```
DATABASE_URL=postgresql://user:pass@host:5432/psikotest?schema=public&sslmode=require
AUTH_SECRET=<32+ random, openssl rand -hex 32>
```

## Steps
1. `npx prisma migrate deploy` — sudah 1 migration `20260901101634_init_psikotest`, no pending
2. `npx prisma generate`
3. `npm run build` — 22 routes, Proxy (Middleware)
4. `npm run test` — 10 passed
5. Seed prod hanya jika butuh sample: `npx tsx prisma/seed.ts` (buat tenant demo + cfit-sample)

## Checklist
- [ ] ganti AUTH_SECRET prod
- [ ] set secure cookies (production)
- [ ] backup DB & test restore
- [ ] enable audit log retention
- [ ] jangan load proprietary CFIT/IST tanpa lisensi — engine sudah placeholder

## Run
```
npm run build
npm start  # http://localhost:3000
```
