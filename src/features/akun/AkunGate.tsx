import { TautanPrivasi } from '../../components/KebijakanPrivasi';
import { lockMessage, recordFail, recordSuccess } from '../../lib/throttle';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, Loader2, LogOut, ShieldCheck, X } from 'lucide-react';
import '../suratJaminan/generator.css';
import { isSupabaseConfigured, supabase } from './supabaseClient';
import {
  Errors,
  compressKtp,
  friendlyAuthError,
  normalizeProfile,
  validateEmail,
  validateProfile,
  validateRegister,
} from './akunValidation';

export interface AkunProfile {
  user_id: string;
  nama: string;
  nik: string;
  alamat: string;
  telp: string;
  status: 'active' | 'blocked';
}

export interface AkunContext {
  profile: AkunProfile;
  email: string;
  signOut: () => Promise<void>;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  children: (ctx: AkunContext) => ReactNode;
}

type Phase = 'loading' | 'anon' | 'needProfile' | 'blocked' | 'ready' | 'error';
type Mode = 'masuk' | 'daftar' | 'lupa';

/** Menyamarkan NIK pada tampilan: 3201••••••••0001 */
export const maskNik = (nik: string) => (nik.length === 16 ? `${nik.slice(0, 4)}••••••••${nik.slice(12)}` : nik);

export function AkunGate({ isOpen, onClose, children }: Props) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [mode, setMode] = useState<Mode>('masuk');
  const [email, setEmail] = useState('');
  const [userId, setUserId] = useState('');
  const [profile, setProfile] = useState<AkunProfile | null>(null);
  const [fatal, setFatal] = useState('');

  // form masuk / daftar
  const [fEmail, setFEmail] = useState('');
  const [fPass, setFPass] = useState('');
  const [fConfirm, setFConfirm] = useState('');
  // form profil
  const [fNama, setFNama] = useState('');
  const [fNik, setFNik] = useState('');
  const [fAlamat, setFAlamat] = useState('');
  const [fTelp, setFTelp] = useState('');
  const [fConsent, setFConsent] = useState(false);
  const [ktpBlob, setKtpBlob] = useState<Blob | null>(null);
  const [ktpUrl, setKtpUrl] = useState('');

  const [errors, setErrors] = useState<Errors>({});
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (ktpUrl) URL.revokeObjectURL(ktpUrl);
    };
  }, [ktpUrl]);

  const loadProfile = useCallback(async (uid: string) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('profiles')
      .select('user_id,nama,nik,alamat,telp,status')
      .eq('user_id', uid)
      .maybeSingle();
    if (!alive.current) return;
    if (error) {
      setFatal('Gagal memuat data akun. Periksa koneksi lalu coba lagi.');
      setPhase('error');
      return;
    }
    if (!data) {
      setProfile(null);
      setPhase('needProfile');
    } else {
      setProfile(data as AkunProfile);
      setPhase((data as AkunProfile).status === 'blocked' ? 'blocked' : 'ready');
    }
  }, []);

  // Pantau sesi hanya saat generator dibuka
  useEffect(() => {
    if (!isOpen) return;
    if (!supabase) return;
    let cancelled = false;
    setPhase('loading');
    const apply = (session: { user: { id: string; email?: string | null } } | null) => {
      if (cancelled) return;
      if (!session) {
        setUserId('');
        setEmail('');
        setProfile(null);
        setPhase('anon');
        return;
      }
      setUserId(session.user.id);
      setEmail(session.user.email ?? '');
      void loadProfile(session.user.id);
    };
    supabase.auth.getSession().then(({ data }) => apply(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      // tunda agar tidak memanggil Supabase di dalam callback auth
      setTimeout(() => apply(session), 0);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [isOpen, loadProfile]);

  // Bersihkan isian saat ditutup
  useEffect(() => {
    if (isOpen) return;
    setFPass('');
    setFConfirm('');
    setErrors({});
    setMsg(null);
  }, [isOpen]);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
  }, []);

  if (!isOpen) return null;

  const shell = (title: string, body: ReactNode, showOut = false) => (
    <div className="sjg-overlay" role="dialog" aria-modal="true" aria-label="Akun Generator Surat">
      <div className="sjg-shell" style={{ maxWidth: 560, maxHeight: '100%', margin: 'auto' }}>
        <header className="sjg-head">
          <div className="sjg-title">
            <FileText size={20} />
            <div>
              <h2>{title}</h2>
              <p>Generator Surat · Lapas Kelas IIA Metro</p>
            </div>
          </div>
          <div className="sjg-head-actions">
            {showOut && (
              <button type="button" className="sjg-icon-btn" onClick={() => void signOut()} title="Keluar dari akun">
                <LogOut size={18} />
              </button>
            )}
            <button type="button" className="sjg-icon-btn" onClick={onClose} title="Tutup">
              <X size={18} />
            </button>
          </div>
        </header>
        <div className="sjg-body">{body}</div>
      </div>
    </div>
  );

  const notice = msg && (
    <p
      role="status"
      className={msg.kind === 'ok' ? 'sjg-doc-id' : 'sjg-warn'}
      style={{ display: 'block', margin: '0 0 12px' }}
    >
      {msg.text}
    </p>
  );

  const fieldErr = (k: string) => (errors[k] ? <p className="sjg-err">{errors[k]}</p> : null);

  // ---- Layanan akun belum dikonfigurasi: generator tetap terkunci ----
  if (!isSupabaseConfigured || !supabase) {
    return shell(
      'Layanan akun belum aktif',
      <div className="sjg-warn">
        <AlertTriangle size={18} />
        <div>
          Pendaftaran akun belum dikonfigurasi pada website ini, sehingga generator surat belum dapat dibuka. Administrator perlu mengisi
          <code> VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> (lihat README).
        </div>
      </div>
    );
  }
  const sb = supabase;

  if (phase === 'ready' && profile) {
    return <>{children({ profile, email, signOut })}</>;
  }

  if (phase === 'loading') {
    return shell(
      'Memeriksa akun…',
      <p style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Loader2 size={18} className="animate-spin" /> Mohon tunggu.
      </p>
    );
  }

  if (phase === 'error') {
    return shell(
      'Terjadi kesalahan',
      <>
        <div className="sjg-warn">
          <AlertTriangle size={18} />
          <div>{fatal}</div>
        </div>
        <button type="button" className="sjg-btn primary" onClick={() => userId && void loadProfile(userId)}>
          Coba lagi
        </button>{' '}
        <button type="button" className="sjg-btn" onClick={() => void signOut()}>
          Keluar
        </button>
      </>
    );
  }

  if (phase === 'blocked') {
    return shell(
      'Akun dinonaktifkan',
      <div className="sjg-warn">
        <AlertTriangle size={18} />
        <div>
          Akun {email} dinonaktifkan oleh pengelola. Hubungi Lapas Kelas IIA Metro bila Anda merasa ini keliru.
        </div>
      </div>,
      true
    );
  }

  // ---- Masuk / daftar / lupa sandi ----
  if (phase === 'anon') {
    const submitAuth = async () => {
      if (busy) return;
      setMsg(null);
      if (mode === 'lupa') {
        const e = validateEmail(fEmail);
        setErrors(e ? { email: e } : {});
        if (e) return;
        setBusy(true);
        const { error } = await sb.auth.resetPasswordForEmail(fEmail.trim(), { redirectTo: window.location.origin });
        setBusy(false);
        if (error) setMsg({ kind: 'err', text: friendlyAuthError(error.message) });
        else setMsg({ kind: 'ok', text: 'Jika email terdaftar, tautan untuk mengatur ulang kata sandi sudah dikirim. Periksa kotak masuk dan folder spam.' });
        return;
      }
      if (mode === 'daftar') {
        const e = validateRegister(fEmail, fPass, fConfirm);
        setErrors(e);
        if (Object.keys(e).length) return;
        setBusy(true);
        const { data, error } = await sb.auth.signUp({
          email: fEmail.trim(),
          password: fPass,
          options: { emailRedirectTo: window.location.origin },
        });
        setBusy(false);
        if (error) {
          setMsg({ kind: 'err', text: friendlyAuthError(error.message) });
          return;
        }
        if (!data.session) {
          setMsg({ kind: 'ok', text: 'Pendaftaran berhasil. Kami mengirim email verifikasi: klik tautan di dalamnya, lalu kembali ke halaman ini dan masuk.' });
          setMode('masuk');
          setFPass('');
          setFConfirm('');
        }
        return;
      }
      const e: Errors = {};
      const em = validateEmail(fEmail);
      if (em) e.email = em;
      if (!fPass) e.password = 'Kata sandi wajib diisi.';
      setErrors(e);
      if (Object.keys(e).length) return;
      const lock = lockMessage('akun');
      if (lock) {
        setMsg({ kind: 'err', text: lock });
        return;
      }
      setBusy(true);
      const { error } = await sb.auth.signInWithPassword({ email: fEmail.trim(), password: fPass });
      setBusy(false);
      if (error) {
        recordFail('akun');
        setMsg({ kind: 'err', text: friendlyAuthError(error.message) });
      } else {
        recordSuccess('akun');
        setFPass('');
      }
    };

    const switchMode = (m: Mode) => {
      setMode(m);
      setErrors({});
      setMsg(null);
    };

    return shell(
      mode === 'daftar' ? 'Daftar akun' : mode === 'lupa' ? 'Atur ulang kata sandi' : 'Masuk untuk membuat surat',
      <div onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT' && void submitAuth()}>
        {mode === 'masuk' && (
          <p className="sjg-hint" style={{ margin: '0 0 14px' }}>
            Generator surat hanya dapat digunakan oleh pengguna terdaftar. Halaman lain website tetap terbuka untuk umum.
          </p>
        )}
        {notice}
        <div className="sjg-grid">
          <div className="sjg-field sjg-span">
            <label htmlFor="akn-email">Email</label>
            <input id="akn-email" type="email" autoComplete="email" className={`sjg-input${errors.email ? ' is-error' : ''}`} value={fEmail} onChange={(e) => setFEmail(e.target.value)} />
            {fieldErr('email')}
          </div>
          {mode !== 'lupa' && (
            <div className="sjg-field sjg-span">
              <label htmlFor="akn-pass">Kata sandi</label>
              <input id="akn-pass" type="password" autoComplete={mode === 'daftar' ? 'new-password' : 'current-password'} className={`sjg-input${errors.password ? ' is-error' : ''}`} value={fPass} onChange={(e) => setFPass(e.target.value)} />
              {fieldErr('password')}
              {mode === 'daftar' && !errors.password && <p className="sjg-hint">Minimal 8 karakter, memuat huruf dan angka.</p>}
            </div>
          )}
          {mode === 'daftar' && (
            <div className="sjg-field sjg-span">
              <label htmlFor="akn-confirm">Ulangi kata sandi</label>
              <input id="akn-confirm" type="password" autoComplete="new-password" className={`sjg-input${errors.confirm ? ' is-error' : ''}`} value={fConfirm} onChange={(e) => setFConfirm(e.target.value)} />
              {fieldErr('confirm')}
            </div>
          )}
        </div>
        <div className="sjg-actions" style={{ marginTop: 16 }}>
          <button type="button" className="sjg-btn primary" disabled={busy} onClick={() => void submitAuth()}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            {mode === 'daftar' ? 'Daftar' : mode === 'lupa' ? 'Kirim tautan' : 'Masuk'}
          </button>
        </div>
        <p className="sjg-hint" style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {mode !== 'masuk' && <button type="button" className="sjg-btn ghost" onClick={() => switchMode('masuk')}>Sudah punya akun? Masuk</button>}
          {mode !== 'daftar' && <button type="button" className="sjg-btn ghost" onClick={() => switchMode('daftar')}>Belum punya akun? Daftar</button>}
          {mode === 'masuk' && <button type="button" className="sjg-btn ghost" onClick={() => switchMode('lupa')}>Lupa kata sandi</button>}
        </p>
      </div>
    );
  }

  // ---- Lengkapi data diri + KTP ----
  const pickKtp = async (file: File | undefined) => {
    if (!file) return;
    setMsg(null);
    try {
      const blob = await compressKtp(file);
      setKtpBlob(blob);
      setKtpUrl(URL.createObjectURL(blob));
      setErrors((e) => ({ ...e, ktp: '' }));
    } catch (e) {
      setKtpBlob(null);
      setKtpUrl('');
      setErrors((x) => ({ ...x, ktp: e instanceof Error ? e.message : 'Foto tidak dapat diproses.' }));
    }
  };

  const saveProfile = async () => {
    if (busy) return;
    setMsg(null);
    const input = { nama: fNama, nik: fNik, alamat: fAlamat, telp: fTelp, consent: fConsent, hasKtp: !!ktpBlob };
    const e = validateProfile(input);
    setErrors(e);
    if (Object.keys(e).length || !ktpBlob) return;
    const v = normalizeProfile(input);
    setBusy(true);
    try {
      const path = `${userId}/ktp.jpg`;
      const up = await sb.storage.from('ktp').upload(path, ktpBlob, { contentType: 'image/jpeg', upsert: true });
      if (up.error) throw new Error('Foto KTP gagal diunggah. Coba lagi.');
      const ins = await sb.from('profiles').insert({ user_id: userId, ...v, ktp_path: path });
      if (ins.error) {
        if (ins.error.code === '23505') throw new Error('NIK ini sudah terdaftar pada akun lain.');
        throw new Error('Data gagal disimpan. Periksa isian lalu coba lagi.');
      }
      await loadProfile(userId);
    } catch (err) {
      setMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Terjadi kesalahan.' });
    } finally {
      if (alive.current) setBusy(false);
    }
  };

  return shell(
    'Lengkapi data diri',
    <div>
      <p className="sjg-hint" style={{ margin: '0 0 14px' }}>
        Akun <strong>{email}</strong> sudah aktif. Lengkapi data diri sesuai KTP untuk membuka generator surat. Data hanya dilihat pengelola.
      </p>
      {notice}
      <div className="sjg-grid">
        <div className="sjg-field sjg-span">
          <label htmlFor="akn-nama">Nama lengkap (sesuai KTP)</label>
          <input id="akn-nama" className={`sjg-input${errors.nama ? ' is-error' : ''}`} value={fNama} onChange={(e) => setFNama(e.target.value)} autoComplete="name" />
          {fieldErr('nama')}
        </div>
        <div className="sjg-field">
          <label htmlFor="akn-nik">NIK (16 digit)</label>
          <input id="akn-nik" inputMode="numeric" maxLength={16} className={`sjg-input${errors.nik ? ' is-error' : ''}`} value={fNik} onChange={(e) => setFNik(e.target.value.replace(/\D/g, ''))} />
          {fieldErr('nik')}
        </div>
        <div className="sjg-field">
          <label htmlFor="akn-telp">No. HP / WhatsApp</label>
          <input id="akn-telp" inputMode="tel" className={`sjg-input${errors.telp ? ' is-error' : ''}`} value={fTelp} onChange={(e) => setFTelp(e.target.value)} autoComplete="tel" />
          {fieldErr('telp')}
        </div>
        <div className="sjg-field sjg-span">
          <label htmlFor="akn-alamat">Alamat lengkap</label>
          <textarea id="akn-alamat" rows={3} className={`sjg-input${errors.alamat ? ' is-error' : ''}`} value={fAlamat} onChange={(e) => setFAlamat(e.target.value)} />
          {fieldErr('alamat')}
        </div>
        <div className="sjg-field sjg-span">
          <label htmlFor="akn-ktp">Foto KTP</label>
          <input id="akn-ktp" type="file" accept="image/*" className={`sjg-input${errors.ktp ? ' is-error' : ''}`} onChange={(e) => void pickKtp(e.target.files?.[0])} />
          {fieldErr('ktp')}
          <p className="sjg-hint">Foto jelas, seluruh KTP terlihat. Otomatis dikecilkan di perangkat Anda sebelum diunggah.</p>
          {ktpUrl && <img src={ktpUrl} alt="Pratinjau foto KTP" style={{ marginTop: 8, maxWidth: '100%', maxHeight: 180, borderRadius: 8, border: '1px solid #cbd5e1' }} />}
        </div>
      </div>
      <label className="sjg-check">
        <input type="checkbox" checked={fConsent} onChange={(e) => setFConsent(e.target.checked)} />
        <span>
          Saya menyetujui Lapas Kelas IIA Metro memproses data diri dan foto KTP saya hanya untuk verifikasi pengguna layanan generator surat, sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Baca <TautanPrivasi />.
        </span>
      </label>
      {fieldErr('consent')}
      <div className="sjg-actions" style={{ marginTop: 16 }}>
        <button type="button" className="sjg-btn primary" disabled={busy} onClick={() => void saveProfile()}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />} Simpan dan lanjut
        </button>
        <button type="button" className="sjg-btn" onClick={() => void signOut()}>
          <LogOut size={16} /> Keluar
        </button>
      </div>
      <p className="sjg-hint" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <ShieldCheck size={14} /> Foto KTP disimpan di penyimpanan privat, tidak muncul di halaman publik maupun pada surat.
      </p>
    </div>,
    true
  );
}
