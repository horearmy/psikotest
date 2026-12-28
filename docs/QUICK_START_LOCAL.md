# Quick Start Lokal (Psikotest)

Panduan cepat menjalankan aplikasi psikotest di mesin lokal.

## 1) Prasyarat
- Node.js + npm
- PostgreSQL lokal aktif (default project ini: `localhost:5432`)

## 2) Siapkan environment (`.env`)
Salin contoh env lalu isi nilai wajib:

```powershell
Copy-Item .env.example .env
```

Minimal wajib diisi di `.env`:
- `DATABASE_URL` (contoh: `postgresql://USER:PASSWORD@localhost:5432/psikotest`)
- `AUTH_SECRET` (acak, minimal 32 char, ada karakter non-alfanumerik)
- `SUPERADMIN_SECRET` (untuk step 1 login portal superadmin)

Contoh generate secret (PowerShell/Node):

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex') + '!A1')"
```

Cek konfigurasi:

```powershell
npm run security:check
```

## 3) Install, migrate, seed

```powershell
npm install
npm run db:generate
npm run db:deploy
npm run db:seed
```

Catatan: jika Anda sedang development schema, gunakan `npm run db:migrate` sesuai kebutuhan workflow.

## 4) Jalankan aplikasi

```powershell
npm run dev
```

Buka: http://localhost:3000

### Jika port 3000 bentrok (dipakai aplikasi lain)
Jalankan di port lain:

```powershell
npm run dev:3002
```

Buka: http://localhost:3002

## 5) Akun demo (hasil seed)
- Admin: `admin` / `admin123`
- Peserta: `demo` / `demo123`
- Superadmin: `superadmin` / `superadmin123`

## 6) Login superadmin (2 langkah + MFA opsional)
Superadmin **tidak** login lewat `/login` biasa.

1. Buka `/superadmin/login`
2. Masukkan `Secret Access Key` = nilai `SUPERADMIN_SECRET` dari `.env`
3. Masukkan username/password superadmin
4. Jika MFA aktif, masukkan kode TOTP 6 digit atau backup code

Aktifkan MFA di menu **Settings** superadmin (QR + backup codes).

## Troubleshooting cepat
- **`AUTH_SECRET environment variable is required`**: isi `AUTH_SECRET` di `.env`, lalu restart server.
- **`Environment variable not found: DATABASE_URL` / error Prisma saat login**: isi `DATABASE_URL` yang valid di `.env`, pastikan Postgres jalan.
- **"Layanan sedang mengalami kendala" saat login**: cek terminal server untuk error DB/env, lalu pastikan server yang dibuka adalah instance yang env-nya benar.
- **Port 3000 sudah dipakai app lain**: jalankan `npm run dev:3002`.
