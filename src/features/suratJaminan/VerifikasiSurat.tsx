import { useState } from 'react';
import { ShieldCheck, ShieldAlert, X } from 'lucide-react';

const ID_RE = /^(SJK|SPN)-\d{4}-[A-HJ-NP-Z2-9]{6}$/;
const CODE_RE = /^[0-9A-F]{8}$/;

export function readVerifyParams(): { id: string; code: string } | null {
  try {
    const q = new URLSearchParams(window.location.search);
    const id = q.get('verifikasi');
    if (!id) return null;
    return { id: id.toUpperCase(), code: (q.get('k') ?? '').toUpperCase() };
  } catch {
    return null;
  }
}

/** Banner informasi saat QR code pada surat dipindai. Tidak memakai database: hanya memeriksa format ID/kode. */
export function VerifikasiSurat() {
  const [params, setParams] = useState(readVerifyParams);
  if (!params) return null;
  const ok = ID_RE.test(params.id) && CODE_RE.test(params.code);
  const close = () => {
    setParams(null);
    try {
      window.history.replaceState({}, '', window.location.pathname);
    } catch {
      /* abaikan */
    }
  };
  return (
    <div className="fixed inset-0 z-[90] bg-slate-900/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 relative">
        <button type="button" onClick={close} className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 cursor-pointer" aria-label="Tutup">
          <X className="w-5 h-5" />
        </button>
        <div className={`flex items-center gap-2 font-extrabold text-sm uppercase ${ok ? 'text-emerald-700' : 'text-rose-700'}`}>
          {ok ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
          {ok ? 'Dokumen dibuat melalui website ini' : 'Kode verifikasi tidak valid'}
        </div>
        {ok ? (
          <div className="mt-3 text-xs text-slate-700 space-y-2">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 font-mono text-[13px]">
              <div>ID Dokumen: <strong>{params.id}</strong></div>
              <div>Kode: <strong>{params.code}</strong></div>
            </div>
            <p>
              {params.id.startsWith('SPN') ? 'Surat Pernyataan Narapidana' : 'Surat Jaminan Kesanggupan Keluarga'} dengan ID dan kode di atas dibuat melalui Generator Surat Lapas Kelas IIA Metro.
              Cocokkan ID dan kode ini dengan yang tercetak pada bagian bawah surat.
            </p>
            <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2">
              Halaman ini <strong>bukan</strong> pengesahan. Website tidak menyimpan isi surat, sehingga keaslian isi tidak dapat dipastikan di sini.
              Surat baru sah bila bermaterai, ditandatangani penjamin, dan disahkan Kepala Lapas serta Lurah/Kepala Desa. Konfirmasi ke petugas Lapas bila ragu.
            </p>
          </div>
        ) : (
          <p className="mt-3 text-xs text-slate-700">Format ID atau kode pada QR tidak dikenali. Pastikan QR dipindai dari surat asli dan hubungi petugas Lapas bila ada keraguan.</p>
        )}
        <button type="button" onClick={close} className="mt-4 w-full bg-blue-900 hover:bg-blue-800 text-white py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer">
          Tutup
        </button>
      </div>
    </div>
  );
}
