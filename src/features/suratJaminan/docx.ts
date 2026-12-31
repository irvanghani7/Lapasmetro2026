/**
 * Mengisi template Word asli (FORM_SURAT_JAMINAN_KELUARGA.docx) langsung pada level XML,
 * sehingga kop, margin, tabel, kotak materai, dan tata letak tetap milik template.
 */
import JSZip from 'jszip';
import { wrapAddress, toWinAnsi } from './layout';
import { DocMeta, SuratData, SuratSettings, programText, tanggalBulan } from './types';
import type { PDFFont } from 'pdf-lib';
import { PDFDocument, StandardFonts } from 'pdf-lib';

export const FOOTER_DIST_TW = 500; // jarak footer dari tepi bawah kertas (25 pt)

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function must<T>(v: T | null | undefined | false, what: string): T {
  if (!v) throw new Error(`Template Word berubah: bagian "${what}" tidak ditemukan. Hubungi administrator.`);
  return v as T;
}

/** Tabel isian dikunci (fixed) mengikuti lebar kolom template agar kolom tidak menyusut saat isian pendek. */
function fixDataTables(xml: string): string {
  let n = 0;
  return xml.replace(/<w:tblPr>.*?<\/w:tblGrid>/gs, (blk) => {
    n++;
    if (n > 2) return blk;
    const cols = [...blk.matchAll(/<w:gridCol w:w="(\d+)"\/>/g)].map((m) => Number(m[1]));
    const total = cols.reduce((a, b) => a + b, 0);
    return blk
      .replace('<w:tblLayout w:type="autofit"/>', '<w:tblLayout w:type="fixed"/>')
      .replace('<w:tblW w:w="0" w:type="auto"/>', `<w:tblW w:w="${total}" w:type="dxa"/>`);
  });
}

function setText(runXml: string, text: string): string {
  return runXml.replace(/<w:t(?: [^>]*)?>[^<]*<\/w:t>/, `<w:t xml:space="preserve">${esc(text)}</w:t>`);
}

export async function fillDocumentXml(
  xml: string,
  data: SuratData,
  settings: SuratSettings
): Promise<string> {
  const doc = await PDFDocument.create();
  const font: PDFFont = await doc.embedFont(StandardFonts.Helvetica);
  const w12 = (s: string) => font.widthOfTextAtSize(toWinAnsi(s), 12);
  const addr = wrapAddress(data.penjamin.alamat, w12, 352);
  const addr1 = addr[0];
  const addr2 = addr.slice(1).join(' ');

  let out = fixDataTables(xml);

  // 1. Titik isian (11 buah, urut dokumen). Titik terakhir milik Lurah/Kepala Desa dibiarkan.
  const values = [
    data.penjamin.nama, data.penjamin.umur, data.penjamin.pekerjaan, data.penjamin.hubungan,
    addr1, addr2, data.penjamin.telp,
    data.binaan.nama, data.binaan.umur, data.binaan.tempat,
  ];
  let idx = 0;
  const DOTS = /<w:r(?: [^>]*)?>(?:(?!<\/w:r>).)*?<w:t(?: [^>]*)?>\.{35,}\s*<\/w:t><\/w:r>/gs;
  let count = 0;
  out = out.replace(DOTS, (run) => {
    count++;
    if (idx >= values.length) return run; // titik Lurah
    const v = values[idx++];
    return v ? setText(run, v) : '';
  });
  must(count === 11, '11 titik isian');

  // 2. Pernyataan nomor 2 dan 4: ganti seluruh run tebal "asimilasi ... bersyarat *)." dengan program terpilih
  const prog = programText(data.program);
  let replacedStatements = 0;
  out = out.replace(/<w:p [^>]*>(?:(?!<\/w:p>).)*?<\/w:p>/gs, (para) => {
    const m = /<w:r(?: [^>]*)?>(?:(?!<\/w:r>).)*?<w:b\/>(?:(?!<\/w:r>).)*?<w:t(?: [^>]*)?>asimilasi<\/w:t><\/w:r>/s.exec(para);
    if (!m) return para;
    const start = m.index;
    const end = para.lastIndexOf('</w:r>') + '</w:r>'.length;
    replacedStatements++;
    const newRun = setText(m[0], `${prog}.`);
    return para.slice(0, start) + newRun + para.slice(end);
  });
  must(replacedStatements === 2, 'pernyataan nomor 2 dan 4');

  // 3. Kota, tanggal, tahun
  const s = data.surat;
  must(out.includes('<w:t>Metro</w:t>'), 'kota penerbitan');
  out = out.replace('<w:t>Metro</w:t>', `<w:t>${esc(s.kota)}</w:t>`);
  out = out.replace(
    /(<w:t xml:space="preserve">)\.{30} (<\/w:t>)/,
    `$1 ${esc(tanggalBulan(s))} $2`
  );
  must(out.includes(`> ${esc(tanggalBulan(s))} </w:t>`), 'tanggal');
  out = out.replace('<w:t>202</w:t>', `<w:t>${esc(s.tahun)}</w:t>`);
  must(out.includes(`<w:t>${esc(s.tahun)}</w:t>`), 'tahun');
  out = out.replace(/<w:r(?: [^>]*)?>(?:(?!<\/w:r>).)*?<w:t>\.\.\.<\/w:t><\/w:r>/s, '');

  // 4. Nama dan NIP Kepala Lapas
  must(out.includes('>TETRA DESTORIE<') && out.includes('NIP. 197712192000121001'), 'nama dan NIP Kepala Lapas');
  out = out.replace('>TETRA DESTORIE<', `>${esc(settings.kepalaNama)}<`);
  out = out.replace('NIP. 197712192000121001', `NIP. ${esc(settings.kepalaNip)}`);
  must(
    out.includes('<w:t xml:space="preserve">KEPALA </w:t>') && out.includes('<w:t>LAPAS</w:t>') && out.includes('<w:t xml:space="preserve"> KELAS II  A METRO</w:t>'),
    'jabatan dan unit Kepala Lapas'
  );
  out = out.replace('<w:t xml:space="preserve">KEPALA </w:t>', `<w:t xml:space="preserve">${esc(settings.jabatan)}</w:t>`);
  out = out.replace('<w:t>LAPAS</w:t>', `<w:t xml:space="preserve">${esc(settings.unit)}</w:t>`);
  out = out.replace('<w:t xml:space="preserve"> KELAS II  A METRO</w:t>', '<w:t></w:t>');

  // 5. Ukuran kertas, footer (asal dokumen + QR), dan pemadatan vertikal khusus A4
  const a4 = data.paper === 'a4';
  if (a4) {
    // Kolom tanda tangan dirapatkan agar surat + footer muat di A4 (tinggi 29,7 cm)
    for (const pid of ['747784CE', '101ECEF5']) {
      const re = new RegExp(`(<w:p w14:paraId="${pid}">(?:(?!</w:p>).)*?</w:pPr>)(?:(?!</w:p>).)*?(</w:p>)`, 's');
      must(re.test(out), `paragraf tanda tangan ${pid}`);
      out = out.replace(re, '$1$2');
    }
    // satu paragraf kosong di atas judul dihapus (A4 lebih pendek)
    out = out.replace(/<w:p w14:paraId="26580111">.*?<\/w:p>/s, '');
    // paragraf kosong penutup dibuat sangat tipis
    const endP = '<w:p w14:paraId="46E157E8"><w:pPr><w:spacing w:before="0" w:after="0" w:line="40" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p>';
    out = out.replace(/<w:p w14:paraId="46E157E8">.*?<\/w:p>/s, endP);
  }
  const sect = out.lastIndexOf('<w:sectPr');
  must(sect > 0, 'sectPr');
  const sectXml = `<w:sectPr><w:footerReference w:type="default" r:id="rIdFooterVerifikasi"/>` +
    (a4
      ? `<w:pgSz w:w="11906" w:h="16838"/>`
      : `<w:pgSz w:w="12240" w:h="18720"/>`) +
    `<w:pgMar w:top="426" w:right="1191" w:bottom="1247" w:left="1077" w:header="720" w:footer="${FOOTER_DIST_TW}" w:gutter="0"/><w:cols w:space="720" w:num="1"/><w:docGrid w:linePitch="360" w:charSpace="0"/></w:sectPr>`;
  return out.slice(0, sect) + sectXml + '</w:body></w:document>';
}

const run = (text: string, bold = false) =>
  `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${bold ? '<w:b/>' : ''}<w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
const para = (inner: string) =>
  `<w:p><w:pPr><w:spacing w:before="0" w:after="20" w:line="240" w:lineRule="auto"/></w:pPr>${inner}</w:p>`;

export function footerPart(meta: DocMeta, settings: SuratSettings, paper: 'f4' | 'a4'): string {
  const site = settings.siteUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const emu = Math.round(QR_PT_BY_PAPER[paper] * 12700);
  const textW = paper === 'a4' ? 9638 : 9972;
  const drawing =
    `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${emu}" cy="${emu}"/>` +
    `<wp:docPr id="9001" name="QR Verifikasi" descr="QR code verifikasi dokumen ${esc(meta.id)}"/>` +
    `<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>` +
    `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<pic:pic><pic:nvPicPr><pic:cNvPr id="9002" name="qr.png"/><pic:cNvPicPr/></pic:nvPicPr>` +
    `<pic:blipFill><a:blip r:embed="rIdQrVerifikasi"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
    `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${emu}" cy="${emu}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>` +
    `</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  const lines = [
    para(run(settings.asalDokumen, true)),
    site ? para(run(site)) : '',
    settings.alamatKantor ? para(run(settings.alamatKantor)) : '',
    para(run(`ID Dokumen: ${meta.id}  |  Kode: ${meta.code}  |  Dibuat: ${meta.createdLabel}`)),
    settings.catatanQr ? para(run(settings.catatanQr)) : '',
  ].join('');
  const qrCol = 1300;
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ` +
    `xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ` +
    `xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<w:tbl><w:tblPr><w:tblW w:w="${textW}" w:type="dxa"/>` +
    `<w:tblBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="999999"/></w:tblBorders>` +
    `<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
    `<w:tblGrid><w:gridCol w:w="${qrCol}"/><w:gridCol w:w="${textW - qrCol}"/></w:tblGrid>` +
    `<w:tr><w:trPr><w:cantSplit/></w:trPr>` +
    `<w:tc><w:tcPr><w:tcW w:w="${qrCol}" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>${drawing}</w:p></w:tc>` +
    `<w:tc><w:tcPr><w:tcW w:w="${textW - qrCol}" w:type="dxa"/></w:tcPr>${lines}</w:tc>` +
    `</w:tr></w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="40" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p></w:ftr>`
  );
}

export const QR_PT_BY_PAPER = { f4: 56, a4: 50 } as const;

/** Pasang footer verifikasi (asal dokumen + QR) pada paket Word. Dipakai semua jenis surat. */
export async function finalizePackage(
  zip: JSZip,
  paper: 'f4' | 'a4',
  settings: SuratSettings,
  meta: DocMeta,
  qrPng: Uint8Array
): Promise<void> {
  const relsFile = must(zip.file('word/_rels/document.xml.rels'), 'document.xml.rels');
  let rels = await relsFile.async('string');
  rels = rels.replace(
    '</Relationships>',
    '<Relationship Id="rIdFooterVerifikasi" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer_verifikasi.xml"/></Relationships>'
  );
  zip.file('word/_rels/document.xml.rels', rels);
  zip.file('word/footer_verifikasi.xml', footerPart(meta, settings, paper));
  zip.file(
    'word/_rels/footer_verifikasi.xml.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdQrVerifikasi" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/qr_verifikasi.png"/></Relationships>'
  );
  zip.file('word/media/qr_verifikasi.png', qrPng);

  const ctFile = must(zip.file('[Content_Types].xml'), '[Content_Types].xml');
  let ct = await ctFile.async('string');
  if (!/Extension="png"/i.test(ct)) ct = ct.replace('<Default Extension="xml"', '<Default Extension="png" ContentType="image/png"/><Default Extension="xml"');
  ct = ct.replace('</Types>', '<Override PartName="/word/footer_verifikasi.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>');
  zip.file('[Content_Types].xml', ct);

}

export async function buildDocx(
  template: ArrayBuffer | Uint8Array,
  data: SuratData,
  settings: SuratSettings,
  meta: DocMeta,
  qrPng: Uint8Array
): Promise<Uint8Array> {
  const zip = await JSZip.loadAsync(template);
  const docFile = must(zip.file('word/document.xml'), 'word/document.xml');
  const xml = await docFile.async('string');
  const filled = await fillDocumentXml(xml, data, settings);
  zip.file('word/document.xml', filled);

  await finalizePackage(zip, data.paper, settings, meta, qrPng);
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
