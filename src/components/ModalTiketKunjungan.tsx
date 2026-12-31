import { VisitBooking } from '../types';
import { LAPAS_PROFILE } from '../data/portalData';
import { X, Printer, CheckCircle, QrCode, Calendar, Clock, User, ShieldCheck, MapPin } from 'lucide-react';

interface ModalTiketKunjunganProps {
  booking: VisitBooking | null;
  onClose: () => void;
}

export function ModalTiketKunjungan({ booking, onClose }: ModalTiketKunjunganProps) {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden shadow-xl border border-slate-300 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-blue-950 text-white p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-yellow-400 text-blue-950 flex items-center justify-center font-black text-xs">
              MTR
            </div>
            <div>
              <div className="text-[10px] text-yellow-400 font-bold tracking-wider uppercase">E-Karcis Kunjungan Resmi</div>
              <h3 className="font-bold text-xs uppercase tracking-wide">{LAPAS_PROFILE.shortName}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Ticket Body (Printable Area) */}
        <div className="p-4 text-slate-800 space-y-3.5 print:p-0">
          {/* Status Badge & Queue Number */}
          <div className="bg-yellow-50 border border-dashed border-yellow-300 rounded-lg p-3 text-center">
            <div className="text-[10px] font-bold text-yellow-900 uppercase tracking-wider mb-0.5">
              Nomor Antrean Kunjungan
            </div>
            <div className="text-3xl font-black text-blue-950 tracking-wider font-mono">
              {booking.queueCode}
            </div>
            <div className="flex items-center justify-center gap-1 text-[11px] text-emerald-700 font-bold mt-1">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Status: {booking.status}</span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-slate-400 block mb-0.5 text-[10px] uppercase font-bold">Nama Pengunjung</span>
              <span className="font-bold text-slate-900 text-xs block truncate">{booking.visitorName}</span>
              <span className="text-slate-500 block text-[10px] mt-0.5">NIK: {booking.visitorNik}</span>
              <span className="text-blue-700 font-semibold text-[10px]">Hub: {booking.relationship}</span>
            </div>

            <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-slate-400 block mb-0.5 text-[10px] uppercase font-bold">Warga Binaan (WBP)</span>
              <span className="font-bold text-slate-900 text-xs block truncate">{booking.inmateName}</span>
              <span className="text-slate-500 block text-[10px] mt-0.5">{booking.inmateBlock || 'Blok Hunian'}</span>
              <span className="text-slate-500 text-[10px]">{booking.inmateRegNumber || 'Reg: Terverifikasi'}</span>
            </div>
          </div>

          {/* Schedule and Session */}
          <div className="bg-blue-50/60 p-2.5 rounded border border-blue-200 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 flex items-center gap-1 text-[11px]">
                <Calendar className="w-3 h-3 text-blue-700" />
                Tanggal Berkunjung:
              </span>
              <span className="font-bold text-blue-950 text-xs">{booking.visitDate}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600 flex items-center gap-1 text-[11px]">
                <Clock className="w-3 h-3 text-blue-700" />
                Sesi & Jam:
              </span>
              <span className="font-bold text-blue-950 text-xs uppercase">
                Sesi {booking.session} ({booking.sessionHours})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600 flex items-center gap-1 text-[11px]">
                <User className="w-3 h-3 text-blue-700" />
                Jenis Layanan:
              </span>
              <span className="font-bold text-yellow-900 bg-yellow-100 border border-yellow-200 px-1.5 py-0.5 rounded text-[10px] uppercase">
                {booking.visitType === 'tatap_muka' ? 'Kunjungan Tatap Muka' : 'Titip Makanan/Barang Saja'}
              </span>
            </div>
          </div>

          {/* QR Code & Anti Pungli Guarantee */}
          <div className="flex items-center justify-between border-t border-b border-slate-200 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-12 h-12 bg-slate-900 rounded flex items-center justify-center text-yellow-400">
                <QrCode className="w-9 h-9" />
              </div>
              <div className="text-[10px] text-slate-500 leading-tight">
                <div className="font-bold text-slate-900 uppercase">Scan QR Verifikasi Loket</div>
                Tunjukkan e-karcis ini kepada petugas loket pendaftaran di Lapas Kelas IIA Metro.
              </div>
            </div>
          </div>

          {/* Notice */}
          <div className="text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded border border-slate-200 space-y-0.5">
            <div className="font-bold text-slate-800 flex items-center gap-1 uppercase">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              Ketentuan Wajib Hari Berkunjung:
            </div>
            <p>1. Hadir 15 menit sebelum sesi dimulai membawa KTP Asli & KK Asli.</p>
            <p>2. Dilarang membawa HP, senjata, obat terlarang, dan uang tunai ke dalam blok.</p>
            <p className="text-emerald-700 font-bold">3. Pelayanan 100% GRATIS TANPA BIAYA.</p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 p-3 border-t border-slate-200 flex items-center justify-between gap-2">
          <div className="text-[10px] text-slate-500 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-slate-400" />
            <span>Loket Pendaftaran Utama Lapas Metro</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer"
            >
              <Printer className="w-3 h-3" />
              <span>Cetak Tiket</span>
            </button>
            <button
              onClick={onClose}
              className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              Selesai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
