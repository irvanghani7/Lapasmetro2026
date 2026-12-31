<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/443b9d9b-4571-487a-86a9-4468e4d47b9e

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Generator Surat (Jaminan + Pernyataan Narapidana)

Menu "Buat Surat" membuat dua dokumen dengan data yang sama: **Surat Jaminan Kesanggupan Keluarga** (template Word Metro) dan
**Surat Pernyataan Narapidana** (redaksi dari contoh SIPASBA; kata program disisipkan sesuai pilihan). Keduanya bisa diunduh sebagai
Word atau PDF (satu per satu atau PDF gabungan), dicetak langsung, pilihan kertas A4/F4, dengan QR dan catatan asal dokumen di footer.
Tiap dokumen punya ID sendiri (`SJK-…` dan `SPN-…`), halaman verifikasinya dibuka lewat QR.
Identitas surat pada hasil akhir (nama dan NIP pejabat, jabatan, unit, kalimat asal dokumen, alamat website, alamat kantor, catatan verifikasi)
diubah admin lewat **Panel Pengelola > Identitas Surat**, tersimpan di Supabase, dan langsung berlaku untuk semua pengunjung tanpa deploy ulang.

## Akun pengguna (wajib untuk generator surat)

Hanya generator surat yang dikunci; halaman lain tetap terbuka. Pengguna mendaftar dengan email + kata sandi (verifikasi email),
lalu mengisi nama, NIK, alamat, no. HP, dan foto KTP. Backend: [Supabase](https://supabase.com) (gratis untuk skala kecil).

1. Buat project Supabase. Di **SQL Editor**, jalankan isi `supabase/schema.sql` (tabel `profiles`, bucket privat `ktp`, kebijakan RLS).
2. Di **Authentication > URL Configuration**, isi *Site URL* dengan alamat website Anda (agar tautan verifikasi email kembali ke sini).
3. Di Vercel > Settings > Environment Variables isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (kunci **anon public**, jangan `service_role`), lalu redeploy.
4. Melihat pendaftar dan foto KTP: dashboard Supabase (Table Editor `profiles`, Storage `ktp`). Memblokir:
   `update public.profiles set status = 'blocked' where nik = '...';`

Bila variabel di langkah 3 belum diisi, generator tetap **terkunci** dan menampilkan pesan bahwa layanan akun belum aktif.

Catatan: foto KTP dan NIK adalah data pribadi (UU PDP). Batasi siapa yang punya akses ke dashboard Supabase, aktifkan 2FA pada akun Supabase,
dan siapkan kebijakan privasi/penghapusan data. Pengunci akun ini membatasi pemakaian generator di halaman web; berkas template dan kodenya
tetap berada di sisi browser, jadi ini bukan pengaman tingkat tinggi.

## Data website tersimpan di Supabase (admin, konten, pengaduan, kunjungan)

Semua perubahan pengelola (profil satker, berita, dokumen, logo/foto, jam kunjungan, pengumuman) disimpan ke Supabase otomatis
dan langsung dibaca semua pengunjung, tanpa deploy ulang. Gambar diunggah ke bucket publik `site`. Pengaduan dan kunjungan
dikirim ke tabel yang hanya bisa dibaca admin; pelapor melacak tiket lewat fungsi `track_complaint` (hanya status dan tanggapan).

Pemasangan (sekali), setelah `supabase/schema.sql`:
1. Jalankan `supabase/schema_admin.sql` di SQL Editor.
2. Buat akun admin: Authentication > Users > **Add user** (email + kata sandi, centang *Auto Confirm User*), satu per orang (Anda dan tiap anggota Humas).
3. Jadikan mereka admin: jalankan SQL di bagian paling bawah `schema_admin.sql` (ganti emailnya).
4. Login pengelola di website: tombol **Login Pemilik / Author**, pakai **email dan kata sandi** akun tadi. Login lama (`admin` dengan kata sandi di kode) sudah dihapus.
5. Saat admin pertama kali login, data awal website otomatis disalin ke Supabase. Setelah itu ubah lewat panel seperti biasa.

Catatan: jumlah unduhan dokumen dari pengunjung tidak lagi dihitung di server (hanya admin yang boleh menulis konten).
Bila Supabase belum dikonfigurasi, panel pengelola tidak bisa dibuka dan website memakai data bawaan.

## Editor foto
Setiap upload foto (latar hero, foto profil, logo, foto berita) membuka editor: geser, perbesar/perkecil (slider, scroll, atau cubit di HP), pilih bentuk bingkai, lalu "Terapkan". Hasil dikecilkan sesuai ukuran tampil agar penyimpanan browser tidak penuh. Tombol "Atur Posisi" mengedit ulang foto lokal yang sudah tersimpan.
Catatan: Layanan penitipan makanan/X-Ray tidak ada di Lapas Metro dan sudah dihapus dari website.

## Keamanan (baca sebelum go-live)

Sudah ada di kode: kebijakan RLS ketat di Supabase, login admin dengan **verifikasi dua langkah (TOTP)** wajib, pembatas percobaan login
(5 gagal = terkunci bertahap), keluar otomatis admin setelah 30 menit tidak aktif, kolom jebakan + jeda 30 detik pada form pengaduan,
batas panjang isi dan pembatas banjir kiriman di database, riwayat perubahan konten (90 hari, tabel `site_content_history`),
pembersihan URL gambar (hanya https/data:image), serta header keamanan + CSP di `vercel.json`.

Langkah yang harus Anda lakukan sendiri:

1. Jalankan ulang `supabase/schema_admin.sql` (aman diulang) agar bagian "Identitas Surat" dan pembatas baru aktif.
2. Supabase > Authentication > Sign In / Providers > Email: **Confirm email ON**, panjang sandi minimal 10. Rate Limits: biarkan bawaan atau perketat.
3. Supabase > Authentication > Attack Protection: aktifkan **CAPTCHA (Cloudflare Turnstile)** agar pendaftaran massal oleh robot sulit.
4. Supabase > Authentication > URL Configuration: *Site URL* = alamat produksi; *Redirect URLs* hanya alamat produksi Anda.
5. Pakai SMTP sendiri (Authentication > SMTP Settings) agar email verifikasi tidak dibatasi layanan bawaan.
6. Aktifkan 2FA pada akun Supabase, Vercel, dan GitHub. Batasi siapa yang punya akses ke dashboard (ada data KTP).
7. Jangan pernah memasang kunci `service_role` di Vercel. Hapus variabel yang tidak dipakai (mis. `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_*`, `GEMINI_API_KEY`).
8. Vercel > Settings > Deployment Protection: lindungi *Preview Deployments*. GitHub: aktifkan branch protection pada `main`.
9. Setelah semua admin login sekali dan mendaftarkan aplikasi autentikator, jalankan `supabase/enforce_mfa.sql` agar server juga menuntut MFA.
10. Ekspor cadangan data (Table Editor > Export CSV, dan Storage) secara berkala; riwayat konten hanya menyimpan 90 hari.
