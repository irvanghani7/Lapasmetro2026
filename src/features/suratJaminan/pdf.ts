import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { Layout } from './layout';
import type { DocMeta } from './types';

function hex(c?: string) {
  if (!c) return rgb(0, 0, 0);
  const n = parseInt(c.replace('#', ''), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** PDF vektor dengan teks sungguhan (bisa dipilih/dicari), halaman F4. */
export async function buildPdf(layouts: Layout | Layout[], meta: DocMeta, title = 'Surat Jaminan Kesanggupan Keluarga'): Promise<Uint8Array> {
  const list = Array.isArray(layouts) ? layouts : [layouts];
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setSubject(`ID Dokumen ${meta.id}`);
  doc.setProducer('Website Lapas Kelas IIA Metro');
  doc.setCreator('Website Lapas Kelas IIA Metro');
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  for (const layout of list) {
  const page = doc.addPage([layout.width, layout.height]);
  const H = layout.height;

  for (const op of layout.ops) {
    if (op.k === 'text') {
      page.drawText(op.s, { x: op.x, y: H - op.y, size: op.size, font: op.serif ? serif : op.bold ? bold : reg });
    } else if (op.k === 'rect') {
      page.drawRectangle({ x: op.x, y: H - op.y - op.h, width: op.w, height: op.h, borderWidth: op.lw, borderColor: rgb(0, 0, 0) });
    } else if (op.k === 'line') {
      page.drawLine({ start: { x: op.x1, y: H - op.y1 }, end: { x: op.x2, y: H - op.y2 }, thickness: op.lw, color: hex(op.color) });
    } else {
      const { qr, x, y, size } = op;
      const quiet = 4;
      const m = size / (qr.size + quiet * 2);
      page.drawRectangle({ x, y: H - y - size, width: size, height: size, color: rgb(1, 1, 1) });
      for (let r = 0; r < qr.size; r++) {
        let c = 0;
        while (c < qr.size) {
          if (!qr.modules[r][c]) {
            c++;
            continue;
          }
          let e = c;
          while (e < qr.size && qr.modules[r][e]) e++;
          page.drawRectangle({
            x: x + (c + quiet) * m,
            y: H - y - (r + quiet + 1) * m,
            width: (e - c) * m,
            height: m,
            color: rgb(0, 0, 0),
          });
          c = e;
        }
      }
    }
  }
  }
  return doc.save();
}
