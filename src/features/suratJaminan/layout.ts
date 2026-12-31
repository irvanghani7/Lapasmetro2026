/**
 * Mesin layout satu sumber untuk preview, cetak, dan PDF.
 * Semua koordinat dalam pt, titik asal di kiri atas halaman F4 (612 x 936 pt).
 * Angka-angka di bawah diukur dari render template FORM_SURAT_JAMINAN_KELUARGA.docx
 * (Arial 12 pt, margin kiri 53,85 pt, kanan 59,55 pt) dan JANGAN diubah tanpa mengukur ulang.
 */
import { PDFDocument, PDFFont, StandardFonts } from 'pdf-lib';
import type { QrMatrix } from './qr';
import {
  PAPERS,
  DocMeta,
  STATEMENT_1,
  STATEMENT_2_PREFIX,
  STATEMENT_3,
  STATEMENT_4_PREFIX,
  SuratData,
  SuratSettings,
  programText,
  tanggalBulan,
} from './types';

export const LEFT = 53.85;
export const RIGHT_MARGIN = 59.55;

export type Op =
  | { k: 'text'; x: number; y: number; s: string; size: number; bold?: boolean; serif?: boolean }
  | { k: 'rect'; x: number; y: number; w: number; h: number; lw: number }
  | { k: 'line'; x1: number; y1: number; x2: number; y2: number; lw: number; color?: string }
  | { k: 'qr'; x: number; y: number; size: number; qr: QrMatrix };

export interface Layout {
  width: number;
  height: number;
  ops: Op[];
  /** true bila isi tidak muat di satu halaman F4 */
  overflow: boolean;
  /** isian yang terlalu panjang untuk satu baris pada kolomnya */
  tooLong: string[];
  contentBottom: number;
  footerBottom: number;
  replacedChars: string[];
}

export const qrSizeFor = (paper: 'a4' | 'f4') => (paper === 'a4' ? 50 : 56);

let fontsPromise: Promise<{ reg: PDFFont; bold: PDFFont }> | null = null;
export async function fonts() {
  if (!fontsPromise) {
    fontsPromise = (async () => {
      const doc = await PDFDocument.create();
      return {
        reg: await doc.embedFont(StandardFonts.Helvetica),
        bold: await doc.embedFont(StandardFonts.HelveticaBold),
      };
    })();
  }
  return fontsPromise;
}

const SUBST: Record<string, string> = {
  '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-', '…': '...', ' ': ' ',
};

/** Ubah ke karakter yang tersedia di font standar PDF (WinAnsi). Mengembalikan teks dan karakter yang diganti. */
export function toWinAnsi(s: string, replaced?: string[]): string {
  let out = '';
  for (const ch of s.normalize('NFC')) {
    if (SUBST[ch]) out += SUBST[ch];
    else if (ch.charCodeAt(0) >= 32 && ch.charCodeAt(0) <= 126) out += ch;
    else if (ch.charCodeAt(0) >= 161 && ch.charCodeAt(0) <= 255) out += ch;
    else {
      out += '?';
      if (replaced && !replaced.includes(ch)) replaced.push(ch);
    }
  }
  return out;
}

export interface Tok {
  s: string;
  bold: boolean;
}

export async function buildLayout(
  data: SuratData,
  settings: SuratSettings,
  meta: DocMeta,
  qr: QrMatrix
): Promise<Layout> {
  const { reg, bold } = await fonts();
  const a4 = data.paper === 'a4';
  const PW = PAPERS[a4 ? 'a4' : 'f4'].w;
  const PH = PAPERS[a4 ? 'a4' : 'f4'].h;
  const RIGHT = PW - RIGHT_MARGIN;
  const CENTER = (LEFT + RIGHT) / 2; // tengah area teks
  const TCENTER = CENTER - 0.65; // tengah tabel persen-lebar
  const colW = RIGHT - LEFT;
  const KEP_C = LEFT + colW / 6 - 0.6;
  const LUR_C = LEFT + (colW * 5) / 6 - 0.9;
  const DY = a4 ? -12.6 : 0; // A4: satu paragraf kosong di atas judul dihapus
    const replaced: string[] = [];
  const tooLong: string[] = [];
  const ops: Op[] = [];
  const W = (s: string, size: number, b = false) => (b ? bold : reg).widthOfTextAtSize(s, size);
  const wa = (s: string) => toWinAnsi(s, replaced);
  const base = (yMax: number, size = 12) => yMax + DY - 0.212 * size; // yMax hasil ukur -> baseline

  const text = (x: number, yMax: number, s: string, size = 12, b = false) => {
    if (s) ops.push({ k: 'text', x, y: base(yMax, size), s, size, bold: b });
  };
  const centered = (cx: number, yMax: number, s: string, size = 12, b = false) => {
    text(cx - W(s, size, b) / 2, yMax, s, size, b);
  };

  const p = data.penjamin;
  const bn = data.binaan;
  const prog = programText(data.program);

  // Judul
  centered(CENTER, 59.2, 'SURAT JAMINAN KESANGGUPAN KELUARGA', 11, true);
  text(LEFT, 87.0, 'Yang bertandatangan dibawah ini, kami :');

  // Tabel penjamin
  const row1 = (label: string, value: string, yMax: number, lblX: number, colX: number, valX: number, maxW: number) => {
    text(lblX, yMax, label);
    text(colX, yMax, ':');
    const v = wa(value);
    if (W(v, 12) > maxW) tooLong.push(label);
    text(valX, yMax, v);
  };
  row1('Nama', p.nama, 115.6, 69.0, 172.8, 179.1, 355.7);
  row1('Umur', p.umur, 130.9, 69.0, 172.8, 179.1, 355.7);
  row1('Pekerjaan/Jabatan', p.pekerjaan, 146.2, 69.0, 172.8, 179.1, 355.7);
  row1('Hubungan', p.hubungan, 161.5, 69.0, 172.8, 179.1, 355.7);

  // Alamat: baris pertama pada paragraf pertama, sisanya pada paragraf kedua (sama seperti DOCX)
  const addr = wrapAddress(wa(p.alamat), (s) => W(s, 12), 352);
  text(69.0, 192.1, 'Alamat');
  text(172.8, 192.1, ':');
  const addrLines = Math.max(2, addr.length);
  addr.forEach((ln, i) => text(179.1, 192.1 + 13.8 * i, ln));
  const telY = 192.1 + 15.3 + 13.8 * (addrLines - 1);
  row1('No. Telp/HP', p.telp, telY, 69.0, 172.8, 179.1, 355.7);
  const shiftAddr = telY - 221.2;

  text(LEFT, 249.7 + shiftAddr, 'Adalah sebagai penjamin dari narapidana/Anak :');
  row1('Nama', bn.nama, 278.3 + shiftAddr, 69.0, 177.4, 183.8, 349);
  row1('Umur', bn.umur, 293.6 + shiftAddr, 69.0, 177.4, 183.8, 349);
  row1('Menjalani Pidana di', bn.tempat, 308.9 + shiftAddr, 69.0, 177.4, 183.8, 349);

  text(LEFT, 337.4 + shiftAddr, 'Dengan ini menyatakan :');

  // Pernyataan (justify). Redaksi terkunci pada types.ts.
  const statements: Tok[][] = [
    words(STATEMENT_1, false),
    [...words(STATEMENT_2_PREFIX, false), ...words(`${prog}.`, true)],
    words(STATEMENT_3, false),
    [...words(STATEMENT_4_PREFIX, false), ...words(`${prog}.`, true)],
  ];
  const textX = 75.2;
  const textW = RIGHT - textX;
  const spaceW = W(' ', 12);
  let y = 365.2 + shiftAddr;
  statements.forEach((toks, i) => {
    text(LEFT, y, `${i + 1}.`);
    const lines = wrapTokens(toks, textW, (t) => W(t.s, 12, t.bold), spaceW);
    lines.forEach((ln, li) => {
      const last = li === lines.length - 1;
      const natural = ln.reduce((n, t) => n + W(t.s, 12, t.bold), 0);
      const gaps = ln.length - 1;
      const gap = !last && gaps > 0 ? (textW - natural) / gaps : spaceW;
      let x = textX;
      ln.forEach((t) => {
        text(x, y, t.s, 12, t.bold);
        x += W(t.s, 12, t.bold) + gap;
      });
      if (!(li === lines.length - 1)) y += 15.85;
    });
    if (i < statements.length - 1) y += 15.85;
  });
  const lastStmtY = y;

  const dem = lastStmtY + 29.9;
  text(LEFT, dem, 'Demikian surat jaminan ini dibuat dengan sesungguhnya untuk dipergunakan seperlunya.');

  const s = data.surat;
  const metroY = dem + 48.3;
  centered(TCENTER, metroY, `${data.surat.kota}, ${tanggalBulan(s)} ${s.tahun}`);
  centered(TCENTER, metroY + 13.8, 'PENJAMIN,');

  // Kotak materai Rp10.000 (tidak diisi, ditempel manual)
  const matY = metroY + 49.5 + DY; // yMax baris "MATERAI" = 588.0 pada template
  ops.push({ k: 'rect', x: 215.9, y: matY - 12.6, w: 56.8, h: 28.5, lw: 0.75 });
  ops.push({ k: 'text', x: 221.1, y: matY - 1.9, s: 'MATERAI', size: 9, serif: true });
  ops.push({ k: 'text', x: 221.1, y: matY + 8.5, s: 'Rp. 10.000', size: 9, serif: true });

  const dashY = metroY + 96.6;
  centered(TCENTER, dashY, '----------------------------------------');

  // Blok tanda tangan: Kepala Lapas dan Lurah/Kepala Desa (dikosongkan untuk tanda tangan basah)
  const kepY = dashY + 29.1;
  centered(KEP_C, kepY, wa(settings.jabatan));
  centered(KEP_C, kepY + 13.8, wa(settings.unit));
  centered(LUR_C, kepY + 6.9, 'LURAH/KEPALA DESA');
  const nameY = kepY + (a4 ? 70.5 : 98.1);
  centered(KEP_C, nameY, wa(settings.kepalaNama));
  centered(KEP_C, nameY + 13.8, wa(`NIP. ${settings.kepalaNip}`));
  centered(LUR_C, nameY + 7.0, '.'.repeat(40));
  const contentBottom = nameY + 13.8 + DY;

  const { border, footerBottom } = addFooter(ops, { PW, PH, qr, meta, settings, W, wa });

  return {
    width: PW,
    height: PH,
    ops,
    overflow: contentBottom + 8 > border || footerBottom > PH - 15,
    tooLong,
    contentBottom,
    footerBottom,
    replacedChars: replaced,
  };
}

export function words(s: string, b: boolean): Tok[] {
  return s.split(' ').filter(Boolean).map((w) => ({ s: w, bold: b }));
}

export function wrapTokens(toks: Tok[], maxW: number, measure: (t: Tok) => number, space: number): Tok[][] {
  const lines: Tok[][] = [];
  let cur: Tok[] = [];
  let w = 0;
  for (const t of toks) {
    const tw = measure(t);
    if (cur.length && w + space + tw > maxW) {
      lines.push(cur);
      cur = [];
      w = 0;
    }
    w += (cur.length ? space : 0) + tw;
    cur.push(t);
  }
  if (cur.length) lines.push(cur);
  return lines;
}

/** Pecah alamat per kata. Kata yang lebih lebar dari kolom dipotong per huruf. */
export function wrapAddress(addr: string, measure: (s: string) => number, maxW: number): string[] {
  const lines: string[] = [];
  let cur = '';
  for (let w of addr.split(' ').filter(Boolean)) {
    while (measure(w) > maxW) {
      let cut = w.length - 1;
      while (cut > 1 && measure(w.slice(0, cut)) > maxW) cut--;
      if (cur) {
        lines.push(cur);
        cur = '';
      }
      lines.push(w.slice(0, cut));
      w = w.slice(cut);
    }
    const next = cur ? `${cur} ${w}` : w;
    if (cur && measure(next) > maxW) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

export interface FooterCtx {
  PW: number;
  PH: number;
  qr: QrMatrix;
  meta: DocMeta;
  settings: SuratSettings;
  W: (s: string, size: number, b?: boolean) => number;
  wa: (s: string) => string;
}

/** Catatan asal dokumen + QR: menempel di dasar halaman (footer), jauh dari isi surat. Dipakai semua jenis surat. */
export function addFooter(ops: Op[], c: FooterCtx): { border: number; footerBottom: number } {
  const { PW, PH, qr, meta, settings, W, wa } = c;
  const RIGHT = PW - RIGHT_MARGIN;
  const QR_SIZE = qrSizeFor(PW < 600 ? 'a4' : 'f4');
  const tx = LEFT + 65;
  const tw = RIGHT - 5 - tx;
  const site = settings.siteUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const paras: { s: string; b: boolean }[] = [
    { s: settings.asalDokumen, b: true },
    ...(site ? [{ s: site, b: false }] : []),
    ...(settings.alamatKantor ? [{ s: settings.alamatKantor, b: false }] : []),
    { s: `ID Dokumen: ${meta.id}  |  Kode: ${meta.code}  |  Dibuat: ${meta.createdLabel}`, b: false },
    ...(settings.catatanQr ? [{ s: settings.catatanQr, b: false }] : []),
  ];
  const wrapAll = paras.map((p) => wrapTokens(words(wa(p.s), p.b), tw, (t) => W(t.s, 8, t.bold), W(' ', 8)));
  const lineCount = wrapAll.reduce((n, w) => n + w.length, 0);
  const textH = lineCount * 9.2 + paras.length * 1;
  // Bidang footer menyesuaikan tinggi teks (identik dengan nilai lama untuk isi bawaan)
  const region = Math.max(31.2 + QR_SIZE, 11.7 + textH + 17);
  const border = PH - region;
  ops.push({ k: 'line', x1: LEFT, y1: border, x2: RIGHT, y2: border, lw: 0.5, color: '#999999' });
  ops.push({ k: 'qr', x: LEFT, y: border + 4.2, size: QR_SIZE, qr });
  let ty = border + 13.4 - 1.7; // baseline baris pertama
  wrapAll.forEach((wrapped, pi) => {
    wrapped.forEach((ln) => {
      let x = tx;
      ln.forEach((t) => {
        ops.push({ k: 'text', x, y: ty, s: t.s, size: 8, bold: t.bold });
        x += W(t.s, 8, t.bold) + W(' ', 8);
      });
      ty += 9.2;
    });
    ty += 1;
    void pi;
  });
  return { border, footerBottom: Math.max(ty, border + 4.2 + QR_SIZE) };
}
