import { useEffect, useState } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

const EVT = 'buka-kebijakan-privasi';

/** Panggil dari mana saja untuk membuka halaman Kebijakan Privasi. */
export function bukaKebijakanPrivasi() {
  window.dispatchEvent(new Event(EVT));
}

/** Tautan teks yang membuka Kebijakan Privasi (aman dipakai di dalam label/form). */
export function TautanPrivasi({ children = 'Kebijakan Privasi', className = '' }: { children?: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        bukaKebijakanPrivasi();
      }}
      className={`underline underline-offset-2 hover:opacity-80 cursor-pointer ${className}`}
      style={{ background: 'none', border: 0, padding: 0, font: 'inherit', color: 'inherit' }}
    >
      {children}
    </button>
  );
}

export function KebijakanPrivasiModal() {
  const { profileData } = usePortal();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(EVT, on);
    try {
      if (new URLSearchParams(window.location.search).has('privasi')) setOpen(true);
    } catch {
      /* abaikan */
    }
    return () => window.removeEventListener(EVT, on);
  }, []);

  const close = () => {
    setOpen(false);
    try {
      if (new URLSearchParams(window.location.search).has('privasi')) window.history.replaceState({}, '', window.location.pathname);
    } catch {
      /* abaikan */
    }
  };

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);

  if (!open) return null;

  const H = ({ children }: { children: React.ReactNode }) => <h3 className="font-extrabold text-blue-950 text-sm mt-5 mb-1.5">{children}</h3>;
  const P = ({ children }: { children: React.ReactNode }) => <p className="text-xs text-slate-700 leading-relaxed mb-2">{children}</p>;
  const L = ({ items }: { items: string[] }) => (
    <ul className="list-disc pl-5 text-xs text-slate-700 leading-relaxed space-y-1 mb-2">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/80 flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-labelledby="privasi-judul">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="bg-blue-950 text-white px-5 py-4 flex items-start justify-between gap-3 border-b border-yellow-500/40">
          <div>
            <h2 id="privasi-judul" className="font-extrabold text-base flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-yellow-400" /> Kebijakan Privasi & Pelindungan Data Pribadi
            </h2>
            <p className="text-[11px] text-blue-200 mt-0.5">{profileData.name}</p>
          </div>
          <button onClick={close} className="p-1 text-blue-200 hover:text-white cursor-pointer" title="Tutup">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 pb-5">
          <P>
            Kebijakan ini menjelaskan bagaimana {profileData.name} (selanjutnya "kami") mengumpulkan, menggunakan, menyimpan, dan melindungi data pribadi Anda
            saat memakai website ini, sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.
          </P>

          <H>1. Data yang kami kumpulkan</H>
          <L
            items={[
              'Akun generator surat: alamat email, kata sandi (disimpan dalam bentuk terenkripsi oleh penyedia autentikasi, tidak dapat kami baca), nama lengkap, NIK, alamat, nomor HP, dan foto KTP.',
              'Isian surat: data penjamin dan warga binaan yang Anda ketik saat membuat surat. Data ini diproses di perangkat Anda dan tidak kami simpan di server setelah jendela generator ditutup.',
              'Pengaduan: uraian pengaduan, kategori, dan (bila Anda isi) nama, nomor HP, serta email. Pengaduan dapat dikirim secara anonim.',
              'Pendaftaran kunjungan: data yang Anda isi pada formulir kunjungan.',
              'Data teknis terbatas di perangkat Anda (penyimpanan lokal browser) untuk menyimpan tampilan halaman dan percobaan masuk, bukan untuk pelacakan iklan.',
            ]}
          />

          <H>2. Tujuan penggunaan</H>
          <L
            items={[
              'Memverifikasi bahwa pengguna generator surat adalah orang yang terdaftar.',
              'Menindaklanjuti pengaduan dan memberi tanggapan melalui nomor tiket.',
              'Mengelola jadwal dan antrean kunjungan.',
              'Menjaga keamanan layanan dari penyalahgunaan.',
            ]}
          />
          <P>Kami tidak menjual data Anda dan tidak memakainya untuk iklan atau tujuan lain di luar yang tertulis di atas.</P>

          <H>3. Dasar pemrosesan</H>
          <P>
            Pemrosesan data akun dan foto KTP didasarkan pada persetujuan Anda saat mendaftar. Pengaduan dan kunjungan diproses untuk menjalankan layanan publik yang Anda minta.
          </P>

          <H>4. Penyimpanan dan keamanan</H>
          <L
            items={[
              'Data disimpan di layanan basis data terkelola (Supabase). Foto KTP disimpan di penyimpanan privat yang tidak dapat dibuka publik.',
              'Akses data pribadi dibatasi bagi pengelola yang berwenang dan dilindungi verifikasi dua langkah.',
              'Kami menerapkan pembatasan akses di tingkat basis data, enkripsi saat data dikirim (HTTPS), dan pembatasan percobaan masuk.',
              'Tidak ada sistem yang sepenuhnya kebal. Bila terjadi kebocoran data pribadi, kami akan memberi tahu pihak terdampak sesuai ketentuan yang berlaku.',
            ]}
          />

          <H>5. Lama penyimpanan</H>
          <P>
            Data akun dan foto KTP disimpan selama akun Anda aktif dan dihapus atas permintaan Anda. Pengaduan dan data kunjungan disimpan selama diperlukan untuk tindak lanjut dan
            pertanggungjawaban layanan, lalu dihapus atau dianonimkan sesuai ketentuan kearsipan yang berlaku bagi satuan kerja.
          </P>

          <H>6. Berbagi data</H>
          <P>
            Data Anda tidak dibagikan ke pihak lain, kecuali kepada penyedia infrastruktur yang menjalankan layanan atas nama kami (hosting dan basis data), atau bila diwajibkan oleh
            peraturan perundang-undangan atau permintaan resmi aparat yang berwenang.
          </P>

          <H>7. Hak Anda</H>
          <L
            items={[
              'Meminta akses dan salinan data pribadi Anda.',
              'Meminta perbaikan data yang tidak akurat.',
              'Meminta penghapusan akun, data, dan foto KTP Anda.',
              'Menarik persetujuan pemrosesan data kapan saja (layanan generator surat dapat tidak lagi tersedia bagi akun tersebut).',
              'Mengajukan keberatan atau pengaduan terkait pengelolaan data pribadi Anda.',
            ]}
          />

          <H>8. Cara menghubungi kami</H>
          <P>
            Untuk menggunakan hak di atas, hubungi kami dengan menyebutkan email akun Anda:
            <br />
            Email: <strong>{profileData.email}</strong>
            <br />
            Telepon: <strong>{profileData.phone}</strong>
            <br />
            Alamat: {profileData.address}
          </P>

          <H>9. Perubahan kebijakan</H>
          <P>Kebijakan ini dapat diperbarui. Versi terbaru selalu tersedia pada halaman ini.</P>

          <p className="text-[10px] text-slate-400 mt-4">Terakhir diperbarui: Desember 2026.</p>
        </div>
      </div>
    </div>
  );
}
