import { cleanSiteUrl } from './settings';
import { DOC_ID_PREFIX, DocKind, DocMeta, SuratData, SuratSettings } from './types';

const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // tanpa 0/O/1/I agar mudah dibaca

export function newDocId(year: string, kind: DocKind = 'jaminan'): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let s = '';
  bytes.forEach((b) => {
    s += ID_ALPHABET[b % ID_ALPHABET.length];
  });
  return `${DOC_ID_PREFIX[kind]}-${year}-${s}`;
}

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** "14 November 2026 17.35 WIB" (zona waktu Jakarta) */
export function jakartaStamp(d: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d);
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${g('day')} ${g('month')} ${g('year')} ${g('hour')}.${g('minute')} WIB`;
}

export function normalizeSiteUrl(url: string): string {
  return cleanSiteUrl(url);
}

/**
 * Kode verifikasi = 8 karakter pertama SHA-256 dari isi data + ID dokumen.
 * Data pribadi TIDAK dimasukkan ke QR code; QR hanya memuat ID dan kode.
 */
export async function buildMeta(
  id: string,
  data: SuratData,
  settings: SuratSettings,
  now: Date = new Date()
): Promise<DocMeta> {
  const code = (await sha256Hex(JSON.stringify(data) + '|' + id)).slice(0, 8).toUpperCase();
  const base = normalizeSiteUrl(settings.siteUrl);
  return {
    id,
    code,
    verifyUrl: `${base}/?verifikasi=${encodeURIComponent(id)}&k=${code}`,
    createdLabel: jakartaStamp(now),
  };
}
