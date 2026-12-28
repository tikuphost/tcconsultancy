export type PageView =
  | 'home'
  | 'about'
  | 'services'
  | 'projects'
  | 'clients'
  | 'careers'
  | 'blog'
  | 'contact';

export interface ProjectItem {
  id: string;
  name: string;
  service: string;
  client: string;
  value: string;
  consultant: string;
  location: string;
  category: 'Commercial' | 'Infrastructure' | 'Education' | 'Hospitality' | 'Government' | 'Industrial' | string;
  status: 'completed' | 'in_progress';
  image: string;
  isFeatured?: boolean;
  featured?: boolean;
  enabled?: boolean;
  coordinates?: { x: number; y: number; label: string } | [number, number] | any;
  year?: string;
  description?: string;
}

export interface ServiceDetail {
  id: string;
  slug: string;
  title: string;
  shortDesc: string;
  iconName: string;
  enabled?: boolean;
  stages: {
    title: string;
    description: string;
    points: string[];
  }[];
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverImage: string;
  category: string;
  tags: string[];
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  contributorEmail?: string;
  status: 'draft' | 'pending' | 'published' | 'rejected';
  readTime: number;
  publishedAt: string;
  moderationFeedback?: string;
}

export interface HomepageSectionConfig {
  id: string;
  label: string;
  enabled: boolean;
  title: string;
  subtitle: string;
  badgeText?: string;
}

export interface PageMetaConfig {
  id: string;
  slug: string;
  title: string;
  metaDescription: string;
  keywords: string;
}

export interface AdminUserItem {
  id: number;
  username: string;
  email: string;
  name: string;
  role: 'super_admin' | 'website_admin' | 'content_editor' | 'blog_moderator' | 'support_agent';
  created_at?: string;
  last_login_at?: string;
}

export interface MediaItem {
  id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  file_path: string;
  uploaded_by?: string;
  created_at: string;
}

export interface ChatTag {
  id: string;
  name?: string;
  label?: string;
  slug?: string;
  color?: string;
  colour?: string;
  description?: string;
  isSystem: boolean;
  usageCount: number;
}

export interface ChatMessage {
  id: string;
  sessionId?: string;
  sender: 'customer' | 'staff' | 'system' | 'agent';
  senderName: string;
  senderAvatar?: string;
  message: string;
  timestamp: string;
  read?: boolean;
  attachments?: string[];
}

export interface ChatSession {
  id: string;
  contactIdentifier?: string;
  customerName: string;
  customerEmail: string;
  customerCompany: string;
  customerCountry: string;
  status: 'open' | 'pending' | 'resolved' | 'active' | 'waiting_agent' | 'closed';
  priority: 'low' | 'normal' | 'urgent';
  tags: string[]; // Multi-tag array
  adminNotes?: string;
  staffNotes?: string;
  assignedAgent?: string;
  lastActive?: string;
  lastMessageText?: string;
  lastMessageTime?: string;
  unreadAdminCount?: number;
  unreadStaffCount?: number;
  unreadCustomerCount: number;
  createdAt?: string;
  updatedAt?: string;
  messages: ChatMessage[];
}

export interface HeroBanner {
  id: string;
  badge: string;
  title: string;
  titleHighlight?: string;
  subtitle: string;
  imageUrl: string;
  ctaText?: string;
  ctaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  trustPoints?: string[];
  active?: boolean;
}

export interface RFQLineItem {
  id: string;
  service: string;
  description: string;
  unit: string;
  quantity: number;
  unitRateAED: number;
  amountAED: number;
  unitRate?: number;
  total?: number;
}

export interface Quotation {
  id: string;
  rfqNumber: string;
  customerName: string;
  companyName: string;
  email: string;
  phone: string;
  projectTitle: string;
  projectLocation: string;
  city?: string;
  projectBrief?: string;
  sector: string;
  status: 'Pending' | 'Quoted' | 'Negotiating' | 'Confirmed' | 'Shipped' | 'Declined';
  dateIssued: string;
  validUntil: string;
  items: RFQLineItem[];
  subtotalAED: number;
  discountPercent: number;
  vatPercent: number;
  totalAED: number;
  notes: string;
  adminPricingNotes?: string;
  customPricingAdded?: boolean;
  emailSentAt?: string;
  currency?: string;
}

export interface ClientPartner {
  id: string;
  name: string;
  sector: 'Government & Authorities' | 'Hospitality' | 'Education' | 'Industrial & Energy' | 'Real Estate & Development' | string;
  logoPlaceholder: string;
  logoUrl?: string;
  websiteUrl?: string;
  projectsCount: number;
  country: string;
  enabled?: boolean;
}

export interface SystemTelemetry {
  cpuLoadPercent: number;
  cpuCores: number;
  memoryUsedGB: number;
  memoryTotalGB: number;
  databaseUsedMB: number;
  databaseMaxMB: number;
  activeThreads: number;
  uptimeSeconds: number;
  cpuUsagePercent?: number;
  ramUsageMB?: number;
  ramTotalMB?: number;
  storageUsageGB?: number;
  storageTotalGB?: number;
  mysqlDbSizeMB?: number;
  mysqlMaxDbSizeMB?: number;
  mysqlConnections?: number;
  activeNodeAppSlots?: number;
  inodesUsed?: number;
  inodesMax?: number;
}

export interface BrandingConfig {
  siteName: string;
  siteTagline: string;
  siteLogoUrl: string;
  siteLogoDarkUrl: string;
  siteLogoMobileUrl: string;
  siteFaviconUrl: string;
  brandingUpdatedAt?: string;
  brandingUpdatedBy?: string;
}

export interface RichHomepageSection extends HomepageSectionConfig {
  ctaText?: string;
  ctaLink?: string;
  imageUrl?: string;
  stats?: Array<{ label: string; value: string; subtext?: string }>;
}

export interface AboutContentData {
  headline: string;
  introText: string;
  directorExperienceYears: string;
  directorBio: string;
  pillar1Title: string;
  pillar1Desc: string;
  pillar2Title: string;
  pillar2Desc: string;
  pillar3Title: string;
  pillar3Desc: string;
  missionText?: string;
  visionText?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  credentials: string;
  bio: string;
  image: string;
  enabled?: boolean;
}

export interface FaqItem {
  id: string;
  category: string;
  categoryLabel: string;
  question: string;
  answer: string;
  points?: string[];
  enabled?: boolean;
}

export type SocialPlatform =
  | 'linkedin'
  | 'whatsapp'
  | 'twitter'
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'website';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  enabled: boolean;
  showInFooter: boolean;
  showInContact: boolean;
  showFloating?: boolean;
  order?: number;
}
