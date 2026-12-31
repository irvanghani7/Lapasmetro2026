import { TautanPrivasi } from './KebijakanPrivasi';
import { MapPin, Phone, Mail, Clock, ExternalLink, ShieldCheck, Lock, UserCheck } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { OfficialLogos } from './OfficialLogos';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenBooking: () => void;
  onOpenAdmin?: () => void;
}

export function KontakFooter({ onNavigate, onOpenBooking, onOpenAdmin }: FooterProps) {
  const { 
    profileData, 
    brandingConfig, 
    isAuthorAuthenticated, 
    openAdminOrLogin 
  } = usePortal();

  return (
    <footer id="kontak" className="bg-blue-950 text-white pt-8 pb-5 border-t border-blue-900 scroll-mt-12">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-12 gap-6 mb-6 pb-6 border-b border-blue-900/80">
          
          {/* Col 1: Identity with Official Logos */}
          <div className="md:col-span-4 space-y-3">
            <div className="space-y-2">
              <OfficialLogos
                variant="footer"
                customKemenimipasUrl={brandingConfig.logoKemenimipasUrl}
                customPemasyarakatanUrl={brandingConfig.logoPemasyarakatanUrl}
                showLabels={true}
              />
              <div className="pt-1">
                <h3 className="font-extrabold text-white text-sm leading-tight uppercase tracking-wide">
                  {profileData.shortName || 'LAPAS KELAS IIA METRO'}
                </h3>
                <p className="text-[10px] text-yellow-400 font-bold uppercase tracking-wider mt-0.5">
                  {profileData.ministry}
                </p>
                <p className="text-[10px] text-blue-300 font-semibold tracking-wide">
                  {profileData.kanwil}
                </p>
              </div>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed">
              Mewujudkan Pemasyarakatan yang Profesional, Akuntabel, dan Humanis. Melayani masyarakat dan membina warga binaan menuju reintegrasi sosial yang produktif dan bermartabat.
            </p>

            <div className="text-xs text-slate-300 space-y-1.5 pt-1">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <span>Telepon: {profileData.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <span>Email: {profileData.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <span>Kunjungan: {profileData.openingHoursVisit}</span>
              </div>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 border-b border-yellow-500 inline-block pb-1 text-yellow-400">
              Menu Layanan Cepat
            </h4>
            <ul className="text-slate-300 space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('profil')}
                  className="hover:text-yellow-400 transition-colors text-left cursor-pointer"
                >
                  Profil, Visi & Misi Lapas
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('layanan')}
                  className="hover:text-yellow-400 transition-colors text-left cursor-pointer"
                >
                  Jadwal Kunjungan (09.00 WIB)
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenBooking}
                  className="hover:text-yellow-400 transition-colors text-left cursor-pointer"
                >
                  Informasi Jam Kunjungan
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('layanan')}
                  className="hover:text-yellow-400 transition-colors text-left cursor-pointer"
                >
                  Download Berkas PB, CB, Remisi
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('berita')}
                  className="hover:text-yellow-400 transition-colors text-left cursor-pointer"
                >
                  Berita & Publikasi Kegiatan
                </button>
              </li>
              <li className="pt-2 border-t border-blue-900/80">
                <button
                  onClick={openAdminOrLogin}
                  className="text-yellow-400 hover:text-yellow-300 font-bold flex items-center gap-1.5 transition-colors text-left cursor-pointer uppercase text-[10px] tracking-wider"
                >
                  {isAuthorAuthenticated ? (
                    <>
                      <UserCheck className="w-3 h-3 text-emerald-400" />
                      <span>Panel Pengelola Web (Author Aktif)</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3 text-yellow-400" />
                      <span>Login Author / Pemilik Web</span>
                    </>
                  )}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Map & Location */}
          <div className="md:col-span-5 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider mb-1 border-b border-yellow-500 inline-block pb-1 text-yellow-400">
              Lokasi & Alamat Satker
            </h4>
            <div className="flex items-start gap-1.5 text-slate-300 text-xs">
              <MapPin className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {profileData.address}
              </p>
            </div>

            {/* Embedded Interactive Map Frame */}
            <div className="rounded-xl overflow-hidden border border-blue-900 bg-slate-900 shadow-md relative h-36 w-full group">
              <iframe
                title="Peta Lokasi Lapas Kelas IIA Metro"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                src="https://maps.google.com/maps?q=Lapas%20Kelas%20IIA%20Metro&t=&z=15&ie=UTF8&iwloc=&output=embed"
              />
              <a
                href="https://maps.google.com/?q=Lembaga+Pemasyarakatan+Kelas+IIA+Metro"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-2 right-2 bg-blue-950/90 hover:bg-blue-900 text-white text-[10px] px-2.5 py-1 rounded-md border border-blue-700/60 flex items-center gap-1 backdrop-blur-xs font-bold transition shadow-xs"
              >
                <span>Buka Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">© 2026 Lapas Kelas IIA Metro.</span>
            <span>Hak Cipta Dilindungi Undang-Undang.</span>
            <TautanPrivasi className="text-yellow-300" />
          </div>
          <div className="flex items-center gap-3 text-[10px] text-blue-300">
            <span>Kementerian Imigrasi dan Pemasyarakatan RI</span>
            <span>•</span>
            <span>Direktorat Jenderal Pemasyarakatan</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
