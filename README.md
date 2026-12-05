# OUTLINE (Vercel + Supabase)
1. Supabase: buat project, SQL Editor, jalankan schema.sql, schema_v2.sql, lalu schema_v3.sql (berurutan).
2. Supabase > Authentication > Providers > Email: matikan "Confirm email".
3. Isi js/config.js (Project URL dan anon key).
4. Upload folder ini ke GitHub (lewat web), Import ke Vercel.
5. Vercel > Settings > Environment Variables: isi seperti .env.example (minimal satu key AI).
6. Daftar di web dengan username kamu, lalu jalankan di SQL Editor:
   update profiles set role='founder',is_primary=true where username='USERNAME_KAMU';
Password tidak pernah ditaruh di kode. Role hanya bisa diubah lewat database/admin.
