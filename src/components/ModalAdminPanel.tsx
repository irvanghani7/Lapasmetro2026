import React, { useState } from 'react';
import { 
  X, Settings, Newspaper, FileText, Clock, ToggleLeft, ToggleRight, 
  Trash2, Plus, Download, AlertTriangle, CheckCircle2, Shield, 
  RotateCcw, Volume2, CalendarCheck, Megaphone, Eye, Image as ImageIcon,
  Sparkles, Layers, Building2, User, KeyRound, LogOut, Upload, Link, Check, RefreshCw
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { downloadIntegrationDoc } from '../utils/fileDownloader';
import { NewsArticle } from '../types';
import { SuratIdentitasEditor } from './SuratIdentitasEditor';
import { OfficialLogos } from './OfficialLogos';
import { ImageCropperModal, AspectOption } from './ImageCropperModal';

interface ModalAdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAddNews: () => void;
  onOpenAddDoc: () => void;
  onViewArticle: (article: NewsArticle) => void;
  onOpenGenerator?: () => void;
}

export function ModalAdminPanel({ 
  isOpen, 
  onClose, 
  onOpenAddNews, 
  onOpenAddDoc, 
  onViewArticle,
  onOpenGenerator
}: ModalAdminPanelProps) {
  const { 
    isAuthorAuthenticated,
    authorUser,
    logoutAuthor,
    changeAuthorPassword,
    syncStatus,
    remoteEnabled,
    setIsLoginModalOpen,
    profileData,
    updateProfileData,
    brandingConfig,
    updateBrandingConfig,
    newsList, 
    deleteNews, 
    documents, 
    deleteDocument, 
    features, 
    updateFeatures, 
    resetToDefaults,
    bookings,
    updateBookingStatus,
    complaints,
    respondComplaint
  } = usePortal();

  // Active Tab: 'latar' | 'logo' | 'profil' | 'jam' | 'berita' | 'dokumen' | 'fitur' | 'data' | 'surat' | 'akun'
  const [activeTab, setActiveTab] = useState<
    'latar' | 'logo' | 'profil' | 'jam' | 'berita' | 'dokumen' | 'fitur' | 'data' | 'surat' | 'akun'
  >('latar');

  // Local states for forms
  const [heroBgInput, setHeroBgInput] = useState(brandingConfig.heroBackgroundUrl);
  const [profilePhotoInput, setProfilePhotoInput] = useState(brandingConfig.profilePhotoUrl);
  const [kemenimipasLogoInput, setKemenimipasLogoInput] = useState(brandingConfig.logoKemenimipasUrl);
  const [pasLogoInput, setPasLogoInput] = useState(brandingConfig.logoPemasyarakatanUrl);

  // Profile Form States
  const [satkerName, setSatkerName] = useState(profileData.name);
  const [satkerShortName, setSatkerShortName] = useState(profileData.shortName);
  const [ministryName, setMinistryName] = useState(profileData.ministry);
  const [kanwilName, setKanwilName] = useState(profileData.kanwil);
  const [statusBadge, setStatusBadge] = useState(profileData.statusBadge);
  const [satkerMotto, setSatkerMotto] = useState(profileData.motto);
  const [satkerTagline, setSatkerTagline] = useState(profileData.tagline);
  const [satkerAddress, setSatkerAddress] = useState(profileData.address);
  const [satkerPhone, setSatkerPhone] = useState(profileData.phone);
  const [satkerWhatsapp, setSatkerWhatsapp] = useState(profileData.whatsappHumas);
  const [satkerEmail, setSatkerEmail] = useState(profileData.email);
  const [satkerVision, setSatkerVision] = useState(profileData.vision);

  // SDP Stats form states
  const [statCapacity, setStatCapacity] = useState(profileData.statsSDP.capacity);
  const [statInmates, setStatInmates] = useState(profileData.statsSDP.currentInmates);
  const [statConvicts, setStatConvicts] = useState(profileData.statsSDP.convicts);
  const [statDetainees, setStatDetainees] = useState(profileData.statsSDP.detainees);
  const [statTraining, setStatTraining] = useState(profileData.statsSDP.independenceTraining);

  // Visiting hours form
  const [morningStart, setMorningStart] = useState(features.visitHoursSettings.morningStart);
  const [morningEnd, setMorningEnd] = useState(features.visitHoursSettings.morningEnd);
  const [afternoonStart, setAfternoonStart] = useState(features.visitHoursSettings.afternoonStart);
  const [afternoonEnd, setAfternoonEnd] = useState(features.visitHoursSettings.afternoonEnd);
  const [dailyQuota, setDailyQuota] = useState(features.visitHoursSettings.dailyQuota);

  // Announcements
  const [runningText, setRunningText] = useState(features.runningAnnouncement.text);
  const [emergencyTitle, setEmergencyTitle] = useState(features.emergencyAlert.title);
  const [emergencyMsg, setEmergencyMsg] = useState(features.emergencyAlert.message);

  // Account Password Change Form
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdFeedback, setPwdFeedback] = useState<{ success?: boolean; message?: string } | null>(null);

  // Complaints reply state
  const [complaintReplyText, setComplaintReplyText] = useState<{ [id: string]: string }>({});

  // Hook harus dideklarasikan sebelum return dini (jika tidak, panel crash saat dibuka)
  const [crop, setCrop] = useState<{ file: File; kind: CropKind } | null>(null);

  if (!isOpen) return null;

  // If user is somehow not authenticated, show lock prompt
  if (!isAuthorAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center shadow-2xl border border-slate-200">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900 uppercase">Akses Dibatasi</h3>
          <p className="text-xs text-slate-600 mt-2 mb-4 leading-relaxed">
            Anda harus login terlebih dahulu sebagai Author / Pemilik Website resmi untuk dapat mengelola dan merubah data portal.
          </p>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="w-1/2 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs uppercase"
            >
              Tutup
            </button>
            <button
              onClick={() => {
                onClose();
                setIsLoginModalOpen(true);
              }}
              className="w-1/2 py-2 bg-blue-900 text-white font-bold rounded-xl text-xs uppercase shadow-md"
            >
              Login Sekarang
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Preset gallery backgrounds
  const presetBackgrounds = [
    {
      label: 'Gedung Lapas Metro (Modern)',
      url: 'https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=1600&q=85'
    },
    {
      label: 'Ruang Layanan PTSP & Loket',
      url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=85'
    },
    {
      label: 'Fasilitas & Koridor Satker',
      url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=85'
    },
    {
      label: 'Area Hijau & Lapangan Pembinaan',
      url: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=1600&q=85'
    }
  ];

  // Foto yang dipilih dibuka dulu di editor (geser/perbesar/perkecil) sebelum disimpan
  type CropKind = 'bg' | 'profile' | 'kemenimipas' | 'pemasyarakatan';

  const CROP_CONFIG: Record<CropKind, {
    title: string; aspects: AspectOption[]; outWidth: number; mode: 'cover' | 'contain'; format: 'jpeg' | 'png';
  }> = {
    bg: { title: 'Atur Foto Latar Hero', aspects: [{ label: 'Lebar 16:9', ratio: 16 / 9 }, { label: 'Panorama 21:9', ratio: 21 / 9 }], outWidth: 1600, mode: 'cover', format: 'jpeg' },
    profile: { title: 'Atur Foto Profil Gedung', aspects: [{ label: 'Sesuai tampilan 16:11', ratio: 16 / 11 }, { label: '4:3', ratio: 4 / 3 }, { label: 'Persegi 1:1', ratio: 1 }], outWidth: 1200, mode: 'cover', format: 'jpeg' },
    kemenimipas: { title: 'Atur Logo Kemenimipas', aspects: [{ label: 'Bentuk asli', ratio: 0 }, { label: 'Persegi 1:1', ratio: 1 }], outWidth: 512, mode: 'contain', format: 'png' },
    pemasyarakatan: { title: 'Atur Logo Pemasyarakatan', aspects: [{ label: 'Bentuk asli', ratio: 0 }, { label: 'Persegi 1:1', ratio: 1 }], outWidth: 512, mode: 'contain', format: 'png' },
  };

  const pickForCrop = (e: React.ChangeEvent<HTMLInputElement>, kind: CropKind) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Pilih berkas gambar (JPG, PNG, atau WebP).');
      return;
    }
    setCrop({ file, kind });
  };

  // Edit ulang foto yang sudah tersimpan (data URL) atau URL yang mengizinkan akses
  const reeditCurrent = async (kind: CropKind, current: string) => {
    if (!current) return;
    try {
      const res = await fetch(current);
      const blob = await res.blob();
      setCrop({ file: new File([blob], 'foto', { type: blob.type || 'image/jpeg' }), kind });
    } catch {
      alert('Foto dari alamat web ini tidak bisa diedit langsung. Unggah berkas fotonya dari komputer, lalu atur posisinya.');
    }
  };

  const applyCrop = (dataUrl: string) => {
    if (!crop) return;
    if (crop.kind === 'bg') {
      setHeroBgInput(dataUrl);
      updateBrandingConfig({ heroBackgroundUrl: dataUrl });
    } else if (crop.kind === 'profile') {
      setProfilePhotoInput(dataUrl);
      updateBrandingConfig({ profilePhotoUrl: dataUrl });
    } else if (crop.kind === 'kemenimipas') {
      setKemenimipasLogoInput(dataUrl);
      updateBrandingConfig({ logoKemenimipasUrl: dataUrl });
    } else {
      setPasLogoInput(dataUrl);
      updateBrandingConfig({ logoPemasyarakatanUrl: dataUrl });
    }
    setCrop(null);
  };

  // Save Branding changes
  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    updateBrandingConfig({
      heroBackgroundUrl: heroBgInput,
      profilePhotoUrl: profilePhotoInput,
      logoKemenimipasUrl: kemenimipasLogoInput,
      logoPemasyarakatanUrl: pasLogoInput
    });
    alert('Pengaturan foto latar, background, dan logo berhasil disimpan!');
  };

  // Save Profile changes
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileData({
      name: satkerName,
      shortName: satkerShortName,
      ministry: ministryName,
      kanwil: kanwilName,
      statusBadge,
      motto: satkerMotto,
      tagline: satkerTagline,
      address: satkerAddress,
      phone: satkerPhone,
      whatsappHumas: satkerWhatsapp,
      email: satkerEmail,
      vision: satkerVision,
      statsSDP: {
        ...profileData.statsSDP,
        capacity: Number(statCapacity) || 450,
        currentInmates: Number(statInmates) || 582,
        convicts: Number(statConvicts) || 448,
        detainees: Number(statDetainees) || 134,
        independenceTraining: Number(statTraining) || 125,
        lastUpdated: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
      }
    });
    alert('Seluruh data profil dan statistik satker berhasil diperbarui!');
  };

  // Save visit hours
  const handleSaveVisitHours = (e: React.FormEvent) => {
    e.preventDefault();
    updateFeatures({
      visitHoursSettings: {
        ...features.visitHoursSettings,
        morningStart,
        morningEnd,
        afternoonStart: '',
        afternoonEnd: morningEnd,
        dailyQuota: features.visitHoursSettings.dailyQuota
      }
    });
    alert('Pengaturan jam kunjungan berhasil disimpan!');
  };

  // Save announcements
  const handleSaveAnnouncements = (e: React.FormEvent) => {
    e.preventDefault();
    updateFeatures({
      runningAnnouncement: {
        ...features.runningAnnouncement,
        text: runningText
      },
      emergencyAlert: {
        ...features.emergencyAlert,
        title: emergencyTitle,
        message: emergencyMsg
      }
    });
    alert('Pengumuman dan teks berjalan berhasil diperbarui!');
  };

  // Change author password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdFeedback(null);
    if (newPassword !== confirmPassword) {
      setPwdFeedback({ success: false, message: 'Konfirmasi kata sandi baru tidak cocok.' });
      return;
    }
    const res = await changeAuthorPassword(oldPassword, newPassword);
    setPwdFeedback(res);
    if (res.success) {
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl border border-slate-300 animate-in zoom-in-95 duration-150 flex flex-col max-h-[94vh]">
        
        {/* Header with Author Identification and Ministry Badges */}
        <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white p-3.5 sm:p-4 flex items-center justify-between shrink-0 border-b border-yellow-500/40">
          <div className="flex items-center gap-3">
            <OfficialLogos 
              variant="navbar" 
              customKemenimipasUrl={brandingConfig.logoKemenimipasUrl}
              customPemasyarakatanUrl={brandingConfig.logoPemasyarakatanUrl}
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base uppercase tracking-tight">
                  Panel Pengelola & Author Portal
                </h3>
                <span className="bg-yellow-400 text-blue-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                  Wewenang Penuh
                </span>
              </div>
              <p className="text-[11px] text-blue-200">
                Lapas Kelas IIA Metro • Login: <strong className="text-yellow-300">{authorUser?.displayName || 'Author Humas'}</strong> ({authorUser?.username})
              </p>
              <p
                role="status"
                className={`text-[11px] font-semibold mt-0.5 ${
                  !remoteEnabled || syncStatus.state === 'error' ? 'text-rose-300' : syncStatus.state === 'saved' ? 'text-emerald-300' : 'text-blue-200'
                }`}
              >
                {!remoteEnabled
                  ? 'Supabase belum dikonfigurasi: perubahan hanya tersimpan di browser ini.'
                  : syncStatus.state === 'saving'
                    ? 'Menyimpan ke server…'
                    : syncStatus.state === 'saved'
                      ? 'Tersimpan di server (Supabase).'
                      : syncStatus.state === 'error'
                        ? syncStatus.message
                        : 'Perubahan disimpan otomatis ke server (Supabase).'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenGenerator && (
              <button
                onClick={() => {
                  onClose();
                  onOpenGenerator();
                }}
                className="flex items-center gap-1 bg-yellow-400 hover:bg-yellow-300 text-blue-950 px-2.5 py-1 rounded-lg text-xs font-extrabold uppercase transition-colors cursor-pointer"
                title="Buka Generator Surat Jaminan Kesanggupan Keluarga"
              >
                <span>Generator Surat</span>
              </button>
            )}
            <button
              onClick={() => {
                logoutAuthor();
                onClose();
              }}
              className="flex items-center gap-1 bg-rose-900/80 hover:bg-rose-800 text-rose-200 border border-rose-500/40 px-2.5 py-1 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer"
              title="Keluar dari sesi Author"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-300 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              title="Tutup Panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="bg-slate-100 border-b border-slate-200 px-3 py-2 flex flex-wrap gap-1.5 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('latar')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'latar'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-yellow-400" />
            <span>Latar Foto & Efek 3D</span>
          </button>

          <button
            onClick={() => setActiveTab('logo')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'logo'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-yellow-400" />
            <span>Kelola Logo</span>
          </button>

          <button
            onClick={() => setActiveTab('profil')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'profil'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-yellow-400" />
            <span>Data Satker & SDP</span>
          </button>

          <button
            onClick={() => setActiveTab('jam')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'jam'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-yellow-400" />
            <span>Jam Kunjungan</span>
          </button>

          <button
            onClick={() => setActiveTab('berita')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'berita'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <Newspaper className="w-3.5 h-3.5 text-yellow-400" />
            <span>Berita ({newsList.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('dokumen')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'dokumen'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-yellow-400" />
            <span>Dokumen ({documents.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('fitur')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'fitur'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 text-yellow-400" />
            <span>Pengumuman & Fitur</span>
          </button>

          <button
            onClick={() => setActiveTab('data')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'data'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5 text-yellow-400" />
            <span>Pengaduan</span>
          </button>

          <button
            onClick={() => setActiveTab('surat')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'surat'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-yellow-400" />
            <span>Identitas Surat</span>
          </button>

          <button
            onClick={() => setActiveTab('akun')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'akun'
                ? 'bg-blue-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 text-yellow-400" />
            <span>Akun Author</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-grow space-y-4 text-xs">
          
          {activeTab === 'surat' && <SuratIdentitasEditor />}

          {/* TAB 1: LATAR FOTO & EFEK 3D */}
          {activeTab === 'latar' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-center gap-2 text-blue-950 font-bold mb-1">
                  <Sparkles className="w-4 h-4 text-yellow-500" />
                  <h4 className="text-xs uppercase tracking-wider font-extrabold">
                    Pengaturan Latar Foto Hero & Efek 3D Interaktif
                  </h4>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Sesuaikan foto latar belakang portal, intensitas efek 3D paralaks depth kursor, tingkat kegelapan overlay, dan foto profil gedung satker.
                </p>
              </div>

              {/* 3D Effect Controls */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-yellow-500" />
                      <span>Efek 3D Latar Foto Interaktif</span>
                    </h5>
                    <p className="text-[11px] text-slate-500">
                      Mengaktifkan pergerakan paralaks 3D kedalaman, pantulan cahaya holografis, dan kartu melayang saat kursor digerakkan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateBrandingConfig({ effect3DEnabled: !brandingConfig.effect3DEnabled })}
                    className="cursor-pointer"
                  >
                    {brandingConfig.effect3DEnabled ? (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 font-extrabold px-3 py-1.5 rounded-xl border border-emerald-300">
                        <Check className="w-3.5 h-3.5" /> 3D Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 font-bold px-3 py-1.5 rounded-xl border border-slate-300">
                        3D Nonaktif
                      </span>
                    )}
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Intensitas Efek 3D: Level {brandingConfig.effect3DIntensity || 3}
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={brandingConfig.effect3DIntensity || 3}
                      onChange={(e) => updateBrandingConfig({ effect3DIntensity: Number(e.target.value) })}
                      className="w-full accent-blue-900 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                      <span>Halus (1)</span>
                      <span>Sedang (3)</span>
                      <span>Dinamis Tinggi (5)</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Warna Nuansa Overlay Latar
                    </label>
                    <div className="flex gap-2">
                      {(['navy', 'dark', 'emerald', 'slate'] as const).map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => updateBrandingConfig({ heroOverlayColor: color })}
                          className={`flex-1 py-1.5 px-2 rounded-lg font-bold text-[10px] uppercase tracking-wider border cursor-pointer capitalize transition-all ${
                            brandingConfig.heroOverlayColor === color
                              ? 'bg-blue-900 text-white border-blue-900 shadow-xs'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Opacity Overlay Slider */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Kegelapan Overlay Teks: {brandingConfig.heroOverlayOpacity || 70}%
                  </label>
                  <input
                    type="range"
                    min="20"
                    max="90"
                    step="5"
                    value={brandingConfig.heroOverlayOpacity || 70}
                    onChange={(e) => updateBrandingConfig({ heroOverlayOpacity: Number(e.target.value) })}
                    className="w-full accent-blue-900 cursor-pointer"
                  />
                </div>
              </div>

              {/* Photo Source Inputs */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-4">
                <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-blue-900" />
                  <span>Sumber Foto Latar Hero (Background)</span>
                </h5>

                {/* Preset Options */}
                <div>
                  <span className="text-[11px] font-semibold text-slate-600 block mb-2">
                    Pilih Cepat dari Galeri Fasilitas Satker:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {presetBackgrounds.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setHeroBgInput(preset.url);
                          updateBrandingConfig({ heroBackgroundUrl: preset.url });
                        }}
                        className={`relative rounded-xl overflow-hidden border p-1 text-left transition-all cursor-pointer group ${
                          heroBgInput === preset.url
                            ? 'border-blue-900 ring-2 ring-blue-900/30 shadow-md'
                            : 'border-slate-200 hover:border-blue-400'
                        }`}
                      >
                        <img 
                          src={preset.url} 
                          alt={preset.label} 
                          className="w-full h-16 object-cover rounded-lg group-hover:scale-105 transition-transform" 
                        />
                        <span className="block text-[10px] font-bold text-slate-800 mt-1 line-clamp-1">
                          {preset.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom URL or File Upload */}
                <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      URL Foto Kustom (Tautan Web)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="url"
                        value={heroBgInput}
                        onChange={(e) => setHeroBgInput(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="flex-grow px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          updateBrandingConfig({ heroBackgroundUrl: heroBgInput });
                          alert('URL Foto latar hero berhasil diterapkan!');
                        }}
                        className="bg-blue-900 text-white px-3 py-2 rounded-xl font-bold uppercase text-[10px] cursor-pointer"
                      >
                        Terapkan
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Atau Upload File Gambar dari Komputer
                    </label>
                    <label className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-400 rounded-xl text-xs text-slate-700 font-bold uppercase tracking-wider cursor-pointer">
                      <Upload className="w-4 h-4 text-blue-900" />
                      <span>Pilih Berkas Foto Latar</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => pickForCrop(e, 'bg')}
                        className="hidden"
                      />
                    </label>
                    {heroBgInput.startsWith('data:') && (
                      <button
                        type="button"
                        onClick={() => reeditCurrent('bg', heroBgInput)}
                        className="mt-2 w-full px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 rounded-xl font-bold uppercase text-[10px] cursor-pointer"
                      >
                        Atur Posisi / Zoom Foto Saat Ini
                      </button>
                    )}
                  </div>
                </div>

                {/* Profile Photo Customization */}
                <div className="pt-3 border-t border-slate-100">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Foto Profil Gedung Satker (Section Profil)
                  </label>
                  <div className="flex gap-2 items-center">
                    <img 
                      src={profilePhotoInput} 
                      alt="Preview Profil" 
                      className="w-12 h-12 rounded-xl object-cover border border-slate-300 shrink-0" 
                    />
                    <input
                      type="url"
                      value={profilePhotoInput}
                      onChange={(e) => setProfilePhotoInput(e.target.value)}
                      placeholder="URL Foto gedung satker..."
                      className="flex-grow px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                    <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl font-bold uppercase text-[10px] cursor-pointer shrink-0">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => pickForCrop(e, 'profile')}
                        className="hidden"
                      />
                    </label>
                    {profilePhotoInput.startsWith('data:') && (
                      <button
                        type="button"
                        onClick={() => reeditCurrent('profile', profilePhotoInput)}
                        className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 rounded-xl font-bold uppercase text-[10px] cursor-pointer shrink-0"
                      >
                        Atur Posisi
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        updateBrandingConfig({ profilePhotoUrl: profilePhotoInput });
                        alert('Foto profil gedung satker berhasil diperbarui!');
                      }}
                      className="bg-blue-900 text-white px-3 py-2 rounded-xl font-bold uppercase text-[10px] cursor-pointer shrink-0"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KELOLA LOGO (HANYA KEMENIMIPAS & PEMASYARAKATAN) */}
          {activeTab === 'logo' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-center gap-2 text-blue-950 font-bold mb-1">
                  <Shield className="w-4 h-4 text-yellow-500" />
                  <h4 className="text-xs uppercase tracking-wider font-extrabold">
                    Identitas Resmi: Logo Kementerian & Pemasyarakatan
                  </h4>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Sesuai instruksi resmi, portal hanya mencantumkan <strong>Logo Kementerian Imigrasi dan Pemasyarakatan</strong> serta <strong>Logo Pemasyarakatan</strong>. Anda dapat menggunakan logo vektor resmi terverifikasi atau memasukkan URL logo custom.
                </p>
              </div>

              {/* Logo Preview Showcase */}
              <div className="bg-slate-900 text-white p-5 rounded-2xl border border-blue-900 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-black uppercase text-yellow-400 tracking-wider block mb-1">
                    Pratinjau Tampilan Header & Navbar:
                  </span>
                  <div className="bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/20 inline-flex items-center gap-3">
                    <OfficialLogos
                      variant="preview"
                      customKemenimipasUrl={kemenimipasLogoInput}
                      customPemasyarakatanUrl={pasLogoInput}
                      showLabels={true}
                    />
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-white block">Lapas Kelas IIA Metro</span>
                  <span className="text-[11px] text-yellow-400 font-semibold block">
                    Kementerian Imigrasi dan Pemasyarakatan RI
                  </span>
                  <span className="text-[10px] text-blue-300 font-medium">
                    Direktorat Jenderal Pemasyarakatan
                  </span>
                </div>
              </div>

              {/* Logo 1: Kemenimipas */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <OfficialLogos variant="navbar" customKemenimipasUrl={kemenimipasLogoInput} />
                    <div>
                      <h5 className="font-bold text-slate-900 text-xs uppercase">
                        1. Logo Kementerian Imigrasi dan Pemasyarakatan
                      </h5>
                      <span className="text-[11px] text-slate-500">
                        Lambang Garuda Emas & Perisai Nasional Kemenimipas
                      </span>
                    </div>
                  </div>
                  {kemenimipasLogoInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setKemenimipasLogoInput('');
                        updateBrandingConfig({ logoKemenimipasUrl: '' });
                      }}
                      className="text-rose-600 hover:text-rose-800 font-bold text-[10px] uppercase cursor-pointer"
                    >
                      Reset ke Vektor Resmi
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Upload file logo (PNG/JPG/SVG, maks 1 MB) atau isi URL gambar. Kosongkan untuk memakai Vektor Resmi Default
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={kemenimipasLogoInput}
                      onChange={(e) => setKemenimipasLogoInput(e.target.value)}
                      placeholder="Biarkan kosong untuk memakai Logo Resmi Kemenimipas..."
                      className="flex-grow px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                    <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl font-bold uppercase text-[10px] cursor-pointer shrink-0 flex items-center">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => pickForCrop(e, 'kemenimipas')}
                        className="hidden"
                      />
                    </label>
                    {kemenimipasLogoInput.startsWith('data:') && (
                      <button
                        type="button"
                        onClick={() => reeditCurrent('kemenimipas', kemenimipasLogoInput)}
                        className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 rounded-xl font-bold uppercase text-[10px] cursor-pointer shrink-0"
                      >
                        Atur Posisi
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        updateBrandingConfig({ logoKemenimipasUrl: kemenimipasLogoInput });
                        alert('Logo Kementerian Imigrasi dan Pemasyarakatan berhasil disimpan!');
                      }}
                      className="bg-blue-900 text-white px-3 py-2 rounded-xl font-bold uppercase text-[10px] cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              </div>

              {/* Logo 2: Pemasyarakatan */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <OfficialLogos variant="navbar" customPemasyarakatanUrl={pasLogoInput} />
                    <div>
                      <h5 className="font-bold text-slate-900 text-xs uppercase">
                        2. Logo Pemasyarakatan (Direktorat Jenderal Pemasyarakatan)
                      </h5>
                      <span className="text-[11px] text-slate-500">
                        Lambang Pohon Pengayoman / Bunga Bakung Pemasyarakatan Emas
                      </span>
                    </div>
                  </div>
                  {pasLogoInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setPasLogoInput('');
                        updateBrandingConfig({ logoPemasyarakatanUrl: '' });
                      }}
                      className="text-rose-600 hover:text-rose-800 font-bold text-[10px] uppercase cursor-pointer"
                    >
                      Reset ke Vektor Resmi
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Upload file logo (PNG/JPG/SVG, maks 1 MB) atau isi URL gambar. Kosongkan untuk memakai Vektor Resmi Default
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={pasLogoInput}
                      onChange={(e) => setPasLogoInput(e.target.value)}
                      placeholder="Biarkan kosong untuk memakai Logo Resmi Pemasyarakatan..."
                      className="flex-grow px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                    <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl font-bold uppercase text-[10px] cursor-pointer shrink-0 flex items-center">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => pickForCrop(e, 'pemasyarakatan')}
                        className="hidden"
                      />
                    </label>
                    {pasLogoInput.startsWith('data:') && (
                      <button
                        type="button"
                        onClick={() => reeditCurrent('pemasyarakatan', pasLogoInput)}
                        className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 rounded-xl font-bold uppercase text-[10px] cursor-pointer shrink-0"
                      >
                        Atur Posisi
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        updateBrandingConfig({ logoPemasyarakatanUrl: pasLogoInput });
                        alert('Logo Pemasyarakatan berhasil disimpan!');
                      }}
                      className="bg-blue-900 text-white px-3 py-2 rounded-xl font-bold uppercase text-[10px] cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: KESELURUHAN DATA SATKER & SDP */}
          {activeTab === 'profil' && (
            <form onSubmit={handleSaveProfile} className="space-y-4 animate-in fade-in duration-150">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <Building2 className="w-4 h-4 text-blue-900" />
                  <span>Identitas Satker & Kementerian</span>
                </h5>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Nama Lengkap Satuan Kerja
                    </label>
                    <input
                      type="text"
                      required
                      value={satkerName}
                      onChange={(e) => setSatkerName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Nama Singkat Satker
                    </label>
                    <input
                      type="text"
                      required
                      value={satkerShortName}
                      onChange={(e) => setSatkerShortName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Kementerian Pembina
                    </label>
                    <input
                      type="text"
                      required
                      value={ministryName}
                      onChange={(e) => setMinistryName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Kanwil / Unit Eselon
                    </label>
                    <input
                      type="text"
                      required
                      value={kanwilName}
                      onChange={(e) => setKanwilName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Motto Layanan
                    </label>
                    <input
                      type="text"
                      value={satkerMotto}
                      onChange={(e) => setSatkerMotto(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Status Predikat Integritas
                    </label>
                    <input
                      type="text"
                      value={statusBadge}
                      onChange={(e) => setStatusBadge(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Tagline Utama Satker
                  </label>
                  <input
                    type="text"
                    value={satkerTagline}
                    onChange={(e) => setSatkerTagline(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                  Kontak & Alamat Satker
                </h5>
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Nomor Telepon Kantor
                    </label>
                    <input
                      type="text"
                      value={satkerPhone}
                      onChange={(e) => setSatkerPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      WhatsApp Humas & Aduan
                    </label>
                    <input
                      type="text"
                      value={satkerWhatsapp}
                      onChange={(e) => setSatkerWhatsapp(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Email Resmi
                    </label>
                    <input
                      type="email"
                      value={satkerEmail}
                      onChange={(e) => setSatkerEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Alamat Lengkap Satker
                  </label>
                  <input
                    type="text"
                    value={satkerAddress}
                    onChange={(e) => setSatkerAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Visi Satker
                  </label>
                  <textarea
                    rows={2}
                    value={satkerVision}
                    onChange={(e) => setSatkerVision(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Data Statistik WBP SDP */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                  Data Statistik SDP (Hunian Warga Binaan)
                </h5>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Kapasitas
                    </label>
                    <input
                      type="number"
                      value={statCapacity}
                      onChange={(e) => setStatCapacity(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Total Isi WBP
                    </label>
                    <input
                      type="number"
                      value={statInmates}
                      onChange={(e) => setStatInmates(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Narapidana
                    </label>
                    <input
                      type="number"
                      value={statConvicts}
                      onChange={(e) => setStatConvicts(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Tahanan
                    </label>
                    <input
                      type="number"
                      value={statDetainees}
                      onChange={(e) => setStatDetainees(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                      Pelatihan Mandiri
                    </label>
                    <input
                      type="number"
                      value={statTraining}
                      onChange={(e) => setStatTraining(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-blue-900 hover:bg-blue-800 text-white px-5 py-2.5 rounded-xl font-bold uppercase text-xs tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4 text-yellow-400" />
                  <span>Simpan Perubahan Data Satker</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: JAM KUNJUNGAN (Senin - Jumat, tanpa pendaftaran online) */}
          {activeTab === 'jam' && (
            <form onSubmit={handleSaveVisitHours} className="space-y-4 animate-in fade-in duration-150">
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <div className="flex items-center gap-2 text-yellow-900 font-bold mb-1">
                  <Clock className="w-4 h-4 text-yellow-600" />
                  <h4 className="text-xs uppercase tracking-wider font-extrabold">
                    Jam Kunjungan Tatap Muka (Senin - Jumat)
                  </h4>
                </div>
                <p className="text-yellow-800 text-[11px] leading-relaxed">
                  Kunjungan dilayani langsung di loket Lapas. Layanan pendaftaran online tidak disediakan.
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-4">
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block uppercase mb-1">Jam Mulai</label>
                    <input
                      type="text"
                      value={morningStart}
                      onChange={(e) => setMorningStart(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 block uppercase mb-1">Jam Selesai</label>
                    <input
                      type="text"
                      value={morningEnd}
                      onChange={(e) => setMorningEnd(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="bg-blue-900 text-white px-5 py-2.5 rounded-xl font-bold uppercase text-xs tracking-wider shadow-md cursor-pointer"
                >
                  Simpan Jam Kunjungan
                </button>
              </div>
            </form>
          )}

          {/* TAB 5: KELOLA BERITA */}
          {activeTab === 'berita' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-blue-950 uppercase text-xs">
                    Publikasi Berita Kegiatan & Pembinaan
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Author berwenang penuh mempublikasikan artikel baru dan menghapus artikel lama.
                  </p>
                </div>
                <button
                  onClick={onOpenAddNews}
                  className="bg-yellow-400 hover:bg-yellow-300 text-blue-950 px-3 py-1.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Tambah Berita Baru</span>
                </button>
              </div>

              <div className="space-y-2">
                {newsList.map((article) => (
                  <div key={article.id} className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-3 hover:border-blue-300 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={article.imageUrl} alt={article.title} className="w-16 h-12 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-blue-800 uppercase block">{article.category} • {article.date}</span>
                        <h5 className="font-bold text-slate-900 text-xs truncate">{article.title}</h5>
                        <p className="text-[10px] text-slate-500 truncate">{article.excerpt}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => onViewArticle(article)}
                        className="p-1.5 text-blue-700 hover:bg-blue-50 rounded-lg cursor-pointer"
                        title="Lihat Detail Berita"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Hapus berita "${article.title}"?`)) {
                            deleteNews(article.id);
                          }
                        }}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Hapus Berita"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: DOKUMEN & FORMAT SURAT */}
          {activeTab === 'dokumen' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-blue-950 uppercase text-xs">
                    Pusat Berkas & Format Surat Integrasi (PB, CB, CMB, Remisi)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Format surat resmi yang dapat diunduh langsung oleh keluarga warga binaan.
                  </p>
                </div>
                <button
                  onClick={onOpenAddDoc}
                  className="bg-yellow-400 hover:bg-yellow-300 text-blue-950 px-3 py-1.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Tambah Dokumen Surat</span>
                </button>
              </div>

              <div className="space-y-2">
                {documents.map((doc) => (
                  <div key={doc.id} className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-900">
                          {doc.category}
                        </span>
                        <h5 className="font-bold text-slate-900 text-xs">{doc.title}</h5>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{doc.description}</p>
                      <span className="text-[10px] text-slate-400">Format: {doc.fileFormat} • Diunduh {doc.downloadCount} kali</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => downloadIntegrationDoc(doc)}
                        className="p-1.5 text-blue-800 hover:bg-blue-50 rounded-lg cursor-pointer"
                        title="Unduh Berkas"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Hapus format surat "${doc.title}"?`)) {
                            deleteDocument(doc.id);
                          }
                        }}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Hapus Dokumen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: PENGUMUMAN & FITUR */}
          {activeTab === 'fitur' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <form onSubmit={handleSaveAnnouncements} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-blue-900" />
                  <span>Pengumuman Teks Berjalan (Running Text Marquee)</span>
                </h5>
                <div>
                  <textarea
                    rows={2}
                    value={runningText}
                    onChange={(e) => setRunningText(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                    placeholder="Ketik teks berjalan..."
                  />
                </div>
                <button
                  type="submit"
                  className="bg-blue-900 text-white px-4 py-2 rounded-xl font-bold uppercase text-xs cursor-pointer"
                >
                  Simpan Teks Berjalan
                </button>
              </form>

              {/* Emergency Alert */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-yellow-600" />
                    <span>Banner Peringatan Darurat (Emergency Alert)</span>
                  </h5>
                  <button
                    type="button"
                    onClick={() => updateFeatures({
                      emergencyAlert: {
                        ...features.emergencyAlert,
                        enabled: !features.emergencyAlert.enabled
                      }
                    })}
                    className="cursor-pointer"
                  >
                    {features.emergencyAlert.enabled ? (
                      <span className="bg-rose-100 text-rose-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
                        Banner Tayang
                      </span>
                    ) : (
                      <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">
                        Nonaktif
                      </span>
                    )}
                  </button>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={emergencyTitle}
                    onChange={(e) => setEmergencyTitle(e.target.value)}
                    placeholder="Judul Pengumuman Penting..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold"
                  />
                  <textarea
                    rows={2}
                    value={emergencyMsg}
                    onChange={(e) => setEmergencyMsg(e.target.value)}
                    placeholder="Isi pesan darurat..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: PENDAFTAR & PENGADUAN */}
          {activeTab === 'data' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Complaints */}
              <h4 className="font-extrabold text-blue-950 uppercase text-xs">
                Laporan Pengaduan & WBS ({complaints.length})
              </h4>
              <div className="space-y-2">
                {complaints.map((c) => (
                  <div key={c.id} className="p-3 bg-white rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-rose-900">{c.ticketCode}</span>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-yellow-100 text-yellow-900">{c.status}</span>
                    </div>
                    <p className="text-xs text-slate-800">"{c.description}"</p>
                    <div className="text-[10px] text-slate-400">Pelapor: {c.isAnonymous ? 'Anonim' : c.fullName} • Kontak: {c.phone}</div>
                    {c.adminResponse ? (
                      <div className="bg-emerald-50 border border-emerald-200 p-2 rounded-lg text-[11px] text-emerald-900">
                        <strong>Tanggapan Petugas:</strong> {c.adminResponse}
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Tulis tanggapan resmi..."
                          value={complaintReplyText[c.id] || ''}
                          onChange={(e) => setComplaintReplyText((prev) => ({ ...prev, [c.id]: e.target.value }))}
                          className="flex-grow px-2 py-1 border border-slate-300 rounded-lg text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (complaintReplyText[c.id]) {
                              respondComplaint(c.id, complaintReplyText[c.id], 'Selesai');
                            }
                          }}
                          className="bg-blue-900 text-white px-3 py-1 rounded-lg text-xs font-bold uppercase"
                        >
                          Balas
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 9: AKUN AUTHOR */}
          {activeTab === 'akun' && (
            <div className="space-y-4 animate-in fade-in duration-150 max-w-lg">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center font-black text-lg">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-sm text-slate-900">{authorUser?.displayName}</h5>
                    <p className="text-xs text-slate-500">Email login: <strong className="text-blue-900">{authorUser?.username}</strong></p>
                    <span className="text-[10px] text-emerald-700 bg-emerald-50 font-bold px-2 py-0.5 rounded-full inline-block mt-0.5">
                      {authorUser?.role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Password Change Form */}
              <form onSubmit={handleChangePassword} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <KeyRound className="w-4 h-4 text-blue-900" />
                  <span>Ubah Kata Sandi Author</span>
                </h5>

                {pwdFeedback && (
                  <div className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                    pwdFeedback.success ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}>
                    {pwdFeedback.success ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    <span>{pwdFeedback.message || (pwdFeedback.success ? 'Kata sandi berhasil diubah!' : 'Gagal mengubah kata sandi.')}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Kata Sandi Lama</label>
                  <input
                    type="password"
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                    placeholder="Masukkan sandi saat ini..."
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Kata Sandi Baru</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                    placeholder="Minimal 5 karakter..."
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Ulangi Kata Sandi Baru</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                    placeholder="Ketik ulang kata sandi baru..."
                  />
                </div>

                <button
                  type="submit"
                  className="bg-blue-900 text-white px-4 py-2 rounded-xl font-bold uppercase text-xs tracking-wider shadow-xs cursor-pointer"
                >
                  Perbarui Kata Sandi
                </button>
              </form>

              {/* Reset to Factory Defaults */}
              <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h6 className="font-bold text-rose-950 text-xs uppercase">Reset Seluruh Data</h6>
                    <p className="text-[11px] text-rose-700">Kembalikan data ke setelan awal pabrikan.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Apakah Anda yakin ingin mereset seluruh data website ke setelan default?')) {
                        resetToDefaults();
                        alert('Data berhasil direset ke default.');
                        onClose();
                      }
                    }}
                    className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase cursor-pointer"
                  >
                    Reset Data
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-500">
              Kementerian Imigrasi dan Pemasyarakatan RI • Lapas Kelas IIA Metro
            </span>
          </div>
          <button
            onClick={onClose}
            className="bg-blue-900 hover:bg-blue-800 text-white px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer shadow-xs"
          >
            Selesai & Tutup Panel
          </button>
        </div>

      </div>

      {crop && (
        <ImageCropperModal
          file={crop.file}
          title={CROP_CONFIG[crop.kind].title}
          aspects={CROP_CONFIG[crop.kind].aspects}
          outWidth={CROP_CONFIG[crop.kind].outWidth}
          mode={CROP_CONFIG[crop.kind].mode}
          format={CROP_CONFIG[crop.kind].format}
          onCancel={() => setCrop(null)}
          onDone={applyCrop}
        />
      )}
    </div>
  );
}