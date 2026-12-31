import { SuratSettings, TEMPLATE_DEFAULTS } from './types';

export const SETTINGS_LIMITS = {
  kepalaNama: 60,
  kepalaNip: 18,
  jabatan: 30,
  unit: 40,
  asalDokumen: 120,
  siteUrl: 100,
  alamatKantor: 160,
  catatanQr: 200,
} as const;

/** Buang karakter kendali dan rapikan spasi. */
export function stripCtl(s: string): string {
  // eslint-disable-next-line no-control-regex
  return s.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Hanya http/https tanpa kredensial. Mengembalikan origin ('' bila tidak valid atau kosong). */
export function cleanSiteUrl(raw: string): string {
  const t = stripCtl(String(raw ?? ''));
  if (!t) return '';
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    if (u.username || u.password) return '';
    return u.origin;
  } catch {
    return '';
  }
}

/** Bersihkan data mentah (dari server / penyimpanan lokal) menjadi SuratSettings yang aman. */
export function sanitizeSettings(raw: unknown): SuratSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out: SuratSettings = { ...TEMPLATE_DEFAULTS };
  (Object.keys(SETTINGS_LIMITS) as (keyof typeof SETTINGS_LIMITS)[]).forEach((k) => {
    const v = r[k];
    if (typeof v !== 'string') return;
    if (k === 'siteUrl') out.siteUrl = cleanSiteUrl(v);
    else if (k === 'kepalaNip') out.kepalaNip = v.replace(/\D/g, '').slice(0, SETTINGS_LIMITS.kepalaNip) || TEMPLATE_DEFAULTS.kepalaNip;
    else if (k === 'alamatKantor' || k === 'catatanQr') out[k] = stripCtl(v).slice(0, SETTINGS_LIMITS[k]);
    else out[k] = stripCtl(v).slice(0, SETTINGS_LIMITS[k]) || TEMPLATE_DEFAULTS[k];
  });
  return out;
}

/** Pesan kesalahan per kolom untuk formulir admin. Kosong = valid. */
export function validateSettings(s: SuratSettings): Partial<Record<keyof SuratSettings, string>> {
  const e: Partial<Record<keyof SuratSettings, string>> = {};
  if (!stripCtl(s.kepalaNama)) e.kepalaNama = 'Nama pejabat wajib diisi.';
  if (!/^\d{18}$/.test(s.kepalaNip.trim())) e.kepalaNip = 'NIP harus 18 digit angka.';
  if (!stripCtl(s.jabatan)) e.jabatan = 'Jabatan wajib diisi.';
  if (!stripCtl(s.unit)) e.unit = 'Unit wajib diisi.';
  if (!stripCtl(s.asalDokumen)) e.asalDokumen = 'Kalimat asal dokumen wajib diisi.';
  if (s.siteUrl.trim() && !cleanSiteUrl(s.siteUrl)) e.siteUrl = 'Alamat website harus diawali http:// atau https:// dan tanpa nama pengguna/sandi.';
  (Object.keys(SETTINGS_LIMITS) as (keyof typeof SETTINGS_LIMITS)[]).forEach((k) => {
    if (!e[k] && s[k].length > SETTINGS_LIMITS[k]) e[k] = `Maksimal ${SETTINGS_LIMITS[k]} karakter.`;
  });
  return e;
}
