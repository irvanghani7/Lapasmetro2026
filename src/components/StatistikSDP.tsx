import { LAPAS_PROFILE } from '../data/portalData';
import { Users, ShieldCheck, Briefcase, Activity, RefreshCw, Headset, ExternalLink } from 'lucide-react';

export function StatistikSDP() {
  const stats = LAPAS_PROFILE.statsSDP;
  const occupancyRate = Math.round((stats.currentInmates / stats.capacity) * 100);

  const quickApps = [
    { label: 'ERESIK', desc: 'Registrasi & Arsip' },
    { label: 'SDP PUBLIK', desc: 'Database Pemasyarakatan' },
    { label: 'JDIH', desc: 'Produk Hukum' },
    { label: 'LPSE', desc: 'Pengadaan Barang & Jasa' },
    { label: 'SIRUP', desc: 'Rencana Umum Pengadaan' },
    { label: 'E-SMART', desc: 'Monev Kemenkumham' },
  ];

  return (
    <section className="py-6 bg-slate-100 border-y border-slate-200 text-slate-800">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 pb-2 border-b border-slate-200 gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-blue-600" />
              STATISTIK HARI INI & TRANSPARANSI SDP
            </span>
            <span className="text-emerald-600 bg-emerald-50 border border-emerald-200 text-[10px] font-bold px-1.5 py-0.2 rounded uppercase">
              Live Update
            </span>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <RefreshCw className="w-3 h-3 text-slate-400" />
            <span>Pembaruan: {stats.lastUpdated}</span>
          </div>
        </div>

        {/* High Density Grid: Stats + Quick Portals + Call Center */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* 4 Stats Cards (8 cols on lg) */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* Stat 1: Kapasitas */}
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Kapasitas Hunian</span>
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                </div>
                <div className="text-xl font-bold text-blue-900 mt-1">
                  {stats.currentInmates} <span className="text-xs font-normal text-slate-400">/ {stats.capacity}</span>
                </div>
              </div>
              <div className="mt-2">
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden border border-slate-200">
                  <div 
                    className="bg-blue-600 h-full rounded-full transition-all" 
                    style={{ width: `${Math.min(100, occupancyRate)}%` }} 
                  />
                </div>
                <div className="text-[9px] text-slate-400 mt-1 flex justify-between">
                  <span>Okupansi</span>
                  <span className="font-semibold text-slate-600">{occupancyRate}%</span>
                </div>
              </div>
            </div>

            {/* Stat 2: Narapidana & Tahanan */}
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Narapidana</span>
                  <Users className="w-3.5 h-3.5 text-yellow-600" />
                </div>
                <div className="text-xl font-bold text-yellow-600 mt-1">
                  {stats.convicts} <span className="text-xs font-normal text-slate-400">Napi</span>
                </div>
              </div>
              <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-100">
                Tahanan: <strong className="text-slate-700">{stats.detainees} Org</strong>
              </div>
            </div>

            {/* Stat 3: Pelatihan Mandiri */}
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Pelatihan Mandiri</span>
                  <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <div className="text-xl font-bold text-emerald-700 mt-1">
                  {stats.independenceTraining} <span className="text-xs font-normal text-slate-400">WBP</span>
                </div>
              </div>
              <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-100">
                Sertifikasi Kerja Resmi
              </div>
            </div>

            {/* Stat 4: Integritas / Kepuasan */}
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-bold uppercase">Survei IKM / Pungli</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                </div>
                <div className="text-lg font-bold text-blue-900 mt-1">
                  18.92 <span className="text-xs font-normal text-slate-400">/ 20.00</span>
                </div>
              </div>
              <div className="text-[10px] text-emerald-600 font-bold pt-2 border-t border-slate-100">
                100% Zero Pungli
              </div>
            </div>
          </div>

          {/* Quick Apps & Call Center (4 cols on lg) */}
          <div className="lg:col-span-4 flex flex-col gap-2">
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>PORTAL TERKAIT</span>
                <span className="text-[9px] text-blue-600 font-semibold">Kemenkumham RI</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {quickApps.map((app) => (
                  <div
                    key={app.label}
                    title={app.desc}
                    className="p-1.5 bg-blue-50/70 hover:bg-blue-100 text-blue-800 rounded text-center cursor-pointer border border-blue-100 text-[10px] font-bold uppercase tracking-tight transition-colors"
                  >
                    {app.label}
                  </div>
                ))}
              </div>
            </div>

            {/* 24/7 Call Center pill */}
            <div className="bg-blue-900 text-white p-2.5 rounded-lg flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded bg-blue-800 text-yellow-400 flex items-center justify-center shrink-0">
                  <Headset className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-blue-200 font-bold">Call Center Layanan</div>
                  <div className="text-xs font-bold text-white tracking-wide">(0725) 41709 / 0811-721-XXXX</div>
                </div>
              </div>
              <span className="text-[9px] bg-yellow-500 text-blue-950 font-black px-1.5 py-0.5 rounded uppercase">
                Siaga
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
