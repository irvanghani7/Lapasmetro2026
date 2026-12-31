/**
 * Lapisan data Supabase untuk konten yang dikelola admin, pengaduan, dan kunjungan.
 * Semua fungsi memakai klien dari features/akun/supabaseClient. Bila Supabase belum dikonfigurasi
 * (hasRemote = false), PortalContext tetap memakai penyimpanan lokal seperti sebelumnya.
 */
import { supabase } from '../features/akun/supabaseClient';
import type { ComplaintReport, VisitBooking } from '../types';

export const hasRemote = supabase !== null;

export type SectionKey = 'profile' | 'branding' | 'news' | 'documents' | 'features' | 'surat';
export const SECTION_KEYS: SectionKey[] = ['profile', 'branding', 'news', 'documents', 'features', 'surat'];

const IMAGE_FOLDER: Record<SectionKey, string> = {
  profile: 'profil',
  branding: 'branding',
  news: 'berita',
  documents: 'dokumen',
  features: 'fitur',
  surat: 'surat',
};

const need = () => {
  if (!supabase) throw new Error('Layanan penyimpanan (Supabase) belum dikonfigurasi.');
  return supabase;
};

/** Pesan galat singkat yang aman ditampilkan ke pengelola. */
export function errMsg(e: unknown, fallback = 'Terjadi kesalahan.'): string {
  const m = e && typeof e === 'object' && 'message' in e ? String((e as { message: unknown }).message) : '';
  return m ? `${fallback} (${m})` : fallback;
}

// ---------- Konten website ----------

export async function fetchSections(): Promise<Partial<Record<SectionKey, unknown>>> {
  const sb = need();
  const { data, error } = await sb.from('site_content').select('key,value');
  if (error) throw error;
  const out: Partial<Record<SectionKey, unknown>> = {};
  for (const row of (data ?? []) as { key: SectionKey; value: unknown }[]) {
    if (SECTION_KEYS.includes(row.key)) out[row.key] = row.value;
  }
  return out;
}

export async function saveSection(key: SectionKey, value: unknown): Promise<void> {
  const sb = need();
  const { error } = await sb
    .from('site_content')
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw error;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const m = /^data:(image\/[a-z0-9.+-]+);base64,(.*)$/i.exec(dataUrl);
  if (!m) throw new Error('Format gambar tidak dikenali.');
  const bin = atob(m[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: m[1] });
}

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** Unggah satu gambar (data URL) ke bucket publik "site" dan kembalikan URL publiknya. */
export async function uploadSiteImage(dataUrl: string, folder: string): Promise<string> {
  const sb = need();
  const blob = dataUrlToBlob(dataUrl);
  const ext = EXT[blob.type];
  if (!ext) throw new Error('Gunakan gambar JPG, PNG, atau WebP.');
  if (blob.size > 5 * 1024 * 1024) throw new Error('Gambar terlalu besar (maksimal 5 MB).');
  const rand = Math.random().toString(36).slice(2, 8);
  const path = `${folder}/${Date.now()}-${rand}.${ext}`;
  const { error } = await sb.storage.from('site').upload(path, blob, {
    contentType: blob.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw error;
  return sb.storage.from('site').getPublicUrl(path).data.publicUrl;
}

/**
 * Telusuri nilai (objek/array bersarang) dan ganti setiap string "data:image/..." dengan URL hasil unggah.
 * Mengembalikan objek yang sama bila tidak ada gambar yang perlu diunggah.
 */
export async function externalizeImages<T>(value: T, section: SectionKey): Promise<T> {
  // Cache berisi promise agar gambar yang sama (muncul di beberapa tempat) hanya diunggah sekali
  const cache = new Map<string, Promise<string>>();
  let changed = false;
  const walk = async (v: unknown): Promise<unknown> => {
    if (typeof v === 'string') {
      if (!v.startsWith('data:image/')) return v;
      let job = cache.get(v);
      if (!job) {
        job = uploadSiteImage(v, IMAGE_FOLDER[section]);
        cache.set(v, job);
      }
      changed = true;
      return job;
    }
    if (Array.isArray(v)) return Promise.all(v.map(walk));
    if (v && typeof v === 'object') {
      const entries = await Promise.all(Object.entries(v).map(async ([k, x]) => [k, await walk(x)] as const));
      return Object.fromEntries(entries);
    }
    return v;
  };
  const result = (await walk(value)) as T;
  return changed ? result : value;
}

// ---------- Admin ----------

export async function checkIsAdmin(): Promise<boolean> {
  const sb = need();
  const { data: sess } = await sb.auth.getSession();
  const uid = sess.session?.user.id;
  if (!uid) return false;
  const { data, error } = await sb.from('admins').select('user_id').eq('user_id', uid).maybeSingle();
  if (error) return false;
  return !!data;
}

// ---------- Pengaduan ----------

type ComplaintRow = {
  id: string;
  ticket_code: string;
  status: ComplaintReport['status'];
  admin_response: string | null;
  data: Partial<ComplaintReport>;
  created_at: string;
};

const toComplaint = (r: ComplaintRow): ComplaintReport => ({
  fullName: '',
  phone: '-',
  email: '-',
  category: 'Lain-lain' as ComplaintReport['category'],
  description: '',
  dateIncident: '',
  isAnonymous: false,
  createdAt: r.created_at.slice(0, 16).replace('T', ' '),
  ...r.data,
  id: r.id,
  ticketCode: r.ticket_code,
  status: r.status,
  adminResponse: r.admin_response ?? undefined,
});

export async function submitComplaintRemote(c: ComplaintReport): Promise<void> {
  const sb = need();
  const { id: _id, ticketCode, status: _s, adminResponse: _a, ...rest } = c;
  void _id; void _s; void _a;
  const { error } = await sb.from('complaints').insert({ ticket_code: ticketCode, data: rest });
  if (error) throw error;
}

/** Pelacakan publik: hanya status dan tanggapan, tanpa data pribadi pelapor. */
export async function trackComplaintRemote(code: string): Promise<ComplaintReport | null> {
  const sb = need();
  const { data, error } = await sb.rpc('track_complaint', { p_code: code });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  return toComplaint({
    id: row.ticket_code,
    ticket_code: row.ticket_code,
    status: row.status,
    admin_response: row.admin_response,
    created_at: row.created_at,
    data: { category: row.category, description: '', fullName: '' },
  });
}

export async function adminListComplaints(): Promise<ComplaintReport[]> {
  const sb = need();
  const { data, error } = await sb
    .from('complaints')
    .select('id,ticket_code,status,admin_response,data,created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data ?? []) as ComplaintRow[]).map(toComplaint);
}

export async function adminUpdateComplaint(id: string, status: ComplaintReport['status'], response: string): Promise<void> {
  const sb = need();
  const { error } = await sb.from('complaints').update({ status, admin_response: response }).eq('id', id);
  if (error) throw error;
}

// ---------- Kunjungan ----------

type BookingRow = { id: string; queue_code: string; status: VisitBooking['status']; data: Partial<VisitBooking>; created_at: string };

const toBooking = (r: BookingRow): VisitBooking =>
  ({
    createdAt: r.created_at.slice(0, 16).replace('T', ' '),
    ...r.data,
    id: r.id,
    queueCode: r.queue_code,
    status: r.status,
  }) as VisitBooking;

export async function submitBookingRemote(b: VisitBooking): Promise<void> {
  const sb = need();
  const { id: _id, queueCode, status, ...rest } = b;
  void _id;
  const { error } = await sb.from('bookings').insert({ queue_code: queueCode, status, data: rest });
  if (error) throw error;
}

export async function adminListBookings(): Promise<VisitBooking[]> {
  const sb = need();
  const { data, error } = await sb
    .from('bookings')
    .select('id,queue_code,status,data,created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data ?? []) as BookingRow[]).map(toBooking);
}

export async function adminUpdateBooking(id: string, status: VisitBooking['status']): Promise<void> {
  const sb = need();
  const { error } = await sb.from('bookings').update({ status }).eq('id', id);
  if (error) throw error;
}
