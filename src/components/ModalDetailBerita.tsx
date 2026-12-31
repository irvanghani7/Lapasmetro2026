import { NewsArticle } from '../types';
import { X, Calendar, Clock, User, Share2, Bookmark } from 'lucide-react';

interface ModalDetailBeritaProps {
  article: NewsArticle | null;
  onClose: () => void;
}

export function ModalDetailBerita({ article, onClose }: ModalDetailBeritaProps) {
  if (!article) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-xl w-full overflow-hidden shadow-xl border border-slate-300 animate-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="relative h-48 sm:h-56 w-full bg-slate-900 shrink-0">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-2.5 right-2.5 bg-slate-900/80 hover:bg-slate-900 text-white p-1 rounded transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-4 right-4 text-white">
            <span className="bg-yellow-400 text-blue-950 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              {article.category}
            </span>
            <h3 className="text-sm sm:text-base font-bold mt-1 leading-snug">
              {article.title}
            </h3>
          </div>
        </div>

        {/* Article Meta */}
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-2 shrink-0">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-blue-600" />
              {article.date}
            </span>
            <span className="flex items-center gap-1">
              <User className="w-3 h-3 text-blue-600" />
              {article.author}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-blue-600" />
              {article.readTime}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5 text-xs leading-relaxed text-slate-700">
          {article.content.map((paragraph, idx) => (
            <p key={idx} className="text-justify">
              {paragraph}
            </p>
          ))}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500">
            Kategori: <strong className="text-slate-800">{article.category}</strong>
          </div>
          <button
            onClick={onClose}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
