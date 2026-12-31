-- Jalankan SEKALI di Supabase > SQL Editor bila website sudah pernah menyimpan data branding.
-- Mengganti logo Kemenimipas, logo Ditjen Pemasyarakatan, dan foto profil dengan berkas baru di /assets.
-- (Data lama otomatis tersimpan di riwayat bila schema_admin.sql versi terbaru sudah dijalankan.)
update public.site_content
set value = value || jsonb_build_object(
      'logoKemenimipasUrl',    '/assets/logo-kemenimipas.png',
      'logoPemasyarakatanUrl', '/assets/logo-pemasyarakatan.png',
      'profilePhotoUrl',       '/assets/foto-kepala-lapas.jpg'
    ),
    updated_at = now()
where key = 'branding';
