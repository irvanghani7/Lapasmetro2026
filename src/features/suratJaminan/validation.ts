import { AGAMA, JENIS_KELAMIN, KEWARGANEGARAAN, MONTHS_ID, PROGRAMS, SuratData } from './types';

export type FieldErrors = Record<string, string>;

export const clean = (s: string): string => s.replace(/\s+/g, ' ').trim();

const NAME_RE = /^[\p{L}][\p{L}\s.'’,-]*$/u;

function validUmur(v: string, min: number, max: number, label: string): string | null {
  const t = clean(v);
  if (!t) return `${label} wajib diisi.`;
  if (!/^\d{1,3}$/.test(t)) return `${label} harus berupa angka.`;
  const n = Number(t);
  if (n < min || n > max) return `${label} harus antara ${min} dan ${max} tahun.`;
  return null;
}

export function validatePhone(v: string): string | null {
  const t = clean(v);
  if (!t) return 'Nomor telepon/HP wajib diisi.';
  if (!/^[+\d][\d\s-]*$/.test(t)) return 'Gunakan angka saja (boleh spasi, tanda hubung, atau awalan +62).';
  const digits = t.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return 'Nomor telepon harus 8 sampai 15 digit.';
  return null;
}

export function validateStep1(d: SuratData): FieldErrors {
  const e: FieldErrors = {};
  const p = d.penjamin;
  const nama = clean(p.nama);
  if (!nama) e['penjamin.nama'] = 'Nama penjamin wajib diisi.';
  else if (nama.length < 3) e['penjamin.nama'] = 'Nama terlalu pendek.';
  else if (!NAME_RE.test(nama)) e['penjamin.nama'] = 'Nama hanya boleh berisi huruf, spasi, titik, koma, apostrof, atau tanda hubung.';
  if (d.docs.jaminan) {
    // umur, pekerjaan, dan hubungan hanya dipakai Surat Jaminan
    const umur = validUmur(p.umur, 17, 120, 'Umur penjamin');
    if (umur) e['penjamin.umur'] = umur;
    if (!clean(p.pekerjaan)) e['penjamin.pekerjaan'] = 'Pekerjaan/jabatan wajib diisi.';
    if (!clean(p.hubungan)) e['penjamin.hubungan'] = 'Hubungan dengan warga binaan wajib diisi.';
  }
  const alamat = clean(p.alamat);
  if (!alamat) e['penjamin.alamat'] = 'Alamat lengkap wajib diisi.';
  else if (alamat.length < 10) e['penjamin.alamat'] = 'Alamat terlalu singkat. Tulis jalan, RT/RW, kelurahan, dan kota.';
  const tel = validatePhone(p.telp);
  if (tel) e['penjamin.telp'] = tel;
  return e;
}

export function validateStep2(d: SuratData): FieldErrors {
  const e: FieldErrors = {};
  const b = d.binaan;
  const nama = clean(b.nama);
  if (!nama) e['binaan.nama'] = 'Nama warga binaan wajib diisi.';
  else if (nama.length < 3) e['binaan.nama'] = 'Nama terlalu pendek.';
  else if (!NAME_RE.test(nama)) e['binaan.nama'] = 'Nama hanya boleh berisi huruf, spasi, titik, koma, apostrof, atau tanda hubung.';
  const umur = validUmur(b.umur, 8, 120, 'Umur warga binaan');
  if (umur) e['binaan.umur'] = umur;
  if (!clean(b.tempat)) e['binaan.tempat'] = 'Tempat menjalani pidana wajib diisi.';
  if (d.docs.pernyataan) {
    if (!(JENIS_KELAMIN as readonly string[]).includes(b.jk)) e['binaan.jk'] = 'Pilih jenis kelamin.';
    if (!(AGAMA as readonly string[]).includes(b.agama)) e['binaan.agama'] = 'Pilih agama.';
    if (!(KEWARGANEGARAAN as readonly string[]).includes(b.kewarganegaraan)) e['binaan.kewarganegaraan'] = 'Pilih kewarganegaraan.';
    const perkara = clean(b.perkara);
    if (!perkara) e['binaan.perkara'] = 'Perkara (pasal) wajib diisi. Contoh: Pasal 285 KUHP.';
    else if (perkara.length > 80) e['binaan.perkara'] = 'Terlalu panjang (maksimal 80 karakter).';
    const pidana = clean(b.pidana);
    if (!pidana) e['binaan.pidana'] = 'Lama pidana wajib diisi. Contoh: 7 Tahun.';
    else if (!/\d/.test(pidana) || pidana.length > 40) e['binaan.pidana'] = 'Tulis lama pidana dengan angka. Contoh: 2 Tahun 6 Bulan.';
  }
  return e;
}

export function validateDocs(d: SuratData): FieldErrors {
  const e: FieldErrors = {};
  if (!d.docs.jaminan && !d.docs.pernyataan) e['docs'] = 'Pilih minimal satu surat.';
  return e;
}

export function validateStep3(d: SuratData): FieldErrors {
  const e: FieldErrors = {};
  if (!PROGRAMS.some((p) => p.key === d.program)) e['program'] = 'Pilih salah satu jenis program.';
  return e;
}

export function daysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

export function validateStep4(d: SuratData): FieldErrors {
  const e: FieldErrors = {};
  const s = d.surat;
  if (!clean(s.kota)) e['surat.kota'] = 'Kota penerbitan wajib diisi.';
  else if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(clean(s.kota))) e['surat.kota'] = 'Nama kota hanya boleh berisi huruf.';
  const y = Number(s.tahun);
  const m = Number(s.bulan);
  const t = Number(s.tanggal);
  if (!/^\d{4}$/.test(clean(s.tahun)) || y < 2000 || y > 2100) e['surat.tahun'] = 'Tahun harus 4 digit (2000 sampai 2100).';
  if (!(m >= 1 && m <= 12)) e['surat.bulan'] = 'Pilih bulan.';
  if (!/^\d{1,2}$/.test(clean(s.tanggal)) || t < 1 || t > 31) e['surat.tanggal'] = 'Tanggal harus 1 sampai 31.';
  else if (!e['surat.tahun'] && !e['surat.bulan'] && t > daysInMonth(m, y)) {
    e['surat.tanggal'] = `${MONTHS_ID[m - 1]} ${y} hanya memiliki ${daysInMonth(m, y)} hari.`;
  }
  return e;
}

export function validateAll(d: SuratData): FieldErrors {
  return { ...validateDocs(d), ...validateStep1(d), ...validateStep2(d), ...validateStep3(d), ...validateStep4(d) };
}

/** Rapikan spasi pada semua isian sebelum dipakai membuat dokumen. */
export function normalizeData(d: SuratData): SuratData {
  return {
    penjamin: {
      nama: clean(d.penjamin.nama),
      umur: clean(d.penjamin.umur),
      pekerjaan: clean(d.penjamin.pekerjaan),
      hubungan: clean(d.penjamin.hubungan),
      alamat: clean(d.penjamin.alamat),
      telp: clean(d.penjamin.telp),
    },
    docs: { jaminan: !!d.docs.jaminan, pernyataan: !!d.docs.pernyataan },
    binaan: {
      nama: clean(d.binaan.nama),
      umur: clean(d.binaan.umur),
      tempat: clean(d.binaan.tempat),
      jk: d.binaan.jk,
      agama: d.binaan.agama,
      kewarganegaraan: d.binaan.kewarganegaraan,
      perkara: clean(d.binaan.perkara),
      pidana: clean(d.binaan.pidana),
    },
    paper: d.paper === 'a4' ? 'a4' : 'f4',
    program: d.program,
    surat: {
      kota: clean(d.surat.kota),
      tanggal: String(Number(d.surat.tanggal)),
      bulan: String(Number(d.surat.bulan)),
      tahun: clean(d.surat.tahun),
    },
  };
}

/** Jumlah isian yang sudah valid dibanding total, untuk indikator kelengkapan. */
export function completeness(d: SuratData): { valid: number; total: number } {
  const keys = [
    'penjamin.nama',
    ...(d.docs.jaminan ? ['penjamin.umur', 'penjamin.pekerjaan', 'penjamin.hubungan'] : []),
    'penjamin.alamat', 'penjamin.telp',
    'docs',
    'binaan.nama', 'binaan.umur', 'binaan.tempat',
    ...(d.docs.pernyataan ? ['binaan.jk', 'binaan.agama', 'binaan.kewarganegaraan', 'binaan.perkara', 'binaan.pidana'] : []),
    'program',
    'surat.kota', 'surat.tanggal', 'surat.bulan', 'surat.tahun',
  ];
  const errs = validateAll(d);
  return { valid: keys.filter((k) => !errs[k]).length, total: keys.length };
}
