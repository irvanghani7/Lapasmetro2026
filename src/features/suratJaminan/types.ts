export type ProgramKey = 'asimilasi' | 'pb' | 'cmb' | 'cb';

export interface ProgramOption {
  key: ProgramKey;
  label: string;
  /** teks yang disisipkan ke pernyataan nomor 2 dan 4 */
  text: string;
  hint: string;
}

export const PROGRAMS: ProgramOption[] = [
  { key: 'asimilasi', label: 'Asimilasi di rumah', text: 'asimilasi di rumah', hint: 'Pembinaan di rumah' },
  { key: 'pb', label: 'Pembebasan Bersyarat (PB)', text: 'pembebasan bersyarat', hint: 'Bebas dengan syarat tertentu' },
  { key: 'cmb', label: 'Cuti Menjelang Bebas (CMB)', text: 'cuti menjelang bebas', hint: 'Adaptasi sebelum bebas murni' },
  { key: 'cb', label: 'Cuti Bersyarat (CB)', text: 'cuti bersyarat', hint: 'Untuk pidana singkat' },
];

export const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export type PaperKey = 'f4' | 'a4';

export const PAPERS: Record<PaperKey, { label: string; w: number; h: number; mm: string }> = {
  f4: { label: 'F4 / Folio', w: 612, h: 936, mm: '215 × 330 mm' },
  a4: { label: 'A4', w: 595.28, h: 841.89, mm: '210 × 297 mm' },
};

export type DocKind = 'jaminan' | 'pernyataan';

export const DOC_LABEL: Record<DocKind, string> = {
  jaminan: 'Surat Jaminan Kesanggupan Keluarga',
  pernyataan: 'Surat Pernyataan Narapidana',
};

/** Awalan ID dokumen per jenis surat */
export const DOC_ID_PREFIX: Record<DocKind, string> = { jaminan: 'SJK', pernyataan: 'SPN' };

export const JENIS_KELAMIN = ['Laki-laki', 'Perempuan'] as const;
export const AGAMA = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] as const;
export const KEWARGANEGARAAN = ['WNI', 'WNA'] as const;

export interface SuratData {
  paper: PaperKey;
  /** surat yang akan dibuat */
  docs: Record<DocKind, boolean>;
  penjamin: {
    nama: string;
    umur: string;
    pekerjaan: string;
    hubungan: string;
    alamat: string;
    telp: string;
  };
  binaan: {
    nama: string;
    umur: string;
    tempat: string;
    /** data tambahan, hanya dipakai Surat Pernyataan Narapidana */
    jk: string;
    agama: string;
    kewarganegaraan: string;
    perkara: string;
    pidana: string;
  };
  program: ProgramKey | '';
  surat: {
    kota: string;
    tanggal: string; // 1-31
    bulan: string; // 1-12
    tahun: string; // 4 digit
  };
}

/** Pengaturan identitas surat yang dapat diubah administrator. Nilai awal diambil dari template asli. */
export interface SuratSettings {
  kepalaNama: string;
  kepalaNip: string;
  /** baris atas blok tanda tangan, contoh: KEPALA atau PLT. KEPALA */
  jabatan: string;
  /** baris bawah blok tanda tangan, contoh: LAPAS KELAS II A METRO */
  unit: string;
  /** kalimat tebal pada footer */
  asalDokumen: string;
  /** alamat website resmi, dipakai pada QR code dan footer */
  siteUrl: string;
  /** alamat kantor (opsional) pada footer */
  alamatKantor: string;
  /** catatan di bawah ID dokumen pada footer */
  catatanQr: string;
}

export const TEMPLATE_DEFAULTS: SuratSettings = {
  kepalaNama: 'TETRA DESTORIE',
  kepalaNip: '197712192000121001',
  jabatan: 'KEPALA',
  unit: 'LAPAS KELAS II A METRO',
  asalDokumen: 'Dokumen ini dihasilkan melalui website resmi Lapas Kelas IIA Metro.',
  siteUrl: '',
  alamatKantor: '',
  catatanQr:
    'Pindai kode QR untuk membuka halaman verifikasi. Dokumen ini baru sah setelah ditandatangani dan disahkan oleh pejabat yang berwenang.',
};

export const DEFAULT_TEMPAT_PIDANA = 'Lapas Kelas IIA Metro';

export const STATEMENT_1 = 'Sanggup menjamin yang bersangkutan tidak meninggalkan wilayah Negara Republik Indonesia.';
export const STATEMENT_2_PREFIX = 'Sanggup menjamin yang bersangkutan mentaati persyaratan pelaksanaan ';
export const STATEMENT_3 = 'Sanggup menjamin yang bersangkutan tidak melakukan perbuatan melanggar hukum.';
export const STATEMENT_4_PREFIX = 'Sanggup membantu mengawasi narapidana yang menjalani ';

// Redaksi Surat Pernyataan Narapidana (dari contoh dokumen resmi). {prog} diganti dengan program yang dipilih.
export const PN_TITLE = 'SURAT PERNYATAAN NARAPIDANA';
export const PN_INTRO_PREFIX = 'Adalah Warga Binaan Pemasyarakatan pada ';
export const PN_INTRO_SUFFIX = ', dengan ini menyatakan atas kesadaran sendiri dan tanpa paksaan pihak manapun :';
export const PN_STATEMENTS = [
  'Selama proses pengusulan {prog}, saya akan tetap mengikuti program pembinaan dan tetap bekerja sebagai mana mestinya.',
  'Menyadari dan menyesali sepenuhnya perbuatan yang pernah saya lakukan dan berjanji tidak akan mengulangi lagi perbuatan yang melanggar hukum.',
];
export const PN_SANKSI =
  'Apabila dikemudian hari baik disengaja maupun tidak disengaja saya melakukan perbuatan yang sama dan/atau melanggar hukum lagi ataupun saya melalaikan pernyataan tersebut diatas, maka saya bersedia menerima sanksi berupa pembatalan usulan {prog} dan/atau pencabutan surat keputusan {prog}.';
export const PN_PENUTUP =
  'Demikian pernyataan ini saya buat dengan penuh kesadaran dan merupakan pengikat diri saya selama menunggu proses pengusulan maupun selama menjalani {prog}.';

export interface DocMeta {
  /** contoh: SJK-2026-7K3QWD */
  id: string;
  /** 8 karakter hex dari SHA-256 isi data */
  code: string;
  verifyUrl: string;
  /** contoh: 14 November 2026 17.35 WIB */
  createdLabel: string;
}

export function emptyData(): SuratData {
  const now = new Date();
  return {
    paper: 'f4',
    docs: { jaminan: true, pernyataan: true },
    penjamin: { nama: '', umur: '', pekerjaan: '', hubungan: '', alamat: '', telp: '' },
    binaan: { nama: '', umur: '', tempat: DEFAULT_TEMPAT_PIDANA, jk: '', agama: '', kewarganegaraan: 'WNI', perkara: '', pidana: '' },
    program: '',
    surat: {
      kota: 'Metro',
      tanggal: String(now.getDate()),
      bulan: String(now.getMonth() + 1),
      tahun: String(now.getFullYear()),
    },
  };
}

export function programText(key: ProgramKey | ''): string {
  return PROGRAMS.find((p) => p.key === key)?.text ?? '';
}

export function programLabel(key: ProgramKey | ''): string {
  return PROGRAMS.find((p) => p.key === key)?.label ?? '';
}

/** "14 November" */
export function tanggalBulan(s: SuratData['surat']): string {
  const m = MONTHS_ID[Number(s.bulan) - 1] ?? '';
  return `${Number(s.tanggal)} ${m}`;
}
