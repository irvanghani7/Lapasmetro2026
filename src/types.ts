export type VisitType = 'tatap_muka' | 'titip_barang';

export type VisitSessionTime = 'pagi' | 'siang';

export interface VisitBooking {
  id: string;
  queueCode: string;
  visitorName: string;
  visitorNik: string;
  visitorPhone: string;
  visitorAddress: string;
  relationship: string;
  inmateName: string;
  inmateRegNumber?: string;
  inmateBlock?: string;
  visitDate: string;
  session: VisitSessionTime;
  sessionHours: string;
  visitType: VisitType;
  luggageItems?: string;
  createdAt: string;
  status: 'Terkonfirmasi' | 'Menunggu Verifikasi' | 'Selesai';
}

export type ComplaintCategory = 
  | 'Pelayanan Kunjungan' 
  | 'Dugaan Pungli / Gratifikasi' 
  | 'Disiplin & Sikap Petugas' 
  | 'Kesehatan & Makanan WBP' 
  | 'Fasilitas & Sarpras' 
  | 'Lain-lain';

export interface ComplaintReport {
  id: string;
  ticketCode: string;
  fullName: string;
  phone: string;
  email: string;
  category: ComplaintCategory;
  description: string;
  dateIncident: string;
  isAnonymous: boolean;
  status: 'Diterima' | 'Proses Verifikasi' | 'Tindak Lanjut' | 'Selesai';
  adminResponse?: string;
  createdAt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  category: 'Pembinaan' | 'Pelayanan' | 'Zona Integritas' | 'Keamanan' | 'Kegiatan';
  date: string;
  author: string;
  imageUrl: string;
  excerpt: string;
  content: string[];
  readTime: string;
}

export interface ScheduleItem {
  day: string;
  category: string;
  targetGroup: string;
  morningTime: string;
  afternoonTime: string;
  notes: string;
  isAvailable: boolean;
}

export type DocumentCategory = 'PB' | 'CB' | 'CMB' | 'Remisi' | 'Surat Jaminan' | 'Umum';

export interface IntegrationDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  fileFormat: 'DOCX' | 'PDF';
  fileSize: string;
  description: string;
  downloadCount: number;
  lastUpdated: string;
  templateContent: string;
}

export interface WebsiteFeatureConfig {
  onlineBookingEnabled: boolean;
  complaintEnabled: boolean;
  integrationCalcEnabled: boolean;
  statsSectionEnabled: boolean;
  newsSectionEnabled: boolean;
  serviceStatus: 'Buka Normal' | 'Dibatasi' | 'Tutup Sementara';
  emergencyAlert: {
    enabled: boolean;
    type: 'info' | 'warning' | 'danger';
    title: string;
    message: string;
  };
  runningAnnouncement: {
    enabled: boolean;
    text: string;
  };
  visitHoursSettings: {
    morningStart: string;
    morningEnd: string;
    afternoonStart: string;
    afternoonEnd: string;
    dailyQuota: number;
    notes: string;
  };
}

export interface AuthorUser {
  username: string;
  displayName: string;
  role: string;
  email: string;
  lastLogin?: string;
}

export interface BrandingConfig {
  heroBackgroundUrl: string;
  heroOverlayOpacity: number; // 10 to 90
  heroOverlayColor: 'navy' | 'blue' | 'slate' | 'emerald';
  effect3DEnabled: boolean;
  effect3DMode: 'parallax' | 'tilt' | 'depth';
  effect3DIntensity: number; // 1 to 5
  logoKemenimipasUrl: string;
  logoPemasyarakatanUrl: string;
  profilePhotoUrl: string;
}

export interface LapasProfileType {
  name: string;
  shortName: string;
  ministry: string;
  kanwil: string;
  statusBadge: string;
  motto: string;
  tagline: string;
  address: string;
  phone: string;
  whatsappHumas: string;
  email: string;
  openingHoursOffice: string;
  openingHoursVisit: string;
  vision: string;
  missions: string[];
  serviceValues: { code: string; title: string; desc: string }[];
  statsSDP: {
    capacity: number;
    currentInmates: number;
    convicts: number;
    detainees: number;
    rehabParticipants: number;
    independenceTraining: number;
    zeroPungliCompliance: string;
    lastUpdated: string;
  };
}
