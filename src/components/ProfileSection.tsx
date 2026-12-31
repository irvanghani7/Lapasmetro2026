import { useState, useRef, MouseEvent } from 'react';
import { usePortal } from '../context/PortalContext';
import { ShieldCheck, Award, Eye, Target, CheckCircle2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

export function ProfileSection() {
  const { profileData, brandingConfig } = usePortal();
  const [showVisiMisi, setShowVisiMisi] = useState(false);

  // 3D Card Hover Effect
  const photoCardRef = useRef<HTMLDivElement>(null);
  const [cardTilt, setCardTilt] = useState({ x: 0, y: 0 });
  const [isPhotoHovered, setIsPhotoHovered] = useState(false);

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!photoCardRef.current || !brandingConfig.effect3DEnabled) return;
    const rect = photoCardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setCardTilt({ x, y });
  };

  const handleCardMouseLeave = () => {
    setIsPhotoHovered(false);
    setCardTilt({ x: 0, y: 0 });
  };

  return (
    <section id="profil" className="py-8 bg-slate-50 text-slate-800 scroll-mt-14">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-wrap items-center -mx-3">
          {/* Left Column: Description & Badges */}
          <div className="w-full lg:w-7/12 px-3 mb-6 lg:mb-0 lg:pr-6">
            <div className="inline-flex items-center gap-1.5 text-blue-900 font-extrabold tracking-widest text-[10px] uppercase mb-1 bg-blue-100/70 px-2.5 py-0.5 rounded-full border border-blue-200">
              <span>PROFIL RESMI SATKER</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-blue-950 mb-1 uppercase tracking-tight">
              {profileData.shortName || 'Lapas Kelas IIA Metro'}
            </h2>
            <p className="text-[11px] font-bold text-blue-900 mb-2">
              {profileData.ministry}
            </p>
            <p className="text-slate-600 leading-relaxed mb-4 text-xs sm:text-sm">
              Lapas Kelas IIA Metro berkomitmen penuh dalam menyelenggarakan pembinaan kepribadian dan kemandirian bagi Warga Binaan Pemasyarakatan (WBP) agar siap kembali ke masyarakat sebagai manusia yang mandiri, produktif, dan bertanggung jawab. Kami mengedepankan prinsip transparansi, akuntabilitas, dan bebas dari pungutan liar.
            </p>

            {/* PRIMA & WBK Highlight Cards */}
            <div className="grid grid-cols-2 gap-2.5 mb-4">
              <div className="bg-white p-3 rounded-xl shadow-xs border border-slate-200 border-l-4 border-l-blue-900">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="block text-lg font-black text-blue-950">PRIMA</span>
                  <Award className="w-4 h-4 text-blue-800" />
                </div>
                <span className="text-slate-500 text-[10px] font-bold uppercase">Motto Pelayanan</span>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {profileData.motto || 'Profesional • Responsif • Integritas • Melayani • Akuntabel'}
                </p>
              </div>

              <div className="bg-white p-3 rounded-xl shadow-xs border border-slate-200 border-l-4 border-l-yellow-500">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="block text-lg font-black text-blue-950">
                    {profileData.statusBadge || 'WBK'}
                  </span>
                  <ShieldCheck className="w-4 h-4 text-yellow-600" />
                </div>
                <span className="text-slate-500 text-[10px] font-bold uppercase">Predikat Zona Integritas</span>
                <p className="text-[10px] text-slate-500 mt-0.5">Kemenimipas & Kemenpan-RB RI</p>
              </div>
            </div>

            {/* Toggle Button Visi & Misi */}
            <div>
              <button
                onClick={() => setShowVisiMisi(!showVisiMisi)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 hover:text-blue-950 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-xs transition-all cursor-pointer uppercase tracking-wider"
              >
                <span>{showVisiMisi ? 'Tutup Visi & Misi' : 'Lihat Visi, Misi & Komitmen'}</span>
                {showVisiMisi ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Right Column: Building Photo with 3D Depth Card Tilt */}
          <div className="w-full lg:w-5/12 px-3">
            <div 
              ref={photoCardRef}
              onMouseMove={handleCardMouseMove}
              onMouseEnter={() => setIsPhotoHovered(true)}
              onMouseLeave={handleCardMouseLeave}
              className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-300/80 bg-slate-900 aspect-[16/11] transition-transform duration-200 ease-out will-change-transform group cursor-pointer"
              style={{
                perspective: '1000px',
                transform: isPhotoHovered && brandingConfig.effect3DEnabled
                  ? `perspective(800px) rotateX(${cardTilt.y * -10}deg) rotateY(${cardTilt.x * 12}deg) scale3d(1.02, 1.02, 1.02)`
                  : 'none',
                boxShadow: isPhotoHovered && brandingConfig.effect3DEnabled
                  ? `${cardTilt.x * -12}px ${cardTilt.y * -12}px 25px rgba(15, 23, 42, 0.35)`
                  : '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
              }}
            >
              <img
                src={brandingConfig.profilePhotoUrl || "/assets/foto-kepala-lapas.jpg"}
                alt="Kepala Lapas Kelas IIA Metro"
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              
              {/* 3D Depth Specular Sheen */}
              {isPhotoHovered && brandingConfig.effect3DEnabled && (
                <div 
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    background: `radial-gradient(circle at ${(cardTilt.x + 1) * 50}% ${(cardTilt.y + 1) * 50}%, rgba(255,255,255,0.2), transparent 60%)`
                  }}
                />
              )}

              {/* Photo Gradient & Caption */}
              <div className="absolute inset-0 bg-gradient-to-t from-blue-950 via-blue-950/40 to-transparent flex items-end p-4 z-20">
                <div className="text-white">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[9px] font-black text-yellow-400 uppercase tracking-wider block bg-blue-950/80 px-2 py-0.5 rounded">
                      Kepala Lapas
                    </span>
                    {brandingConfig.effect3DEnabled && (
                      <span className="text-[9px] text-blue-200 font-semibold flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5 text-yellow-400" /> 3D Tilt
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs font-bold text-white leading-tight">
                    {profileData.name}
                  </h3>
                  <p className="text-[10px] text-blue-200 mt-0.5">
                    {profileData.address}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Visi & Misi Accordion */}
        {showVisiMisi && (
          <div className="mt-4 pt-4 border-t border-slate-200 grid md:grid-cols-2 gap-3 animate-in fade-in duration-200">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1.5 text-blue-950 font-bold mb-2">
                <Eye className="w-4 h-4 text-yellow-600" />
                <h4 className="text-xs uppercase tracking-wider">Visi</h4>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">
                "{profileData.vision}"
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1.5 text-blue-950 font-bold mb-2">
                <Target className="w-4 h-4 text-blue-800" />
                <h4 className="text-xs uppercase tracking-wider">Misi Utama</h4>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {profileData.missions.map((m, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
