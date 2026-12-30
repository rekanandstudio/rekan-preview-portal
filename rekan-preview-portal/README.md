# REKAN& PREVIEW PORTAL

**A better way to present our work.**

Sistem halaman preview dokumen klien untuk Rekan& Studio (`preview.rekanand.id`) menggunakan Google Drive sebagai penyimpanan file, Netlify Functions sebagai backend API, dan Netlify Blobs sebagai persistent storage.

## Menjalankan Secara Lokal

1. Instal dependensi dan Netlify CLI:
   ```bash
   npm install
   npm install -g netlify-cli
   ```
2. Salin `.env.example` menjadi `.env` dan isi `ADMIN_PASSWORD` serta `SESSION_SECRET`:
   ```bash
   cp .env.example .env
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Jalankan server pengembangan lokal:
   ```bash
   npm run dev
   ```
4. Buka:
   - Admin Area: `http://localhost:8888/admin`
   - Client Preview: `http://localhost:8888/<slug>`

## Deployment Netlify & Custom Domain (`preview.rekanand.id`)

1. Push folder ini ke repository Git terpisah dari website utama `rekanand.id`.
2. Buat site baru di Netlify dan hubungkan repository tersebut (`netlify.toml` akan otomatis terbaca).
3. Tambahkan Environment Variables di **Site configuration -> Environment variables**:
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET`
4. Trigger deploy.
5. Tambahkan custom domain `preview.rekanand.id` di Netlify, lalu tambahkan DNS record di panel DNS `rekanand.id`:
   - **Type:** `CNAME`
   - **Name / Host:** `preview`
   - **Target:** `<nama-site-baru-anda>.netlify.app`
