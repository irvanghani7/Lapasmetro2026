/**
 * Layout Surat Pernyataan Narapidana (A4 / F4). Memakai gaya, margin, dan footer yang sama
 * dengan Surat Jaminan. Satu sumber untuk preview, cetak, dan PDF.
 * Koordinat: pt, titik asal kiri atas; y pada fungsi text() = batas bawah kotak baris (yMax, seperti layout.ts).
 */
import type { QrMatrix } from './qr';
import {
  LEFT,
  RIGHT_MARGIN,
  Layout,
  Op,
  Tok,
  addFooter,
  fonts,
  toWinAnsi,
  words,
  wrapAddress,
  wrapTokens,
} from './layout';
import {
  DocMeta,
  PAPERS,
  PN_INTRO_PREFIX,
  PN_INTRO_SUFFIX,
  PN_PENUTUP,
  PN_SANKSI,
  PN_STATEMENTS,
  PN_TITLE,
  SuratData,
  SuratSettings,
  programText,
  tanggalBulan,
} from './types';

const LINE = 15.85;

/** Ganti {prog} dengan program terpilih (dicetak tebal). */
export function pnTokens(tpl: string, prog: string): Tok[] {
  const out: Tok[] = [];
  tpl.split('{prog}').forEach((part, i, arr) => {
    let ws = words(part, false);
    // tanda baca setelah program (mis. "bersyarat," atau "bersyarat.") menempel pada kata terakhir program
    if (i > 0 && ws.length && /^[,.;:]/.test(part)) {
      const lead = part.match(/^[,.;:]+/)![0];
      out[out.length - 1] = { s: out[out.length - 1].s + lead, bold: true };
      const rest = part.slice(lead.length);
      ws = words(rest, false);
    }
    out.push(...ws);
    if (i < arr.length - 1) out.push(...words(prog, true));
  });
  return out;
}

export async function buildPernyataanLayout(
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
  const colW = RIGHT - LEFT;
  const CENTER = (LEFT + RIGHT) / 2;
  const KEP_C = LEFT + 83;
  const SIG_C = RIGHT - 95;
  const G = a4 ? 1 : 1.4; // F4 punya ruang lebih: jarak antarblok dilonggarkan
  const replaced: string[] = [];
  const tooLong: string[] = [];
  const ops: Op[] = [];
  const W = (s: string, size: number, b = false) => (b ? bold : reg).widthOfTextAtSize(s, size);
  const wa = (s: string) => toWinAnsi(s, replaced);
  const base = (yMax: number, size = 12) => yMax - 0.212 * size; // yMax = batas bawah kotak baris (sama dengan Surat Jaminan)

  const text = (x: number, yMax: number, s: string, size = 12, b = false) => {
    if (s) ops.push({ k: 'text', x, y: base(yMax, size), s, size, bold: b });
  };
  const centered = (cx: number, yMax: number, s: string, size = 12, b = false) =>
    text(cx - W(s, size, b) / 2, yMax, s, size, b);

  const bn = data.binaan;
  const p = data.penjamin;
  const prog = programText(data.program);
  const spaceW = W(' ', 12);

  /** Paragraf rata kiri-kanan. Mengembalikan yMax baris berikutnya. */
  const para = (toks: Tok[], x: number, y: number, width: number): number => {
    const lines = wrapTokens(toks, width, (t) => W(t.s, 12, t.bold), spaceW);
    lines.forEach((ln, li) => {
      const last = li === lines.length - 1;
      const natural = ln.reduce((n, t) => n + W(t.s, 12, t.bold), 0);
      const gaps = ln.length - 1;
      const gap = !last && gaps > 0 ? (width - natural) / gaps : spaceW;
      let cx = x;
      ln.forEach((t) => {
        text(cx, y, t.s, 12, t.bold);
        cx += W(t.s, 12, t.bold) + gap;
      });
      y += LINE;
    });
    return y;
  };

  let y = a4 ? 46.6 : 59.2;
  centered(CENTER, y, PN_TITLE, 11, true);
  y += 28 * G;
  text(LEFT, y, 'Yang bertandatangan dibawah ini :');
  y += 24 * G;

  // Tabel data (label / titik dua / nilai). Nilai yang panjang dipecah ke baris berikutnya.
  const LBL = 69;
  const COL = 224;
  const VAL = 230.5;
  const VW = RIGHT - VAL;
  const row = (label: string, value: string) => {
    text(LBL, y, label);
    text(COL, y, ':');
    const lines = wrapAddress(wa(value), (s) => W(s, 12), VW);
    if (lines.length > 3) tooLong.push(label);
    lines.forEach((ln, i) => text(VAL, y + i * 14.2, ln));
    y += 15.3 + 14.2 * (lines.length - 1) + 2.5 * G;
  };
  row('Nama/Umur/Jenis Kelamin', `${bn.nama} / ${bn.umur} Thn / ${bn.jk}`);
  row('Agama/Kewarganegaraan', `${bn.agama} / ${bn.kewarganegaraan}`);
  row('Perkara', bn.perkara);
  row('Pidana', bn.pidana);
  row('Nama Penjamin', p.nama);
  row('Alamat Penjamin', p.alamat);
  row('No. Tlp/HP Penjamin', p.telp);

  y += 12 * G;
  y = para(
    [...words(PN_INTRO_PREFIX + wa(bn.tempat) + PN_INTRO_SUFFIX, false)],
    LEFT,
    y,
    colW
  );
  y += 8 * G;

  const textX = 75.2;
  PN_STATEMENTS.forEach((tpl, i) => {
    text(LEFT, y, `${i + 1}.`);
    y = para(pnTokens(tpl, prog), textX, y, RIGHT - textX);
    y += 4 * G;
  });
  y += 6 * G;
  y = para(pnTokens(PN_SANKSI, prog), LEFT, y, colW);
  y += 10 * G;
  y = para(pnTokens(PN_PENUTUP, prog), LEFT, y, colW);
  y += 18 * G;

  // Tanggal dan tanda tangan
  const s = data.surat;
  centered(SIG_C, y, wa(`${s.kota}, ${tanggalBulan(s)} ${s.tahun}`));
  y += 15.5;
  centered(KEP_C, y, wa(settings.jabatan));
  centered(KEP_C, y + 13.8, wa(settings.unit));
  centered(SIG_C, y + 6.9, 'YANG MEMBUAT PERNYATAAN');

  // Kotak materai Rp10.000 di atas nama pemberi pernyataan (ditempel manual)
  const matTop = y + 36;
  const matX = SIG_C - 28.4;
  ops.push({ k: 'rect', x: matX, y: matTop, w: 56.8, h: 28.5, lw: 0.75 });
  ops.push({ k: 'text', x: matX + 5.2, y: matTop + 10.7, s: 'MATERAI', size: 9, serif: true });
  ops.push({ k: 'text', x: matX + 5.2, y: matTop + 21.1, s: 'Rp. 10.000', size: 9, serif: true });

  const nameY = matTop + 28.5 + (a4 ? 22 : 30) * 1;
  centered(KEP_C, nameY, wa(settings.kepalaNama));
  centered(KEP_C, nameY + 13.8, wa(`NIP. ${settings.kepalaNip}`));
  const pemberi = wa(bn.nama.toUpperCase());
  if (W(pemberi, 12) > 185) tooLong.push('Nama yang membuat pernyataan');
  centered(SIG_C, nameY, pemberi);
  const contentBottom = nameY + 13.8 + 12;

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
