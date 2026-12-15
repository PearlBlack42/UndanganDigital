# Panduan Deployment — UndanganDigital SaaS

Aplikasi ini memisahkan lapisan Express API (`src/server/app.ts`) dan adapter penyimpanan (`src/server/storage/`) dari filesystem lokal sehingga siap dijalankan di **Vercel (Serverless + Cloud Storage)** maupun **VPS murah + Custom Domain**.

---

## 1. Deploy ke Vercel (Serverless + Supabase)

Karena filesystem di Vercel bersifat *ephemeral* (sementara), gunakan `STORAGE_DRIVER=supabase` dan `BLOB_DRIVER=supabase`.

### A. Siapkan Tabel & Bucket di Supabase
1. Jalankan SQL berikut di Supabase SQL Editor:
   ```sql
   create table if not exists public.saas_kv_store (
     key text primary key,
     value jsonb not null,
     updated_at timestamptz not null default now()
   );
   alter table public.saas_kv_store enable row level security;
   ```
   *(Backend memakai `SUPABASE_SERVICE_ROLE_KEY` server-side sehingga tabel tetap terkunci dari akses publik anonim.)*
2. Buat Storage Bucket publik bernama `undangan-uploads` di Supabase Storage (read-only publik untuk menampilkan foto/audio undangan; upload tetap melalui validasi server Express).

### B. Set Environment Variables di Vercel Project Settings
- `NODE_ENV=production`
- `APP_URL=https://undangan.domainanda.com`
- `AUTH_SECRET=<32+ karakter acak>`
- `SUPER_ADMIN_EMAIL=owner@domainanda.com`
- `GOOGLE_CLIENT_ID=<Google OAuth Web Client ID>` *(tambahkan origin domain Vercel & custom domain di Google Cloud Console -> Authorized JavaScript origins)*
- `STORAGE_DRIVER=supabase`
- `BLOB_DRIVER=supabase`
- `SUPABASE_URL=https://<project>.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY=<service-role-key>`
- `SUPABASE_KV_TABLE=saas_kv_store`
- `SUPABASE_STORAGE_BUCKET=undangan-uploads`
- `GEMINI_API_KEY=<Google AI Studio API Key gratis>` *(opsional; bila kosong, fitur Generate Teks otomatis fallback ke preset cerdas lokal)*
- `GEMINI_MODEL=gemini-2.5-flash`

### C. Deploy
File `vercel.json` dan `api/index.ts` sudah siap: cukup sambungkan repository ke Vercel (`vercel --prod`).

---

## 2. Deploy ke VPS Murah (Ubuntu / Debian) + Custom Domain

Cocok dengan `STORAGE_DRIVER=local` dan `BLOB_DRIVER=local` (nol biaya database cloud, data & upload persisten di disk VPS).

```bash
# 1. Build aplikasi
npm ci
npm run build

# 2. Buat file .env dengan AUTH_SECRET, SUPER_ADMIN_EMAIL, GOOGLE_CLIENT_ID
cp .env.example .env
nano .env

# 3. Jalankan dengan PM2 (atau systemd)
NODE_ENV=production PORT=3000 pm2 start "npx tsx server.ts" --name undangan-saas
pm2 save
```

### Contoh Reverse Proxy Caddy (SSL HTTPS Otomatis)
```caddyfile
undangan.domainanda.com {
    reverse_proxy 127.0.0.1:3000
}
```
Pastikan folder `data/` (berisi `saas-store.json` dan `uploads/`) di-backup secara berkala atau diarahkan ke volume persisten lewat variabel `DATA_DIR`.
