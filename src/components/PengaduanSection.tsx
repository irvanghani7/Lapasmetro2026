import { useState, type FormEvent } from 'react';
import { ShieldAlert, Send, Search, CheckCircle2, MessageSquare, AlertCircle, PhoneCall, ExternalLink } from 'lucide-react';
import { ComplaintReport, ComplaintCategory } from '../types';
import { LAPAS_PROFILE } from '../data/portalData';
import { usePortal } from '../context/PortalContext';

export function PengaduanSection() {
  const { submitComplaint, trackComplaint } = usePortal();
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  
  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Pelayanan Kunjungan');
  const [dateIncident, setDateIncident] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  // Search Ticket State
  const [searchTicket, setSearchTicket] = useState('');
  const [searchedReport, setSearchedReport] = useState<ComplaintReport | null>(null);
  const [searchNotFound, setSearchNotFound] = useState(false);

  const [honeypot, setHoneypot] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!description.trim() || sending) return;
    // Kolom jebakan (honeypot): manusia tidak melihatnya, robot mengisinya. Pura-pura berhasil agar robot tidak mencoba lagi.
    if (honeypot) return;
    if (description.trim().length < 5) return;

    // Kode tiket acak 6 karakter agar tidak bisa ditebak dari urutan
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const rnd = crypto.getRandomValues(new Uint8Array(6));
    const suffix = Array.from(rnd, (n) => alphabet[n % alphabet.length]).join('');
    const newTicketCode = `LPS-MTR-${new Date().getFullYear()}-${suffix}`;

    const newReport: ComplaintReport = {
      id: `CMP-${Date.now()}`,
      ticketCode: newTicketCode,
      fullName: isAnonymous ? 'Anonim (Dirahasiakan)' : fullName,
      phone: phone || '-',
      email: email || '-',
      category,
      description,
      dateIncident,
      isAnonymous,
      status: 'Proses Verifikasi',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };

    setSending(true);
    setSendError('');
    const res = await submitComplaint(newReport);
    setSending(false);
    if (!res.ok) {
      setSendError(res.message || 'Laporan gagal dikirim. Coba lagi.');
      return;
    }
    setSubmittedTicket(newTicketCode);
    setDescription('');
    setFullName('');
    setPhone('');
    setEmail('');
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!searchTicket.trim()) return;

    const found = await trackComplaint(searchTicket);

    if (found) {
      setSearchedReport(found);
      setSearchNotFound(false);
    } else {
      setSearchedReport(null);
      setSearchNotFound(true);
    }
  };

  return (
    <section id="pengaduan" className="py-6 bg-slate-50 text-slate-800 scroll-mt-12 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-3 md:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-6 pb-2 border-b border-slate-200">
          <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
            INTEGRITAS & PENGAWASAN
          </span>
          <h2 className="text-base sm:text-lg font-bold text-blue-950 mt-1 mb-1 uppercase tracking-wide">
            Saluran Pengaduan Masyarakat & WBS
          </h2>
          <p className="text-slate-500 text-xs leading-relaxed">
            Komitmen kami untuk mewujudkan pelayanan yang bersih dan transparan. Sampaikan aspirasi, kendala pelayanan, atau indikasi penyimpangan dengan jaminan kerahasiaan identitas.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-3">
          {/* Left Column: Complaint Form */}
          <div className="lg:col-span-7 bg-white rounded-lg p-4 sm:p-5 border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-blue-950 mb-1 flex items-center gap-1.5 uppercase tracking-wide">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>Formulir Pengaduan Resmi</span>
            </h3>
            <p className="text-[11px] text-slate-500 mb-4">
              Laporan Anda akan ditindaklanjuti secara langsung oleh Tim Pengawasan Internal Lapas Kelas IIA Metro.
            </p>

            {submittedTicket && (
              <div className="mb-4 p-3 rounded bg-emerald-50 border border-emerald-300 text-emerald-900 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-bold text-xs">Laporan Berhasil Dikirim!</div>
                  Simpan Nomor Tiket Pengaduan Anda: <span className="font-mono font-bold text-blue-900">{submittedTicket}</span>. Anda dapat melacak status penanganannya pada kolom di sebelah kanan.
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                <label>Jangan diisi</label>
                <input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Nama Pelapor
                  </label>
                  <input
                    type="text"
                    maxLength={150}
                    disabled={isAnonymous}
                    placeholder={isAnonymous ? 'Dirahasiakan (Anonim)' : 'Nama Lengkap Anda'}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-600 disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Nomor WhatsApp / HP
                  </label>
                  <input
                    type="tel"
                    maxLength={40}
                    disabled={isAnonymous}
                    placeholder={isAnonymous ? 'Dirahasiakan' : '081234567890'}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-600 disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <input
                  type="checkbox"
                  id="anonymousCheck"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 w-3.5 h-3.5 cursor-pointer"
                />
                <label htmlFor="anonymousCheck" className="text-xs text-slate-600 font-medium cursor-pointer">
                  Kirim sebagai Anonim (Rahasiakan Identitas Saya)
                </label>
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Kategori Pengaduan <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-600"
                  >
                    <option>Pelayanan Kunjungan</option>
                    <option>Dugaan Pungli / Gratifikasi</option>
                    <option>Disiplin & Sikap Petugas</option>
                    <option>Kesehatan & Makanan WBP</option>
                    <option>Fasilitas & Sarpras</option>
                    <option>Lain-lain</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-1">
                    Tanggal Kejadian <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={dateIncident}
                    onChange={(e) => setDateIncident(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Uraian Detail Pengaduan <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  maxLength={3000}
                  rows={3}
                  placeholder="Jelaskan secara kronologis kendala, lokasi loket/blok, waktu kejadian, dan pihak yang terlibat..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="pt-1">
                {sendError && (
                  <p role="alert" className="mb-2 text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded p-2">{sendError}</p>
                )}
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full bg-rose-700 hover:bg-rose-800 disabled:opacity-60 text-white py-2 rounded font-bold text-xs uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sending ? 'Mengirim…' : 'Kirim Laporan Pengaduan'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Track Ticket & Other Channels */}
          <div className="lg:col-span-5 space-y-3">
            {/* Ticket Tracker */}
            <div className="bg-white rounded-lg p-4 sm:p-5 border border-slate-200 shadow-xs">
              <h3 className="text-sm font-bold text-blue-950 mb-1 flex items-center gap-1.5 uppercase tracking-wide">
                <Search className="w-3.5 h-3.5 text-blue-600" />
                <span>Lacak Status Tiket Pengaduan</span>
              </h3>
              <p className="text-[11px] text-slate-500 mb-3">
                Masukkan kode tiket pengaduan yang Anda terima untuk melihat respon tindak lanjut.
              </p>

              <form onSubmit={handleSearch} className="flex gap-1.5 mb-3">
                <input
                  type="text"
                  placeholder="Contoh: LPS-MTR-2026-0042"
                  value={searchTicket}
                  onChange={(e) => setSearchTicket(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cari
                </button>
              </form>

              {/* Search Result display */}
              {searchedReport && (
                <div className="bg-slate-50 p-3 rounded border border-slate-200 text-xs space-y-2 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-blue-950 text-xs">{searchedReport.ticketCode}</span>
                    <span className="bg-yellow-100 text-yellow-900 border border-yellow-200 font-bold px-1.5 py-0.5 rounded text-[10px] uppercase">
                      {searchedReport.status}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Kategori:</span>
                    <span className="font-semibold text-slate-800 text-xs">{searchedReport.category}</span>
                  </div>
                  {searchedReport.description && (
<div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Uraian Laporan:</span>
                    <p className="text-slate-700 italic bg-white p-1.5 rounded border border-slate-200 text-xs">
                      "{searchedReport.description}"
                    </p>
                  </div>
)}
                  {searchedReport.adminResponse && (
                    <div className="bg-emerald-50 p-2 rounded border border-emerald-200 text-emerald-900">
                      <span className="font-bold block text-[10px] uppercase">Tanggapan Tindak Lanjut:</span>
                      <p className="mt-0.5 text-xs">{searchedReport.adminResponse}</p>
                    </div>
                  )}
                </div>
              )}

              {searchNotFound && (
                <div className="p-2.5 bg-rose-50 text-rose-800 rounded text-xs border border-rose-200 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Nomor tiket tidak ditemukan. Pastikan format nomor sudah benar.</span>
                </div>
              )}
            </div>

            {/* Other Official Channels */}
            <div className="bg-blue-950 text-white rounded-lg p-4 border border-blue-900 shadow-xs space-y-3">
              <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-wider">Saluran Resmi Lainnya</h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Anda juga dapat melapor melalui kontak resmi Humas atau portal pengaduan nasional:
              </p>

              <div className="space-y-2 text-xs">
                <a
                  href={`tel:${LAPAS_PROFILE.phone}`}
                  className="flex items-center justify-between p-2 rounded bg-white/10 hover:bg-white/15 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <PhoneCall className="w-3.5 h-3.5 text-yellow-400" />
                    <span className="text-xs">Call Center Pengaduan</span>
                  </div>
                  <span className="font-bold text-yellow-300 text-xs">{LAPAS_PROFILE.phone}</span>
                </a>

                <div className="flex items-center justify-between p-2 rounded bg-white/10">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-xs">WhatsApp Pengaduan</span>
                  </div>
                  <span className="font-bold text-emerald-300 text-xs">{LAPAS_PROFILE.whatsappHumas}</span>
                </div>

                <a
                  href="https://www.lapor.go.id"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2 rounded bg-white/10 hover:bg-white/15 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <ExternalLink className="w-3.5 h-3.5 text-blue-300" />
                    <span className="text-xs">Portal SP4N-LAPOR!</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-yellow-300 underline">Buka Portal</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
