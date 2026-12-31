import { ImageCropperModal } from './ImageCropperModal';
import React, { useState } from 'react';
import { X, Newspaper, Plus, Image, Sparkles } from 'lucide-react';
import { NewsArticle } from '../types';

interface ModalTambahBeritaProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (news: Omit<NewsArticle, 'id'>) => void;
}

export function ModalTambahBerita({ isOpen, onClose, onAdd }: ModalTambahBeritaProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NewsArticle['category']>('Pembinaan');
  const [author, setAuthor] = useState('Humas Lapas Metro');
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1000&q=80');
  const [excerpt, setExcerpt] = useState('');
  const [contentRaw, setContentRaw] = useState('');
  const [readTime, setReadTime] = useState('3 menit baca');

  if (!isOpen) return null;

  const sampleImages = [
    { label: 'Pembinaan & Panen', url: 'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=1000&q=80' },
    { label: 'Zona Integritas & Apel', url: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1000&q=80' },
    { label: 'Kerohanian & Masjid', url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80' },
    { label: 'Keamanan & Razia', url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1000&q=80' },
    { label: 'Kunjungan & Layanan', url: 'https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=1000&q=80' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !excerpt.trim()) return;

    // Split content by newline to form paragraphs
    const paragraphs = contentRaw.trim()
      ? contentRaw.split('\n\n').map(p => p.trim()).filter(Boolean)
      : [excerpt];

    const todayDate = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    onAdd({
      title: title.trim(),
      category,
      author: author.trim() || 'Humas Lapas Metro',
      date: todayDate,
      imageUrl: imageUrl || sampleImages[0].url,
      excerpt: excerpt.trim(),
      content: paragraphs,
      readTime: readTime || '3 menit baca'
    });

    // Reset
    setTitle('');
    setExcerpt('');
    setContentRaw('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-xl w-full overflow-hidden shadow-xl border border-slate-300 animate-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-blue-950 text-white p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-yellow-400 text-blue-950 flex items-center justify-center font-black text-xs">
              <Newspaper className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wide">
                Tambah Berita & Publikasi Baru
              </h3>
              <p className="text-[10px] text-yellow-400">
                Wewenang Pengelola Website Lapas Kelas IIA Metro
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
          {/* Title */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Judul Berita <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Kalapas Metro Pimpin Apel Deklarasi Janji Kinerja Tahun 2026"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Category, Author, ReadTime */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase">
                Kategori Berita
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NewsArticle['category'])}
                className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
              >
                <option value="Pembinaan">Pembinaan</option>
                <option value="Pelayanan">Pelayanan</option>
                <option value="Zona Integritas">Zona Integritas</option>
                <option value="Keamanan">Keamanan</option>
                <option value="Kegiatan">Kegiatan</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase">
                Penulis / Redaksi
              </label>
              <input
                type="text"
                placeholder="Humas Lapas Metro"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-700 mb-1 uppercase">
                Estimasi Baca
              </label>
              <input
                type="text"
                placeholder="3 menit baca"
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Image Presets & URL */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-bold text-slate-700">
                URL Gambar Utama / Foto Dokumentasi
              </label>
              <span className="text-[10px] text-slate-400">Pilih dari preset atau ketik URL</span>
            </div>
            <div className="flex gap-1.5 mb-1.5 overflow-x-auto pb-1">
              {sampleImages.map((s, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setImageUrl(s.url)}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold shrink-0 transition-all cursor-pointer ${
                    imageUrl === s.url
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                  }`}
                >
                  <Image className="w-3 h-3" />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
            <div className="flex gap-1.5 mb-1.5 items-center">
              <label className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded text-[10px] font-bold uppercase cursor-pointer">
                Upload Foto & Atur Posisi
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f && f.type.startsWith('image/')) setCropFile(f);
                  }}
                />
              </label>
              {imageUrl.startsWith('data:') && <span className="text-[10px] text-emerald-700 font-semibold">Foto dari file lokal terpasang</span>}
            </div>
            <input
              type="url"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Ringkasan Singkat (Muncul di Kartu Depan) <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              placeholder="Ringkasan 1-2 kalimat untuk preview berita di beranda..."
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Full Content */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Isi Berita Lengkap
              </label>
              <span className="text-[10px] text-slate-400">Pisahkan paragraf dengan baris kosong (Enter 2x)</span>
            </div>
            <textarea
              rows={5}
              placeholder="METRO - Lembaga Pemasyarakatan Kelas IIA Metro menyelenggarakan... (Tuliskan isi berita lengkap di sini)"
              value={contentRaw}
              onChange={(e) => setContentRaw(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs focus:border-blue-600 focus:outline-none"
            />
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
              <span>Publikasikan Berita</span>
            </button>
          </div>
        </form>
      </div>

      <ImageCropperModal
        file={cropFile}
        title="Atur Foto Berita"
        aspects={[{ label: 'Kartu berita 16:10', ratio: 16 / 10 }, { label: 'Lebar 16:9', ratio: 16 / 9 }]}
        outWidth={1200}
        onCancel={() => setCropFile(null)}
        onDone={(url) => {
          setImageUrl(url);
          setCropFile(null);
        }}
      />
    </div>
  );
}