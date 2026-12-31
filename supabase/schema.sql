-- Jalankan sekali di Supabase > SQL Editor.
-- Akun publik untuk Generator Surat: data diri + foto KTP. Hanya generator yang dikunci.

create table if not exists public.profiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  nama       text not null check (char_length(nama) between 3 and 100),
  nik        char(16) not null unique check (nik ~ '^[0-9]{16}$'),
  alamat     text not null check (char_length(alamat) between 10 and 300),
  telp       text not null check (telp ~ '^[+0-9][0-9 -]{7,19}$'),
  ktp_path   text not null,
  status     text not null default 'active' check (status in ('active', 'blocked')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Pengguna hanya bisa membaca dan membuat profil miliknya sendiri.
-- Tidak ada kebijakan update/delete: status (active/blocked) hanya bisa diubah admin lewat dashboard.
drop policy if exists "profil: baca milik sendiri" on public.profiles;
create policy "profil: baca milik sendiri" on public.profiles
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "profil: buat milik sendiri" on public.profiles;
create policy "profil: buat milik sendiri" on public.profiles
  for insert to authenticated with check (auth.uid() = user_id and status = 'active');

-- Bucket PRIVAT untuk foto KTP (JPEG, maks 3 MB), satu folder per pengguna: <uid>/ktp.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ktp', 'ktp', false, 3145728, array['image/jpeg'])
on conflict (id) do update
  set public = false, file_size_limit = 3145728, allowed_mime_types = array['image/jpeg'];

drop policy if exists "ktp: baca milik sendiri" on storage.objects;
create policy "ktp: baca milik sendiri" on storage.objects
  for select to authenticated
  using (bucket_id = 'ktp' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "ktp: unggah milik sendiri" on storage.objects;
create policy "ktp: unggah milik sendiri" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'ktp' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "ktp: ganti milik sendiri" on storage.objects;
create policy "ktp: ganti milik sendiri" on storage.objects
  for update to authenticated
  using (bucket_id = 'ktp' and (storage.foldername(name))[1] = auth.uid()::text);

-- Memblokir akun: update public.profiles set status = 'blocked' where nik = '...';
