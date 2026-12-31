import React, { useState } from 'react';

interface OfficialLogosProps {
  variant?: 'navbar' | 'footer' | 'hero' | 'preview' | 'login';
  customKemenimipasUrl?: string;
  customPemasyarakatanUrl?: string;
  showLabels?: boolean;
}

export const OfficialKemenimipasVector: React.FC<{ size?: number; className?: string }> = ({ 
  size = 40, 
  className = '' 
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 drop-shadow-xs select-none ${className}`}
      aria-label="Logo Kementerian Imigrasi dan Pemasyarakatan"
    >
      {/* Outer Golden Border with subtle gradient */}
      <defs>
        <linearGradient id="goldGradKemenimipas" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="40%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
        <radialGradient id="navyDisc" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="85%" stopColor="#0F172A" />
        </radialGradient>
      </defs>

      {/* Outer Ring */}
      <circle cx="60" cy="60" r="58" fill="url(#goldGradKemenimipas)" />
      <circle cx="60" cy="60" r="54" fill="#0A192F" stroke="#FDE047" strokeWidth="1.5" />

      {/* Outer Wreath & Stars Motif */}
      <circle cx="60" cy="60" r="46" fill="url(#navyDisc)" stroke="#F59E0B" strokeWidth="1" strokeDasharray="3 3" />

      {/* Five Golden Stars at the top */}
      <g fill="#FDE047">
        <polygon points="60,18 61.8,22.8 66.8,22.8 62.7,25.8 64.3,30.5 60,27.5 55.7,30.5 57.3,25.8 53.2,22.8 58.2,22.8" />
        <polygon points="46,21 47.4,24.8 51.5,24.8 48.2,27.2 49.5,31 46,28.6 42.5,31 43.8,27.2 40.5,24.8 44.6,24.8" transform="scale(0.8) translate(14, 5)" />
        <polygon points="74,21 75.4,24.8 79.5,24.8 76.2,27.2 77.5,31 74,28.6 70.5,31 71.8,27.2 68.5,24.8 72.6,24.8" transform="scale(0.8) translate(22, 5)" />
      </g>

      {/* Golden Garuda Silhouette */}
      <g fill="url(#goldGradKemenimipas)">
        {/* Head and Crest */}
        <path d="M60 32 C62 30 65 32 65 34 C63 35 63 38 60 38 C57 38 57 35 55 34 C55 32 58 30 60 32 Z" />
        {/* Beak turned right */}
        <polygon points="63,33 67,35 63,36" />
        {/* Outstretched Wings */}
        <path d="M60 40 C52 35 34 38 24 49 C32 52 42 49 48 51 C34 56 26 64 22 72 C32 68 44 65 52 64 C50 67 48 72 47 79 C53 74 57 69 60 67 C63 69 67 74 73 79 C72 72 70 67 68 64 C76 65 88 68 98 72 C94 64 86 56 72 51 C78 49 88 52 96 49 C86 38 68 35 60 40 Z" />
        {/* Tail Feathers */}
        <path d="M53 79 C51 86 55 93 60 96 C65 93 69 86 67 79 C64 82 56 82 53 79 Z" />
      </g>

      {/* Central National Shield */}
      <path d="M53 47 H67 C67 59 60 65 60 65 C60 65 53 59 53 47 Z" fill="#DC2626" stroke="#FEF08A" strokeWidth="1" />
      <path d="M60 47 H67 C67 59 60 65 60 65 V47 Z" fill="#FFFFFF" />
      <circle cx="60" cy="55" r="3" fill="#EAB308" />

      {/* Text Arc or Emblem Banner */}
      <path d="M30 92 Q60 106 90 92" stroke="#FDE047" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="36" y="94" width="48" height="11" rx="3" fill="#1E3A8A" stroke="#FDE047" strokeWidth="1" />
      <text x="60" y="102" fill="#FEF08A" fontSize="6.5" fontWeight="900" textAnchor="middle" letterSpacing="0.5" fontFamily="sans-serif">
        KEMENIMIPAS
      </text>
    </svg>
  );
};

export const OfficialPemasyarakatanVector: React.FC<{ size?: number; className?: string }> = ({ 
  size = 40, 
  className = '' 
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 drop-shadow-xs select-none ${className}`}
      aria-label="Logo Pemasyarakatan (Direktorat Jenderal Pemasyarakatan)"
    >
      <defs>
        <linearGradient id="goldGradPAS" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#A16207" />
        </linearGradient>
        <radialGradient id="pasCenterGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E40AF" />
          <stop offset="100%" stopColor="#0F172A" />
        </radialGradient>
      </defs>

      {/* Pentagon / Round Badge Frame */}
      <circle cx="60" cy="60" r="58" fill="url(#goldGradPAS)" />
      <circle cx="60" cy="60" r="53" fill="url(#pasCenterGlow)" stroke="#FDE047" strokeWidth="1.5" />

      {/* Inner Decorative Laurel Wreath (Padi & Kapas) */}
      <circle cx="60" cy="60" r="47" stroke="#FACC15" strokeWidth="1.5" strokeDasharray="4 2" fill="none" opacity="0.6" />

      {/* Sacred Tree of Protection (Pohon Pengayoman / Bunga Bakung Pemasyarakatan) */}
      <g fill="url(#goldGradPAS)">
        {/* Main Central Trunk and Branches */}
        <path d="M57 74 L57 60 C53 58 48 53 45 44 C51 45 56 48 58 54 C58 46 54 36 60 25 C66 36 62 46 62 54 C64 48 69 45 75 44 C72 53 67 58 63 60 L63 74 Z" />
        
        {/* Outer Foliage Canopy Curves */}
        <path d="M42 38 C40 33 43 27 49 26 C47 31 50 35 47 39 C45 39 43 38 42 38 Z" />
        <path d="M78 38 C80 33 77 27 71 26 C73 31 70 35 73 39 C75 39 77 38 78 38 Z" />
        
        {/* Top Central Spire / Flame */}
        <polygon points="60,20 63,26 57,26" />

        {/* 5 Rays of Light behind tree */}
        <line x1="60" y1="22" x2="60" y2="15" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
        <line x1="50" y1="24" x2="44" y2="19" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="70" y1="24" x2="76" y2="19" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="42" y1="31" x2="35" y2="29" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="78" y1="31" x2="85" y2="29" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" />

        {/* Base Pedestal (Pedoman Pemasyarakatan) */}
        <rect x="44" y="74" width="32" height="6" rx="2" fill="#EAB308" stroke="#FEF08A" strokeWidth="0.8" />
        <rect x="40" y="80" width="40" height="4" rx="1.5" fill="#CA8A04" />
      </g>

      {/* Bottom Golden Ribbon: PEMASYARAKATAN */}
      <path d="M22 88 Q60 102 98 88 L94 99 Q60 110 26 99 Z" fill="url(#goldGradPAS)" stroke="#78350F" strokeWidth="0.8" />
      <text x="60" y="97" fill="#0F172A" fontSize="6.2" fontWeight="900" textAnchor="middle" letterSpacing="0.8" fontFamily="sans-serif">
        PEMASYARAKATAN
      </text>
    </svg>
  );
};

export function OfficialLogos({
  variant = 'navbar',
  customKemenimipasUrl,
  customPemasyarakatanUrl,
  showLabels = false
}: OfficialLogosProps) {
  const [kemenimipasImgError, setKemenimipasImgError] = useState(false);
  const [pasImgError, setPasImgError] = useState(false);

  const size = variant === 'navbar' ? 38 : variant === 'hero' ? 46 : variant === 'footer' ? 36 : 56;

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      {/* 1. Logo Kementerian Imigrasi dan Pemasyarakatan */}
      <div className="flex items-center gap-1.5 group relative" title="Kementerian Imigrasi dan Pemasyarakatan Republik Indonesia">
        {customKemenimipasUrl && !kemenimipasImgError ? (
          <img
            src={customKemenimipasUrl}
            alt="Logo Kementerian Imigrasi dan Pemasyarakatan"
            className="object-contain transition-transform group-hover:scale-105"
            style={{ width: size, height: size }}
            onError={() => setKemenimipasImgError(true)}
          />
        ) : (
          <OfficialKemenimipasVector size={size} className="transition-transform group-hover:scale-105" />
        )}
        {showLabels && (
          <div className="hidden sm:block">
            <span className="block text-[9px] font-black uppercase text-blue-950 dark:text-white leading-none">
              Kemenimipas
            </span>
            <span className="text-[8px] text-slate-500 font-medium leading-none">
              Republik Indonesia
            </span>
          </div>
        )}
      </div>

      {/* Subtle Elegant Divider */}
      <div className={`w-[1px] ${variant === 'footer' ? 'bg-blue-800' : 'bg-slate-300'} self-center`} style={{ height: size * 0.7 }} />

      {/* 2. Logo Pemasyarakatan */}
      <div className="flex items-center gap-1.5 group relative" title="Direktorat Jenderal Pemasyarakatan (PAS)">
        {customPemasyarakatanUrl && !pasImgError ? (
          <img
            src={customPemasyarakatanUrl}
            alt="Logo Pemasyarakatan"
            className="object-contain transition-transform group-hover:scale-105"
            style={{ width: size, height: size }}
            onError={() => setPasImgError(true)}
          />
        ) : (
          <OfficialPemasyarakatanVector size={size} className="transition-transform group-hover:scale-105" />
        )}
        {showLabels && (
          <div className="hidden sm:block">
            <span className="block text-[9px] font-black uppercase text-blue-950 dark:text-white leading-none">
              Pemasyarakatan
            </span>
            <span className="text-[8px] text-slate-500 font-medium leading-none">
              Ditjen PAS
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
