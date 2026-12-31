import { useState } from 'react';
import { Check, AlertTriangle, RotateCcw, Save } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { SETTINGS_LIMITS, cleanSiteUrl, sanitizeSettings, validateSettings } from '../features/suratJaminan/settings';
import { SuratSettings, TEMPLATE_DEFAULTS } from '../features/suratJaminan/types';

interface Field {
  key: keyof SuratSettings;
  label: string;
  hint?: string;
  multiline?: boolean;
  numeric?: boolean;
}

const FIELDS: Field[] = [
  { key: 'kepalaNama', label: 'Nama pejabat penandatangan' },
  { key: 'kepalaNip', label: 'NIP pejabat', hint: '18 digit angka.', numeric: true },
  { key: 'jabatan', label: 'Jabatan (baris atas)', hint: 'Contoh: KEPALA atau PLT. KEPALA' },
  { key: 'unit', label: 'Unit (baris bawah)', hint: 'Contoh: LAPAS KELAS II A METRO' },
  { key: 'asalDokumen', label: 'Kalimat asal dokumen (footer, huruf tebal)', multiline: true },
  { key: 'siteUrl', label: 'Alamat website resmi (footer + QR code)', hint: 'Kosongkan untuk memakai alamat situs saat ini. Contoh: https://lapasmetro.go.id' },
  { key: 'alamatKantor', label: 'Alamat kantor (footer, opsional)', hint: 'Kosongkan bila tidak ingin dicetak.', multiline: true },
  { key: 'catatanQr', label: 'Catatan verifikasi (footer, di bawah ID dokumen)', multiline: true },
];

export function SuratIdentitasEditor() {
  const { suratSettings, updateSuratSettings } = usePortal();
  const [form, setForm] = useState<SuratSettings>(suratSettings);
  const [errors, setErrors] = useState<Partial<Record<keyof SuratSettings, string>>>({});
  const [saved, setSaved] = useState(false);

  const set = (k: keyof SuratSettings, v: string) => {
    setForm((f) => ({ ...f, [k]: k === 'kepalaNip' ? v.replace(/\D/g, '') : v }));
    setSaved(false);
  };

  const onSave = () => {
    const e = validateSettings(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    const clean = sanitizeSettings(form);
    updateSuratSettings(clean);
    setForm(clean);
    setSaved(true);
  };

  const site = cleanSiteUrl(form.siteUrl) || (typeof window !== 'undefined' ? window.location.origin : '');
  const siteShown = site.replace(/^https?:\/\//, '');

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-slate-700 leading-relaxed">
        Teks di bawah dicetak pada hasil akhir surat (preview, Word, PDF, dan cetak) untuk semua pengunjung. Perubahan berlaku untuk surat yang dibuat setelah disimpan.
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {FIELDS.map((f) => {
          const limit = (SETTINGS_LIMITS as Record<string, number>)[f.key];
          const wide = f.multiline || f.key === 'siteUrl';
          return (
            <div key={f.key} className={wide ? 'sm:col-span-2' : ''}>
              <label htmlFor={`si-${f.key}`} className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                {f.label}
              </label>
              {f.multiline ? (
                <textarea
                  id={`si-${f.key}`}
                  rows={2}
                  maxLength={limit}
                  value={form[f.key]}
                  onChange={(e) => set(f.key, e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              ) : (
                <input
                  id={`si-${f.key}`}
                  type="text"
                  inputMode={f.numeric ? 'numeric' : undefined}
                  maxLength={limit}
                  value={form[f.key]}
                  onChange={(e) => set(f.key, e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              )}
              {errors[f.key] ? (
                <p className="text-[11px] text-rose-700 mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> {errors[f.key]}
                </p>
              ) : f.hint ? (
                <p className="text-[11px] text-slate-500 mt-1">{f.hint}</p>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-slate-300 rounded-xl p-3" aria-label="Contoh tampilan footer surat">
        <p className="text-[10px] font-bold text-slate-500 uppercase mb-1.5">Contoh footer</p>
        <div className="text-[10px] leading-snug text-slate-800">
          <p className="font-bold">{form.asalDokumen}</p>
          {siteShown && <p>{siteShown}</p>}
          {form.alamatKantor && <p>{form.alamatKantor}</p>}
          <p>ID Dokumen: SJK-2026-XXXXXX | Kode: XXXXXXXX | Dibuat: …</p>
          {form.catatanQr && <p>{form.catatanQr}</p>}
        </div>
        <p className="text-[10px] font-bold text-slate-500 uppercase mt-2 mb-1">Contoh penandatangan</p>
        <div className="text-[11px] text-slate-800 text-center w-48">
          <p>{form.jabatan}</p>
          <p>{form.unit}</p>
          <p className="mt-4 font-bold">{form.kepalaNama}</p>
          <p>NIP. {form.kepalaNip}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={onSave} className="bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer">
          <Save className="w-3.5 h-3.5" /> Simpan identitas surat
        </button>
        <button
          type="button"
          onClick={() => {
            setSaved(false);
            setErrors({});
            setForm({ ...TEMPLATE_DEFAULTS, kepalaNama: form.kepalaNama, kepalaNip: form.kepalaNip, siteUrl: form.siteUrl });
          }}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Kembalikan kalimat bawaan
        </button>
        {saved && (
          <span className="text-emerald-700 text-xs font-bold flex items-center gap-1">
            <Check className="w-4 h-4" /> Tersimpan. Berlaku untuk surat berikutnya.
          </span>
        )}
      </div>
    </div>
  );
}
