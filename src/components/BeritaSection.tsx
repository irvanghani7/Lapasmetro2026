import React, { useState } from 'react';
import { Calendar, ArrowRight, BookOpen, Clock, Plus, Trash2 } from 'lucide-react';
import { NewsArticle } from '../types';
import { usePortal } from '../context/PortalContext';

interface BeritaSectionProps {
  onSelectArticle: (article: NewsArticle) => void;
  onOpenAddNews?: () => void;
}

export function BeritaSection({ onSelectArticle, onOpenAddNews }: BeritaSectionProps) {
  const { newsList, deleteNews, features } = usePortal();
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  if (!features.newsSectionEnabled) {
    return null;
  }

  const categories = ['Semua', 'Pembinaan', 'Pelayanan', 'Zona Integritas', 'Kegiatan', 'Keamanan'];

  const filteredNews = selectedCategory === 'Semua'
    ? newsList
    : newsList.filter((n) => n.category === selectedCategory);

  return (
    <section id="berita" className="py-8 bg-slate-50 border-t border-slate-200 text-slate-800 scroll-mt-12">
      <div className="max-w-7xl mx-auto px-3 md:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-4 gap-3 pb-3 border-b border-slate-200">
          <div>
            <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              KABAR PEMASYARAKATAN
            </span>
            <h2 className="text-base sm:text-lg font-bold text-blue-950 mt-1 uppercase tracking-wide">
              Berita & Publikasi Kegiatan Lapas
            </h2>
            <p className="text-slate-500 text-xs">
              Informasi teraktual seputar pembinaan kemandirian, kegiatan keagamaan, dan pelayanan di Lapas Kelas IIA Metro.
            </p>
          </div>

          {/* Action & Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {onOpenAddNews && (
              <button
                onClick={onOpenAddNews}
                className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-xs transition-colors cursor-pointer mr-1"
                title="Wewenang Pengelola: Tambah Berita Baru"
              >
                <Plus className="w-3 h-3 text-yellow-300" />
                <span>+ Berita Baru</span>
              </button>
            )}

            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* News Grid */}
        {filteredNews.length === 0 ? (
          <div className="text-center py-10 bg-white rounded border border-dashed border-slate-300 text-slate-500 text-xs">
            Belum ada berita dalam kategori {selectedCategory}.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredNews.map((article) => (
              <div
                key={article.id}
                className="bg-white rounded-lg overflow-hidden border border-slate-200 shadow-xs hover:border-blue-600 transition-all duration-150 flex flex-col justify-between group relative"
              >
                <div onClick={() => onSelectArticle(article)} className="cursor-pointer">
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    <span className="absolute top-2 left-2 bg-blue-950/90 text-yellow-300 text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      {article.category}
                    </span>
                  </div>

                  {/* Article Info */}
                  <div className="p-3">
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-1.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-2.5 h-2.5 text-blue-600" />
                        {article.date}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        {article.readTime}
                      </span>
                    </div>

                    <h3 className="font-bold text-blue-950 text-xs leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors mb-1">
                      {article.title}
                    </h3>

                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-normal">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-3 pt-0 flex items-center justify-between">
                  <div 
                    onClick={() => onSelectArticle(article)} 
                    className="pt-2 border-t border-slate-100 flex-grow flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-blue-600 group-hover:text-yellow-600 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      <span>Baca Selengkapnya</span>
                    </span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Hapus berita "${article.title}"?`)) {
                        deleteNews(article.id);
                      }
                    }}
                    className="ml-2 pt-2 border-t border-slate-100 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer p-0.5"
                    title="Hapus Berita Ini"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
