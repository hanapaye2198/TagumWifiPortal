export type UserRole = 'resident' | 'visitor' | 'student' | 'employee';

export type AnnouncementCategory =
  | 'city-hall'
  | 'health'
  | 'education'
  | 'traffic'
  | 'tourism'
  | 'disaster'
  | 'social-welfare';

export type AnnouncementPriority = 'standard' | 'priority' | 'urgent';

export interface Announcement {
  id: string;
  title: string;
  summary: string;
  body: string[];
  category: AnnouncementCategory;
  publishedAt: string;
  isPinned?: boolean;
  priority: AnnouncementPriority;
  officeId: string;
  barangayId?: string;
  tags: string[];
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  source: string;
  url: string;
  imageUrl?: string | null;
  category?: string | null;
  publishedAt: string;
}

export interface BarangayNotice {
  id: string;
  title: string;
  summary: string;
  publishedAt: string;
}

export interface Barangay {
  id: string;
  name: string;
  population: number;
  areaHectares: number;
  summary: string;
  districtLabel: string;
  facilities: string[];
  localNotices: BarangayNotice[];
  contactPhone: string;
  contactEmail: string;
  address: string;
  highlights: string[];
  isPilot?: boolean;
}

export interface ServiceCategory {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  overview: string;
  icon: string;
  accentColor: string;
  officeId: string;
  instructions: string[];
  eligibility: string[];
  featureBullets: string[];
  contactInfo: string;
}

export type OfficeCategory =
  | 'city-services'
  | 'health'
  | 'education'
  | 'tourism'
  | 'traffic'
  | 'emergency'
  | 'social-welfare';

export interface OfficeContact {
  id: string;
  name: string;
  category: OfficeCategory;
  description: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  location: string;
  officeHours: string;
  isEmergency?: boolean;
  tags: string[];
}

export type AlertSeverity = 'info' | 'watch' | 'critical';

export interface EmergencyAlert {
  id: string;
  title: string;
  summary: string;
  advisory: string[];
  severity: AlertSeverity;
  publishedAt: string;
  status: 'active' | 'resolved';
  hotlineIds: string[];
}

export interface EmergencyGuide {
  id: string;
  title: string;
  icon: string;
  steps: string[];
}

export interface TourismPlace {
  id: string;
  name: string;
  category: string;
  description: string;
  location: string;
  visitingHours: string;
  visitorInfo: string[];
  highlights: string[];
  accentStart: string;
  accentEnd: string;
}

export type NetworkPreviewMode = 'auto' | 'demo-connected' | 'demo-disconnected';

export type WifiSecurityType = 'WPA' | 'WEP' | 'nopass' | 'unknown';

export type WifiAccessMethod = 'qr' | 'direct';

export interface NetworkStatus {
  isConnected: boolean;
  networkType: 'wifi' | 'cellular' | 'unknown' | 'none';
  supportState: 'supported' | 'unsupported' | 'unknown';
  portalStatus: 'reachable' | 'unreachable' | 'unknown';
  signalStrength?: string;
  lastCheckedAt: string;
  detectionMode: 'demo' | 'transport-only';
  note: string;
  accessSummary: string[];
  detectedSsid: string | null;
}

export interface WifiQrPayload {
  rawValue: string;
  ssid: string;
  password: string | null;
  security: WifiSecurityType;
  hidden: boolean;
  scannedAt: string;
  isTagumOfficial: boolean;
  accessMethod?: WifiAccessMethod;
}

export interface PortalRegistration {
  mobileNumber: string;
  userId: string;
  registeredAt: string;
}

export type VoucherPaymentMethod = 'gcash' | 'maya' | 'coins';

export interface WifiVoucherPlan {
  id: string;
  name: string;
  pricePhp: number;
  validityLabel: string;
  durationHours: number;
  speedLabel: string;
  description: string;
  featureBullets: string[];
}

export interface VoucherPurchase {
  id: string;
  planId: string;
  planName: string;
  voucherCode: string;
  paymentMethod: VoucherPaymentMethod;
  amountPhp: number;
  purchasedAt: string;
  expiresAt: string | null;
  status: 'ready' | 'active' | 'expired';
}

export interface NotificationPreferences {
  announcements: boolean;
  emergency: boolean;
  services: boolean;
  tourism: boolean;
}

export interface User {
  fullName: string;
  role: UserRole;
  mobileNumber: string | null;
  portalUserId: string | null;
  portalRegisteredAt: string | null;
  activeVoucher: VoucherPurchase | null;
  preferredBarangayId: string | null;
  notificationPreferences: NotificationPreferences;
  bookmarkedServiceIds: string[];
  savedOfficeIds: string[];
}

export interface QueryEnvelope<T> {
  data: T;
  lastUpdated: string;
  source: 'mock' | 'cache' | 'demo' | 'live';
}
