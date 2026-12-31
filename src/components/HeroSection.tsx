import { cssUrl } from '../utils/safeUrl';
import React, { useState, useRef, useEffect, MouseEvent } from 'react';
import { 
  Calendar, ShieldCheck, ArrowRight, HeartHandshake, CheckCircle2, 
  Sparkles, Layers, Compass, Eye 
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { OfficialLogos } from './OfficialLogos';

interface HeroSectionProps {
  onCheckSchedule: () => void;
  onViewProfile: () => void;
  onOpenBooking: () => void;
}

export function HeroSection({ onCheckSchedule, onViewProfile, onOpenBooking }: HeroSectionProps) {
  const { brandingConfig, profileData, updateBrandingConfig } = usePortal();
  const heroRef = useRef<HTMLDivElement>(null);

  // 3D coordinates (-1 to 1)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });

  const is3DActive = brandingConfig.effect3DEnabled !== false;
  const intensity = brandingConfig.effect3DIntensity || 3;
  const multiplier = (intensity / 3);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!is3DActive || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    
    setMousePos({ x, y });
    setGlarePos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setMousePos({ x: 0, y: 0 });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  // Overlay color class
  const getOverlayGradient = () => {
    switch (brandingConfig.heroOverlayColor) {
      case 'dark':
        return 'from-slate-950 via-slate-900/95 to-slate-950/90';
      case 'emerald':
        return 'from-emerald-950 via-teal-900/90 to-blue-950/90';
      case 'slate':
        return 'from-slate-900 via-blue-950/90 to-slate-900/90';
      case 'navy':
      default:
        return 'from-blue-950 via-blue-900/95 to-blue-900/85';
    }
  };

  // Calculate 3D transforms
  const bgTransform = is3DActive
    ? `translate3d(${mousePos.x * -25 * multiplier}px, ${mousePos.y * -20 * multiplier}px, 0px) scale(${1.08 + (isHovered ? 0.02 : 0)}) rotateX(${mousePos.y * -3 * multiplier}deg) rotateY(${mousePos.x * 4 * multiplier}deg)`
    : 'none';

  const cardTransform = is3DActive
    ? `perspective(1000px) rotateX(${mousePos.y * -12 * multiplier}deg) rotateY(${mousePos.x * 14 * multiplier}deg) translateZ(40px)`
    : 'none';

  const contentTransform = is3DActive
    ? `translate3d(${mousePos.x * 10 * multiplier}px, ${mousePos.y * 8 * multiplier}px, 20px)`
    : 'none';

  return (
    <div 
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative bg-blue-950 text-white overflow-hidden border-b border-blue-800/80 select-none transition-all"
      style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
    >
      {/* 3D Background Photo Layer */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-200 ease-out will-change-transform"
        style={{
          backgroundImage: cssUrl(brandingConfig.heroBackgroundUrl),
          transform: bgTransform,
          filter: 'contrast(1.05) saturate(1.1)',
        }}
      />

      {/* 3D Dynamic Glare / Specular Lighting Sheen */}
      {is3DActive && (
        <div 
          className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-10"
          style={{
            background: `radial-gradient(circle 600px at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.12), transparent 70%)`,
            opacity: isHovered ? 1 : 0.3
          }}
        />
      )}

      {/* Customizable Color Overlay */}
      <div 
        className={`absolute inset-0 bg-gradient-to-r ${getOverlayGradient()} pointer-events-none transition-opacity duration-300`}
        style={{ opacity: (brandingConfig.heroOverlayOpacity || 70) / 100 }}
      />

      {/* 3D Depth Particles / Subtle Grid Lines */}
      {is3DActive && (
        <div 
          className="absolute inset-0 pointer-events-none opacity-20 transition-transform duration-200"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(254, 240, 138, 0.4) 1px, transparent 0)`,
            backgroundSize: '32px 32px',
            transform: `translate3d(${mousePos.x * -12}px, ${mousePos.y * -12}px, 10px)`
          }}
        />
      )}

      {/* Main Content Area */}
      <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-9 md:py-12 z-20">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Headline & Official Badges with 3D Float */}
          <div 
            className="lg:col-span-8 max-w-2xl transition-transform duration-200 ease-out"
            style={{ transform: contentTransform }}
          >
            {/* Ministry & Status Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <div className="inline-flex items-center gap-1.5 bg-yellow-400 text-blue-950 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-950" />
                <span>{profileData.statusBadge || 'WBK'}</span>
                <span className="text-yellow-700">•</span>
                <span>Zero Pungli</span>
              </div>

              <div className="inline-flex items-center gap-1.5 bg-blue-900/80 backdrop-blur-md text-blue-200 border border-blue-600/60 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                <Compass className="w-3 h-3 text-yellow-400" />
                <span>Kemenimipas RI</span>
              </div>

              {/* 3D Status Indicator Badge */}
              <button
                onClick={() => updateBrandingConfig({ effect3DEnabled: !is3DActive })}
                className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border border-yellow-400/30 text-yellow-300 bg-blue-950/60 hover:bg-blue-900 transition-colors cursor-pointer"
                title="Klik untuk mengaktifkan/menonaktifkan efek 3D latar"
              >
                <Sparkles className="w-3 h-3 text-yellow-400" />
                <span>{is3DActive ? 'Efek 3D Aktif' : 'Efek 3D Nonaktif'}</span>
              </button>
            </div>

            {/* Official Satker Headline */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white leading-tight mb-2 uppercase tracking-tight drop-shadow-sm">
              {profileData.tagline || 'Mewujudkan Pemasyarakatan yang Profesional & Humanis'}
            </h1>

            {/* Description */}
            <p className="text-blue-100 text-xs sm:text-sm mb-6 leading-relaxed max-w-xl font-normal drop-shadow-xs">
              Lembaga Pemasyarakatan Kelas IIA Metro di bawah naungan <strong>Kementerian Imigrasi dan Pemasyarakatan Republik Indonesia</strong> menyelenggarakan pembinaan, pengamanan, dan pelayanan pemasyarakatan yang berintegritas, transparan, serta 100% bebas dari segala pungutan liar.
            </p>

            {/* Call to Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onCheckSchedule}
                className="bg-yellow-400 hover:bg-yellow-300 text-blue-950 px-4 py-2.5 rounded-xl font-bold text-xs shadow-lg hover:shadow-xl flex items-center gap-2 uppercase tracking-wider cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <Calendar className="w-4 h-4 text-blue-950" />
                <span>Jadwal Kunjungan (09.00 WIB)</span>
              </button>

              <button
                onClick={onOpenBooking}
                className="bg-blue-600/60 hover:bg-blue-600 backdrop-blur-md text-white border border-white/30 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md flex items-center gap-2 uppercase tracking-wider cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Info Kunjungan</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onViewProfile}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer uppercase tracking-wider"
              >
                Profil Satker
              </button>
            </div>
          </div>

          {/* Right Column: 3D Holographic Showcase Card */}
          <div className="hidden lg:block lg:col-span-4">
            <div 
              className="bg-gradient-to-br from-blue-900/90 via-blue-950/95 to-slate-950/95 backdrop-blur-md rounded-2xl p-5 border border-blue-600/50 shadow-2xl space-y-3.5 transition-transform duration-200 ease-out will-change-transform"
              style={{ 
                transform: cardTransform,
                boxShadow: is3DActive 
                  ? `${mousePos.x * -15}px ${mousePos.y * -15}px 30px rgba(0, 0, 0, 0.45), 0 10px 25px rgba(30, 58, 138, 0.3)` 
                  : '0 10px 25px rgba(0, 0, 0, 0.3)'
              }}
            >
              {/* Card Header with Official Logos */}
              <div className="flex items-center justify-between border-b border-blue-800/80 pb-3">
                <OfficialLogos 
                  variant="hero" 
                  customKemenimipasUrl={brandingConfig.logoKemenimipasUrl}
                  customPemasyarakatanUrl={brandingConfig.logoPemasyarakatanUrl}
                />
                <span className="text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-600/60 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Wilayah WBK
                </span>
              </div>

              {/* Service Highlights */}
              <div className="space-y-2.5 text-xs text-blue-100 py-1">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-tight">Kunjungan tatap muka Senin - Jumat pukul <strong>09.00 - 11.00 WIB</strong>.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-tight">Download format surat jaminan PB, CB, CMB & remisi gratis tanpa perantara.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-tight">Pusat Layanan Terpadu Satu Pintu (PTSP) ramah disabilitas & anak.</span>
                </div>
              </div>

              {/* Motto Footer */}
              <div className="pt-2.5 border-t border-blue-800/80 flex items-center justify-between">
                <span className="text-[10px] text-blue-300 uppercase font-semibold">Motto Satker:</span>
                <span className="text-yellow-400 font-extrabold text-xs tracking-wide">
                  {profileData.motto || 'PRIMA & BerAKHLAK'}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
