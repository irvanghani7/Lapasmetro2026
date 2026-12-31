import { NewsArticle, ScheduleItem, IntegrationDocument, WebsiteFeatureConfig, LapasProfileType, BrandingConfig, AuthorUser } from '../types';

export const LAPAS_PROFILE: LapasProfileType = {
  name: 'Lembaga Pemasyarakatan Kelas IIA Metro',
  shortName: 'Lapas Kelas IIA Metro',
  ministry: 'Kementerian Imigrasi dan Pemasyarakatan Republik Indonesia',
  kanwil: 'Direktorat Jenderal Pemasyarakatan - Kanwil Lampung',
  statusBadge: 'Wilayah Bebas Korupsi (WBK)',
  motto: 'PRIMA (Profesional, Responsif, Integritas, Melayani, Akuntabel)',
  tagline: 'Mewujudkan Pemasyarakatan yang Profesional & Humanis',
  address: 'Jl. Jend. Ahmad Yani No. 213, Kel. Iringmulyo, Kec. Metro Timur, Kota Metro, Lampung 34111',
  phone: '(0725) 41709',
  whatsappHumas: '0812-7890-4170',
  email: 'lapas_metro@yahoo.co.id',
  openingHoursOffice: 'Senin - Jumat: 08.00 - 16.00 WIB',
  openingHoursVisit: 'Senin - Jumat: 09.00 - 11.00 WIB',
  vision: 'Mewujudkan Lembaga Pemasyarakatan Kelas IIA Metro yang berkeadilan, berkepastian hukum, dan berintegritas tinggi dalam membentuk Warga Binaan Pemasyarakatan yang mandiri serta produktif.',
  missions: [
    'Melaksanakan pembinaan kepribadian dan kemandirian secara terencana, terarah, dan berkelanjutan.',
    'Menyelenggarakan pemeliharaan keamanan, ketertiban, dan penegakan disiplin berbasis pemenuhan hak asasi manusia.',
    'Memberikan pelayanan publik yang transparan, mudah diakses, cepat, dan 100% bebas dari pungutan liar (Zero Pungli).',
    'Membangun sinergitas dengan aparat penegak hukum (APH), pemerintah daerah, dan stakeholder kemasyarakatan.',
    'Meningkatkan profesionalisme, kompetensi, dan akuntabilitas seluruh jajaran petugas pemasyarakatan.'
  ],
  serviceValues: [
    { code: 'P', title: 'Profesional', desc: 'Bekerja sesuai SOP, dedikasi tinggi, dan kompetensi teruji.' },
    { code: 'R', title: 'Responsif', desc: 'Cepat tanggap dalam melayani kebutuhan masyarakat dan WBP.' },
    { code: 'I', title: 'Integritas', desc: 'Menjunjung kejujuran, anti-gratifikasi, dan bebas korupsi.' },
    { code: 'M', title: 'Melayani', desc: 'Pelayanan ramah, santun, humanis, tanpa diskriminasi.' },
    { code: 'A', title: 'Akuntabel', desc: 'Seluruh kinerja dan anggaran dapat dipertanggungjawabkan.' }
  ],
  statsSDP: {
    capacity: 450,
    currentInmates: 582,
    convicts: 448, // Narapidana
    detainees: 134, // Tahanan
    rehabParticipants: 60,
    independenceTraining: 125,
    zeroPungliCompliance: '100% GRATIS',
    lastUpdated: '05 September 2026'
  }
};

export const DEFAULT_BRANDING_CONFIG: BrandingConfig = {
  heroBackgroundUrl: 'https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=1600&q=85',
  heroOverlayOpacity: 70,
  heroOverlayColor: 'navy',
  effect3DEnabled: true,
  effect3DMode: 'parallax',
  effect3DIntensity: 3,
  logoKemenimipasUrl: '/assets/logo-kemenimipas.png',
  logoPemasyarakatanUrl: '/assets/logo-pemasyarakatan.png',
  profilePhotoUrl: '/assets/foto-kepala-lapas.jpg'
};

export const DEFAULT_AUTHOR_USER: AuthorUser = {
  username: 'admin',
  displayName: 'Tim Humas Lapas Kelas IIA Metro',
  role: 'Author & Pengelola Utama',
  email: 'lapas_metro@yahoo.co.id'
};

export const VISIT_SCHEDULES: ScheduleItem[] = [
  {
    day: 'Senin',
    category: 'Pidana Umum (Tipidum)',
    targetGroup: 'Warga Binaan Kasus Pidana Umum',
    morningTime: '09.00 - 11.00 WIB',
    afternoonTime: '',
    notes: 'Kunjungan tatap muka keluarga inti (Maks. 3 orang dewasa + anak)',
    isAvailable: true
  },
  {
    day: 'Selasa',
    category: 'Khusus Narkotika (Blok B)',
    targetGroup: 'Warga Binaan Perkara Narkotika',
    morningTime: '09.00 - 11.00 WIB',
    afternoonTime: '',
    notes: 'Keluarga inti terdaftar di Kartu Keluarga (KK)',
    isAvailable: true
  },
  {
    day: 'Rabu',
    category: 'Pidana Umum & Prioritas Disabilitas/Lansia',
    targetGroup: 'Warga Binaan Tipidum & Pengunjung Rentan',
    morningTime: '09.00 - 11.00 WIB',
    afternoonTime: '',
    notes: 'Disediakan jalur khusus ramah HAM, kursi roda & ruang laktasi',
    isAvailable: true
  },
  {
    day: 'Kamis',
    category: 'Khusus Narkotika & Tahanan Pengadilan',
    targetGroup: 'Tahanan & Narapidana Narkotika',
    morningTime: '09.00 - 11.00 WIB',
    afternoonTime: '',
    notes: 'Untuk tahanan wajib menyertakan surat izin besuk dari pihak penahan',
    isAvailable: true
  },
  {
    day: 'Jumat',
    category: 'Kunjungan Umum',
    targetGroup: 'Seluruh Blok Hunian WBP',
    morningTime: '09.00 - 11.00 WIB',
    afternoonTime: '',
    notes: 'Kunjungan tatap muka langsung di loket Lapas (tanpa pendaftaran online)',
    isAvailable: true
  }
];

export const VISIT_RULES = {
  requirements: [
    'Membawa KTP Elektronik / Paspor / SIM asli pengunjung yang masih berlaku.',
    'Membawa Kartu Keluarga (KK) asli atau legalisir yang membuktikan hubungan keluarga inti (orang tua, suami/istri, anak, saudara kandung).',
    'Bagi pembesuk Tahanan, wajib membawa Surat Izin Berkunjung asli dari pihak yang menahan (Kepolisian / Kejaksaan / Pengadilan).',
    'Berpakaian rapi, sopan, dan beretika (tidak memakai celana pendek, pakaian transparan, atau sandal jepit).',
    'Setiap narapidana hanya dapat dikunjungi oleh 1 rombongan keluarga per sesi (maksimal 3 pengunjung dewasa).'
  ],
  prohibitedItems: [
    'Telepon genggam (HP), kamera, modem, power bank, atau alat komunikasi/perekam jenis apapun (wajib dititipkan di loker gratis).',
    'Senjata api, senjata tajam, gunting, silet, jarum, dan bahan berbahaya lainnya.',
    'Narkoba, psikotropika, obat-obatan keras tanpa resep dokter Lapas, dan minuman beralkohol.',
    'Uang tunai dalam jumlah berlebih (transaksi di kantin Lapas menggunakan Kartu E-Money / Brizzi).',
    'Makanan dalam kaleng utuh yang belum dibuka, botol kaca, serta makanan yang berkuah pekat tanpa wadah transparan.'
  ]
};

export const INTEGRATION_PROGRAMS = [
  {
    title: 'Pembebasan Bersyarat (PB)',
    description: 'Program pembinaan untuk mengintegrasikan narapidana dan anak ke dalam kehidupan masyarakat setelah memenuhi syarat tertentu.',
    requirements: [
      'Telah menjalani paling sedikit 2/3 (dua pertiga) dari masa pidananya, dengan ketentuan 2/3 masa pidana tersebut sekurang-kurangnya 9 (sembilan) bulan.',
      'Berkelakuan baik selama menjalani masa pidana sekurang-kurangnya 9 bulan terakhir dihitung sebelum tanggal 2/3 masa pidana.',
      'Telah mengikuti program pembinaan dengan predikat baik sesuai Sistem Penilaian Pembinaan Narapidana (SPPN).',
      'Masyarakat dapat menerima program kegiatan pembinaan narapidana (rekomendasi Litmas dari Bapas).',
      'Surat jaminan kesanggupan dari keluarga penjamin yang diketahui oleh Lurah/Kepala Desa setempat.'
    ],
    cost: 'Rp 0,- (GRATIS TANPA BIAYA)'
  },
  {
    title: 'Cuti Bersyarat (CB)',
    description: 'Bentuk integrasi bagi narapidana dengan vonis pidana penjara paling lama 1 tahun 6 bulan atau pidana singkat.',
    requirements: [
      'Pidana penjara paling lama 1 (satu) tahun 6 (enam) bulan.',
      'Telah menjalani paling sedikit 2/3 (dua pertiga) dari masa pidananya.',
      'Berkelakuan baik selama menjalani masa pidana sekurang-kurangnya 6 bulan terakhir.',
      'Ada jaminan dari keluarga yang diketahui Kepala Desa/Lurah setempat.',
      'Laporan Penelitian Kemasyarakatan (Litmas) dari Pembimbing Kemasyarakatan Bapas.'
    ],
    cost: 'Rp 0,- (GRATIS TANPA BIAYA)'
  },
  {
    title: 'Cuti Menjelang Bebas (CMB)',
    description: 'Kesempatan bagi narapidana untuk beradaptasi dengan lingkungan masyarakat sebelum benar-benar bebas murni.',
    requirements: [
      'Telah menjalani sekurang-kurangnya 2/3 (dua pertiga) masa pidana dengan ketentuan tidak kurang dari 9 bulan.',
      'Berkelakuan baik dan tidak sedang menjalani hukuman disiplin (Bebas Register F).',
      'Jangka waktu cuti menjelang bebas sebesar remisi terakhir, paling lama 3 (tiga) bulan.',
      'Ada penjamin keluarga dan surat jaminan resmi bermaterai.'
    ],
    cost: 'Rp 0,- (GRATIS TANPA BIAYA)'
  },
  {
    title: 'Remisi (Pengurangan Masa Pidana)',
    description: 'Hak narapidana yang diberikan pada hari peringatan Proklamasi Kemerdekaan RI (Remisi Umum) dan hari raya keagamaan (Remisi Khusus).',
    requirements: [
      'Telah menjalani masa pidana lebih dari 6 (enam) bulan.',
      'Berkelakuan baik dibuktikan dengan tidak sedang menjalani hukuman disiplin dalam kurun waktu 6 bulan terakhir.',
      'Telah aktif mengikuti program pembinaan yang diselenggarakan oleh Lapas dengan predikat baik.',
      'Memenuhi syarat administratif sesuai regulasi perundang-undangan.'
    ],
    cost: 'Rp 0,- (GRATIS TANPA BIAYA)'
  }
];

export const NEWS_DATA: NewsArticle[] = [
  {
    id: 'berita-1',
    title: 'Pemberdayaan Kemandirian WBP: Lapas Metro Panen Sayuran Hidroponik & Produksi Roti "Metro Bakery"',
    category: 'Pembinaan',
    date: '03 September 2026',
    author: 'Humas Lapas Metro',
    imageUrl: 'https://images.unsplash.com/photo-1595855759920-86582396756a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Warga Binaan Pemasyarakatan (WBP) Lapas Kelas IIA Metro kembali menunjukkan produktivitas nyata melalui panen selada hidroponik segar dan inovasi roti aneka rasa buatan unit bimbingan kerja.',
    content: [
      'METRO – Lembaga Pemasyarakatan Kelas IIA Metro terus menggenjot pembinaan kemandirian bagi Warga Binaan Pemasyarakatan (WBP). Kali ini, Sarana Asimilasi dan Edukasi (SAE) Lapas Metro berhasil memanen ratusan kilogram sayuran hijau jenis selada dan pakcoy berbasis hidroponik.',
      'Tak hanya sektor pertanian modern, unit bimbingan kerja tata boga "Metro Bakery" yang dikelola WBP di bawah bimbingan instruktur bersertifikasi juga memproduksi aneka roti manis yang higienis dan diminati masyarakat sekitar serta mitra koperasi.',
      'Kepala Lapas Kelas IIA Metro menyampaikan bahwa pembekalan keterampilan ini bertujuan agar warga binaan memiliki bekal wirausaha nyata ketika kembali dan berintegrasi dengan masyarakat luas. Seluruh hasil penjualan dikelola secara transparan dan sebagian disalurkan menjadi premi (upah) tabungan resmi bagi WBP.'
    ],
    readTime: '3 menit baca'
  },
  {
    id: 'berita-2',
    title: 'Deklarasi Janji Kinerja & Komitmen Bersama Pembangunan Zona Integritas Menuju WBBM Lapas Metro',
    category: 'Zona Integritas',
    date: '28 Agustus 2026',
    author: 'Tim Pokja ZI Metro',
    imageUrl: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Setelah sukses meraih predikat Wilayah Bebas dari Korupsi (WBK), seluruh jajaran pegawai Lapas Kelas IIA Metro menandatangani Pakta Integritas menuju Wilayah Birokrasi Bersih dan Melayani (WBBM).',
    content: [
      'KOTA METRO – Bertempat di aula serbaguna Lapas Kelas IIA Metro, seluruh pejabat struktural dan staf fungsional menggelar apel penandatanganan komitmen bersama dan pakta integritas pelaksanaan tugas tahun anggaran 2026.',
      'Kegiatan ini disaksikan langsung oleh perwakilan Forkopimda Kota Metro, Ombudsman RI Perwakilan Lampung, dan aparat penegak hukum setempat. Penegasan ini membuktikan keseriusan Lapas Metro dalam memberantas praktik pungutan liar, percaloan kunjungan, maupun gratifikasi.',
      '"Pelayanan kami kepada keluarga warga binaan adalah 100% tanpa biaya. Kami mengajak seluruh warga Kota Metro untuk bersama-sama mengawal integritas ini," tegas Kalapas dalam amanatnya.'
    ],
    readTime: '4 menit baca'
  },
  {
    id: 'berita-3',
    title: 'Tingkatkan Kualitas Ibadah, Ratusan Warga Binaan Ikuti Pembinaan Kerohanian di Masjid At-Taubah',
    category: 'Kegiatan',
    date: '20 Agustus 2026',
    author: 'Subsi Bimkemaswat',
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Bekerja sama dengan Kementerian Agama Kota Metro, Lapas Metro rutin menyelenggarakan kelas tahsin Al-Qur\'an, kajian fiqih, serta kebaktian rohani bagi warga binaan Kristiani di Gereja Imanuel Lapas.',
    content: [
      'METRO – Pembinaan spiritual memegang peranan sentral dalam transformasi mental dan karakter warga binaan. Di Masjid At-Taubah lingkungan dalam Lapas Kelas IIA Metro, ratusan santri warga binaan tekun mengikuti program pengentasan buta aksara hijaiyah dan hafalan juz amma.',
      'Bagi warga binaan non-muslim, pembinaan rohani juga dilaksanakan secara setara di Gereja Imanuel Lapas Metro dengan menghadirkan pendeta pembina dari persekutuan gereja mitra di Lampung.',
      'Penilaian keaktifan ibadah ini menjadi salah satu instrumen penting dalam Sistem Penilaian Pembinaan Narapidana (SPPN) sebagai dasar usulan remisi dan program integrasi sosial.'
    ],
    readTime: '3 menit baca'
  },
  {
    id: 'berita-4',
    title: 'Sinergi Bersama BNNK Metro: Razia Gabungan Blok Hunian & Tes Urine Berkala Bebas HALINAR',
    category: 'Keamanan',
    date: '14 Agustus 2026',
    author: 'KPLP Lapas Metro',
    imageUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    excerpt: 'Lapas Kelas IIA Metro bersama Badan Narkotika Nasional Kota Metro dan personel Kodim 0411/KM melakukan razia penggeledahan blok hunian dan tes urine acak sebagai komitmen Zero Halinar.',
    content: [
      'METRO – Sebagai wujud implementasi 3 Kunci Pemasyarakatan Maju + Back to Basics (Deteksi Dini, Berantas Narkoba, dan Sinergitas APH), Lapas Kelas IIA Metro menggelar sidak mendadak.',
      'Penggeledahan menyasar seluruh blok hunian kamar hunian guna memastikan tidak ada peredaran telepon seluler ilegal, instalasi listrik liar, maupun benda terlarang. Di saat yang sama, 50 sampel urine petugas dan perwakilan WBP diuji oleh tim medis BNNK Metro dengan hasil seluruhnya negatif.',
      'Kegiatan berlangsung humanis, tertib, dan kondusif, mencerminkan kesiapsiagaan deteksi dini stabilitas keamanan di dalam lingkungan Lapas.'
    ],
    readTime: '4 menit baca'
  }
];

export const INITIAL_BOOKINGS = [
  {
    id: 'BOOK-001',
    queueCode: 'MTR-K-014',
    visitorName: 'Siti Rahmawati',
    visitorNik: '1872015409890002',
    visitorPhone: '081379224411',
    visitorAddress: 'Jl. Ki Hajar Dewantara, Metro Timur',
    relationship: 'Istri Kandung',
    inmateName: 'Ahmad Fauzi bin Sudirman',
    inmateRegNumber: 'BI.24/MTR/2024',
    inmateBlock: 'Blok B (Kamar 04)',
    visitDate: '2026-09-08',
    session: 'pagi' as const,
    sessionHours: '09.00 - 10.30 WIB',
    visitType: 'tatap_muka' as const,
    luggageItems: 'Makanan kering (lauk pauk masak sendiri dalam tupperware bening), pakaian ganti 2 stel',
    createdAt: '2026-09-05 14:20',
    status: 'Terkonfirmasi' as const
  }
];

export const INITIAL_COMPLAINTS = [
  {
    id: 'CMP-101',
    ticketCode: 'LPS-MTR-2026-0042',
    fullName: 'Bambang Irawan',
    phone: '082181234900',
    email: 'bambang.irawan90@gmail.com',
    category: 'Pelayanan Kunjungan' as const,
    description: 'Mohon agar ruang tunggu loket pendaftaran ditambah kipas angin atau pendingin ruangan karena pada jam padat sesi pagi terasa cukup panas bagi anak-anak dan lansia.',
    dateIncident: '2026-08-25',
    isAnonymous: false,
    status: 'Tindak Lanjut' as const,
    adminResponse: 'Terima kasih atas masukannya. Bagian Urusan Umum Lapas Metro telah menambahkan 2 unit standing fan di ruang tunggu loket A dan akan mengoptimalkan penyejuk udara.',
    createdAt: '2026-08-25 10:15'
  }
];

export const INITIAL_INTEGRATION_DOCUMENTS: IntegrationDocument[] = [
  {
    id: 'DOC-001',
    title: 'Surat Pernyataan Kesanggupan Jaminan Keluarga (PB/CB/CMB)',
    category: 'Surat Jaminan',
    fileFormat: 'DOCX',
    fileSize: '42 KB',
    description: 'Format baku surat pernyataan kesanggupan keluarga penjamin bermaterai Rp 10.000 dan diketahui Kepala Desa/Lurah setempat untuk usulan Pembebasan Bersyarat (PB) atau Cuti Bersyarat (CB).',
    downloadCount: 384,
    lastUpdated: '01 September 2026',
    templateContent: `KEMENTERIAN HUKUM DAN HAK ASASI MANUSIA RI
KANTOR WILAYAH LAMPUNG
LEMBAGA PEMASYARAKATAN KELAS IIA METRO
Alamat: Jl. Jend. Ahmad Yani No. 213, Kota Metro 34111

SURAT PERNYATAAN JAMINAN KESANGGUPAN KELUARGA
(UNTUK USULAN PEMBEBASAN BERSYARAT / CUTI BERSYARAT)

Yang bertanda tangan di bawah ini:
Nama Lengkap            : [NAMA KELUARGA PENJAMIN]
Nomor Induk Kependudukan: [NIK KTP PENJAMIN]
Tempat, Tanggal Lahir   : [TEMPAT, TGL LAHIR]
Pekerjaan               : [PEKERJAAN]
Hubungan Keluarga       : [ISTRI / SUAMI / ORANG TUA / ANAK KANDUNG]
Alamat Lengkap          : [ALAMAT LENGKAP SESUAI KTP / DOMISILI]
Nomor Telepon / WA      : [NOMOR HP / WHATSAPP AKTIF]

Dengan ini menyatakan bersungguh-sungguh dan penuh tanggung jawab bersedia menjadi JAMINAN bagi Warga Binaan Pemasyarakatan (WBP):
Nama Warga Binaan       : [NAMA LENGKAP WARGA BINAAN]
Nomor Registrasi Instansi: [NO. REGISTRASI / PERKARA]
Perkara / Pasal         : [PASAL PIDANA]
Lama Pidana (Vonis)     : [LAMA PIDANA]
Ekspirasi Bebas Murni   : [TANGGAL BEBAS MURNI]

Menyatakan sanggup:
1. Turut membimbing, mengawasi, dan membina yang bersangkutan agar mematuhi seluruh ketentuan dan norma hukum di masyarakat selama menjalani program integrasi sosial.
2. Menjamin bahwa yang bersangkutan tidak akan melarikan diri, tidak melakukan tindak pidana pengulangan (residivis), dan bersedia melapor secara rutin ke Balai Pemasyarakatan (Bapas) pembimbing.
3. Menjamin tempat tinggal, nafkah, serta lingkungan yang kondusif bagi yang bersangkutan.
4. Bersedia dipanggil dan memberikan keterangan kepada pihak Lapas Kelas IIA Metro dan Bapas sewaktu-waktu dibutuhkan.

Demikian surat pernyataan jaminan ini saya buat dengan sebenarnya tanpa paksaan dari pihak manapun untuk dipergunakan sebagai kelengkapan berkas usulan integrasi sosial di Lapas Kelas IIA Metro.

Metro, .............................. 2026

Mengetahui,
Kepala Desa / Lurah Setempat            Yang Membuat Pernyataan (Penjamin)

                                        (Materai Rp 10.000)
(...................................)   (...................................)
NIP:                                    NIK:`
  },
  {
    id: 'DOC-002',
    title: 'Formulir Permohonan Pembebasan Bersyarat (PB)',
    category: 'PB',
    fileFormat: 'DOCX',
    fileSize: '38 KB',
    description: 'Surat permohonan resmi pengusulan integrasi Pembebasan Bersyarat dari keluarga yang ditujukan kepada Kepala Lapas Kelas IIA Metro.',
    downloadCount: 295,
    lastUpdated: '28 Agustus 2026',
    templateContent: `Perihal : Permohonan Usulan Pembebasan Bersyarat (PB)
Lampiran: 1 (satu) Berkas Persyaratan

Kepada Yth.
Kepala Lembaga Pemasyarakatan Kelas IIA Metro
di Metro

Dengan hormat,
Saya yang bertanda tangan di bawah ini selaku keluarga / penjamin dari Warga Binaan Pemasyarakatan:
Nama Pemohon (Penjamin) : [NAMA PENJAMIN]
NIK                     : [NIK PENJAMIN]
Alamat Domisili         : [ALAMAT PENJAMIN]
Hubungan dengan WBP     : [HUBUNGAN KELUARGA]

Bermaksud mengajukan permohonan pemberian program Pembebasan Bersyarat (PB) atas nama Narapidana:
Nama Narapidana         : [NAMA NARAPIDANA]
Perkara / UU Pidana     : [PERKARA]
Lama Pidana             : [LAMA PIDANA]
Telah Menjalani         : 2/3 (Dua per Tiga) Masa Pidana

Sebagai bahan pertimbangan Bapak Kepala Lapas Kelas IIA Metro, bersama surat ini kami lampirkan dokumen pendukung:
1. Fotokopi KTP Penjamin dan Kartu Keluarga (KK) yang telah dilegalisir.
2. Surat Pernyataan Jaminan Kesanggupan Keluarga bermaterai Rp 10.000.
3. Surat Keterangan Domisili Penjamin dari Kepala Desa / Lurah setempat.
4. Salinan Putusan Pengadilan (Inkracht) dan Berita Acara Pelaksanaan Putusan (BA-8).
5. Surat Keterangan Bebas dari Hukuman Disiplin (Bebas Register F).
6. Laporan Perkembangan SPPN (Sistem Penilaian Pembinaan Narapidana).

Demikian surat permohonan ini kami sampaikan, atas perhatian dan kebijaksanaan Bapak Kepala Lapas Kelas IIA Metro diucapkan terima kasih.

Hormat kami,
Pemohon (Keluarga Penjamin)


(...................................)`
  },
  {
    id: 'DOC-003',
    title: 'Formulir Permohonan Cuti Bersyarat (CB)',
    category: 'CB',
    fileFormat: 'DOCX',
    fileSize: '35 KB',
    description: 'Surat permohonan Cuti Bersyarat bagi narapidana dengan vonis pidana pendek (maksimal 1 tahun 6 bulan) atau telah menjalani 2/3 masa pidana.',
    downloadCount: 210,
    lastUpdated: '25 Agustus 2026',
    templateContent: `Perihal : Permohonan Program Cuti Bersyarat (CB)
Lampiran: 1 (satu) Berkas Persyaratan

Kepada Yth.
Kepala Lapas Kelas IIA Metro
di Kota Metro

Dengan hormat,
Saya yang bertanda tangan di bawah ini:
Nama Penjamin           : [NAMA PENJAMIN]
NIK                     : [NIK PENJAMIN]
Hubungan Keluarga       : [HUBUNGAN KELUARGA]
Alamat                  : [ALAMAT LENGKAP]

Dengan ini memohon agar Warga Binaan Pemasyarakatan:
Nama WBP                : [NAMA WBP]
Nomor Register          : [NOMOR REGISTRASI]
Vonis Pidana            : [VONIS HUKUMAN]

Dapat diusulkan untuk memperoleh program Cuti Bersyarat (CB) sesuai Permenkumham RI. WBP telah menjalani sekurang-kurangnya 2/3 dari masa pidana dan berkelakuan baik.

Kelengkapan berkas terlampir lengkap:
1. Surat Pernyataan Jaminan bermaterai Rp 10.000.
2. KTP dan Kartu Keluarga Penjamin.
3. Surat Keterangan dari Kepala Desa / Lurah.
4. Salinan Putusan Pengadilan yang berkekuatan hukum tetap.

Metro, .............................. 2026
Pemohon,

(...................................)`
  },
  {
    id: 'DOC-004',
    title: 'Formulir Permohonan Cuti Menjelang Bebas (CMB)',
    category: 'CMB',
    fileFormat: 'DOCX',
    fileSize: '34 KB',
    description: 'Formulir permohonan cuti adaptasi sosial menjelang bebas bagi warga binaan yang telah memenuhi ketentuan perundang-undangan.',
    downloadCount: 165,
    lastUpdated: '20 Agustus 2026',
    templateContent: `KEMENTERIAN HUKUM DAN HAK ASASI MANUSIA RI
LEMBAGA PEMASYARAKATAN KELAS IIA METRO

SURAT PERMOHONAN CUTI MENJELANG BEBAS (CMB)
Nomor: W.9.PAS.PAS.4-PK.01.04.06-...........

Kepada Yth.
Kepala Kantor Wilayah Kementerian Hukum dan HAM Lampung
c.q. Kepala Lapas Kelas IIA Metro
di Metro

Yang mengajukan permohonan:
Nama Narapidana         : [NAMA NARAPIDANA]
Tempat / Tanggal Lahir  : [TEMPAT / TGL LAHIR]
Pasal / Perkara         : [PASAL PIDANA]
Lama Pidana             : [LAMA PIDANA]
Tanggal 2/3 Pidana      : [TANGGAL 2/3 PIDANA]
Ekspirasi Bebas         : [TANGGAL EKSPIRASI]

Nama Penjamin           : [NAMA PENJAMIN]
Hubungan                : [HUBUNGAN KELUARGA]
Alamat Penjamin         : [ALAMAT PENJAMIN]

Menyatakan telah memenuhi syarat administratif dan substantif untuk menjalani Cuti Menjelang Bebas (CMB) maksimal sebesar remisi terakhir dan tidak lebih dari 3 (tiga) bulan.

Metro, .................... 2026
Tanda Tangan Narapidana                 Tanda Tangan Penjamin

(........................)              (........................)`
  },
  {
    id: 'DOC-005',
    title: 'Blangko Checklist Kelengkapan Usulan Remisi Narapidana',
    category: 'Remisi',
    fileFormat: 'DOCX',
    fileSize: '40 KB',
    description: 'Daftar kelengkapan berkas usulan remisi (Remisi Umum 17 Agustus & Remisi Khusus Hari Raya Keagamaan) berbasis Sistem Penilaian Pembinaan Narapidana (SPPN).',
    downloadCount: 420,
    lastUpdated: '17 Agustus 2026',
    templateContent: `LEMBAGA PEMASYARAKATAN KELAS IIA METRO
TIM PENGAMAT PEMASYARAKATAN (TPP)

CHECKLIST KELENGKAPAN BERKAS USULAN REMISI
(REMISI UMUM / REMISI KHUSUS HARI RAYA KEAGAMAAN)

Nama Narapidana         : [NAMA NARAPIDANA]
No. Register Lapas      : [NO. REGISTER]
Kamar / Blok            : [BLOK HUNIAN]
Agama                   : [AGAMA]
Tanggal Mulai Ditahan   : [TGL DITAHAN]
Lama Pidana             : [VONIS PIDANA]

PERSYARATAN ADMINISTRATIF & SUBSTANTIF:
[ ] 1. Salinan Surat Putusan Pengadilan (Inkracht) dan Berita Acara BA-8.
[ ] 2. Surat Keterangan Telah Menjalani Masa Pidana Minimal 6 (Enam) Bulan.
[ ] 3. Surat Bebas Pelanggaran Tata Tertib (Bebas Register F) selama 6 bulan terakhir.
[ ] 4. Laporan Penilaian SPPN (Sistem Penilaian Pembinaan Narapidana) Predikat Baik.
[ ] 5. Bagi Perkara Khusus: Surat Keterangan Bekerja Sama (Justice Collaborator) atau bukti pembayaran denda/uang pengganti (jika ada).
[ ] 6. Berita Acara Sidang Tim Pengamat Pemasyarakatan (TPP) Lapas Kelas IIA Metro.

Catatan Petugas Verifikator:
...............................................................................................
Dinyatakan: [ MEMENUHI SYARAT / BELUM MEMENUHI SYARAT ]

Metro, ................................... 2026
Petugas Registrasi & Bimbingan Kemasyarakatan,


(................................................)`
  },
  {
    id: 'DOC-006',
    title: 'Surat Pernyataan Bebas Narkoba & Bebas Hukuman Disiplin (Register F)',
    category: 'Umum',
    fileFormat: 'PDF',
    fileSize: '48 KB',
    description: 'Format surat pernyataan tertib bertandatangan narapidana dan kepala regu pengamanan, menjamin kepatuhan Zero Halinar di lingkungan Lapas Metro.',
    downloadCount: 310,
    lastUpdated: '10 Agustus 2026',
    templateContent: `LEMBAGA PEMASYARAKATAN KELAS IIA METRO
KOMITMEN ZERO HALINAR (HP, PUNGLI, NARKOBA)

SURAT PERNYATAAN BEBAS REGISTER F & BEBAS PENYALAHGUNAAN NARKOBA

Saya yang bertanda tangan di bawah ini:
Nama Lengkap    : [NAMA LENGKAP WBP]
Nomor Registrasi: [NO. REGISTRASI]
Blok / Kamar    : [BLOK / KAMAR]

Dengan ini menyatakan dengan sebenar-benarnya bahwa selama menjalani pidana di Lapas Kelas IIA Metro:
1. Tidak pernah melakukan pelanggaran tata tertib dan TIDAK tercatat dalam Register F (Buku Catatan Pelanggaran Tata Tertib Narapidana).
2. Tidak pernah menyalahgunakan narkoba, tidak memiliki telepon seluler secara ilegal, dan mematuhi seluruh arahan petugas.
3. Bersedia dibatalkan usulan program integrasi (PB/CB/CMB/Remisi) apabila di kemudian hari terbukti melanggar pernyataan ini.

Metro, ........................... 2026
Warga Binaan Pemasyarakatan,

(Materai 10.000)
(.......................................)`
  }
];

export const DEFAULT_FEATURE_CONFIG: WebsiteFeatureConfig = {
  onlineBookingEnabled: false,
  complaintEnabled: true,
  integrationCalcEnabled: true,
  statsSectionEnabled: true,
  newsSectionEnabled: true,
  serviceStatus: 'Buka Normal',
  emergencyAlert: {
    enabled: false,
    type: 'warning',
    title: 'Pengumuman Penting Lapas Metro',
    message: 'Layanan kunjungan tatap muka tetap buka normal dengan jam kunjungan Senin - Jumat pukul 09.00 - 11.00 WIB. Pelayanan 100% bebas biaya.'
  },
  runningAnnouncement: {
    enabled: true,
    text: 'Selamat datang di Portal Resmi Lapas Kelas IIA Metro. Kunjungan Tatap Muka dilayani Senin - Jumat pukul 09.00 - 11.00 WIB langsung di loket. Pelayanan 100% GRATIS TANPA BIAYA & Anti Pungli.'
  },
  visitHoursSettings: {
    morningStart: '09.00',
    morningEnd: '11.00',
    afternoonStart: '',
    afternoonEnd: '11.00',
    dailyQuota: 120,
    notes: 'Kunjungan tatap muka Senin - Jumat pukul 09.00 - 11.00 WIB. Tidak ada pendaftaran online.'
  }
};
