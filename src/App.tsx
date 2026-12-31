import { useState } from 'react';
import { PortalProvider, usePortal } from './context/PortalContext';
import { AnnouncementBar } from './components/AnnouncementBar';
import { TopBar } from './components/TopBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { QuickCards } from './components/QuickCards';
import { ProfileSection } from './components/ProfileSection';
import { LayananPublikSection } from './components/LayananPublikSection';
import { StatistikSDP } from './components/StatistikSDP';
import { BeritaSection } from './components/BeritaSection';
import { PengaduanSection } from './components/PengaduanSection';
import { KontakFooter } from './components/KontakFooter';
import { ModalTiketKunjungan } from './components/ModalTiketKunjungan';
import { ModalDetailBerita } from './components/ModalDetailBerita';
import { ModalAdminPanel } from './components/ModalAdminPanel';
import { ModalTambahBerita } from './components/ModalTambahBerita';
import { ModalTambahDokumen } from './components/ModalTambahDokumen';
import { ModalLoginAuthor } from './components/ModalLoginAuthor';
import { VisitBooking, NewsArticle } from './types';
import { Lock, UserCheck, FileText } from 'lucide-react';
import { SuratJaminanGenerator } from './features/suratJaminan/SuratJaminanGenerator';
import { AkunGate } from './features/akun/AkunGate';
import { KebijakanPrivasiModal } from './components/KebijakanPrivasi';
import { VerifikasiSurat } from './features/suratJaminan/VerifikasiSurat';

function PortalAppContent() {
  const { 
    isAdminOpen, 
    setIsAdminOpen, 
    isLoginModalOpen,
    setIsLoginModalOpen,
    isAuthorAuthenticated,
    openAdminOrLogin,
    features, 
    addNews, 
    addDocument 
  } = usePortal();

  const [activeSection, setActiveSection] = useState<string>('beranda');
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  const [activeTicket, setActiveTicket] = useState<VisitBooking | null>(null);
  const [layananTab, setLayananTab] = useState<'jadwal' | 'integrasi'>('jadwal');
  
  // Modals for creating content
  const [isAddNewsModalOpen, setIsAddNewsModalOpen] = useState(false);
  const [isAddDocModalOpen, setIsAddDocModalOpen] = useState(false);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    if (id === 'beranda') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectQuickCard = (type: 'kunjungan' | 'integrasi' | 'pengaduan') => {
    if (type === 'kunjungan') {
      setLayananTab('jadwal');
      scrollToSection('layanan');
    } else if (type === 'integrasi') {
      setLayananTab('integrasi');
      scrollToSection('layanan');
    } else if (type === 'pengaduan') {
      scrollToSection('pengaduan');
    }
  };

  const handleOpenBooking = () => {
    setLayananTab('jadwal');
    scrollToSection('layanan');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col selection:bg-blue-900 selection:text-white relative">
      {/* Announcement Bar (Running Text & Emergency Banner controlled by Admin) */}
      <AnnouncementBar />

      {/* Top Contact Bar */}
      <TopBar onNavigateToPengaduan={() => scrollToSection('pengaduan')} />

      {/* Main Sticky Navigation */}
      <Navbar
        activeSection={activeSection}
        onNavigate={scrollToSection}
        onOpenBooking={handleOpenBooking}
        onOpenAdmin={openAdminOrLogin}
        onOpenGenerator={() => setIsGeneratorOpen(true)}
      />

      <main className="flex-grow">
        {/* Hero Section with 3D Depth & Tilt */}
        <HeroSection
          onCheckSchedule={() => {
            setLayananTab('jadwal');
            scrollToSection('layanan');
          }}
          onViewProfile={() => scrollToSection('profil')}
          onOpenBooking={handleOpenBooking}
        />

        {/* Quick Service Highlight Cards */}
        <QuickCards onSelectService={handleSelectQuickCard} onOpenGenerator={() => setIsGeneratorOpen(true)} />

        {/* Profile Section */}
        <ProfileSection />

        {/* Public Services Interactive Hub (Jadwal 09.00, Pendaftaran, Download Dokumen Integrasi PB/CB/Remisi) */}
        <LayananPublikSection
          key={layananTab}
          activeTabDefault={layananTab}
          onTicketGenerated={(booking) => {
            setActiveTicket(booking);
          }}
          onOpenAddDocModal={() => setIsAddDocModalOpen(true)}
        />

        {/* SDP Prison Database Statistics Banner */}
        {features.statsSectionEnabled && <StatistikSDP />}

        {/* News and Updates Section (Managed by Website Owner) */}
        {features.newsSectionEnabled && (
          <BeritaSection 
            onSelectArticle={(art) => setSelectedNews(art)} 
            onOpenAddNews={() => setIsAddNewsModalOpen(true)}
          />
        )}

        {/* Public Complaints & Whistleblowing System */}
        {features.complaintEnabled && <PengaduanSection />}
      </main>

      {/* Location & Official Footer */}
      <KontakFooter
        onNavigate={scrollToSection}
        onOpenBooking={handleOpenBooking}
        onOpenAdmin={openAdminOrLogin}
      />

      {/* Floating Quick Action for Web Owner / Author */}
      <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
        {(
          <button
            onClick={() => setIsGeneratorOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-full shadow-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer border bg-yellow-400 text-blue-950 border-yellow-500"
            title="Generator Surat Jaminan Kesanggupan Keluarga"
          >
            <FileText className="w-4 h-4" />
            <span>Buat Surat Jaminan</span>
          </button>
        )}
        <button
          onClick={openAdminOrLogin}
          className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-full shadow-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer border ${
            isAuthorAuthenticated
              ? 'bg-gradient-to-r from-emerald-900 to-blue-950 text-emerald-300 border-emerald-500/60'
              : 'bg-gradient-to-r from-blue-950 to-blue-900 text-yellow-300 border-yellow-400/60'
          }`}
          title={isAuthorAuthenticated ? 'Panel Kontrol Author (Aktif)' : 'Login Pemilik / Author Website'}
        >
          {isAuthorAuthenticated ? (
            <>
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Kelola Data Web (Author)</span>
              <span className="sm:hidden">Kelola Web</span>
            </>
          ) : (
            <>
              <Lock className="w-4 h-4 text-yellow-400" />
              <span className="hidden sm:inline">Login Author / Pemilik</span>
              <span className="sm:hidden">Login</span>
            </>
          )}
        </button>
      </div>

      {/* Author Authentication Gate Modal */}
      <ModalLoginAuthor
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={() => {
          setIsLoginModalOpen(false);
          setIsAdminOpen(true);
        }}
      />

      {/* Booking Pass Modal */}
      <ModalTiketKunjungan
        booking={activeTicket}
        onClose={() => setActiveTicket(null)}
      />

      {/* News Article Modal */}
      <ModalDetailBerita
        article={selectedNews}
        onClose={() => setSelectedNews(null)}
      />

      {/* Central Admin Control Panel (Owner Dashboard) */}
      <ModalAdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onOpenAddNews={() => setIsAddNewsModalOpen(true)}
        onOpenAddDoc={() => setIsAddDocModalOpen(true)}
        onViewArticle={(article) => setSelectedNews(article)}
        onOpenGenerator={() => setIsGeneratorOpen(true)}
      />

      {/* Generator Surat: wajib akun (data diri + KTP). Halaman lain tetap terbuka untuk umum. */}
      <AkunGate isOpen={isGeneratorOpen} onClose={() => setIsGeneratorOpen(false)}>
        {({ profile, signOut }) => (
          <SuratJaminanGenerator
            isOpen={isGeneratorOpen}
            onClose={() => setIsGeneratorOpen(false)}
            prefill={{ nama: profile.nama, alamat: profile.alamat, telp: profile.telp }}
            onSignOut={async () => {
              await signOut();
            }}
          />
        )}
      </AkunGate>

      {/* Halaman info saat QR pada surat dipindai */}
      <VerifikasiSurat />
      <KebijakanPrivasiModal />

      {/* Modal Tambah Berita Baru (Wewenang Pemilik Website) */}
      <ModalTambahBerita
        isOpen={isAddNewsModalOpen}
        onClose={() => setIsAddNewsModalOpen(false)}
        onAdd={(articleData) => {
          addNews(articleData);
          alert(`Berita "${articleData.title}" berhasil dipublikasikan!`);
        }}
      />

      {/* Modal Tambah Format Dokumen Baru (Wewenang Pemilik Website) */}
      <ModalTambahDokumen
        isOpen={isAddDocModalOpen}
        onClose={() => setIsAddDocModalOpen(false)}
        onAdd={(docData) => {
          addDocument(docData);
          alert(`Format dokumen surat "${docData.title}" berhasil ditambahkan!`);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <PortalProvider>
      <PortalAppContent />
    </PortalProvider>
  );
}
