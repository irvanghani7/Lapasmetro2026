import { Phone, Mail, Clock, ShieldAlert, Settings, Lock, UserCheck } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

interface TopBarProps {
  onNavigateToPengaduan: () => void;
}

export function TopBar({ onNavigateToPengaduan }: TopBarProps) {
  const { 
    features, 
    profileData, 
    isAuthorAuthenticated, 
    authorUser, 
    openAdminOrLogin 
  } = usePortal();
  
  const morningStart = features.visitHoursSettings?.morningStart || '09.00';
  const afternoonEnd = features.visitHoursSettings?.morningEnd || '11.00';

  return (
    <header className="bg-blue-950 text-white text-[11px] py-1 px-4 md:px-6 border-b border-blue-800 shrink-0">
      <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
        <div className="flex flex-wrap items-center gap-3 uppercase tracking-wider font-semibold opacity-90 text-[11px]">
          <span className="hidden xl:inline text-yellow-400 font-extrabold">
            {profileData.ministry}
          </span>
          <span className="hidden xl:inline text-blue-400">•</span>
          <a
            href={`tel:${profileData.phone}`}
            className="flex items-center gap-1.5 hover:text-yellow-300 transition-colors"
            title="Telepon Resmi Lapas Metro"
          >
            <Phone className="w-3 h-3 text-yellow-400" />
            <span>{profileData.phone}</span>
          </a>
          <span className="hidden sm:inline text-blue-400">•</span>
          <a
            href={`mailto:${profileData.email}`}
            className="hidden sm:flex items-center gap-1.5 hover:text-yellow-300 transition-colors lowercase"
            title="Email Resmi Lapas Metro"
          >
            <Mail className="w-3 h-3 text-yellow-400" />
            <span>{profileData.email}</span>
          </a>
          <span className="hidden lg:inline text-blue-400">•</span>
          <div className="hidden lg:flex items-center gap-1.5 text-emerald-300 uppercase tracking-wider text-[10px] font-semibold">
            <Clock className="w-3 h-3 text-yellow-400" />
            <span>Kunjungan Sen-Jum: {morningStart} - {afternoonEnd} WIB</span>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Author Login / Access Button */}
          {isAuthorAuthenticated ? (
            <button
              onClick={openAdminOrLogin}
              className="flex items-center gap-1.5 bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-500/60 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer"
              title="Panel Pengelola Website (Author Terverifikasi)"
            >
              <UserCheck className="w-3 h-3 text-emerald-400" />
              <span>Author: {authorUser?.username || 'Admin'}</span>
            </button>
          ) : (
            <button
              onClick={openAdminOrLogin}
              className="flex items-center gap-1 bg-blue-900 hover:bg-blue-800 text-yellow-300 border border-blue-700 hover:border-yellow-400/80 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer"
              title="Masuk sebagai Pemilik / Author Website"
            >
              <Lock className="w-3 h-3 text-yellow-400" />
              <span>Login Author</span>
            </button>
          )}

          <button
            onClick={onNavigateToPengaduan}
            className="flex items-center gap-1 bg-yellow-400 hover:bg-yellow-300 text-blue-950 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider transition-colors shadow-xs cursor-pointer"
          >
            <ShieldAlert className="w-3 h-3" />
            <span>Pengaduan & WBS</span>
          </button>
        </div>
      </div>
    </header>
  );
}
