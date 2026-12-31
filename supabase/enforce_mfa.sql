-- OPSIONAL, jalankan HANYA setelah semua admin berhasil login sekali dan mendaftarkan aplikasi autentikator (MFA).
-- Setelah ini, server menolak akses admin bila sesi belum diverifikasi dua langkah (aal2),
-- sehingga kata sandi yang bocor saja tidak cukup untuk mengubah data.
-- Untuk menambah admin baru: jalankan dulu bagian "Kembalikan" di bawah, daftarkan admin, lalu jalankan ini lagi.
create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
     and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2';
$$;

-- Kembalikan (tanpa syarat MFA):
-- create or replace function public.is_admin() returns boolean
-- language sql security definer stable set search_path = public as $$
--   select exists (select 1 from public.admins where user_id = auth.uid());
-- $$;
