import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { 
  NewsArticle, 
  IntegrationDocument, 
  WebsiteFeatureConfig, 
  VisitBooking, 
  ComplaintReport,
  LapasProfileType,
  BrandingConfig,
  AuthorUser
} from '../types';
import { 
  NEWS_DATA, 
  INITIAL_INTEGRATION_DOCUMENTS, 
  DEFAULT_FEATURE_CONFIG, 
  INITIAL_BOOKINGS, 
  INITIAL_COMPLAINTS,
  LAPAS_PROFILE,
  DEFAULT_BRANDING_CONFIG,
  DEFAULT_AUTHOR_USER
} from '../data/portalData';
import { safeImageUrl } from '../utils/safeUrl';
import { lockMessage, recordFail, recordSuccess } from '../lib/throttle';
import { sanitizeSettings } from '../features/suratJaminan/settings';
import { TEMPLATE_DEFAULTS, SuratSettings } from '../features/suratJaminan/types';
import { supabase } from '../features/akun/supabaseClient';
import { friendlyAuthError, validatePassword } from '../features/akun/akunValidation';
import {
  SectionKey,
  SECTION_KEYS,
  hasRemote,
  errMsg,
  fetchSections,
  saveSection,
  externalizeImages,
  checkIsAdmin,
  submitComplaintRemote,
  trackComplaintRemote,
  adminListComplaints,
  adminUpdateComplaint,
  submitBookingRemote,
  adminListBookings,
  adminUpdateBooking
} from '../lib/cms';

export type SyncStatus = { state: 'idle' | 'saving' | 'saved' | 'error'; message?: string };

export type LoginResult = {
  success: boolean;
  message?: string;
  /** Langkah verifikasi dua langkah (TOTP) yang masih diperlukan. */
  mfa?: { mode: 'verify' | 'enroll'; factorId: string; qr?: string; secret?: string };
};

interface PortalContextType {
  // Author Authentication & Session
  isAuthorAuthenticated: boolean;
  authorUser: AuthorUser | null;
  loginAuthor: (email: string, pass: string) => Promise<LoginResult>;
  completeAuthorMfa: (factorId: string, code: string) => Promise<LoginResult>;
  cancelAuthorLogin: () => void;
  logoutAuthor: () => void;
  changeAuthorPassword: (oldPass: string, newPass: string) => Promise<{ success: boolean; message?: string }>;
  /** status penyimpanan perubahan ke Supabase (hanya relevan untuk admin) */
  syncStatus: SyncStatus;
  /** true bila data website disimpan di Supabase */
  remoteEnabled: boolean;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;
  openAdminOrLogin: () => void;

  // Profile Data (Editable by Author)
  profileData: LapasProfileType;
  updateProfileData: (data: Partial<LapasProfileType>) => void;

  // Branding & 3D Background Config (Editable by Author)
  brandingConfig: BrandingConfig;
  updateBrandingConfig: (data: Partial<BrandingConfig>) => void;

  // News
  newsList: NewsArticle[];
  addNews: (news: Omit<NewsArticle, 'id'>) => void;
  updateNews: (id: string, updated: Partial<NewsArticle>) => void;
  deleteNews: (id: string) => void;

  // Documents
  documents: IntegrationDocument[];
  addDocument: (doc: Omit<IntegrationDocument, 'id' | 'downloadCount' | 'lastUpdated'>) => void;
  deleteDocument: (id: string) => void;
  recordDownload: (id: string) => void;

  // Features & Configuration
  features: WebsiteFeatureConfig;
  updateFeatures: (newFeatures: Partial<WebsiteFeatureConfig>) => void;
  suratSettings: SuratSettings;
  updateSuratSettings: (s: SuratSettings) => void;
  resetToDefaults: () => void;

  // Bookings
  bookings: VisitBooking[];
  addBooking: (booking: VisitBooking) => void;
  updateBookingStatus: (id: string, status: VisitBooking['status']) => void;

  // Complaints
  complaints: ComplaintReport[];
  addComplaint: (complaint: ComplaintReport) => void;
  /** kirim pengaduan (ke Supabase bila aktif) */
  submitComplaint: (complaint: ComplaintReport) => Promise<{ ok: boolean; message?: string }>;
  /** lacak pengaduan berdasar kode tiket */
  trackComplaint: (code: string) => Promise<ComplaintReport | null>;
  respondComplaint: (id: string, response: string, newStatus?: ComplaintReport['status']) => void;

  // Admin Modal
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
}

const PortalContext = createContext<PortalContextType | undefined>(undefined);

const cleanBranding = <T extends Partial<BrandingConfig>>(b: T): T => {
  const o: Record<string, unknown> = { ...b };
  (['heroBackgroundUrl', 'logoKemenimipasUrl', 'logoPemasyarakatanUrl', 'profilePhotoUrl'] as const).forEach((k) => {
    if (k in o) o[k] = safeImageUrl(o[k]);
  });
  return o as T;
};
const cleanNews = <T extends Partial<NewsArticle>>(n: T): T => ('imageUrl' in n ? { ...n, imageUrl: safeImageUrl(n.imageUrl) } : n);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Author Authentication: login memakai akun Supabase yang terdaftar di tabel `admins`
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [lastLogin, setLastLogin] = useState<string>('');
  const isAuthorAuthenticated = adminEmail !== null;
  const authorUser: AuthorUser | null = adminEmail
    ? { ...DEFAULT_AUTHOR_USER, username: adminEmail, email: adminEmail, lastLogin }
    : null;

  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);

  // 2. Profile Data (Lapas Satker details)
  const [profileData, setProfileData] = useState<LapasProfileType>(() => {
    try {
      const saved = localStorage.getItem('lapas_metro_profile');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return LAPAS_PROFILE;
  });

  // 3. Branding & 3D Background Config
  const [brandingConfig, setBrandingConfig] = useState<BrandingConfig>(() => {
    try {
      const saved = localStorage.getItem('lapas_metro_branding');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_BRANDING_CONFIG;
  });

  // 4. News state
  const [newsList, setNewsList] = useState<NewsArticle[]>(() => {
    try {
      const saved = localStorage.getItem('lapas_metro_news');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return NEWS_DATA;
  });

  // 5. Integration Documents state
  const [documents, setDocuments] = useState<IntegrationDocument[]>(() => {
    try {
      const saved = localStorage.getItem('lapas_metro_docs');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_INTEGRATION_DOCUMENTS;
  });

  const [suratSettings, setSuratSettings] = useState<SuratSettings>(() => {
    try {
      const saved = localStorage.getItem('lapas_metro_surat');
      if (saved) return sanitizeSettings(JSON.parse(saved));
    } catch {
      // ignore
    }
    return { ...TEMPLATE_DEFAULTS };
  });

  // 6. Features & Settings state
  const [features, setFeatures] = useState<WebsiteFeatureConfig>(() => {
    try {
      const saved = localStorage.getItem('lapas_metro_features');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Migrasi v2: kunjungan Senin-Jumat 09.00-11.00, tanpa pendaftaran online
        if (localStorage.getItem('lapas_metro_visit_v2') !== 'done') {
          localStorage.setItem('lapas_metro_visit_v2', 'done');
          return {
            ...parsed,
            onlineBookingEnabled: false,
            visitHoursSettings: DEFAULT_FEATURE_CONFIG.visitHoursSettings,
            runningAnnouncement: DEFAULT_FEATURE_CONFIG.runningAnnouncement,
          };
        }
        return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_FEATURE_CONFIG;
  });

  // 7. Bookings
  const [bookings, setBookings] = useState<VisitBooking[]>(() => {
    if (hasRemote) return [];
    try {
      const saved = localStorage.getItem('lapas_metro_bookings');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_BOOKINGS;
  });

  // 8. Complaints
  const [complaints, setComplaints] = useState<ComplaintReport[]>(() => {
    if (hasRemote) return [];
    try {
      const saved = localStorage.getItem('lapas_metro_complaints');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_COMPLAINTS;
  });

  // Salinan lokal (cache) agar halaman cepat tampil. Data pribadi (pengaduan/kunjungan) tidak disimpan lokal bila Supabase aktif.
  useEffect(() => {
    try {
      localStorage.setItem('lapas_metro_profile', JSON.stringify(profileData));
      localStorage.setItem('lapas_metro_branding', JSON.stringify(brandingConfig));
      localStorage.setItem('lapas_metro_news', JSON.stringify(newsList));
      localStorage.setItem('lapas_metro_docs', JSON.stringify(documents));
      localStorage.setItem('lapas_metro_features', JSON.stringify(features));
      localStorage.setItem('lapas_metro_surat', JSON.stringify(suratSettings));
      if (!hasRemote) {
        localStorage.setItem('lapas_metro_bookings', JSON.stringify(bookings));
        localStorage.setItem('lapas_metro_complaints', JSON.stringify(complaints));
      }
    } catch {
      // ignore
    }
  }, [profileData, brandingConfig, newsList, documents, features, suratSettings, bookings, complaints]);

  // ---- Sinkronisasi dengan Supabase ----
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({ state: 'idle' });
  const touched = useRef<Partial<Record<SectionKey, boolean>>>({});
  const timers = useRef<Partial<Record<SectionKey, number>>>({});
  const remoteKeys = useRef<Set<SectionKey>>(new Set());
  const lastComplaintAt = useRef(0);
  const adminRef = useRef<string | null>(null);
  const [remoteLoaded, setRemoteLoaded] = useState(false);
  const latest = useRef<Record<SectionKey, unknown>>({ profile: profileData, branding: brandingConfig, news: newsList, documents, features, surat: suratSettings });
  latest.current = { profile: profileData, branding: brandingConfig, news: newsList, documents, features, surat: suratSettings };
  adminRef.current = adminEmail;

  const applySection = useCallback((key: SectionKey, value: unknown) => {
    switch (key) {
      case 'profile': {
        const v = value as Partial<LapasProfileType>;
        setProfileData({ ...LAPAS_PROFILE, ...v, statsSDP: { ...LAPAS_PROFILE.statsSDP, ...(v.statsSDP ?? {}) } });
        break;
      }
      case 'branding':
        setBrandingConfig(cleanBranding({ ...DEFAULT_BRANDING_CONFIG, ...(value as Partial<BrandingConfig>) }));
        break;
      case 'news':
        if (Array.isArray(value)) setNewsList((value as NewsArticle[]).map((n) => cleanNews(n)));
        break;
      case 'surat':
        setSuratSettings(sanitizeSettings(value));
        break;
      case 'documents':
        if (Array.isArray(value)) setDocuments(value as IntegrationDocument[]);
        break;
      case 'features': {
        const v = value as Partial<WebsiteFeatureConfig>;
        setFeatures({
          ...DEFAULT_FEATURE_CONFIG,
          ...v,
          visitHoursSettings: { ...DEFAULT_FEATURE_CONFIG.visitHoursSettings, ...(v.visitHoursSettings ?? {}) },
          runningAnnouncement: { ...DEFAULT_FEATURE_CONFIG.runningAnnouncement, ...(v.runningAnnouncement ?? {}) },
          emergencyAlert: { ...DEFAULT_FEATURE_CONFIG.emergencyAlert, ...(v.emergencyAlert ?? {}) }
        });
        break;
      }
    }
  }, []);

  const pending = () => Object.values(touched.current).some(Boolean);

  const loadRemote = useCallback(async () => {
    if (!hasRemote || pending()) return;
    try {
      const data = await fetchSections();
      if (pending()) return; // admin sedang mengedit: jangan timpa
      const keys = new Set<SectionKey>();
      (Object.keys(data) as SectionKey[]).forEach((k) => {
        keys.add(k);
        applySection(k, data[k]);
      });
      remoteKeys.current = keys;
    } catch {
      // gagal memuat: tetap memakai cache/data bawaan
    } finally {
      setRemoteLoaded(true);
    }
  }, [applySection]);

  useEffect(() => {
    if (!hasRemote) return;
    void loadRemote();
    const onVisible = () => {
      if (document.visibilityState === 'visible') void loadRemote();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [loadRemote]);

  const flush = useCallback(async (key: SectionKey) => {
    if (!hasRemote || !adminRef.current) return;
    setSyncStatus({ state: 'saving' });
    try {
      const before = latest.current[key];
      const beforeJson = JSON.stringify(before);
      const uploaded = await externalizeImages(before, key);
      // jika ada gambar yang baru diunggah dan data belum berubah selama proses, ganti data URL dengan URL publik
      if (uploaded !== before && JSON.stringify(latest.current[key]) === beforeJson) {
        applySection(key, uploaded);
        latest.current = { ...latest.current, [key]: uploaded };
      }
      await saveSection(key, uploaded);
      if (JSON.stringify(latest.current[key]) === JSON.stringify(uploaded) || JSON.stringify(latest.current[key]) === beforeJson) {
        touched.current[key] = false;
      }
      remoteKeys.current.add(key);
      setSyncStatus({ state: 'saved', message: 'Tersimpan di Supabase. Pengunjung melihat versi terbaru setelah memuat ulang halaman.' });
    } catch (e) {
      setSyncStatus({ state: 'error', message: errMsg(e, 'Perubahan belum tersimpan di server.') });
    }
  }, [applySection]);

  const schedule = useCallback((key: SectionKey) => {
    if (!hasRemote) return;
    touched.current[key] = true;
    window.clearTimeout(timers.current[key]);
    timers.current[key] = window.setTimeout(() => void flush(key), 700);
  }, [flush]);

  // Sesi login: dengarkan Supabase, cek apakah akun termasuk admin
  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    const evaluate = async (hasSession: boolean, email: string | null | undefined) => {
      if (!hasSession) {
        if (!cancelled) setAdminEmail(null);
        return;
      }
      const aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal.data?.currentLevel !== 'aal2') {
        if (!cancelled) setAdminEmail(null);
        return;
      }
      const ok = await checkIsAdmin();
      if (!cancelled) setAdminEmail(ok ? email ?? '' : null);
    };
    supabase.auth.getSession().then(({ data }) => evaluate(!!data.session, data.session?.user.email));
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      setTimeout(() => void evaluate(!!session, session?.user.email), 0);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Saat admin aktif: tutup panel bila keluar, muat pengaduan & kunjungan, dan isi data awal yang belum ada di server
  useEffect(() => {
    if (!hasRemote) return;
    if (!adminEmail) {
      setComplaints([]);
      setBookings([]);
      setIsAdminOpen(false);
      return;
    }
    adminListComplaints().then(setComplaints).catch(() => undefined);
    adminListBookings().then(setBookings).catch(() => undefined);
  }, [adminEmail]);

  useEffect(() => {
    if (!hasRemote || !adminEmail || !remoteLoaded) return;
    SECTION_KEYS.filter((k) => !remoteKeys.current.has(k)).forEach((k) => schedule(k));
  }, [adminEmail, remoteLoaded, schedule]);

  // Author Authentication Methods
  const finishAdminLogin = (email: string): LoginResult => {
    recordSuccess('admin');
    setLastLogin(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB');
    setAdminEmail(email.trim());
    setIsLoginModalOpen(false);
    setIsAdminOpen(true);
    return { success: true };
  };

  const loginAuthor = async (email: string, pass: string): Promise<LoginResult> => {
    if (!supabase) {
      return { success: false, message: 'Layanan login belum dikonfigurasi (Supabase). Hubungi pengelola teknis.' };
    }
    const lock = lockMessage('admin');
    if (lock) return { success: false, message: lock };
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
    if (error) {
      recordFail('admin');
      return { success: false, message: friendlyAuthError(error.message) };
    }
    const aal = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    const factors = await supabase.auth.mfa.listFactors();
    const verified = factors.data?.totp?.find((f) => f.status === 'verified');
    if (aal.data?.currentLevel === 'aal2') {
      if (await checkIsAdmin()) return finishAdminLogin(email);
    } else if (verified) {
      return { success: false, mfa: { mode: 'verify', factorId: verified.id } };
    } else if (await checkIsAdmin()) {
      for (const f of factors.data?.all ?? []) {
        if (f.factor_type === 'totp' && f.status !== 'verified') await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const enr = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Admin ' + Date.now() });
      if (enr.error || !enr.data) {
        await supabase.auth.signOut();
        return { success: false, message: 'Gagal menyiapkan verifikasi dua langkah. Coba lagi.' };
      }
      return {
        success: false,
        mfa: { mode: 'enroll', factorId: enr.data.id, qr: enr.data.totp.qr_code, secret: enr.data.totp.secret },
      };
    }
    await supabase.auth.signOut();
    return { success: false, message: 'Akun ini bukan admin website. Hubungi pengelola untuk didaftarkan.' };
  };

  const completeAuthorMfa = async (factorId: string, code: string): Promise<LoginResult> => {
    if (!supabase) return { success: false, message: 'Layanan login belum dikonfigurasi.' };
    const lock = lockMessage('admin');
    if (lock) return { success: false, message: lock };
    const clean = code.replace(/\D/g, '');
    if (clean.length !== 6) return { success: false, message: 'Masukkan 6 digit kode dari aplikasi autentikator.' };
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: clean });
    if (error) {
      recordFail('admin');
      return { success: false, message: 'Kode tidak sesuai atau sudah kedaluwarsa. Coba kode terbaru.' };
    }
    const { data } = await supabase.auth.getSession();
    if (!(await checkIsAdmin())) {
      await supabase.auth.signOut();
      return { success: false, message: 'Akun ini bukan admin website. Hubungi pengelola untuk didaftarkan.' };
    }
    return finishAdminLogin(data.session?.user.email ?? '');
  };

  const cancelAuthorLogin = () => {
    if (supabase && !adminRef.current) void supabase.auth.signOut();
  };

  // Keluar otomatis bila admin tidak aktif 30 menit
  useEffect(() => {
    if (!adminEmail) return;
    const LIMIT = 30 * 60_000;
    let last = Date.now();
    const touch = () => {
      last = Date.now();
    };
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
    evs.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    const t = window.setInterval(() => {
      if (Date.now() - last > LIMIT) {
        setAdminEmail(null);
        setIsAdminOpen(false);
        if (supabase) void supabase.auth.signOut();
      }
    }, 30_000);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, touch));
      window.clearInterval(t);
    };
  }, [adminEmail]);

  const logoutAuthor = () => {
    setAdminEmail(null);
    setIsAdminOpen(false);
    if (supabase) void supabase.auth.signOut();
  };

  const changeAuthorPassword = async (oldPass: string, newPass: string) => {
    if (!supabase || !adminEmail) return { success: false, message: 'Anda belum login.' };
    const weak = validatePassword(newPass);
    if (weak) return { success: false, message: weak };
    const check = await supabase.auth.signInWithPassword({ email: adminEmail, password: oldPass });
    if (check.error) return { success: false, message: 'Kata sandi lama tidak sesuai.' };
    const { error } = await supabase.auth.updateUser({ password: newPass });
    if (error) return { success: false, message: friendlyAuthError(error.message) };
    return { success: true };
  };

  const openAdminOrLogin = () => {
    if (isAuthorAuthenticated) {
      setIsAdminOpen(true);
    } else {
      setIsLoginModalOpen(true);
    }
  };

  // Profile & Branding Actions
  const updateProfileData = (data: Partial<LapasProfileType>) => {
    setProfileData((prev) => ({
      ...prev,
      ...data,
      statsSDP: data.statsSDP ? { ...prev.statsSDP, ...data.statsSDP } : prev.statsSDP
    }));
    schedule('profile');
  };

  const updateBrandingConfig = (data: Partial<BrandingConfig>) => {
    setBrandingConfig((prev) => ({
      ...prev,
      ...cleanBranding(data)
    }));
    schedule('branding');
  };

  // News Actions
  const addNews = (newsData: Omit<NewsArticle, 'id'>) => {
    const newArticle: NewsArticle = {
      id: `berita-${Date.now()}`,
      ...cleanNews(newsData)
    };
    setNewsList((prev) => [newArticle, ...prev]);
    schedule('news');
  };

  const updateNews = (id: string, updated: Partial<NewsArticle>) => {
    setNewsList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...cleanNews(updated) } : item))
    );
    schedule('news');
  };

  const deleteNews = (id: string) => {
    setNewsList((prev) => prev.filter((item) => item.id !== id));
    schedule('news');
  };

  // Document Actions
  const addDocument = (docData: Omit<IntegrationDocument, 'id' | 'downloadCount' | 'lastUpdated'>) => {
    const newDoc: IntegrationDocument = {
      id: `DOC-${Date.now().toString().slice(-4)}`,
      ...docData,
      downloadCount: 0,
      lastUpdated: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    };
    setDocuments((prev) => [newDoc, ...prev]);
    schedule('documents');
  };

  const deleteDocument = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
    schedule('documents');
  };

  const recordDownload = (id: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === id ? { ...doc, downloadCount: doc.downloadCount + 1 } : doc
      )
    );
  };

  // Feature Actions
  const updateFeatures = (newFeatures: Partial<WebsiteFeatureConfig>) => {
    setFeatures((prev) => ({
      ...prev,
      ...newFeatures
    }));
    schedule('features');
  };

  const updateSuratSettings = (next: SuratSettings) => {
    setSuratSettings(sanitizeSettings(next));
    schedule('surat');
  };

  const resetToDefaults = () => {
    setSuratSettings({ ...TEMPLATE_DEFAULTS });
    setNewsList(NEWS_DATA);
    setDocuments(INITIAL_INTEGRATION_DOCUMENTS);
    setFeatures(DEFAULT_FEATURE_CONFIG);
    if (!hasRemote) {
      setBookings(INITIAL_BOOKINGS);
      setComplaints(INITIAL_COMPLAINTS);
    }
    setProfileData(LAPAS_PROFILE);
    setBrandingConfig(DEFAULT_BRANDING_CONFIG);
    try {
      localStorage.clear();
    } catch {
      // ignore
    }
    SECTION_KEYS.forEach((k) => schedule(k));
  };

  // Booking Actions
  const addBooking = (booking: VisitBooking) => {
    setBookings((prev) => [booking, ...prev]);
    if (hasRemote) void submitBookingRemote(booking).catch(() => undefined);
  };

  const updateBookingStatus = (id: string, status: VisitBooking['status']) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );
    if (hasRemote) {
      adminUpdateBooking(id, status).catch((e) =>
        setSyncStatus({ state: 'error', message: errMsg(e, 'Status kunjungan belum tersimpan di server.') })
      );
    }
  };

  // Complaint Actions
  const addComplaint = (complaint: ComplaintReport) => {
    setComplaints((prev) => [complaint, ...prev]);
  };

  const submitComplaint = async (complaint: ComplaintReport): Promise<{ ok: boolean; message?: string }> => {
    if (!hasRemote) {
      addComplaint(complaint);
      return { ok: true };
    }
    const waitMs = 30_000 - (Date.now() - lastComplaintAt.current);
    if (waitMs > 0) return { ok: false, message: `Mohon tunggu ${Math.ceil(waitMs / 1000)} detik sebelum mengirim laporan lagi.` };
    try {
      await submitComplaintRemote(complaint);
      lastComplaintAt.current = Date.now();
      return { ok: true };
    } catch (e) {
      return { ok: false, message: errMsg(e, 'Laporan gagal dikirim. Periksa koneksi lalu coba lagi.') };
    }
  };

  const trackComplaint = async (code: string): Promise<ComplaintReport | null> => {
    const clean = code.trim();
    if (!hasRemote) {
      return complaints.find((c) => c.ticketCode.toLowerCase() === clean.toLowerCase()) ?? null;
    }
    try {
      return await trackComplaintRemote(clean);
    } catch {
      return null;
    }
  };

  const respondComplaint = (id: string, response: string, newStatus: ComplaintReport['status'] = 'Tindak Lanjut') => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, adminResponse: response, status: newStatus } : c
      )
    );
    if (hasRemote) {
      adminUpdateComplaint(id, newStatus, response).catch((e) =>
        setSyncStatus({ state: 'error', message: errMsg(e, 'Tanggapan belum tersimpan di server.') })
      );
    }
  };

  return (
    <PortalContext.Provider
      value={{
        isAuthorAuthenticated,
        authorUser,
        loginAuthor,
        completeAuthorMfa,
        cancelAuthorLogin,
        logoutAuthor,
        changeAuthorPassword,
        syncStatus,
        remoteEnabled: hasRemote,
        isLoginModalOpen,
        setIsLoginModalOpen,
        openAdminOrLogin,
        profileData,
        updateProfileData,
        brandingConfig,
        updateBrandingConfig,
        newsList,
        addNews,
        updateNews,
        deleteNews,
        documents,
        addDocument,
        deleteDocument,
        recordDownload,
        features,
        updateFeatures,
        suratSettings,
        updateSuratSettings,
        resetToDefaults,
        bookings,
        addBooking,
        updateBookingStatus,
        complaints,
        addComplaint,
        submitComplaint,
        trackComplaint,
        respondComplaint,
        isAdminOpen,
        setIsAdminOpen
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export const usePortal = () => {
  const context = useContext(PortalContext);
  if (!context) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return context;
};
