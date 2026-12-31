import React, { useState } from 'react';
import { Lock, User, KeyRound, Eye, EyeOff, ShieldCheck, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { LoginResult } from '../context/PortalContext';
import { OfficialLogos } from './OfficialLogos';

interface ModalLoginAuthorProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function ModalLoginAuthor({ isOpen, onClose, onSuccess }: ModalLoginAuthorProps) {
  const { loginAuthor, completeAuthorMfa, cancelAuthorLogin, brandingConfig, profileData } = usePortal();
  const [mfa, setMfa] = useState<LoginResult['mfa'] | null>(null);
  const [code, setCode] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    if (mfa) cancelAuthorLogin();
    setMfa(null);
    setCode('');
    setPassword('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!mfa && !username.trim()) {
      setErrorMessage('Silakan masukkan email admin.');
      return;
    }
    if (!mfa && !password) {
      setErrorMessage('Silakan masukkan kata sandi.');
      return;
    }

    setIsLoading(true);
    try {
      const result = mfa ? await completeAuthorMfa(mfa.factorId, code) : await loginAuthor(username, password);
      if (result.success) {
        setPassword('');
        setCode('');
        setMfa(null);
        if (onSuccess) onSuccess();
      } else if (result.mfa) {
        setPassword('');
        setMfa(result.mfa);
      } else {
        setErrorMessage(result.message || 'Login gagal.');
      }
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-blue-900/30 animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header with Navy & Gold Styling and Official Logos */}
        <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white p-5 border-b border-yellow-500/40 relative">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-blue-300 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center justify-between pr-8 mb-3">
            <OfficialLogos 
              variant="navbar" 
              customKemenimipasUrl={brandingConfig.logoKemenimipasUrl}
              customPemasyarakatanUrl={brandingConfig.logoPemasyarakatanUrl}
            />
            <span className="bg-yellow-400 text-blue-950 text-[10px] font-black uppercase px-2 py-0.5 rounded tracking-wider shadow-xs">
              Portal Admin
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-yellow-400" />
              <h3 className="font-extrabold text-base uppercase tracking-tight text-white">
                Autentikasi Author & Pemilik
              </h3>
            </div>
            <p className="text-xs text-blue-200 mt-1">
              {profileData.shortName} • {profileData.ministry}
            </p>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-slate-700 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-blue-800 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Login diperlukan untuk mengakses wewenang pengubahan <strong>foto latar & efek 3D</strong>, <strong>logo resmi</strong>, <strong>berita</strong>, <strong>surat integrasi</strong>, dan <strong>keseluruhan data satker</strong>.
            </p>
          </div>

          {errorMessage && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mfa && (
              <div className="space-y-3">
                <p className="text-xs text-slate-700 leading-relaxed">
                  {mfa.mode === 'enroll' ? (
                    <>
                      <strong>Verifikasi dua langkah wajib.</strong> Pindai kode QR di bawah dengan aplikasi autentikator
                      (Google Authenticator, Microsoft Authenticator, atau Authy), lalu masukkan kode 6 digit yang muncul.
                    </>
                  ) : (
                    <>Buka aplikasi autentikator Anda, lalu masukkan kode 6 digit untuk akun ini.</>
                  )}
                </p>
                {mfa.mode === 'enroll' && mfa.qr && (
                  <div className="flex flex-col items-center gap-2">
                    <img src={mfa.qr} alt="Kode QR autentikator" className="w-40 h-40 border border-slate-200 rounded-lg bg-white" />
                    {mfa.secret && (
                      <p className="text-[10px] text-slate-500 text-center break-all">
                        Tidak bisa memindai? Masukkan kunci manual: <span className="font-mono font-bold">{mfa.secret}</span>
                      </p>
                    )}
                  </div>
                )}
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  aria-label="Kode 6 digit"
                  className="w-full text-center tracking-[0.5em] py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-base font-bold focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            <div className={mfa ? 'hidden' : ''}>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Email Admin
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required={!mfa}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="email admin terdaftar"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className={mfa ? 'hidden' : ''}>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required={!mfa}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi..."
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="w-1/3 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="w-2/3 py-2.5 px-4 bg-gradient-to-r from-blue-900 to-blue-950 hover:from-blue-800 hover:to-blue-900 text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="animate-spin text-sm">⏳</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-yellow-400" />
                    <span>{mfa ? 'Verifikasi & Masuk' : 'Masuk Sebagai Author'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer info */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 text-[10px] text-slate-500 text-center">
          Direktorat Jenderal Pemasyarakatan • Kementerian Imigrasi dan Pemasyarakatan RI
        </div>
      </div>
    </div>
  );
}
