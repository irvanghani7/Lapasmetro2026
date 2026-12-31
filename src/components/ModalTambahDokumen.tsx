import React, { useState } from 'react';
import { X, FileText, Plus, AlertCircle } from 'lucide-react';
import { DocumentCategory, IntegrationDocument } from '../types';

interface ModalTambahDokumenProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (doc: Omit<IntegrationDocument, 'id' | 'downloadCount' | 'lastUpdated'>) => void;
}

export function ModalTambahDokumen({ isOpen, onClose, onAdd }: ModalTambahDokumenProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('PB');
  const [fileFormat, setFileFormat] = useState<'DOCX' | 'PDF'>('DOCX');
  const [fileSize, setFileSize] = useState('40 KB');
  const [description, setDescription] = useState('');
  const [templateContent, setTemplateContent] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    onAdd({
      title: title.trim(),
      category,
      fileFormat,
      fileSize: fileSize || '35 KB',
      description: description.trim(),
      templateContent: templateContent.trim() || `KEMENTERIAN HUKUM DAN HAM RI\nLAPAS KELAS IIA METRO\n\n${title.toUpperCase()}\n\nYang bertanda tangan di bawah ini:\nNama: [NAMA LENGKAP]\nNIK: [NIK]\nAlamat: [ALAMAT]\n\nDengan ini mengajukan permohonan...\n\nMetro, ...................... 2026\n\n(............................)`
    });

    // Reset form
    setTitle('');
    setDescription('');
    setTemplateContent('');
    onClose();
  };

  const handleApplyPresetTemplate = (type: DocumentCategory) => {
    setCategory(type);
    if (type === 'PB') {
      setTitle('Surat Permohonan Pembebasan Bersyarat (PB) Terbaru');
      setDescription('Format baku permohonan pengusulan integrasi Pembebasan Bersyarat dari keluarga penjamin kepada Kalapas Metro.');
      setTemplateContent(`KEMENTERIAN HUKUM DAN HAM RI\nKANTOR WILAYAH LAMPUNG\nLAPAS KELAS IIA METRO\n\nSURAT PERMOHONAN PEMBEBASAN BERSYARAT (PB)\n\nKepada Yth.\nKepala Lapas Kelas IIA Metro\n\nSaya yang bertanda tangan di bawah ini:\nNama Penjamin : [NAMA PENJAMIN]\nNIK           : [NIK PENJAMIN]\nAlamat        : [ALAMAT PENJAMIN]\nHubungan      : [ISTRI / SUAMI / ORANG TUA / ANAK]\n\nMemohon usulan Pembebasan Bersyarat (PB) untuk WBP:\nNama WBP      : [NAMA WBP]\nPerkara       : [PERKARA]\nLama Pidana   : [LAMA PIDANA]\n\nMetro, .................... 2026\nPemohon,\n\n\n(....................)`);
    } else if (type === 'CB') {
      setTitle('Surat Permohonan Cuti Bersyarat (CB)');
      setDescription('Surat permohonan Cuti Bersyarat bagi narapidana dengan vonis pidana ringan atau telah menjalani 2/3 masa pidana.');
      setTemplateContent(`KEMENTERIAN HUKUM DAN HAM RI\nLAPAS KELAS IIA METRO\n\nSURAT PERMOHONAN CUTI BERSYARAT (CB)\n\nNama Pemohon : [NAMA PENJAMIN]\nNIK          : [NIK]\nAlamat       : [ALAMAT]\n\nNama WBP     : [NAMA WBP]\nPerkara      : [PASAL PIDANA]\n\nMetro, .................... 2026\n\n(....................)`);
    } else if (type === 'Remisi') {
      setTitle('Formulir Usulan Remisi Narapidana Berkelakuan Baik');
      setDescription('Blangko verifikasi kelengkapan berkas usulan remisi pengurangan masa pidana berbasis SPPN.');
      setTemplateContent(`LEMBAGA PEMASYARAKATAN KELAS IIA METRO\nTIM PENGAMAT PEMASYARAKATAN (TPP)\n\nFORMULIR USULAN REMISI NARAPIDANA\n\nNama Narapidana : [NAMA WBP]\nNo. Register    : [NO. REG]\nBlok Hunian     : [BLOK]\n\nMetro, .................... 2026\nPetugas Registrasi,\n\n(....................)`);
    } else if (type === 'Surat Jaminan') {
      setTitle('Surat Pernyataan Kesanggupan Jaminan Keluarga');
      setDescription('Surat pernyataan jaminan keluarga penjamin bermaterai Rp 10.000 dan diketahui Kepala Desa/Lurah setempat.');
      setTemplateContent(`SURAT PERNYATAAN JAMINAN KESANGGUPAN KELUARGA\n\nSaya yang bertanda tangan di bawah ini:\nNama     : [NAMA PENJAMIN]\nNIK      : [NIK]\nPekerjaan: [PEKERJAAN]\nAlamat   : [ALAMAT]\n\nMenyatakan bersedia menjadi penjamin bagi WBP:\nNama WBP : [NAMA WBP]\n\nMengetahui,\nLurah/Kepala Desa                    Penjamin Bermaterai 10.000\n\n(..................)                 (..................)`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-lg w-full overflow-hidden shadow-xl border border-slate-300 animate-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-blue-950 text-white p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-yellow-400 text-blue-950 flex items-center justify-center font-black text-xs">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wide">
                Tambah Dokumen / Format Surat Baru
              </h3>
              <p className="text-[10px] text-yellow-400">
                Pusat Unduhan Layanan Integrasi & Remisi Lapas Metro
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 overflow-y-auto space-y-3 text-xs">
          {/* Quick Presets */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Pilihan Cepat Kategori & Contoh Template:
            </label>
            <div className="flex flex-wrap gap-1">
              {(['PB', 'CB', 'CMB', 'Remisi', 'Surat Jaminan', 'Umum'] as DocumentCategory[]).map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => handleApplyPresetTemplate(cat)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                    category === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Judul Dokumen / Nama Surat <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Surat Permohonan Pembebasan Bersyarat (PB)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Category & Format */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase">
                Kategori Layanan
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
              >
                <option value="PB">Pembebasan Bersyarat (PB)</option>
                <option value="CB">Cuti Bersyarat (CB)</option>
                <option value="CMB">Cuti Menjelang Bebas (CMB)</option>
                <option value="Remisi">Usulan Remisi</option>
                <option value="Surat Jaminan">Surat Jaminan Keluarga</option>
                <option value="Umum">Umum / Lainnya</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase">
                Format File
              </label>
              <select
                value={fileFormat}
                onChange={(e) => setFileFormat(e.target.value as 'DOCX' | 'PDF')}
                className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
              >
                <option value="DOCX">Microsoft Word (.DOC / .DOCX)</option>
                <option value="PDF">Dokumen PDF (.PDF)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase">
                Estimasi Ukuran
              </label>
              <input
                type="text"
                placeholder="Contoh: 40 KB"
                value={fileSize}
                onChange={(e) => setFileSize(e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
              >
              </input>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Deskripsi & Petunjuk Penggunaan Surat <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              placeholder="Jelaskan kegunaan surat, syarat materai, dan pihak yang harus menandatangani..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Template Content */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Isi / Template Format Surat (Akan Diunduh oleh Pemohon)
              </label>
              <span className="text-[10px] text-slate-400">Dapat diedit di Microsoft Word</span>
            </div>
            <textarea
              rows={6}
              placeholder="Masukkan format surat resmi dengan kop dan titik-titik isian identitas..."
              value={templateContent}
              onChange={(e) => setTemplateContent(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 font-mono border border-slate-300 rounded text-[11px] focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded p-2 text-[10px] text-yellow-900 flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-yellow-700 shrink-0 mt-0.5" />
            <span>Dokumen yang ditambahkan akan langsung dapat diunduh oleh masyarakat di halaman Layanan Integrasi & Remisi secara instan.</span>
          </div>

          {/* Actions */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Simpan Dokumen</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
