import { Users, FileSignature, Megaphone, ArrowUpRight, FileText } from 'lucide-react';

interface QuickCardsProps {
  onSelectService: (tab: 'kunjungan' | 'integrasi' | 'pengaduan') => void;
  onOpenGenerator?: () => void;
}

export function QuickCards({ onSelectService, onOpenGenerator }: QuickCardsProps) {
  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 -mt-5 relative z-20">
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1: Layanan Kunjungan */}
        <div
          onClick={() => onSelectService('kunjungan')}
          className="bg-white p-4 rounded-lg shadow-xs border border-slate-200 border-l-4 border-l-blue-600 hover:shadow-sm transition-all duration-150 cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded flex items-center gap-1 uppercase tracking-wider">
                Jam Kunjungan <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
              Layanan Kunjungan
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Jadwal kunjungan tatap muka Senin - Jumat pukul 09.00 - 11.00 WIB, persyaratan berkunjung, dan tata tertib.
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-blue-600 font-bold uppercase tracking-wider">
            <span>Lihat Detail Jadwal →</span>
            <span className="text-blue-900 font-bold capitalize">09.00 - 11.00 WIB</span>
          </div>
        </div>

        {/* Card 2: Integrasi & Remisi */}
        <div
          onClick={() => onSelectService('integrasi')}
          className="bg-white p-4 rounded-lg shadow-xs border border-slate-200 border-l-4 border-l-yellow-500 hover:shadow-sm transition-all duration-150 cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded bg-amber-50 text-yellow-600 flex items-center justify-center group-hover:bg-yellow-500 group-hover:text-blue-950 transition-colors">
                <FileSignature className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-yellow-800 bg-yellow-100 px-2 py-0.5 rounded flex items-center gap-1 uppercase tracking-wider">
                Download Berkas PB/CB <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1 group-hover:text-yellow-600 transition-colors">
              Layanan Integrasi & Remisi
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Download format surat jaminan, permohonan PB, CB, CMB, usulan remisi resmi, serta kalkulator 2/3 masa pidana.
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-blue-600 font-bold uppercase tracking-wider">
            <span>Download Surat & Hitung →</span>
            <span className="text-slate-400 font-normal capitalize">100% Bebas Biaya</span>
          </div>
        </div>

        {/* Card 3: Pengaduan Masyarakat */}
        <div
          onClick={() => onSelectService('pengaduan')}
          className="bg-white p-4 rounded-lg shadow-xs border border-slate-200 border-l-4 border-l-blue-600 hover:shadow-sm transition-all duration-150 cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Megaphone className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded flex items-center gap-1 uppercase tracking-wider">
                WBS & SP4N <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
              Aduan & Aspirasi Masyarakat
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Saluran resmi pengaduan masyarakat atas layanan dan perilaku petugas dengan jaminan kerahasiaan identitas pelapor.
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-blue-600 font-bold uppercase tracking-wider">
            <span>Kirim Laporan →</span>
            <span className="text-slate-400 font-normal capitalize">Respon Cepat 1x24 Jam</span>
          </div>
        </div>

        {/* Card: Generator Surat Jaminan (publik, tanpa login) */}
        {onOpenGenerator && (
          <div
            onClick={onOpenGenerator}
            className="bg-white p-4 rounded-lg shadow-xs border border-slate-200 border-l-4 border-l-emerald-600 hover:shadow-sm transition-all duration-150 cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <FileText className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1 uppercase tracking-wider">
                  Wajib Akun <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 mb-1 group-hover:text-emerald-700 transition-colors">
                Buat Surat Jaminan Keluarga
              </h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Isi formulir, lalu unduh surat jaminan kesanggupan keluarga (Word/PDF) dengan format resmi Lapas, kapan saja dan di mana saja.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-blue-600 font-bold uppercase tracking-wider">
              <span>Mulai Membuat →</span>
              <span className="text-slate-400 font-normal capitalize">Gratis</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
