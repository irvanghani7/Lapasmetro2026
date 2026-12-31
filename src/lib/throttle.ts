// Pembatas percobaan di sisi peramban (lapisan tambahan; batas utama tetap di Supabase Auth → Rate Limits).
const KEY = 'lapas_metro_throttle';
type Rec = { fails: number; until: number };

function read(): Record<string, Rec> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, Rec>;
  } catch {
    return {};
  }
}
function write(v: Record<string, Rec>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    /* abaikan */
  }
}

export const MAX_FAILS = 5;

/** Sisa detik penguncian (0 = tidak terkunci). */
export function lockedSeconds(name: string): number {
  const r = read()[name];
  if (!r || !r.until) return 0;
  return Math.max(0, Math.ceil((r.until - Date.now()) / 1000));
}

export function lockMessage(name: string): string | null {
  const s = lockedSeconds(name);
  if (!s) return null;
  return `Terlalu banyak percobaan gagal. Coba lagi dalam ${Math.ceil(s / 60)} menit.`;
}

export function recordFail(name: string) {
  const all = read();
  const r = all[name] ?? { fails: 0, until: 0 };
  r.fails += 1;
  if (r.fails >= MAX_FAILS) {
    const step = Math.min(30, 2 ** (r.fails - MAX_FAILS)); // 1, 2, 4, ... menit (maks 30)
    r.until = Date.now() + step * 60_000;
  }
  all[name] = r;
  write(all);
}

export function recordSuccess(name: string) {
  const all = read();
  delete all[name];
  write(all);
}
