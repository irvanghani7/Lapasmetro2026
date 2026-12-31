import { validatePhone } from '../suratJaminan/validation';

export type Errors = Record<string, string>;

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

export function validateEmail(v: string): string | null {
  const t = v.trim();
  if (!t) return 'Email wajib diisi.';
  if (t.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)) return 'Format email tidak valid.';
  return null;
}

export function validatePassword(v: string): string | null {
  if (v.length < 8) return 'Kata sandi minimal 8 karakter.';
  if (v.length > 72) return 'Kata sandi maksimal 72 karakter.';
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'Kata sandi harus memuat huruf dan angka.';
  return null;
}

export function validateRegister(email: string, password: string, confirm: string): Errors {
  const e: Errors = {};
  const em = validateEmail(email);
  if (em) e.email = em;
  const pw = validatePassword(password);
  if (pw) e.password = pw;
  if (!pw && password !== confirm) e.confirm = 'Konfirmasi kata sandi tidak sama.';
  return e;
}

/** NIK 16 digit: kode provinsi 11-94, tanggal lahir (perempuan +40) dan bulan 01-12 masuk akal. */
export function validateNik(v: string): string | null {
  const t = v.replace(/\s/g, '');
  if (!t) return 'NIK wajib diisi.';
  if (!/^\d{16}$/.test(t)) return 'NIK harus 16 digit angka.';
  const prov = Number(t.slice(0, 2));
  if (prov < 11 || prov > 94) return 'Kode provinsi pada NIK tidak dikenal.';
  let day = Number(t.slice(6, 8));
  if (day > 40) day -= 40;
  const month = Number(t.slice(8, 10));
  if (day < 1 || day > 31 || month < 1 || month > 12) return 'Tanggal lahir pada NIK tidak valid. Periksa kembali.';
  return null;
}

export interface ProfileInput {
  nama: string;
  nik: string;
  alamat: string;
  telp: string;
  consent: boolean;
  hasKtp: boolean;
}

export function validateProfile(p: ProfileInput): Errors {
  const e: Errors = {};
  const nama = clean(p.nama);
  if (nama.length < 3) e.nama = 'Nama lengkap wajib diisi sesuai KTP (minimal 3 huruf).';
  else if (nama.length > 100) e.nama = 'Nama terlalu panjang (maksimal 100 karakter).';
  else if (!/^[\p{L}][\p{L} .,'-]*$/u.test(nama)) e.nama = 'Nama hanya boleh berisi huruf, spasi, titik, koma, apostrof, atau tanda hubung.';
  const nik = validateNik(p.nik);
  if (nik) e.nik = nik;
  const alamat = clean(p.alamat);
  if (alamat.length < 10) e.alamat = 'Alamat lengkap wajib diisi (minimal 10 karakter).';
  else if (alamat.length > 300) e.alamat = 'Alamat terlalu panjang (maksimal 300 karakter).';
  const tel = validatePhone(p.telp);
  if (tel) e.telp = tel;
  if (!p.hasKtp) e.ktp = 'Foto KTP wajib diunggah.';
  if (!p.consent) e.consent = 'Anda harus menyetujui pemrosesan data pribadi.';
  return e;
}

export function normalizeProfile(p: ProfileInput) {
  return { nama: clean(p.nama), nik: p.nik.replace(/\s/g, ''), alamat: clean(p.alamat), telp: clean(p.telp) };
}

export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'Email atau kata sandi salah.';
  if (m.includes('not confirmed')) return 'Email belum diverifikasi. Buka email dari kami dan klik tautan verifikasinya.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Email ini sudah terdaftar. Silakan masuk.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
  if (m.includes('password') && m.includes('weak')) return 'Kata sandi terlalu lemah. Gunakan kombinasi huruf dan angka yang lebih panjang.';
  if (m.includes('network') || m.includes('failed to fetch')) return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
  if (m.includes('sending') && m.includes('email')) return 'Supabase gagal mengirim email verifikasi (batas kirim email bawaan tercapai atau SMTP belum diatur). Tunggu sebentar lalu coba lagi, atau atur SMTP di Supabase.';
  if (m.includes('signups not allowed') || m.includes('signup is disabled')) return 'Pendaftaran akun dinonaktifkan di Supabase (Authentication > Providers > Email: aktifkan "Allow new users to sign up").';
  if (m.includes('invalid api key') || m.includes('apikey') || m.includes('jwt')) return 'Kunci Supabase pada website tidak valid. Periksa VITE_SUPABASE_ANON_KEY di Vercel (gunakan kunci anon/publishable), lalu deploy ulang.';
  return `Terjadi kesalahan: ${message || 'tidak diketahui'}`;
}

export const KTP_MAX_BYTES = 3 * 1024 * 1024;

/** Kecilkan foto KTP di browser: JPEG, sisi terpanjang <= 1600 px, ukuran <= 3 MB. */
export async function compressKtp(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('Berkas harus berupa foto (JPG atau PNG).');
  if (file.size > 25 * 1024 * 1024) throw new Error('Foto terlalu besar (maksimal 25 MB).');
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    throw new Error('Foto tidak dapat dibaca. Gunakan format JPG atau PNG.');
  }
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser tidak mendukung pemrosesan foto.');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  for (const q of [0.85, 0.75, 0.65, 0.5]) {
    const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', q));
    if (blob && blob.size <= KTP_MAX_BYTES) return blob;
  }
  throw new Error('Foto masih terlalu besar setelah dikecilkan. Gunakan foto dengan resolusi lebih kecil.');
}
