import { IntegrationDocument } from '../types';

/**
 * Downloads a document as an actual formatted file (.doc) directly to the user's computer/device.
 */
export function downloadIntegrationDoc(doc: IntegrationDocument): void {
  // Format content as clean formatted RTF/HTML Word Document format that opens seamlessly in Word, Docs, WPS, or WordPad
  const htmlDocContent = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${doc.title}</title>
<style>
  body { font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.5; margin: 2.5cm; color: #000; }
  h1, h2, h3 { text-align: center; margin: 0; }
  .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 8px; margin-bottom: 20px; }
  .kop h2 { font-size: 14pt; font-weight: bold; margin: 0; }
  .kop h3 { font-size: 12pt; font-weight: bold; margin: 0; }
  .kop p { font-size: 10pt; margin: 2px 0 0 0; }
  pre { font-family: 'Times New Roman', Times, serif; font-size: 12pt; white-space: pre-wrap; line-height: 1.5; }
  .footer-note { margin-top: 30px; font-size: 9pt; color: #555; border-top: 1px solid #ccc; padding-top: 5px; }
</style>
</head>
<body>
  <div class="kop">
    <h2>KEMENTERIAN HUKUM DAN HAK ASASI MANUSIA RI</h2>
    <h3>KANTOR WILAYAH LAMPUNG - LAPAS KELAS IIA METRO</h3>
    <p>Jl. Jend. Ahmad Yani No. 213, Iringmulyo, Metro Timur, Kota Metro, Lampung 34111 | Telp: (0725) 41709</p>
  </div>

  <pre>${doc.templateContent || doc.description}</pre>

  <div class="footer-note">
    Dokumen Resmi Pelayanan Terpadu Satu Pintu (PTSP) Lapas Kelas IIA Metro - Wilayah Bebas Korupsi (WBK).<br>
    Pengurusan Pembebasan Bersyarat (PB), Cuti Bersyarat (CB), CMB, dan Remisi 100% GRATIS TANPA BIAYA.
  </div>
</body>
</html>`;

  const blob = new Blob([htmlDocContent], {
    type: doc.fileFormat === 'DOCX' ? 'application/msword;charset=utf-8' : 'text/plain;charset=utf-8'
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  // Clean filename
  const cleanTitle = doc.title.replace(/[/\\?%*:|"<>]/g, '-').trim();
  const extension = doc.fileFormat === 'DOCX' ? '.doc' : '.txt';
  anchor.download = `${cleanTitle}${extension}`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
