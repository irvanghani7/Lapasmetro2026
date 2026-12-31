/**
 * DOCX Surat Pernyataan Narapidana. Paket (style, tema, footer) diambil dari template Word Metro,
 * isi dokumen dibuat langsung dengan format eksplisit (Arial 12 pt) agar sama dengan PDF.
 */
import JSZip from 'jszip';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { esc, finalizePackage, FOOTER_DIST_TW, must } from './docx';
import { toWinAnsi, wrapAddress } from './layout';
import {
  DocMeta,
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

const FONT = '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/>';

function r(text: string, o: { b?: boolean; sz?: number; serif?: boolean } = {}): string {
  const sz = o.sz ?? 24;
  const font = o.serif
    ? '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'
    : FONT;
  return `<w:r><w:rPr>${font}${o.b ? '<w:b/>' : ''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/><w:lang w:val="id-ID"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
}

interface PO {
  jc?: 'left' | 'center' | 'both';
  before?: number;
  after?: number;
  exact?: number; // tinggi baris dalam twip
  ind?: string; // atribut w:ind
  keepNext?: boolean;
}
function p(inner: string, o: PO = {}): string {
  const line = o.exact ?? 317;
  return (
    `<w:p><w:pPr>${o.keepNext ? '<w:keepNext/>' : ''}<w:spacing w:before="${Math.round(o.before ?? 0)}" w:after="${Math.round(o.after ?? 0)}" w:line="${line}" w:lineRule="exact"/>` +
    `${o.ind ? `<w:ind ${o.ind}/>` : ''}<w:jc w:val="${o.jc ?? 'left'}"/></w:pPr>${inner}</w:p>`
  );
}

/** Ganti {prog} dengan run tebal; tanda baca sesudahnya ikut tebal (sama dengan PDF). */
function progRuns(tpl: string, prog: string): string {
  const parts = tpl.split('{prog}');
  let out = '';
  parts.forEach((part, i) => {
    let t = part;
    if (i > 0) {
      const lead = /^[,.;:]+/.exec(t)?.[0] ?? '';
      out = out.replace(/(<w:t xml:space="preserve">)([^<]*)(<\/w:t><\/w:r>)$/, `$1$2${esc(lead)}$3`);
      t = t.slice(lead.length);
    }
    if (t) out += r(t);
    if (i < parts.length - 1) out += r(prog, { b: true });
  });
  return out;
}

const pt = (n: number) => Math.round(n * 20);

export async function fillPernyataanXml(head: string, data: SuratData, settings: SuratSettings): Promise<string> {
  const a4 = data.paper === 'a4';
  const G = a4 ? 1 : 1.4;
  const bn = data.binaan;
  const pj = data.penjamin;
  const prog = programText(data.program);
  const area = a4 ? 9638 : 9972; // lebar area teks (twip)

  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const w12 = (s: string) => font.widthOfTextAtSize(toWinAnsi(s), 12);

  const body: string[] = [];
  body.push(p(r(PN_TITLE, { b: true, sz: 22 }), { jc: 'center', after: pt(28 * G - 15.85) }));
  body.push(p(r('Yang bertandatangan dibawah ini :'), { after: pt(24 * G - 15.85) }));

  // Tabel data
  const IND = 300;
  const LBL = 3100;
  const COL = 130;
  const VAL = area - IND - LBL - COL;
  const cell = (w: number, inner: string) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${inner}</w:tc>`;
  const rowPara = (s: string, extra: Partial<PO> = {}) => p(r(s), { exact: 300, after: pt(2.5 * G), ...extra });
  const vw = ((area - IND - LBL - COL) / 20) - 0.5;
  const row = (label: string, value: string) => {
    const lines = wrapAddress(toWinAnsi(value), w12, Math.min(vw, 334));
    const vparas = lines.map((ln, i) => rowPara(ln, { after: i === lines.length - 1 ? pt(2.5 * G) : 0 })).join('');
    return (
      `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cell(LBL, rowPara(label))}${cell(COL, rowPara(':'))}${cell(VAL, vparas)}</w:tr>`
    );
  };
  const rows = [
    row('Nama/Umur/Jenis Kelamin', `${bn.nama} / ${bn.umur} Thn / ${bn.jk}`),
    row('Agama/Kewarganegaraan', `${bn.agama} / ${bn.kewarganegaraan}`),
    row('Perkara', bn.perkara),
    row('Pidana', bn.pidana),
    row('Nama Penjamin', pj.nama),
    row('Alamat Penjamin', pj.alamat),
    row('No. Tlp/HP Penjamin', pj.telp),
  ].join('');
  body.push(
    `<w:tbl><w:tblPr><w:tblW w:w="${area - IND}" w:type="dxa"/><w:tblInd w:w="${IND}" w:type="dxa"/><w:tblLayout w:type="fixed"/>` +
      `<w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
      `<w:tblGrid><w:gridCol w:w="${LBL}"/><w:gridCol w:w="${COL}"/><w:gridCol w:w="${VAL}"/></w:tblGrid>${rows}</w:tbl>`
  );

  body.push(
    p(r(PN_INTRO_PREFIX + bn.tempat + PN_INTRO_SUFFIX), { jc: 'both', before: pt(12 * G), after: pt(8 * G) })
  );
  PN_STATEMENTS.forEach((tpl, i) => {
    body.push(
      p(r(`${i + 1}.`) + '<w:r><w:tab/></w:r>' + progRuns(tpl, prog), {
        jc: 'both',
        ind: 'w:left="427" w:hanging="427"',
        after: pt((i === PN_STATEMENTS.length - 1 ? 10 : 4) * G),
      })
    );
  });
  body.push(p(progRuns(PN_SANKSI, prog), { jc: 'both', after: pt(10 * G) }));
  body.push(p(progRuns(PN_PENUTUP, prog), { jc: 'both', after: pt(18 * G) }));

  // Tanda tangan: kolom kiri (Kalapas), spacer, kolom kanan (pembuat pernyataan)
  const SW = 3800;
  const SP = area - SW * 2;
  const s = data.surat;
  const sc = (w: number, inner: string) =>
    `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${inner}</w:tc>`;
  const c = (txt: string, o: { b?: boolean } = {}) => p(r(txt, o), { jc: 'center' });
  const empty = p('', { jc: 'center' });
  const materai =
    `<w:tbl><w:tblPr><w:tblW w:w="1136" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>` +
    ['top', 'left', 'bottom', 'right'].map((k) => `<w:${k} w:val="single" w:sz="6" w:space="0" w:color="000000"/>`).join('') +
    `</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="40" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
    `<w:tblGrid><w:gridCol w:w="1136"/></w:tblGrid><w:tr><w:trPr><w:trHeight w:val="570" w:hRule="exact"/></w:trPr>` +
    `<w:tc><w:tcPr><w:tcW w:w="1136" w:type="dxa"/></w:tcPr>` +
    p(r('MATERAI', { sz: 18, serif: true }), { exact: 220, before: 40 }) +
    p(r('Rp. 10.000', { sz: 18, serif: true }), { exact: 220 }) +
    `</w:tc></w:tr></w:tbl>`;
  const trow = (l: string, rr: string, h?: number) =>
    `<w:tr><w:trPr><w:cantSplit/>${h ? `<w:trHeight w:val="${h}" w:hRule="atLeast"/>` : ''}</w:trPr>${sc(SW, l)}${sc(SP, empty)}${sc(SW, rr)}</w:tr>`;
  const sig =
    `<w:tbl><w:tblPr><w:tblW w:w="${area}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
    `<w:tblGrid><w:gridCol w:w="${SW}"/><w:gridCol w:w="${SP}"/><w:gridCol w:w="${SW}"/></w:tblGrid>` +
    trow(empty, c(`${s.kota}, ${tanggalBulan(s)} ${s.tahun}`)) +
    trow(c(settings.jabatan) + c(settings.unit), c('YANG MEMBUAT PERNYATAAN')) +
    trow(empty, p('', { exact: pt(a4 ? 14 : 16) }) + materai + p('', { exact: 20 }), pt(a4 ? 86 : 94)) +
    trow(c(settings.kepalaNama) + c(`NIP. ${settings.kepalaNip}`), c(bn.nama.toUpperCase())) +
    `</w:tbl>` +
    p('', { exact: 40 });
  body.push(sig);

  const sect =
    `<w:sectPr><w:footerReference w:type="default" r:id="rIdFooterVerifikasi"/>` +
    (a4 ? `<w:pgSz w:w="11906" w:h="16838"/>` : `<w:pgSz w:w="12240" w:h="18720"/>`) +
    `<w:pgMar w:top="${a4 ? 620 : 860}" w:right="1191" w:bottom="1247" w:left="1077" w:header="720" w:footer="${FOOTER_DIST_TW}" w:gutter="0"/>` +
    `<w:cols w:space="720" w:num="1"/><w:docGrid w:linePitch="360" w:charSpace="0"/></w:sectPr>`;
  return head + '<w:body>' + body.join('') + sect + '</w:body></w:document>';
}

export async function buildDocxPernyataan(
  template: ArrayBuffer | Uint8Array,
  data: SuratData,
  settings: SuratSettings,
  meta: DocMeta,
  qrPng: Uint8Array
): Promise<Uint8Array> {
  const zip = await JSZip.loadAsync(template);
  const docFile = must(zip.file('word/document.xml'), 'word/document.xml');
  const xml = await docFile.async('string');
  const i = xml.indexOf('<w:body>');
  must(i > 0, 'w:body');
  zip.file('word/document.xml', await fillPernyataanXml(xml.slice(0, i), data, settings));
  await finalizePackage(zip, data.paper, settings, meta, qrPng);
  return zip.generateAsync({
    type: 'uint8array',
    compression: 'DEFLATE',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}
