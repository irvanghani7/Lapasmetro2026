import React from 'react';
import { Volume2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export function AnnouncementBar() {
  const { features, updateFeatures } = usePortal();

  return (
    <>
      {/* Emergency Alert Banner */}
      {features.emergencyAlert.enabled && (
        <div className={`py-2 px-4 text-xs font-semibold flex items-center justify-between shadow-xs border-b ${
          features.emergencyAlert.type === 'danger'
            ? 'bg-rose-600 text-white border-rose-700'
            : features.emergencyAlert.type === 'warning'
            ? 'bg-amber-500 text-blue-950 border-amber-600'
            : 'bg-blue-600 text-white border-blue-700'
        }`}>
          <div className="max-w-7xl mx-auto flex items-center gap-2.5 w-full">
            <AlertTriangle className="w-4 h-4 shrink-0 animate-pulse" />
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
              <span className="font-bold uppercase tracking-wider text-[11px] bg-black/20 px-1.5 py-0.5 rounded">
                {features.emergencyAlert.title}
              </span>
              <span className="text-[11px] leading-tight opacity-95">
                {features.emergencyAlert.message}
              </span>
            </div>
          </div>
          <button
            onClick={() =>
              updateFeatures({
                emergencyAlert: { ...features.emergencyAlert, enabled: false }
              })
            }
            className="p-1 hover:bg-black/20 rounded cursor-pointer transition-colors ml-2 shrink-0"
            title="Tutup Banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Running Text Marquee */}
      {features.runningAnnouncement.enabled && (
        <div className="bg-slate-900 text-yellow-300 text-[11px] py-1 px-3 border-b border-slate-800 flex items-center gap-2 overflow-hidden select-none">
          <div className="flex items-center gap-1 font-bold text-white uppercase text-[10px] bg-blue-700 px-2 py-0.5 rounded shrink-0 z-10 shadow-xs">
            <Volume2 className="w-3 h-3 text-yellow-300 animate-bounce" />
            <span>Pengumuman:</span>
          </div>

          <div className="overflow-hidden whitespace-nowrap flex-1 relative">
            <div className="inline-block animate-marquee font-medium tracking-wide">
              {features.runningAnnouncement.text}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
