import { useEffect, useState } from 'react';
import { Menu, X, FileText, CalendarClock, ArrowUpRight, Lock, LogOut, LayoutDashboard } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { OfficialLogos } from './OfficialLogos';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenBooking: () => void;
  onOpenAdmin?: () => void;
  onOpenGenerator?: () => void;
}

const NAV_ITEMS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'profil', label: 'Profil' },
  { id: 'layanan', label: 'Layanan Publik' },
  { id: 'berita', label: 'Berita' },
  { id: 'pengaduan', label: 'Pengaduan' },
  { id: 'kontak', label: 'Kontak' },
];

export function Navbar({ activeSection, onNavigate, onOpenBooking, onOpenGenerator }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { profileData, brandingConfig, isAuthorAuthenticated, logoutAuthor, openAdminOrLogin } = usePortal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <nav
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled ? 'bg-white/95 backdrop-blur shadow-[0_6px_24px_-12px_rgba(11,31,77,0.35)]' : 'bg-white'
      }`}
    >
      {/* Garis aksen emas-biru di atas */}
      <div className="h-[3px] bg-gradient-to-r from-blue-950 via-blue-800 to-yellow-400" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 md:px-6 h-[68px] flex items-center justify-between gap-4">
        {/* Identitas */}
        <button onClick={() => go('beranda')} className="flex items-center gap-3 text-left cursor-pointer group min-w-0" aria-label="Ke beranda">
          <OfficialLogos
            variant="navbar"
            customKemenimipasUrl={brandingConfig.logoKemenimipasUrl}
            customPemasyarakatanUrl={brandingConfig.logoPemasyarakatanUrl}
          />
          <span className="hidden sm:block h-9 w-px bg-slate-200" aria-hidden="true" />
          <span className="min-w-0">
            <span
              className="block text-[17px] sm:text-[19px] leading-tight text-blue-950 truncate"
              style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontWeight: 700, letterSpacing: '-0.01em' }}
            >
              {profileData.shortName || 'Lapas Kelas IIA Metro'}
            </span>
            <span className="block text-[11px] text-slate-500 leading-tight mt-0.5 truncate max-w-[220px] sm:max-w-none">
              Kementerian Imigrasi dan Pemasyarakatan RI
              {profileData.statusBadge ? (
                <span className="hidden md:inline text-yellow-700 font-semibold"> · {profileData.statusBadge}</span>
              ) : null}
            </span>
          </span>
        </button>

        {/* Menu desktop */}
        <ul className="hidden lg:flex items-center gap-1" role="menubar">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <li key={item.id} role="none">
                <button
                  role="menuitem"
                  onClick={() => go(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-3 py-2 text-[14px] rounded-md cursor-pointer transition-colors ${
                    active ? 'text-blue-950 font-semibold' : 'text-slate-600 hover:text-blue-900 hover:bg-slate-50 font-medium'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-3 right-3 -bottom-0.5 h-[2px] rounded-full bg-yellow-400 transition-transform origin-left ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        {/* Aksi */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenBooking}
            className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold text-blue-900 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors"
          >
            <CalendarClock className="w-4 h-4" />
            Info Kunjungan
          </button>
          {onOpenGenerator && (
            <button
              onClick={onOpenGenerator}
              className="group flex items-center gap-2 pl-3.5 pr-3 py-2 text-[13px] font-semibold text-white bg-blue-950 hover:bg-blue-900 rounded-lg cursor-pointer transition-colors shadow-sm"
            >
              <FileText className="w-4 h-4 text-yellow-400" />
              Buat Surat Jaminan
              <ArrowUpRight className="w-3.5 h-3.5 text-blue-300 group-hover:text-yellow-300 transition-colors" />
            </button>
          )}

          <span className="h-6 w-px bg-slate-200 mx-1" aria-hidden="true" />

          {isAuthorAuthenticated ? (
            <div className="flex items-center gap-1">
              <button
                onClick={openAdminOrLogin}
                className="flex items-center gap-1.5 px-2.5 py-2 text-[12px] font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
                title="Buka panel pengelola website"
              >
                <LayoutDashboard className="w-4 h-4" />
                Panel
              </button>
              <button onClick={logoutAuthor} className="p-2 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer" title="Keluar">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={openAdminOrLogin}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              title="Masuk pengelola website"
              aria-label="Masuk pengelola website"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Tombol menu seluler */}
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="lg:hidden p-2 -mr-2 text-blue-950 rounded-lg hover:bg-slate-100 cursor-pointer"
          aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Menu seluler */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 shadow-xl">
          <ul className="grid grid-cols-1 divide-y divide-slate-100">
            {NAV_ITEMS.map((item, i) => (
              <li key={item.id}>
                <button
                  onClick={() => go(item.id)}
                  className={`w-full flex items-center gap-3 py-3 text-left cursor-pointer ${
                    activeSection === item.id ? 'text-blue-950 font-semibold' : 'text-slate-700'
                  }`}
                >
                  <span className="w-5 text-[11px] tabular-nums text-yellow-600 font-bold">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-[15px]">{item.label}</span>
                  {activeSection === item.id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-yellow-400" />}
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-4 grid gap-2">
            {onOpenGenerator && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenGenerator();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-950 text-white text-[14px] font-semibold cursor-pointer"
              >
                <FileText className="w-4 h-4 text-yellow-400" />
                Buat Surat Jaminan
              </button>
            )}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-blue-200 text-blue-900 text-[14px] font-semibold cursor-pointer"
            >
              <CalendarClock className="w-4 h-4" />
              Info Kunjungan
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openAdminOrLogin();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-[12px] text-slate-500 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              {isAuthorAuthenticated ? 'Panel pengelola' : 'Masuk pengelola website'}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
