/** Hanya izinkan sumber gambar yang aman: https, jalur lokal, data:image, blob:. Selain itu dikosongkan. */
export function safeImageUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const u = raw.trim();
  if (!u) return '';
  if (/^https:\/\//i.test(u)) return u;
  if (u.startsWith('/') && !u.startsWith('//')) return u;
  if (/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(u)) return u;
  if (/^blob:/i.test(u)) return u;
  return '';
}

/** Untuk dipakai di CSS url(...): buang karakter yang dapat keluar dari string. */
export function cssUrl(raw: unknown): string {
  const u = safeImageUrl(raw);
  if (!u) return 'none';
  return `url("${u.replace(/["\\\n\r()]/g, (c) => encodeURIComponent(c))}")`;
}
