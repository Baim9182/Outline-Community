# OUTLINE v1.4: panduan pasang (dari HP)

## A. Database
- Project baru: SQL Editor, tempel SELURUH `schema_all.sql`, Run.
- Sudah pernah menjalankan versi lama? Jalankan saja `schema_update.sql` (aman diulang). Isinya perbaikan daftar akun, Social ala X, VIP, grup admin, marketplace share, story, notifikasi, leaderboard.
- Supabase, Authentication, Sign In / Providers, Email: matikan "Confirm email".

## B. Vercel
Settings, Environment Variables (centang Production):
SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY, minimal satu key AI (GROQ_API_KEY / GEMINI_API_KEY / OPENROUTER_API_KEY).
Opsional: DISCORD_WEBHOOK_URL (saran/laporan ke Discord), BYPASS_API_URL (layanan bypass untuk Linkvertise dkk, tulis alamat API dengan {url}).
Setelah mengubah variabel: Deployments, Redeploy. File .env di GitHub tidak dibaca Vercel.

## C. Founder utama
Daftar di web, lalu SQL Editor:
update profiles set role='founder', is_primary=true where username='USERNAME_LU';

## D. Setelah online
- Admin, API, "Cek semua API", "Sembunyikan yang mati".
- Admin, Konten: changelog, donasi, developer, link WhatsApp/TikTok/dll (tampil di sidebar).
- Admin, Info: kirim pemberitahuan ke semua user (muncul sebagai notifikasi/popup).
- Admin, User: atur role (user, vip, staff, admin, developer, founder), ban/unban.
- Tool Gambar ke SVG dan SVG ke XML khusus VIP, admin, staff.
