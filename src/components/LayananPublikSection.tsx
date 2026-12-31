import React, { useState, type FormEvent } from 'react';
import { 
  Calendar, Clock, AlertTriangle, ShieldCheck, 
  HelpCircle, Calculator, Check, ArrowRight, Ban, 
  Sparkles, CheckCircle2, Download, Plus, Trash2, 
  FileText, Search, Filter, Lock
} from 'lucide-react';
import { VISIT_SCHEDULES, VISIT_RULES, INTEGRATION_PROGRAMS } from '../data/portalData';
import { VisitBooking, VisitType, VisitSessionTime, DocumentCategory, IntegrationDocument } from '../types';
import { usePortal } from '../context/PortalContext';
import { downloadIntegrationDoc } from '../utils/fileDownloader';
import { ModalTambahDokumen } from './ModalTambahDokumen';

interface LayananPublikProps {
  key?: string;
  onTicketGenerated: (booking: VisitBooking) => void;
  activeTabDefault?: 'jadwal' | 'integrasi';
  onOpenAddDocModal?: () => void;
}

export function LayananPublikSection({ 
  onTicketGenerated, 
  activeTabDefault = 'jadwal' 
}: LayananPublikProps) {
  const { 
    documents, 
    addDocument, 
    deleteDocument, 
    recordDownload, 
    features, 
    addBooking 
  } = usePortal();

  const [activeTab, setActiveTab] = useState<'jadwal' | 'integrasi'>(activeTabDefault);
  const [isAddDocModalOpen, setIsAddDocModalOpen] = useState(false);

  // Document Filtering State
  const [selectedDocCategory, setSelectedDocCategory] = useState<string>('Semua');
  const [docSearchQuery, setDocSearchQuery] = useState('');

  // Form State for Booking
  const [visitorName, setVisitorName] = useState('');
  const [visitorNik, setVisitorNik] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitorAddress, setVisitorAddress] = useState('');
  const [relationship, setRelationship] = useState('Istri / Suami');
  const [inmateName, setInmateName] = useState('');
  const [inmateBlock, setInmateBlock] = useState('Blok A (Pidana Umum)');
  const [visitDate, setVisitDate] = useState('2026-09-08');
  const [visitSession, setVisitSession] = useState<VisitSessionTime>('pagi');
  const [visitType, setVisitType] = useState<VisitType>('tatap_muka');
  const [luggageNotes, setLuggageNotes] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Kalkulator Integrasi State
  const [calcYears, setCalcYears] = useState<number>(3);
  const [calcMonths, setCalcMonths] = useState<number>(0);
  const [calcStartDate, setCalcStartDate] = useState<string>('2025-01-15');
  const [calcResults, setCalcResults] = useState<{
    totalMonths: number;
    halfDate: string;
    twoThirdsDate: string;
    asimilasiEligible: string;
  } | null>(null);

  // Morning and afternoon visiting hours from feature settings (defaults to 09.00)
  const morningStart = features?.visitHoursSettings?.morningStart || '09.00';
  const morningEnd = features?.visitHoursSettings?.morningEnd || '11.00';
  const afternoonStart = features?.visitHoursSettings?.afternoonStart || '13.30';
  const afternoonEnd = features?.visitHoursSettings?.afternoonEnd || '15.00';

  // Calculate Integration dates
  const handleCalculateIntegration = (e: FormEvent) => {
    e.preventDefault();
    const totalMonths = calcYears * 12 + calcMonths;
    if (totalMonths <= 0) return;

    const start = new Date(calcStartDate);
    if (isNaN(start.getTime())) return;

    // 1/2 masa pidana in months
    const halfMonths = totalMonths / 2;
    // 2/3 masa pidana in months
    const twoThirdsMonths = (totalMonths * 2) / 3;

    const halfDateObj = new Date(start);
    halfDateObj.setMonth(halfDateObj.getMonth() + Math.floor(halfMonths));
    halfDateObj.setDate(halfDateObj.getDate() + Math.round((halfMonths % 1) * 30));

    const twoThirdsDateObj = new Date(start);
    twoThirdsDateObj.setMonth(twoThirdsDateObj.getMonth() + Math.floor(twoThirdsMonths));
    twoThirdsDateObj.setDate(twoThirdsDateObj.getDate() + Math.round((twoThirdsMonths % 1) * 30));

    const formatDate = (d: Date) => {
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    };

    setCalcResults({
      totalMonths,
      halfDate: formatDate(halfDateObj),
      twoThirdsDate: formatDate(twoThirdsDateObj),
      asimilasiEligible: `Dapat mengusulkan program Asimilasi setelah ${formatDate(halfDateObj)} dan usulan Pembebasan Bersyarat (PB) setelah ${formatDate(twoThirdsDateObj)} jika memenuhi syarat administratif & substantif.`
    });
  };

  // Submit Booking
  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!visitorName || !visitorNik || !inmateName) return;

    const randomNum = Math.floor(100 + Math.random() * 900);
    const sessionHours = visitSession === 'pagi' 
      ? `${morningStart} - ${morningEnd} WIB` 
      : `${afternoonStart} - ${afternoonEnd} WIB`;

    const newBooking: VisitBooking = {
      id: `BOOK-${Date.now()}`,
      queueCode: `MTR-${visitType === 'tatap_muka' ? 'TM' : 'TB'}-${randomNum}`,
      visitorName,
      visitorNik,
      visitorPhone: visitorPhone || '08123456789',
      visitorAddress: visitorAddress || 'Kota Metro, Lampung',
      relationship,
      inmateName,
      inmateBlock,
      visitDate,
      session: visitSession,
      sessionHours,
      visitType,
      luggageItems: luggageNotes,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'Terkonfirmasi'
    };

    addBooking(newBooking);
    setBookingSuccess(true);
    onTicketGenerated(newBooking);
  };

  // Handle Document Download
  const handleDownloadDoc = (doc: IntegrationDocument) => {
    recordDownload(doc.id);
    downloadIntegrationDoc(doc);
  };

  // Filtered Documents
  const filteredDocuments = documents.filter((doc) => {
    const matchCategory = selectedDocCategory === 'Semua' || doc.category === selectedDocCategory;
    const matchSearch = docSearchQuery.trim() === '' || 
      doc.title.toLowerCase().includes(docSearchQuery.toLowerCase()) ||
      doc.description.toLowerCase().includes(docSearchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const docCategories: string[] = ['Semua', 'PB', 'CB', 'CMB', 'Remisi', 'Surat Jaminan', 'Umum'];

  return (
    <section id="layanan" className="py-8 bg-white text-slate-800 scroll-mt-14">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-6">
          <span className="text-[10px] font-bold text-blue-800 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
            PELAYANAN TERPADU SATU PINTU (PTSP)
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-blue-950 mt-1 uppercase tracking-wide">
            Layanan Publik & Administrasi WBP
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            Informasi kunjungan tatap muka <strong>Senin - Jumat pukul {morningStart} - {morningEnd} WIB</strong>, pengunduhan berkas surat integrasi (PB/CB/Remisi), serta pelayanan bebas pungli.
          </p>
        </div>

        {/* Status Alert if Restricted */}
        {features.serviceStatus !== 'Buka Normal' && (
          <div className={`mb-5 p-3 rounded-lg flex items-center justify-between text-xs font-semibold ${
            features.serviceStatus === 'Dibatasi'
              ? 'bg-amber-50 border border-amber-200 text-amber-900'
              : 'bg-rose-50 border border-rose-200 text-rose-900'
          }`}>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>
                <strong>Pemberitahuan:</strong> Status layanan saat ini: <strong>{features.serviceStatus}</strong>. Kuota harian disesuaikan menjadi {features.visitHoursSettings.dailyQuota} pengunjung.
              </span>
            </div>
          </div>
        )}

        {/* Tab Selection */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex bg-slate-100 p-1 rounded-lg border border-slate-200 flex-wrap justify-center gap-1">
            <button
              onClick={() => setActiveTab('jadwal')}
              className={`px-3 sm:px-4 py-1.5 rounded-md font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'jadwal'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-blue-900'
              }`}
            >
              1. Jadwal & Syarat Kunjungan
            </button>

            <button
              onClick={() => setActiveTab('integrasi')}
              className={`px-3 sm:px-4 py-1.5 rounded-md font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'integrasi'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-blue-900'
              }`}
            >
              2. Berkas & Integrasi (PB, CB, Remisi)
            </button>

          </div>
        </div>

        {/* TAB 1: JADWAL & PERSYARATAN (JAM KUNJUNGAN MULAI 09.00) */}
        {activeTab === 'jadwal' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Notice Jam Kunjungan 09.00 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-700 shrink-0" />
                <span>
                  <strong>Informasi Jam Kunjungan:</strong> Kunjungan tatap muka dilayani <strong>Senin sampai Jumat, pukul {morningStart} - {morningEnd} WIB</strong>. Kunjungan dilakukan langsung di loket Lapas; tidak ada pendaftaran online.
                </span>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider shrink-0">
                100% Bebas Biaya
              </span>
            </div>

            {/* Schedule Cards Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {VISIT_SCHEDULES.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-xs hover:border-blue-600 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-blue-950 uppercase tracking-wide">
                        {item.day}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 uppercase">
                        {item.category}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mb-3">{item.targetGroup}</p>

                    <div className="space-y-1.5 text-xs text-slate-700 bg-slate-50 p-2.5 rounded border border-slate-200">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3 text-blue-600" /> Jam Kunjungan:
                        </span>
                        <span className="font-bold text-slate-900">{item.morningTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-500">
                    {item.notes}
                  </div>
                </div>
              ))}
            </div>

            {/* Terms & Prohibitions Grid */}
            <div className="grid md:grid-cols-2 gap-3 pt-2">
              {/* Requirements */}
              <div className="bg-emerald-50/60 rounded-lg p-4 border border-emerald-200">
                <div className="flex items-center gap-2 mb-3 text-emerald-900 font-bold text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <h3 className="uppercase tracking-wider text-xs">Persyaratan Berkunjung</h3>
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  {VISIT_RULES.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prohibitions */}
              <div className="bg-rose-50/60 rounded-lg p-4 border border-rose-200">
                <div className="flex items-center gap-2 mb-3 text-rose-900 font-bold text-sm">
                  <Ban className="w-4 h-4 text-rose-600" />
                  <h3 className="uppercase tracking-wider text-xs">Barang Dilarang Keras (Zero Halinar)</h3>
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  {VISIT_RULES.prohibitedItems.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: INTEGRASI & REMISI (DOWNLOAD SURAT & KALKULATOR 2/3) */}
        {activeTab === 'integrasi' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* 1. SECTION PUSAT UNDUHAN FORMAT SURAT (PB, CB, CMB, REMISI, SURAT JAMINAN) */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 bg-yellow-50 text-yellow-900 border border-yellow-200 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-1">
                    <Download className="w-3 h-3 text-yellow-700" />
                    <span>Pusat Unduhan Formulir Resmi PTSP</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-blue-950 uppercase tracking-wide">
                    Download Berkas & Format Surat Usulan Integrasi
                  </h3>
                  <p className="text-slate-500 text-xs mt-0.5">
                    Format surat jaminan, permohonan PB, CB, CMB, dan usulan remisi. Pemilik website dapat menambah atau menghapus berkas dokumen sesuai kebutuhan.
                  </p>
                </div>

                <button
                  onClick={() => setIsAddDocModalOpen(true)}
                  className="bg-yellow-500 hover:bg-yellow-400 text-blue-950 font-bold px-3.5 py-2 rounded text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Tambah Dokumen Surat</span>
                </button>
              </div>

              {/* Filters & Search Bar */}
              <div className="pt-3 pb-2 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                {/* Category Pills */}
                <div className="flex flex-wrap items-center gap-1 w-full sm:w-auto">
                  {docCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedDocCategory(cat)}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        selectedDocCategory === cat
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari surat / permohonan..."
                    value={docSearchQuery}
                    onChange={(e) => setDocSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Document Cards Grid */}
              {filteredDocuments.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded border border-dashed border-slate-200 text-slate-500 text-xs">
                  Tidak ditemukan dokumen pada kategori "{selectedDocCategory}". Klik <strong>+ Tambah Dokumen Surat</strong> untuk menambahkan format baru.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
                  {filteredDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="bg-slate-50 hover:bg-white rounded-lg p-3.5 border border-slate-200 hover:border-blue-400 transition-all duration-150 flex flex-col justify-between shadow-xs group"
                    >
                      <div>
                        {/* Top badges */}
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <span className="text-[9px] font-black uppercase tracking-wider bg-yellow-100 text-yellow-900 border border-yellow-300 px-1.5 py-0.5 rounded">
                            {doc.category}
                          </span>
                          <span className="text-[9px] font-mono font-bold bg-white text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded">
                            {doc.fileFormat} • {doc.fileSize}
                          </span>
                        </div>

                        {/* Title */}
                        <h4 className="font-bold text-xs text-blue-950 leading-snug group-hover:text-blue-600 transition-colors mb-1.5">
                          {doc.title}
                        </h4>

                        {/* Description */}
                        <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                          {doc.description}
                        </p>
                      </div>

                      {/* Footer & Actions */}
                      <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400">
                          {doc.downloadCount}x diunduh
                        </span>

                        <div className="flex items-center gap-1.5">
                          {/* Delete Document Button */}
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Hapus dokumen "${doc.title}"?`)) {
                                deleteDocument(doc.id);
                              }
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                            title="Hapus format surat ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Download Button */}
                          <button
                            type="button"
                            onClick={() => handleDownloadDoc(doc)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shadow-xs cursor-pointer active:scale-95"
                            title="Download Format Surat Resmi"
                          >
                            <Download className="w-3 h-3 text-yellow-300" />
                            <span>Download</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. KALKULATOR 1/2 DAN 2/3 MASA PIDANA */}
            {features.integrationCalcEnabled && (
              <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 shadow-xs">
                <div className="mb-4 pb-2 border-b border-slate-200">
                  <div className="inline-flex items-center gap-1.5 bg-yellow-50 text-yellow-800 border border-yellow-200 px-2 py-0.5 rounded text-[10px] font-bold mb-1 uppercase tracking-wider">
                    <Calculator className="w-3 h-3" />
                    <span>Simulasi Transparansi Masa Pidana</span>
                  </div>
                  <h3 className="text-sm font-bold text-blue-950 uppercase tracking-wide">
                    Kalkulator 1/2 dan 2/3 Masa Pidana WBP
                  </h3>
                  <p className="text-slate-500 text-xs mt-0.5">
                    Keluarga dapat menghitung estimasi tanggal pemenuhan syarat substantif Asimilasi (1/2 masa pidana) dan Pembebasan Bersyarat PB / CMB (2/3 masa pidana).
                  </p>
                </div>

                <form onSubmit={handleCalculateIntegration} className="grid sm:grid-cols-3 gap-3 mb-4">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                      Lama Pidana: Tahun
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={calcYears}
                      onChange={(e) => setCalcYears(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                      Lama Pidana: Bulan
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={11}
                      value={calcMonths}
                      onChange={(e) => setCalcMonths(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                      Tanggal Mulai Ditahan / Eksekusi
                    </label>
                    <input
                      type="date"
                      value={calcStartDate}
                      onChange={(e) => setCalcStartDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold focus:border-blue-600"
                    />
                  </div>

                  <div className="sm:col-span-3 flex justify-end">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Calculator className="w-3.5 h-3.5 text-yellow-300" />
                      <span>Hitung Tanggal 1/2 & 2/3 Pidana</span>
                    </button>
                  </div>
                </form>

                {/* Calculation Output Card */}
                {calcResults && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 animate-in fade-in">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-blue-950 pb-1 border-b border-slate-200">
                      Hasil Simulasi Perhitungan Masa Integrasi:
                    </h4>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="bg-white p-3 rounded border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                          Syarat Asimilasi (1/2 Pidana)
                        </span>
                        <span className="text-sm font-bold text-blue-900 mt-0.5 block">
                          {calcResults.halfDate}
                        </span>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Telah menjalani sekurang-kurangnya 6 bulan</span>
                      </div>

                      <div className="bg-white p-3 rounded border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                          Syarat Pembebasan Bersyarat (2/3 Pidana)
                        </span>
                        <span className="text-sm font-bold text-emerald-700 mt-0.5 block">
                          {calcResults.twoThirdsDate}
                        </span>
                        <span className="text-[10px] text-slate-500 mt-0.5 block">Minimal 2/3 tersebut tidak kurang dari 9 bulan</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-600 bg-white p-2.5 rounded border border-slate-200">
                      <span className="font-bold text-slate-800">Catatan Penting:</span> {calcResults.asimilasiEligible} Perhitungan belum termasuk potongan remisi resmi yang diperoleh pada 17 Agustus & Hari Raya Keagamaan.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 3. Program Details */}
            <div className="grid md:grid-cols-2 gap-3">
              {INTEGRATION_PROGRAMS.map((prog, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-lg p-3.5 border border-slate-200 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <h4 className="text-sm font-bold text-blue-950">{prog.title}</h4>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded uppercase">
                        {prog.cost}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mb-3">{prog.description}</p>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block">
                        Syarat Utama:
                      </span>
                      <ul className="space-y-1 text-xs text-slate-600">
                        {prog.requirements.map((req, rIdx) => (
                          <li key={rIdx} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-4 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                    Diusulkan oleh Tim Pengamat Pemasyarakatan (TPP) Lapas Kelas IIA Metro.
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal Tambah Dokumen Surat Baru */}
      <ModalTambahDokumen
        isOpen={isAddDocModalOpen}
        onClose={() => setIsAddDocModalOpen(false)}
        onAdd={(docData) => {
          addDocument(docData);
          alert(`Dokumen "${docData.title}" berhasil ditambahkan ke daftar unduhan!`);
        }}
      />
    </section>
  );
}
