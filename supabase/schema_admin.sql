-- Jalankan SETELAH schema.sql, sekali saja, di Supabase > SQL Editor.
-- Memindahkan data yang diubah pengelola website (profil, berita, dokumen, branding, fitur),
-- gambar, pengaduan, dan kunjungan ke Supabase, dengan akses admin yang dibatasi.

-- 1) Daftar admin (login pengelola memakai akun Supabase biasa) ----------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

drop policy if exists "admins: baca baris sendiri" on public.admins;
create policy "admins: baca baris sendiri" on public.admins
  for select to authenticated using (user_id = auth.uid());
-- Tidak ada policy insert/update/delete: admin hanya bisa ditambah lewat SQL Editor (lihat bagian paling bawah).

create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- 2) Konten website: dibaca semua pengunjung, ditulis hanya admin ---------------
create table if not exists public.site_content (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
alter table public.site_content enable row level security;

-- Daftar bagian konten yang diizinkan + batas ukuran (aman dijalankan ulang pada database yang sudah ada)
alter table public.site_content drop constraint if exists site_content_key_check;
alter table public.site_content add constraint site_content_key_check
  check (key in ('profile', 'branding', 'news', 'documents', 'features', 'surat'));
alter table public.site_content drop constraint if exists site_content_size_check;
alter table public.site_content add constraint site_content_size_check
  check (pg_column_size(value) < 1048576) not valid;

drop policy if exists "konten: baca publik" on public.site_content;
create policy "konten: baca publik" on public.site_content
  for select to anon, authenticated using (true);

drop policy if exists "konten: admin tambah" on public.site_content;
create policy "konten: admin tambah" on public.site_content
  for insert to authenticated with check (public.is_admin());

drop policy if exists "konten: admin ubah" on public.site_content;
create policy "konten: admin ubah" on public.site_content
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "konten: admin hapus" on public.site_content;
create policy "konten: admin hapus" on public.site_content
  for delete to authenticated using (public.is_admin());

-- 3) Bucket gambar website (publik-baca, hanya admin yang boleh mengunggah) -----
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site', 'site', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "site: baca publik" on storage.objects;
create policy "site: baca publik" on storage.objects
  for select to anon, authenticated using (bucket_id = 'site');

drop policy if exists "site: admin unggah" on storage.objects;
create policy "site: admin unggah" on storage.objects
  for insert to authenticated with check (bucket_id = 'site' and public.is_admin());

drop policy if exists "site: admin ganti" on storage.objects;
create policy "site: admin ganti" on storage.objects
  for update to authenticated using (bucket_id = 'site' and public.is_admin());

drop policy if exists "site: admin hapus" on storage.objects;
create policy "site: admin hapus" on storage.objects
  for delete to authenticated using (bucket_id = 'site' and public.is_admin());

-- 4) Pengaduan: pengunjung hanya bisa MENGIRIM; hanya admin yang bisa membaca/menanggapi
create table if not exists public.complaints (
  id             uuid primary key default gen_random_uuid(),
  ticket_code    text not null unique check (ticket_code ~ '^LPS-MTR-[0-9]{4}-[A-Z2-9]{6}$'),
  status         text not null default 'Diterima'
                 check (status in ('Diterima', 'Proses Verifikasi', 'Tindak Lanjut', 'Selesai')),
  admin_response text check (admin_response is null or char_length(admin_response) <= 2000),
  data           jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 8000),
  created_at     timestamptz not null default now()
);
alter table public.complaints enable row level security;

drop policy if exists "pengaduan: publik kirim" on public.complaints;
create policy "pengaduan: publik kirim" on public.complaints
  for insert to anon, authenticated
  with check (status = 'Diterima' and admin_response is null);

drop policy if exists "pengaduan: admin baca" on public.complaints;
create policy "pengaduan: admin baca" on public.complaints
  for select to authenticated using (public.is_admin());

drop policy if exists "pengaduan: admin ubah" on public.complaints;
create policy "pengaduan: admin ubah" on public.complaints
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Pelacakan oleh pelapor: hanya mengembalikan status dan tanggapan untuk kode tiket yang tepat, tanpa data pribadi.
create or replace function public.track_complaint(p_code text)
returns table (ticket_code text, status text, admin_response text, created_at timestamptz, category text)
language sql security definer stable set search_path = public as $$
  select c.ticket_code, c.status, c.admin_response, c.created_at, c.data->>'category'
  from public.complaints c
  where c.ticket_code = upper(trim(p_code))
  limit 1;
$$;
grant execute on function public.track_complaint(text) to anon, authenticated;

-- 5) Kunjungan: pengunjung hanya bisa MENGIRIM; hanya admin yang bisa membaca/mengubah status
create table if not exists public.bookings (
  id         uuid primary key default gen_random_uuid(),
  queue_code text not null unique check (char_length(queue_code) between 6 and 40),
  status     text not null default 'Terkonfirmasi'
             check (status in ('Terkonfirmasi', 'Menunggu Verifikasi', 'Selesai')),
  data       jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 8000),
  created_at timestamptz not null default now()
);
alter table public.bookings enable row level security;

drop policy if exists "kunjungan: publik kirim" on public.bookings;
create policy "kunjungan: publik kirim" on public.bookings
  for insert to anon, authenticated with check (status in ('Terkonfirmasi', 'Menunggu Verifikasi'));

drop policy if exists "kunjungan: admin baca" on public.bookings;
create policy "kunjungan: admin baca" on public.bookings
  for select to authenticated using (public.is_admin());

drop policy if exists "kunjungan: admin ubah" on public.bookings;
create policy "kunjungan: admin ubah" on public.bookings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- 7) PENGUATAN KEAMANAN (aman dijalankan ulang) --------------------------------
-- 7a) Batas isi pengaduan di sisi server (tidak bisa dilewati lewat API langsung)
alter table public.complaints drop constraint if exists complaints_data_check2;
alter table public.complaints add constraint complaints_data_check2 check (
  char_length(coalesce(data->>'description', '')) between 5 and 3000
  and char_length(coalesce(data->>'fullName', '')) <= 150
  and char_length(coalesce(data->>'phone', '')) <= 40
  and char_length(coalesce(data->>'email', '')) <= 150
  and char_length(coalesce(data->>'category', '')) <= 100
) not valid;

-- 7b) Pembatas banjir kiriman (flood control): maks 60 kiriman per 10 menit untuk seluruh pengunjung.
-- Melindungi database dari pengiriman massal otomatis. Batas per-IP diatur di Supabase/Vercel (lihat README).
create or replace function public.limit_public_inserts() returns trigger
language plpgsql security definer set search_path = public as $fn$
declare n int;
begin
  execute format('select count(*) from public.%I where created_at > now() - interval ''10 minutes''', tg_table_name) into n;
  if n >= 60 then
    raise exception 'Terlalu banyak kiriman. Coba lagi beberapa menit lagi.' using errcode = 'P0001';
  end if;
  return new;
end $fn$;
revoke all on function public.limit_public_inserts() from public;

drop trigger if exists trg_limit_complaints on public.complaints;
create trigger trg_limit_complaints before insert on public.complaints
  for each row execute function public.limit_public_inserts();
drop trigger if exists trg_limit_bookings on public.bookings;
create trigger trg_limit_bookings before insert on public.bookings
  for each row execute function public.limit_public_inserts();

-- 7c) Riwayat perubahan konten (bisa dipulihkan bila ada salah ubah). Hanya admin yang bisa membaca.
create table if not exists public.site_content_history (
  id         bigint generated always as identity primary key,
  key        text not null,
  value      jsonb not null,
  changed_at timestamptz not null default now(),
  changed_by uuid default auth.uid(),
  op         text not null
);
alter table public.site_content_history enable row level security;
drop policy if exists "riwayat: admin baca" on public.site_content_history;
create policy "riwayat: admin baca" on public.site_content_history
  for select to authenticated using (public.is_admin());

create or replace function public.log_site_content() returns trigger
language plpgsql security definer set search_path = public as $fn$
begin
  insert into public.site_content_history (key, value, op) values (old.key, old.value, tg_op);
  delete from public.site_content_history where changed_at < now() - interval '90 days';
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $fn$;
revoke all on function public.log_site_content() from public;

drop trigger if exists trg_log_site_content on public.site_content;
create trigger trg_log_site_content before update or delete on public.site_content
  for each row execute function public.log_site_content();

-- 7d) Fungsi internal tidak boleh dipanggil lewat API publik (Supabase memberi akses bawaan ke anon/authenticated)
revoke execute on function public.limit_public_inserts() from public, anon, authenticated;
revoke execute on function public.log_site_content() from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 6) MENJADIKAN ADMIN --------------------------------------------------------
-- Langkah: (a) buat akun lewat Supabase > Authentication > Users > Add user (isi email + kata sandi,
-- centang Auto Confirm User), (b) ganti email di bawah dengan email admin/Humas, lalu jalankan:
--
-- insert into public.admins (user_id, email)
-- select id, email from auth.users
-- where lower(email) in ('email-anda@gmail.com', 'humas@contoh.go.id')
-- on conflict (user_id) do nothing;
--
-- Mencabut akses admin:  delete from public.admins where lower(email) = 'humas@contoh.go.id';
