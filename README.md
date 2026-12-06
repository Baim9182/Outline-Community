# OUTLINE: panduan pasang (dari HP)

## A. Database (sekali saja)
1. supabase.com, buat project baru.
2. Authentication > Providers > Email: matikan "Confirm email".
3. SQL Editor > New query > tempel SELURUH isi `schema_all.sql` > Run.
   (Kalau project ini sudah pernah menjalankan schema.sql lama, jangan pakai schema_all.sql. Jalankan hanya file yang belum: schema_v2.sql, schema_v3.sql, schema_v4.sql, berurutan.)
4. Project Settings > API: catat Project URL, anon key, dan service_role key.

## B. Upload ke GitHub lalu Vercel
1. Upload seluruh isi folder ini (termasuk folder `api`, `css`, `js`) ke repo GitHub.
2. Vercel > Add New Project > pilih repo > Deploy.
3. Vercel > Settings > Environment Variables (centang Production), isi:
   - SUPABASE_URL
   - SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_KEY
   - minimal satu key AI: GROQ_API_KEY atau GEMINI_API_KEY atau OPENROUTER_API_KEY (OPENAI_API_KEY opsional)
   - DISCORD_WEBHOOK_URL (opsional, saran/bug otomatis ke Discord)
4. Deployments > Redeploy (WAJIB setelah mengubah variabel).
Catatan: file `.env` di GitHub TIDAK dibaca Vercel. Isi lewat Settings.
Kalau web menampilkan banner merah, banner itu menunjukkan variabel mana yang belum terbaca, dan ada kolom untuk menempel URL dan anon key langsung.

## C. Jadikan akun lu founder utama
1. Buka web, tab Profil, Daftar dengan username lu (huruf kecil).
2. SQL Editor, jalankan:
   update profiles set role='founder', is_primary=true where username='USERNAME_LU';
3. Refresh web. Menu Admin muncul di sidebar.

## D. Setelah online
Admin > API > "Cek semua API" > "Sembunyikan yang mati". Tool yang API-nya mati otomatis nggak tampil.
Admin > Situs / Konten untuk ubah nama web, warna, fitur on/off, changelog, donasi, developer tanpa edit kode.
