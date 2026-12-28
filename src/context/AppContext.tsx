import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  PageView,
  ProjectItem,
  BlogPost,
  ChatTag,
  ChatSession,
  ChatMessage,
  Quotation,
  SystemTelemetry,
  BrandingConfig,
  RichHomepageSection,
  AboutContentData,
  TeamMember,
  ServiceDetail,
  ClientPartner,
  FaqItem,
  SocialLinkItem,
} from '../types';
import {
  INITIAL_PROJECTS,
  INITIAL_BLOG_POSTS,
  INITIAL_CHAT_TAGS,
  INITIAL_CHAT_SESSIONS,
  INITIAL_QUOTATIONS,
  SERVICE_PILLARS,
  SEED_CLIENTS,
} from '../data/seedData';
import { contentApi, enquiriesApi } from '../services/api';
import {
  LOCAL_MEDIA,
  normalizeProjectItem,
  normalizeBlogPost,
  resolveArchitecturalImage,
  withBasePath,
} from '../utils/mediaAssets';

interface ToastNotice {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  page: PageView;
  setPage: (p: PageView) => void;
  selectedServiceSlug: string | null;
  setSelectedServiceSlug: (s: string | null) => void;
  selectedPostSlug: string | null;
  setSelectedPostSlug: (s: string | null) => void;
  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;

  isAdminMode: boolean;
  setIsAdminMode: (admin: boolean) => void;
  adminTab: 'overview' | 'chat' | 'tags' | 'quotations' | 'projects' | 'blog' | 'database' | 'settings';
  setAdminTab: (tab: any) => void;

  isQuoteModalOpen: boolean;
  setIsQuoteModalOpen: (open: boolean) => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;

  projects: ProjectItem[];
  blogPosts: BlogPost[];
  chatTags: ChatTag[];
  chatSessions: ChatSession[];
  quotations: Quotation[];
  systemTelemetry: SystemTelemetry;
  telemetry: SystemTelemetry;
  toast: { message: string; type: 'success' | 'info' | 'warning' } | null;

  activeSessionId: string;
  setActiveSessionId: (id: string) => void;
  visitorSession: ChatSession | null;
  isChatSyncing: boolean;
  lastChatSyncedAt: string | null;

  // Customer Chat actions (isolated per visitor + server synced)
  sendCustomerMessage: (text: string, userMeta?: { name: string; email: string; company: string; country?: string }) => Promise<boolean>;
  refreshVisitorChat: () => Promise<void>;
  startNewVisitorChat: () => void;
  resumeVisitorSession: (sessionId: string, token: string) => Promise<boolean>;

  // Admin Chat actions (server synced)
  refreshChatSessions: (silent?: boolean) => Promise<void>;
  sendAgentMessage: (sessionId: string, text: string) => Promise<boolean>;
  sendStaffMessage: (sessionId: string, text: string) => Promise<boolean>;
  markSessionRead: (sessionId: string) => void;
  deleteChatSession: (sessionId: string) => Promise<boolean>;
  updateSessionTags: (sessionId: string, tags: string[]) => void;
  updateSessionStatus: (sessionId: string, status: ChatSession['status']) => void;
  updateSessionPriority: (sessionId: string, priority: ChatSession['priority']) => void;
  updateSessionNotes: (sessionId: string, notes: string) => void;
  assignSessionAgent: (sessionId: string, agent: string) => void;

  // Tag Management
  addTag: (label: string, colour: string) => void;
  updateTag: (id: string, updates: Partial<ChatTag>) => void;
  deleteTag: (id: string) => void;
  createChatTag: (name: string, color: string, description?: string) => void;
  updateChatTag: (id: string, updates: Partial<ChatTag>) => void;
  deleteChatTag: (id: string) => void;
  resetChatData: () => void;

  // Quotation actions
  addQuotation: (q: Quotation) => void;
  updateQuotationStatus: (id: string, status: Quotation['status']) => void;
  updateQuotation: (id: string, updates: Partial<Quotation>) => void;

  // Project actions
  addProject: (proj: ProjectItem) => void;
  updateProject: (id: string, updates: Partial<ProjectItem>) => void;
  deleteProject: (id: string) => void;

  // Blog moderation
  updateBlogPostStatus: (id: string, status: BlogPost['status'], feedback?: string) => void;
  addBlogPost: (post: BlogPost) => void;

  // Branding & Logo Management
  branding: BrandingConfig;
  updateBranding: (updates: Partial<BrandingConfig>) => Promise<boolean>;
  resetLogoToDefault: () => Promise<boolean>;
  resetFaviconToDefault: () => Promise<boolean>;

  // Shared CMS Content Store (Shared across Public Site and Admin Panel)
  homepageSections: RichHomepageSection[];
  setHomepageSections: React.Dispatch<React.SetStateAction<RichHomepageSection[]>>;
  aboutContent: AboutContentData;
  setAboutContent: React.Dispatch<React.SetStateAction<AboutContentData>>;
  aboutTeam: TeamMember[];
  setAboutTeam: React.Dispatch<React.SetStateAction<TeamMember[]>>;
  servicesContent: ServiceDetail[];
  setServicesContent: React.Dispatch<React.SetStateAction<ServiceDetail[]>>;
  clientsContent: ClientPartner[];
  setClientsContent: React.Dispatch<React.SetStateAction<ClientPartner[]>>;
  careersJobs: any[];
  setCareersJobs: React.Dispatch<React.SetStateAction<any[]>>;
  faqsContent: FaqItem[];
  setFaqsContent: React.Dispatch<React.SetStateAction<FaqItem[]>>;
  websiteSettings: Record<string, any>;
  setWebsiteSettings: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  navigationConfig: any[];
  setNavigationConfig: React.Dispatch<React.SetStateAction<any[]>>;
  footerConfig: any;
  setFooterConfig: React.Dispatch<React.SetStateAction<any>>;
  socialLinks: SocialLinkItem[];
  setSocialLinks: React.Dispatch<React.SetStateAction<SocialLinkItem[]>>;
  isContentLoading: boolean;

  // Shared CMS Save Actions
  saveHomepageSections: (sections: RichHomepageSection[]) => Promise<boolean>;
  saveAboutContent: (content: AboutContentData | { content: AboutContentData; team?: TeamMember[] }, team?: TeamMember[]) => Promise<boolean>;
  saveServicesContent: (services: ServiceDetail[]) => Promise<boolean>;
  saveClientsContent: (clients: ClientPartner[]) => Promise<boolean>;
  saveCareersJobs: (jobs: any[]) => Promise<boolean>;
  saveFaqsContent: (faqs: FaqItem[]) => Promise<boolean>;
  saveWebsiteSettings: (settings: Record<string, any>) => Promise<boolean>;
  saveNavigationConfig: (nav: any, footer?: any) => Promise<boolean>;
  saveSocialLinks: (links: SocialLinkItem[]) => Promise<boolean>;
  refreshAllContent: () => Promise<void>;

  // Toasts
  toasts: ToastNotice[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const safeParseLocalStorage = <T,>(key: string, fallback: T): T => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    if (Array.isArray(fallback)) {
      return Array.isArray(parsed) && parsed.length > 0 ? (parsed as T) : fallback;
    }
    return parsed && typeof parsed === 'object' ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
};

const safeSetLocalStorage = (key: string, value: any) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Gracefully handle storage quota or private mode restrictions
  }
};

const normalizeChatSessionItem = (s: any, idx = 0): ChatSession => {
  const id = s?.id ? String(s.id) : `session-${100 + idx}`;
  const rawMsgs = Array.isArray(s?.messages) ? s.messages : [];
  const messages: ChatMessage[] = rawMsgs
    .filter(Boolean)
    .map((m: any, mIdx: number) => ({
      id: m?.id ? String(m.id) : `m-${id}-${mIdx}`,
      sessionId: id,
      sender: m?.sender || 'customer',
      senderName: m?.senderName || (m?.sender === 'customer' ? s?.customerName || 'Inquirer' : 'Staff'),
      message: typeof m?.message === 'string' ? m.message : String(m?.text || m?.content || ''),
      timestamp: typeof m?.timestamp === 'string' ? m.timestamp : 'Recent',
      read: Boolean(m?.read),
      attachments: Array.isArray(m?.attachments) ? m.attachments.map(String).filter(Boolean) : [],
    }));

  const lastMsg = messages.length > 0 ? messages[messages.length - 1] : null;

  return {
    id,
    contactIdentifier: s?.contactIdentifier || s?.customerEmail || 'inquiry@tcconsultancy.in',
    customerName: s?.customerName || 'Anonymous Visitor',
    customerEmail: s?.customerEmail || 'info@tcconsultancy.in',
    customerCompany: s?.customerCompany || 'Direct Inquirer',
    customerCountry: s?.customerCountry || 'UAE',
    status: s?.status || 'open',
    priority: s?.priority || 'normal',
    tags: Array.isArray(s?.tags) ? s.tags.filter(Boolean).map(String) : [],
    adminNotes: s?.adminNotes || s?.staffNotes || '',
    staffNotes: s?.staffNotes || s?.adminNotes || '',
    assignedAgent: s?.assignedAgent || 'Eng. Tariq Al-Mansoor',
    lastActive: s?.lastActive || s?.lastMessageTime || s?.updatedAt || 'Today 09:00 AM',
    lastMessageText: s?.lastMessageText || lastMsg?.message || 'Inquiry registered',
    lastMessageTime: s?.lastMessageTime || s?.lastActive || 'Recent',
    unreadAdminCount: typeof s?.unreadAdminCount === 'number' ? s.unreadAdminCount : 0,
    unreadStaffCount: typeof s?.unreadStaffCount === 'number' ? s.unreadStaffCount : (s?.unreadAdminCount || 0),
    unreadCustomerCount: typeof s?.unreadCustomerCount === 'number' ? s.unreadCustomerCount : 0,
    createdAt: s?.createdAt || new Date().toISOString(),
    updatedAt: s?.updatedAt || new Date().toISOString(),
    messages,
  };
};

const normalizeServiceItem = (item: any, idx = 0): ServiceDetail => {
  const fallback = SERVICE_PILLARS.find((s) => s.id === item?.id || s.slug === item?.slug) || SERVICE_PILLARS[idx];
  const rawStages = Array.isArray(item?.stages) ? item.stages : (fallback?.stages || []);
  const stages = rawStages.filter(Boolean).map((st: any, sIdx: number) => ({
    title: st?.title || st?.name || `Stage ${sIdx + 1}`,
    description: st?.description || st?.summary || '',
    points: Array.isArray(st?.points)
      ? st.points.filter(Boolean).map(String)
      : Array.isArray(st?.activities)
      ? st.activities.filter(Boolean).map(String)
      : [],
  }));

  return {
    id: item?.id ? String(item.id) : (fallback?.id || `service-${idx + 1}`),
    slug: item?.slug ? String(item.slug) : (fallback?.slug || `service-${idx + 1}`),
    title: item?.title || fallback?.title || 'Engineering Service',
    shortDesc: item?.shortDesc || item?.description || item?.headline || fallback?.shortDesc || '',
    iconName: item?.iconName || item?.icon || fallback?.iconName || 'Building2',
    enabled: item?.enabled !== false,
    stages,
  };
};

const normalizeServicesList = (list: any): ServiceDetail[] => {
  if (!Array.isArray(list) || list.length === 0) return SERVICE_PILLARS;
  const normalized = list
    .filter(Boolean)
    .filter((item) => item?.id !== 'procurement' && item?.slug !== 'procurement-strategy')
    .map((item, idx) => normalizeServiceItem(item, idx));

  // Ensure newly added core pillars (Structural & MEP, TPI Services, Mechanical Trading)
  // are automatically present even when a returning browser has an older cached list.
  const existingIds = new Set(normalized.map((s) => s.id));
  const existingSlugs = new Set(normalized.map((s) => s.slug));
  for (const pillar of SERVICE_PILLARS) {
    if (!existingIds.has(pillar.id) && !existingSlugs.has(pillar.slug)) {
      normalized.push(pillar);
    }
  }
  return normalized;
};

const DEFAULT_BRAND_LOGO = '/images/tc-consultancy-logo.png';

const DEFAULT_BRANDING: BrandingConfig = {
  siteName: 'TC Consultancy FZC',
  siteTagline: 'Engineering & Project Management',
  siteLogoUrl: DEFAULT_BRAND_LOGO,
  siteLogoDarkUrl: '',
  siteLogoMobileUrl: DEFAULT_BRAND_LOGO,
  siteFaviconUrl: '',
};

const DEFAULT_HOMEPAGE_SECTIONS: RichHomepageSection[] = [
  {
    id: 'hero',
    label: 'Hero Master Section',
    enabled: true,
    title: 'ADDING VALUE THROUGH PROFESSIONAL ENGINEERING',
    subtitle: 'A comprehensive engineering consulting firm delivering design, project management, and commercial management services across the Middle East.',
    badgeText: 'ENGINEERING EXCELLENCE SINCE 2017',
    ctaText: 'OUR SERVICES',
    ctaLink: 'services',
    imageUrl: LOCAL_MEDIA.heroDubai
  },
  {
    id: 'expertise',
    label: 'Core Services & Disciplines',
    enabled: true,
    title: 'COMPREHENSIVE ENGINEERING CAPABILITIES',
    subtitle: 'From pre-design feasibility and FIDIC tender bills to on-site project governance and final dispute mitigation.',
    badgeText: 'DISCIPLINE COVERAGE'
  },
  {
    id: 'metrics',
    label: 'Performance Metrics & Impact Band',
    enabled: true,
    title: 'MEASURABLE TRACK RECORD IN GCC INFRASTRUCTURE',
    subtitle: 'Over 27 years of chartered commercial governance and structural engineering excellence.',
    badgeText: 'PORTFOLIO METRICS'
  },
  {
    id: 'clients',
    label: 'Institutional Clients & Partners',
    enabled: true,
    title: 'TRUSTED BY MINISTRIES & LEADING OPERATORS',
    subtitle: 'Earning and establishing the trust of regional government authorities and blue-chip developers.',
    badgeText: 'INSTITUTIONAL PARTNERSHIPS'
  },
  {
    id: 'map',
    label: 'GCC Regional Presence Map',
    enabled: true,
    title: 'REGIONAL FOOTPRINT ACROSS THE ARABIAN GULF',
    subtitle: 'Strategic operations spanning UAE, Kuwait, Qatar, Bahrain, and the Kingdom of Saudi Arabia.',
    badgeText: 'INTERACTIVE GEOGRAPHY'
  },
  {
    id: 'portfolio',
    label: 'Delivered Projects Showcase',
    enabled: true,
    title: 'SIGNATURE ASSIGNMENTS & COMMERCIAL LANDMARKS',
    subtitle: 'Representative track record across high-rise residential, aerospace infrastructure, and marine developments.',
    badgeText: 'CASE STUDIES'
  },
  {
    id: 'iso',
    label: 'ISO & Accreditations Trust Strip',
    enabled: true,
    title: 'ACCREDITED QUALITY MANAGEMENT SYSTEMS',
    subtitle: 'Strict adherence to ISO 9001:2015, RICS, and AACEI international standards.',
    badgeText: 'GOVERNANCE & STANDARDS'
  },
  {
    id: 'cta',
    label: 'Direct Consultation CTA Banner',
    enabled: true,
    title: 'COMMISSION AN INDEPENDENT COMMERCIAL AUDIT',
    subtitle: 'Connect directly with chartered quantity surveyors and principal structural consultants in our Sharjah HQ.',
    badgeText: 'EXECUTIVE ADVISORY',
    ctaText: 'REQUEST RFQ PROPOSAL',
    ctaLink: 'contact'
  },
  {
    id: 'faqs',
    label: 'Homepage FAQ Accordion',
    enabled: true,
    title: 'FREQUENTLY ASKED TECHNICAL QUESTIONS',
    subtitle: 'Everything you need to know about our engagement terms, FIDIC contracts, and rate matrices.',
    badgeText: 'FAQ'
  },
  {
    id: 'contact',
    label: 'Office Inquiries Strip',
    enabled: true,
    title: 'SHARJAH AIRPORT INTERNATIONAL FREE ZONE HQ',
    subtitle: 'Sharjah: +971 6 557 3924 • India: +91 89714 82255 • WhatsApp: +91 8105233700 • Email: info@tcconsultancy.in',
    badgeText: 'OPERATIONS'
  }
];

const DEFAULT_ABOUT_CONTENT: AboutContentData = {
  headline: 'ADDING VALUE THROUGH PROFESSIONAL INTEGRITY',
  introText: 'TC Consultancy (Group of Companies) is a comprehensive engineering consulting firm fulfilling client needs in a timely and efficient manner across the GCC region.',
  directorExperienceYears: '30',
  directorBio: 'Our Directors have a combined experience of 30 years, which has enriched their knowledge and expertise in the field of construction and infrastructure. Our objective is to earn and establish the trust and goodwill of every patron in order to embark on a long-lasting and mutually beneficial professional relationship with them.',
  pillar1Title: 'Precision & Rigor',
  pillar1Desc: 'Uncompromising adherence to detailed bills of quantities, engineering tolerances, and accurate statutory compliance.',
  pillar2Title: 'Commercial Transparency',
  pillar2Desc: 'Independent cost governance following RICS standards, protecting client investments against inflated variations.',
  pillar3Title: 'Sustainable Engineering',
  pillar3Desc: 'Energy-efficient MEP systems and environmentally conscious structural designs built for Gulf climate realities.'
};

const DEFAULT_ABOUT_TEAM: TeamMember[] = [
  {
    id: 'team-1',
    name: 'Eng. Tariq Al-Mansoor',
    role: 'Managing Director & Chartered Surveyor',
    credentials: 'BSc Civil Eng., MRICS, Chartered Project Professional',
    bio: 'Over 28 years directing multidisciplinary engineering teams across GCC megaprojects, specialized in FIDIC contract arbitration and commercial feasibility.',
    image: ''
  },
  {
    id: 'team-2',
    name: 'Simon K. Davies',
    role: 'Head of Commercial Management & QS',
    credentials: 'BSc (Hons) Quantity Surveying, MRICS, AACEI',
    bio: 'Chartered quantity surveyor with extensive track record in high-rise towers, marine structures, and independent final account reconciliation.',
    image: ''
  },
  {
    id: 'team-3',
    name: 'Arch. Noha El-Sayed',
    role: 'Chief Architect & Design Lead',
    credentials: 'MArch, RIBA, Certified Sustainable Design Professional',
    bio: 'Lead architect specializing in pre-design spatial programming, statutory municipality approvals, and climate-responsive commercial designs.',
    image: ''
  },
  {
    id: 'team-4',
    name: 'Dr. Farooq Hassan',
    role: 'Principal Structural & Geotechnical Engineer',
    credentials: 'PhD Structural Mechanics, CEng, FICE',
    bio: 'Forensic structural engineering specialist advising on deep marine diaphragm walls, high-rise wind engineering, and seismic risk mitigation.',
    image: ''
  }
];

const DEFAULT_CAREERS_JOBS = [
  {
    id: 'job-1',
    title: 'Senior Quantity Surveyor (MRICS)',
    department: 'Commercial & Cost Advisory',
    location: 'Sharjah HQ (SAIF Zone)',
    type: 'Full-time',
    experience: '8+ Years',
    status: 'open',
    description: 'Chartered surveyor to oversee FIDIC pre-contract BOQ preparation, variation pricing, and monthly contractor valuation certificates.'
  },
  {
    id: 'job-2',
    title: 'Principal Structural Engineer (PE / CEng)',
    department: 'Civil & Structural Engineering',
    location: 'Sharjah HQ / Dubai Site Desk',
    type: 'Full-time',
    experience: '10+ Years',
    status: 'open',
    description: 'Senior structural engineer experienced in high-rise concrete structures, post-tensioned slabs, and deep foundation systems in the GCC.'
  },
  {
    id: 'job-3',
    title: 'Senior MEP Design Consultant',
    department: 'Electro-Mechanical Engineering',
    location: 'Sharjah HQ',
    type: 'Full-time',
    experience: '7+ Years',
    status: 'open',
    description: 'Lead engineer for HVAC, life-safety, power distribution, and utility authority approvals (SEWA, DEWA, ADDC).'
  }
];

const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'contracts',
    categoryLabel: 'Contracts & FIDIC',
    question: 'Which standard forms of building contracts does TC Consultancy administer?',
    answer: 'TC Consultancy specializes in the administration of the complete FIDIC Suite of Contracts as well as local government standard conditions across the UAE, Saudi Arabia, and Qatar. Our chartered MRICS surveyors routinely act as The Engineer or Employer Representative.',
    points: [
      'FIDIC Red Book (Conditions of Contract for Construction)',
      'FIDIC Yellow Book (Plant & Design-Build Contracts)',
      'FIDIC White Book (Client / Consultant Model Services Agreement)',
      'UAE Ministry of Infrastructure & Sharjah Public Works bespoke contracts'
    ]
  },
  {
    id: 'faq-2',
    category: 'cost',
    categoryLabel: 'Cost & Estimating',
    question: 'How are professional fee proposals structured for engineering & QS services?',
    answer: 'Fee arrangements are transparent and determined through our standardized engineering rate matrix. Proposals depend on built-up area (sq. ft.), complexity, and engagement duration.',
    points: [
      'Percentage of Estimated Construction Cost (standard for multi-year capital developments)',
      'Lump-Sum Fixed Deliverables (ideal for Concept BoQ, Tender Documentation, and Feasibility)',
      'Monthly Retainer / Interim Valuations (suited for on-site Resident Supervision and QA/QC inspection)',
      'Clients can calculate preliminary fee projections instantly using our online RFQ calculator'
    ]
  },
  {
    id: 'faq-3',
    category: 'compliance',
    categoryLabel: 'Authority Approvals',
    question: 'Is TC Consultancy accredited with UAE government authorities and Civil Defence?',
    answer: 'Yes. TC Consultancy FZC maintains operational licenses and approvals from the Sharjah Airport International Free Zone (SAIF Zone), Sharjah Municipality, Dubai Development Authority (DDA), and UAE Civil Defence departments. All operating procedures are accredited under ISO 9001:2015 Quality Management standards.'
  },
  {
    id: 'faq-4',
    category: 'supervision',
    categoryLabel: 'Site Supervision',
    question: 'What site governance and QA/QC protocols are implemented during construction?',
    answer: 'Our resident engineers maintain structured site daily logs, verify material inspection requests (MIR) prior to casting, enforce ISO 9001 quality audits, and witness laboratory testing for concrete cubes, compaction, and weld non-destructive testing (NDT).'
  }
];

const DEFAULT_WEBSITE_SETTINGS: Record<string, any> = {
  site_name: 'TC Consultancy FZC',
  site_tagline: 'Engineering & Project Management',
  admin_slug: 'tcdashboard',
  contact_email: 'info@tcconsultancy.in',
  contact_phone: '+971 6 557 3924',
  india_phone: '+91 89714 82255',
  whatsapp_phone: '+91 8105233700',
  contact_fax: '+971 6 557 3925',
  office_address: 'P. O. Box 7970, SAIF Zone, Sharjah, United Arab Emirates',
};

const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'social-linkedin',
    platform: 'linkedin',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com',
    enabled: true,
    showInFooter: true,
    showInContact: true,
  },
  {
    id: 'social-whatsapp',
    platform: 'whatsapp',
    label: 'WhatsApp (+91 8105233700)',
    url: 'https://wa.me/918105233700?text=Hello%20TC%20Consultancy,%20I%20would%20like%20to%20inquire%20about%20your%20engineering%20consultancy%20services.',
    enabled: true,
    showInFooter: true,
    showInContact: true,
    showFloating: true,
  },
  {
    id: 'social-twitter',
    platform: 'twitter',
    label: 'X (Twitter)',
    url: 'https://x.com',
    enabled: true,
    showInFooter: true,
    showInContact: false,
  },
  {
    id: 'social-facebook',
    platform: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com',
    enabled: true,
    showInFooter: true,
    showInContact: false,
  },
  {
    id: 'social-instagram',
    platform: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com',
    enabled: true,
    showInFooter: true,
    showInContact: false,
  },
  {
    id: 'social-youtube',
    platform: 'youtube',
    label: 'YouTube',
    url: 'https://www.youtube.com',
    enabled: true,
    showInFooter: true,
    showInContact: false,
  },
];

const applyFaviconToHead = (url?: string) => {
  if (typeof document === 'undefined') return;
  try {
    let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    if (url && url.trim()) {
      const resolved = withBasePath(url.trim());
      link.href = resolved.startsWith('data:') ? resolved : `${resolved}?v=${Date.now()}`;
    } else {
      link.href = withBasePath('/images/tc-consultancy-logo.png');
    }
  } catch {}
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPage] = useState<PageView>('home');
  const [selectedServiceSlug, setSelectedServiceSlug] = useState<string | null>(null);
  const [selectedPostSlug, setSelectedPostSlug] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [adminTab, setAdminTab] = useState<'overview' | 'chat' | 'tags' | 'quotations' | 'projects' | 'blog' | 'database' | 'settings'>('overview');

  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const [branding, setBranding] = useState<BrandingConfig>(() => {
    const stored = safeParseLocalStorage('tc_branding', DEFAULT_BRANDING);
    return {
      ...DEFAULT_BRANDING,
      ...stored,
      siteLogoUrl: stored?.siteLogoUrl || DEFAULT_BRANDING.siteLogoUrl,
      siteLogoMobileUrl: stored?.siteLogoMobileUrl || DEFAULT_BRANDING.siteLogoMobileUrl,
    };
  });

  const [projects, setProjects] = useState<ProjectItem[]>(() =>
    safeParseLocalStorage('tc_projects', INITIAL_PROJECTS).map((p, idx) => normalizeProjectItem(p, idx))
  );

  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() =>
    safeParseLocalStorage('tc_blogs', INITIAL_BLOG_POSTS).map((p, idx) => normalizeBlogPost(p, idx))
  );

  const [chatTags, setChatTags] = useState<ChatTag[]>(() =>
    safeParseLocalStorage('tc_chat_tags', INITIAL_CHAT_TAGS)
  );

  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    const raw = safeParseLocalStorage('tc_chat_sessions', INITIAL_CHAT_SESSIONS);
    if (!Array.isArray(raw) || raw.length === 0) return INITIAL_CHAT_SESSIONS;
    return raw.map((s, idx) => normalizeChatSessionItem(s, idx));
  });

  const [quotations, setQuotations] = useState<Quotation[]>(() =>
    safeParseLocalStorage('tc_quotations', INITIAL_QUOTATIONS)
  );

  // Shared CMS Content States
  const [homepageSections, setHomepageSections] = useState<RichHomepageSection[]>(() =>
    safeParseLocalStorage('tc_page_sections_home', DEFAULT_HOMEPAGE_SECTIONS)
  );

  const [aboutContent, setAboutContent] = useState<AboutContentData>(() =>
    safeParseLocalStorage('tc_page_about_content', DEFAULT_ABOUT_CONTENT)
  );

  const [aboutTeam, setAboutTeam] = useState<TeamMember[]>(() =>
    safeParseLocalStorage('tc_page_about_team', DEFAULT_ABOUT_TEAM)
  );

  const [servicesContent, setServicesContent] = useState<ServiceDetail[]>(() =>
    normalizeServicesList(safeParseLocalStorage('tc_services_list', SERVICE_PILLARS))
  );

  const [clientsContent, setClientsContent] = useState<ClientPartner[]>(() =>
    safeParseLocalStorage('tc_clients_list', SEED_CLIENTS)
  );

  const [careersJobs, setCareersJobs] = useState<any[]>(() =>
    safeParseLocalStorage('tc_careers_jobs', DEFAULT_CAREERS_JOBS)
  );

  const [faqsContent, setFaqsContent] = useState<FaqItem[]>(() =>
    safeParseLocalStorage('tc_faqs_list', DEFAULT_FAQS)
  );

  const [websiteSettings, setWebsiteSettings] = useState<Record<string, any>>(() =>
    safeParseLocalStorage('tc_website_settings', DEFAULT_WEBSITE_SETTINGS)
  );

  const [navigationConfig, setNavigationConfig] = useState<any[]>([]);
  const [footerConfig, setFooterConfig] = useState<any>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(() =>
    safeParseLocalStorage('tc_social_links', DEFAULT_SOCIAL_LINKS)
  );
  const [isContentLoading, setIsContentLoading] = useState<boolean>(false);

  const [activeSessionId, setActiveSessionId] = useState<string>('session-101');
  const [visitorSession, setVisitorSession] = useState<ChatSession | null>(null);
  const [visitorChatToken, setVisitorChatToken] = useState<string | null>(null);
  const [isChatSyncing, setIsChatSyncing] = useState<boolean>(false);
  const [lastChatSyncedAt, setLastChatSyncedAt] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  // Hostinger Cloud Startup Simulated Telemetry
  const [telemetry] = useState<SystemTelemetry>({
    cpuLoadPercent: 18.4,
    cpuCores: 4,
    memoryUsedGB: 1.2,
    memoryTotalGB: 4.0,
    databaseUsedMB: 184.2,
    databaseMaxMB: 6144, // 6 GB
    activeThreads: 14,
    uptimeSeconds: 846200,
    cpuUsagePercent: 18.4,
    ramUsageMB: 1184,
    ramTotalMB: 4096,
    storageUsageGB: 21.8,
    storageTotalGB: 100,
    mysqlDbSizeMB: 184.2,
    mysqlMaxDbSizeMB: 6144,
    mysqlConnections: 4,
    activeNodeAppSlots: 1,
    inodesUsed: 142800,
    inodesMax: 2000000,
  });

  // Local cache synchronization
  useEffect(() => {
    safeSetLocalStorage('tc_projects', projects);
  }, [projects]);

  useEffect(() => {
    safeSetLocalStorage('tc_blogs', blogPosts);
  }, [blogPosts]);

  useEffect(() => {
    safeSetLocalStorage('tc_chat_tags', chatTags);
  }, [chatTags]);

  useEffect(() => {
    safeSetLocalStorage('tc_chat_sessions', chatSessions);
  }, [chatSessions]);

  useEffect(() => {
    safeSetLocalStorage('tc_quotations', quotations);
  }, [quotations]);

  useEffect(() => {
    safeSetLocalStorage('tc_branding', branding);
    applyFaviconToHead(branding.siteFaviconUrl);
  }, [branding]);

  useEffect(() => {
    safeSetLocalStorage('tc_page_sections_home', homepageSections);
  }, [homepageSections]);

  useEffect(() => {
    safeSetLocalStorage('tc_page_about_content', aboutContent);
  }, [aboutContent]);

  useEffect(() => {
    safeSetLocalStorage('tc_page_about_team', aboutTeam);
  }, [aboutTeam]);

  useEffect(() => {
    safeSetLocalStorage('tc_services_list', servicesContent);
  }, [servicesContent]);

  useEffect(() => {
    safeSetLocalStorage('tc_clients_list', clientsContent);
  }, [clientsContent]);

  useEffect(() => {
    safeSetLocalStorage('tc_careers_jobs', careersJobs);
  }, [careersJobs]);

  useEffect(() => {
    safeSetLocalStorage('tc_faqs_list', faqsContent);
  }, [faqsContent]);

  useEffect(() => {
    safeSetLocalStorage('tc_website_settings', websiteSettings);
  }, [websiteSettings]);

  useEffect(() => {
    safeSetLocalStorage('tc_social_links', socialLinks);
  }, [socialLinks]);

  // Single-request fast hydration of all published SQL content
  const refreshAllContent = useCallback(async () => {
    setIsContentLoading(true);
    try {
      let boot = await contentApi.getBootstrap();
      if (!boot && typeof window !== 'undefined') {
        try {
          const staticRes = await fetch(withBasePath('/data/cms_store.json'), {
            headers: { Accept: 'application/json' },
          });
          if (staticRes.ok && (staticRes.headers.get('content-type') || '').includes('application/json')) {
            const raw = await staticRes.json();
            if (raw && typeof raw === 'object') {
              boot = {
                branding: raw.branding,
                projects: raw.projects,
                blogs: raw.blogs,
                page_sections_home: raw.page_sections_home,
                page_about_content: raw.page_about_content,
                page_about_team: raw.page_about_team,
                services: raw.services,
                clients: raw.clients,
                careers: raw.careers,
                faqs: raw.faqs,
                settings: raw.settings,
                navigation_config: raw.navigation_config,
                footer_config: raw.footer_config,
                social_links: raw.social_links,
              };
            }
          }
        } catch {
          // Keep bundled seed data fallback
        }
      }
      if (boot) {
        if (boot.branding) {
          setBranding((prev) => ({
            ...prev,
            ...boot.branding,
            siteLogoUrl: boot.branding.siteLogoUrl || prev.siteLogoUrl || DEFAULT_BRANDING.siteLogoUrl,
            siteLogoMobileUrl: boot.branding.siteLogoMobileUrl || prev.siteLogoMobileUrl || DEFAULT_BRANDING.siteLogoMobileUrl,
          }));
          if (boot.branding.siteFaviconUrl) {
            applyFaviconToHead(boot.branding.siteFaviconUrl);
          }
        }
        if (Array.isArray(boot.projects) && boot.projects.length > 0) {
          setProjects(boot.projects.map((p: any, idx: number) => normalizeProjectItem(p, idx)));
        }
        if (Array.isArray(boot.blogs) && boot.blogs.length > 0) {
          setBlogPosts(boot.blogs.map((b: any, idx: number) => normalizeBlogPost(b, idx)));
        }
        if (Array.isArray(boot.chat_tags) && boot.chat_tags.length > 0) {
          setChatTags(boot.chat_tags);
        }
        if (Array.isArray(boot.page_sections_home) && boot.page_sections_home.length > 0) {
          setHomepageSections(
            boot.page_sections_home.map((sec: any) =>
              sec?.id === 'hero'
                ? { ...sec, imageUrl: resolveArchitecturalImage(sec.imageUrl, 'hero dubai skyline', 0) }
                : sec
            )
          );
        }
        if (boot.page_about_content) {
          setAboutContent(boot.page_about_content);
        }
        if (Array.isArray(boot.page_about_team) && boot.page_about_team.length > 0) {
          setAboutTeam(
            boot.page_about_team.map((m: any) => ({
              ...m,
              enabled: m?.enabled !== false,
              image: m?.image && !String(m.image).includes('images.unsplash.com') ? String(m.image) : '',
            }))
          );
        }
        if (Array.isArray(boot.services) && boot.services.length > 0) {
          setServicesContent(normalizeServicesList(boot.services));
        }
        if (Array.isArray(boot.clients) && boot.clients.length > 0) {
          setClientsContent(boot.clients.map((c: any) => ({ ...c, enabled: c?.enabled !== false })));
        }
        if (Array.isArray(boot.careers) && boot.careers.length > 0) {
          setCareersJobs(boot.careers.map((j: any) => ({ ...j, enabled: j?.enabled !== false })));
        }
        if (Array.isArray(boot.faqs) && boot.faqs.length > 0) {
          setFaqsContent(boot.faqs.map((f: any) => ({ ...f, enabled: f?.enabled !== false })));
        }
        if (boot.settings && typeof boot.settings === 'object') {
          setWebsiteSettings((prev) => ({ ...prev, ...boot.settings }));
        }
        if (Array.isArray(boot.navigation_config) && boot.navigation_config.length > 0) {
          setNavigationConfig(boot.navigation_config);
        }
        if (boot.footer_config) {
          setFooterConfig(boot.footer_config);
        }
        if (Array.isArray(boot.social_links) && boot.social_links.length > 0) {
          setSocialLinks(boot.social_links);
        }
        return;
      }

      // Graceful fallback if connected to an older API instance without bootstrap
      const [liveBranding, liveProjects, liveSections, liveServices, liveClients, liveSocial] =
        await Promise.allSettled([
          contentApi.getBranding(),
          contentApi.getProjects(),
          contentApi.getPageSections('home'),
          contentApi.getServicesContent(),
          contentApi.getClients(),
          contentApi.getSocialLinks(),
        ]);

      if (liveBranding.status === 'fulfilled' && liveBranding.value) {
        setBranding((prev) => ({
          ...prev,
          ...liveBranding.value,
          siteLogoUrl: liveBranding.value.siteLogoUrl || prev.siteLogoUrl || DEFAULT_BRANDING.siteLogoUrl,
        }));
      }
      if (liveProjects.status === 'fulfilled' && liveProjects.value?.length) {
        setProjects(liveProjects.value.map((p: any, idx: number) => normalizeProjectItem(p, idx)));
      }
      if (liveSections.status === 'fulfilled' && Array.isArray(liveSections.value) && liveSections.value.length) {
        setHomepageSections(liveSections.value);
      }
      if (liveServices.status === 'fulfilled' && liveServices.value?.length) {
        setServicesContent(normalizeServicesList(liveServices.value));
      }
      if (liveClients.status === 'fulfilled' && liveClients.value?.length) {
        setClientsContent(liveClients.value);
      }
      if (liveSocial.status === 'fulfilled' && liveSocial.value?.length) {
        setSocialLinks(liveSocial.value);
      }
    } catch {
      // Keep cached data on transient network failure
    } finally {
      setIsContentLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAllContent();
  }, [refreshAllContent]);

  // Shared CMS Save Handlers (Verifies server-side save before claiming success)
  const saveHomepageSections = async (sections: RichHomepageSection[]): Promise<boolean> => {
    const ok = await contentApi.savePageSections('home', sections);
    if (ok) {
      setHomepageSections(sections);
      showToast('Homepage sections saved to backend', 'success');
      return true;
    }
    showToast('Failed to save homepage sections to backend', 'error');
    return false;
  };

  const saveAboutContent = async (
    contentOrPayload: AboutContentData | { content: AboutContentData; team?: TeamMember[] },
    optionalTeam?: TeamMember[]
  ): Promise<boolean> => {
    let finalContent: AboutContentData;
    let targetTeam: TeamMember[];

    if ('content' in contentOrPayload) {
      finalContent = contentOrPayload.content;
      targetTeam = contentOrPayload.team || optionalTeam || aboutTeam;
    } else {
      finalContent = contentOrPayload;
      targetTeam = optionalTeam || aboutTeam;
    }

    const ok = await contentApi.saveAboutContent({ content: finalContent, team: targetTeam });
    if (ok) {
      setAboutContent(finalContent);
      setAboutTeam(targetTeam);
      showToast('About Us content saved to backend', 'success');
      return true;
    }
    showToast('Failed to save About Us content to backend', 'error');
    return false;
  };

  const saveServicesContent = async (services: ServiceDetail[]): Promise<boolean> => {
    const ok = await contentApi.saveServicesContent(services);
    if (ok) {
      setServicesContent(services);
      showToast('Services published to backend', 'success');
      return true;
    }
    showToast('Failed to save services to backend', 'error');
    return false;
  };

  const saveClientsContent = async (clients: ClientPartner[]): Promise<boolean> => {
    const ok = await contentApi.saveClients(clients);
    if (ok) {
      setClientsContent(clients);
      showToast('Clients directory published to backend', 'success');
      return true;
    }
    showToast('Failed to save clients to backend', 'error');
    return false;
  };

  const saveCareersJobs = async (jobs: any[]): Promise<boolean> => {
    const ok = await contentApi.saveCareers(jobs);
    if (ok) {
      setCareersJobs(jobs);
      showToast('Job openings published to backend', 'success');
      return true;
    }
    showToast('Failed to save job openings to backend', 'error');
    return false;
  };

  const saveFaqsContent = async (faqs: FaqItem[]): Promise<boolean> => {
    const ok = await contentApi.saveFaqs(faqs);
    if (ok) {
      setFaqsContent(faqs);
      showToast('FAQs published to backend', 'success');
      return true;
    }
    showToast('Failed to save FAQs to backend', 'error');
    return false;
  };

  const saveWebsiteSettings = async (settings: Record<string, any>): Promise<boolean> => {
    const ok = await contentApi.saveSettings(settings);
    if (ok) {
      setWebsiteSettings((prev) => ({ ...prev, ...settings }));
      showToast('Website settings saved to backend', 'success');
      return true;
    }
    showToast('Failed to save settings to backend', 'error');
    return false;
  };

  const saveNavigationConfig = async (nav: any, footer?: any): Promise<boolean> => {
    const ok = await contentApi.saveNavigationConfig({ navigation: nav, footer: footer || footerConfig });
    if (ok) {
      if (nav) setNavigationConfig(nav);
      if (footer) setFooterConfig(footer);
      showToast('Navigation published to backend', 'success');
      return true;
    }
    showToast('Failed to save navigation to backend', 'error');
    return false;
  };

  const saveSocialLinks = async (links: SocialLinkItem[]): Promise<boolean> => {
    const ok = await contentApi.saveSocialLinks(links);
    if (ok) {
      setSocialLinks(links);
      showToast('Social media links saved to SQL & published', 'success');
      return true;
    }
    showToast('Failed to save social media links to backend', 'error');
    return false;
  };

  const showToast = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    const id = Date.now().toString() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Memoized navigation handler synced with browser URL history so menu clicks work reliably
  const navigateToPage = useCallback((newPage: PageView) => {
    setPage(newPage);
    setSelectedPostSlug(null);
    setIsAdminMode(false);
    if (typeof window !== 'undefined') {
      const targetPath = withBasePath(newPage === 'home' ? '/' : `/${newPage}`);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ page: newPage }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Sync all chat sessions & routing tags from backend (Admin Dashboard)
  const refreshChatSessions = useCallback(async (silent: boolean = false) => {
    if (!silent) setIsChatSyncing(true);
    try {
      const [remoteSessions, remoteTags] = await Promise.all([
        contentApi.getChatSessions(),
        contentApi.getChatTags(),
      ]);
      if (Array.isArray(remoteSessions)) {
        const normalized = remoteSessions.map((s, idx) => normalizeChatSessionItem(s, idx));
        setChatSessions(normalized);
        setActiveSessionId((prev) => {
          if (normalized.length === 0) return '';
          return normalized.some((s) => s.id === prev) ? prev : normalized[0].id;
        });
        setLastChatSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }
      if (Array.isArray(remoteTags) && remoteTags.length > 0) {
        setChatTags(remoteTags);
      }
    } catch {
      // Retain existing state if network temporarily unavailable
    } finally {
      if (!silent) setIsChatSyncing(false);
    }
  }, []);

  // Poll live messages for the active public visitor session (receives Dashboard replies)
  const refreshVisitorChat = useCallback(async () => {
    if (!visitorSession?.id || !visitorChatToken) return;
    try {
      const res = await contentApi.getCustomerChatMessages(visitorSession.id, visitorChatToken);
      if (res && Array.isArray(res.messages)) {
        const lastMsg = res.messages[res.messages.length - 1];
        setVisitorSession((prev) =>
          prev && prev.id === visitorSession.id
            ? {
                ...prev,
                ...(res.session || {}),
                messages: res.messages,
                lastMessageText: lastMsg?.message || prev.lastMessageText,
                lastMessageTime: lastMsg?.timestamp || prev.lastMessageTime,
                unreadCustomerCount: 0,
              }
            : prev
        );
      }
    } catch {
      // Ignore transient poll errors
    }
  }, [visitorSession?.id, visitorChatToken]);

  const startNewVisitorChat = useCallback(() => {
    setVisitorSession(null);
    setVisitorChatToken(null);
  }, []);

  const resumeVisitorSession = useCallback(async (sessionId: string, token: string): Promise<boolean> => {
    try {
      const res = await contentApi.getCustomerChatMessages(sessionId, token);
      if (!res) return false;
      const lastMsg = res.messages[res.messages.length - 1];
      const hydrated: ChatSession = normalizeChatSessionItem(
        {
          ...(res.session || {}),
          id: sessionId,
          messages: res.messages,
          lastMessageText: lastMsg?.message || '',
          lastMessageTime: lastMsg?.timestamp || 'Just now',
          unreadCustomerCount: 0,
        },
        0
      );
      setVisitorChatToken(token);
      setVisitorSession(hydrated);
      return true;
    } catch {
      return false;
    }
  }, []);

  // Customer Chat Send (persisted to SQL / backend and visible immediately in Dashboard)
  const sendCustomerMessage = async (
    text: string,
    userMeta?: { name: string; email: string; company: string; country?: string }
  ): Promise<boolean> => {
    const cleanText = text.trim();
    if (!cleanText) return false;

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const isNew = !visitorSession;
    const sessionId = visitorSession?.id || `session-${Date.now()}`;

    const senderName = userMeta?.name || visitorSession?.customerName || 'Visitor';
    const customerEmail = userMeta?.email || visitorSession?.customerEmail || 'guest@tcconsultancy.in';
    const customerCompany = userMeta?.company || visitorSession?.customerCompany || 'Direct Client';
    const customerCountry = userMeta?.country || visitorSession?.customerCountry || 'UAE';

    const optimisticMsg: ChatMessage = {
      id: `msg-local-${Date.now()}`,
      sessionId,
      sender: 'customer',
      senderName,
      message: cleanText,
      timestamp: timeStr,
      read: true,
    };

    if (isNew) {
      const draftSession: ChatSession = {
        id: sessionId,
        contactIdentifier: customerEmail,
        customerName: senderName,
        customerEmail,
        customerCompany,
        customerCountry,
        status: 'waiting_agent',
        priority: 'normal',
        tags: ['New Lead'],
        adminNotes: '',
        assignedAgent: 'Unassigned',
        lastMessageText: cleanText,
        lastMessageTime: timeStr,
        unreadAdminCount: 1,
        unreadStaffCount: 1,
        unreadCustomerCount: 0,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        messages: [optimisticMsg],
      };
      setVisitorSession(draftSession);
      setChatSessions((prev) => [draftSession, ...prev.filter((s) => s.id !== sessionId)]);
    } else {
      setVisitorSession((prev) =>
        prev
          ? {
              ...prev,
              messages: [...prev.messages, optimisticMsg],
              lastMessageText: cleanText,
              lastMessageTime: timeStr,
              updatedAt: now.toISOString(),
            }
          : prev
      );
      setChatSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                messages: [...s.messages, optimisticMsg],
                lastMessageText: cleanText,
                lastMessageTime: timeStr,
                unreadAdminCount: (s.unreadAdminCount || 0) + 1,
                unreadStaffCount: (s.unreadStaffCount || s.unreadAdminCount || 0) + 1,
                status: s.status === 'closed' || s.status === 'resolved' ? 'waiting_agent' : s.status,
                updatedAt: now.toISOString(),
              }
            : s
        )
      );
    }

    const res = await contentApi.sendChatMessage({
      sessionId,
      sender: 'customer',
      senderName,
      message: cleanText,
      customerName: senderName,
      customerEmail,
      customerCompany,
      customerCountry,
      customerToken: visitorChatToken || undefined,
    });

    if (res.success && res.sessionId) {
      const confirmedToken = res.customerToken || visitorChatToken;
      if (confirmedToken) {
        setVisitorChatToken(confirmedToken);
        // Pull authoritative server transcript (includes SLA acknowledgement on first message)
        const synced = await contentApi.getCustomerChatMessages(res.sessionId, confirmedToken);
        if (synced && Array.isArray(synced.messages)) {
          const lastSynced = synced.messages[synced.messages.length - 1];
          setVisitorSession((prev) =>
            prev
              ? {
                  ...prev,
                  id: res.sessionId!,
                  ...(synced.session || {}),
                  messages: synced.messages,
                  lastMessageText: lastSynced?.message || cleanText,
                  lastMessageTime: lastSynced?.timestamp || timeStr,
                }
              : prev
          );
          setChatSessions((prev) =>
            prev.map((s) =>
              s.id === res.sessionId
                ? {
                    ...s,
                    messages: synced.messages,
                    lastMessageText: lastSynced?.message || cleanText,
                    lastMessageTime: lastSynced?.timestamp || timeStr,
                  }
                : s
            )
          );
        }
      }
      return true;
    }

    showToast(res.error || 'Could not deliver message to server', 'warning');
    return false;
  };

  // Staff / Consultant Reply from Dashboard (persisted to SQL / backend)
  const sendAgentMessage = async (sessionId: string, text: string): Promise<boolean> => {
    const cleanText = text.trim();
    if (!cleanText || !sessionId) return false;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const session = chatSessions.find((s) => s.id === sessionId);
    const agentName =
      session?.assignedAgent && session.assignedAgent !== 'Unassigned'
        ? session.assignedAgent
        : 'TC Engineering Desk';

    const newMsg: ChatMessage = {
      id: `agent-msg-${Date.now()}`,
      sessionId,
      sender: 'agent',
      senderName: agentName,
      message: cleanText,
      timestamp: timeStr,
      read: true,
    };

    const nowIso = new Date().toISOString();

    setChatSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: s.status === 'waiting_agent' ? 'open' : s.status,
              messages: [...s.messages, newMsg],
              lastMessageText: cleanText,
              lastMessageTime: timeStr,
              unreadCustomerCount: (s.unreadCustomerCount || 0) + 1,
              unreadAdminCount: 0,
              unreadStaffCount: 0,
              updatedAt: nowIso,
            }
          : s
      )
    );

    if (visitorSession?.id === sessionId) {
      setVisitorSession((prev) =>
        prev
          ? {
              ...prev,
              status: prev.status === 'waiting_agent' ? 'open' : prev.status,
              messages: [...prev.messages, newMsg],
              lastMessageText: cleanText,
              lastMessageTime: timeStr,
              updatedAt: nowIso,
            }
          : prev
      );
    }

    const res = await contentApi.sendChatMessage({
      sessionId,
      sender: 'agent',
      senderName: agentName,
      message: cleanText,
    });

    if (!res.success) {
      showToast(res.error || 'Failed to deliver reply to server', 'error');
      return false;
    }

    setLastChatSyncedAt(timeStr);
    return true;
  };

  const markSessionRead = useCallback((sessionId: string) => {
    setChatSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              unreadAdminCount: 0,
              unreadStaffCount: 0,
              messages: s.messages.map((m) => (m.sender === 'customer' ? { ...m, read: true } : m)),
            }
          : s
      )
    );
    contentApi.updateChatSession({ sessionId, markRead: true }).catch(() => {});
  }, []);

  const deleteChatSession = async (sessionId: string): Promise<boolean> => {
    const ok = await contentApi.deleteChatSession(sessionId);
    if (ok) {
      setChatSessions((prev) => {
        const remaining = prev.filter((s) => s.id !== sessionId);
        if (activeSessionId === sessionId) {
          setActiveSessionId(remaining[0]?.id || '');
        }
        return remaining;
      });
      if (visitorSession?.id === sessionId) {
        setVisitorSession(null);
        setVisitorChatToken(null);
      }
      showToast('Conversation removed', 'info');
      return true;
    }
    showToast('Failed to delete conversation', 'error');
    return false;
  };

  // Multi-Tag update (persisted to backend)
  const updateSessionTags = (sessionId: string, tags: string[]) => {
    setChatSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, tags } : s))
    );

    setChatTags((prevTags) =>
      prevTags.map((tag) => {
        const label = tag.label || tag.name || '';
        const count = chatSessions.filter((s) =>
          s.id === sessionId ? tags.includes(label) : s.tags.includes(label)
        ).length;
        return { ...tag, usageCount: count };
      })
    );

    contentApi.updateChatSession({ sessionId, tags }).catch(() => {});
    showToast('Tags updated', 'success');
  };

  const updateSessionStatus = (sessionId: string, status: ChatSession['status']) => {
    setChatSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status } : s))
    );
    if (visitorSession?.id === sessionId) {
      setVisitorSession((prev) => (prev ? { ...prev, status } : prev));
    }
    contentApi.updateChatSession({ sessionId, status }).catch(() => {});
    showToast(`Conversation marked as ${status.replace('_', ' ')}`, 'info');
  };

  const updateSessionPriority = (sessionId: string, priority: ChatSession['priority']) => {
    setChatSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, priority } : s))
    );
    contentApi.updateChatSession({ sessionId, priority }).catch(() => {});
    showToast(`Priority set to ${priority}`, 'info');
  };

  const updateSessionNotes = (sessionId: string, adminNotes: string) => {
    setChatSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, adminNotes, staffNotes: adminNotes } : s))
    );
    contentApi.updateChatSession({ sessionId, adminNotes }).catch(() => {});
    showToast('Internal notes saved', 'success');
  };

  const assignSessionAgent = (sessionId: string, assignedAgent: string) => {
    setChatSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, assignedAgent } : s))
    );
    contentApi.updateChatSession({ sessionId, assignedAgent }).catch(() => {});
    showToast(`Assigned to ${assignedAgent}`, 'info');
  };

  // Tag Management CRUD (persisted to backend)
  const addTag = (label: string, colour: string) => {
    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (chatTags.some((t) => t.slug === slug)) {
      showToast('A tag with this name already exists', 'error');
      return;
    }
    const newTag: ChatTag = {
      id: 'tag-' + Date.now(),
      name: label.trim(),
      label: label.trim(),
      slug,
      color: colour || '#3B82F6',
      colour: colour || '#3B82F6',
      isSystem: false,
      usageCount: 0,
    };
    setChatTags((prev) => [...prev, newTag]);
    contentApi.saveChatTag(newTag).catch(() => {});
    showToast(`Created tag "${label}"`, 'success');
  };

  const updateTag = (id: string, updates: Partial<ChatTag>) => {
    let updatedTag: ChatTag | null = null;
    setChatTags((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        updatedTag = { ...t, ...updates };
        return updatedTag;
      })
    );
    if (updatedTag) {
      contentApi.saveChatTag(updatedTag).catch(() => {});
    }
    showToast('Tag updated', 'success');
  };

  const deleteTag = (id: string) => {
    const tagToDelete = chatTags.find((t) => t.id === id);
    if (!tagToDelete) return;
    if (tagToDelete.isSystem) {
      showToast('System tags are protected from deletion', 'warning');
      return;
    }
    setChatTags((prev) => prev.filter((t) => t.id !== id));
    setChatSessions((prev) =>
      prev.map((s) => ({
        ...s,
        tags: s.tags.filter((tLabel) => tLabel !== (tagToDelete.label || tagToDelete.name)),
      }))
    );
    contentApi.deleteChatTag(id).catch(() => {});
    showToast(`Tag "${tagToDelete.label || tagToDelete.name}" deleted`, 'info');
  };

  const createChatTag = (name: string, color: string, description?: string) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (chatTags.some((t) => t.slug === slug || t.name === name || t.label === name)) {
      showToast('A tag with this name already exists', 'error');
      return;
    }
    const newTag: ChatTag = {
      id: 'tag-' + Date.now(),
      name: name.trim(),
      label: name.trim(),
      slug,
      color: color || '#3B82F6',
      colour: color || '#3B82F6',
      description: description || 'General routing tag',
      isSystem: false,
      usageCount: 0,
    };
    setChatTags((prev) => [...prev, newTag]);
    contentApi.saveChatTag(newTag).catch(() => {});
    showToast(`Created tag "${name}"`, 'success');
  };

  const updateChatTag = (id: string, updates: Partial<ChatTag>) => {
    let updatedTag: ChatTag | null = null;
    setChatTags((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        updatedTag = {
          ...t,
          ...updates,
          name: updates.name || updates.label || t.name || t.label,
          label: updates.label || updates.name || t.label || t.name,
          color: updates.color || updates.colour || t.color || t.colour,
          colour: updates.colour || updates.color || t.colour || t.color,
        };
        return updatedTag;
      })
    );
    if (updatedTag) {
      contentApi.saveChatTag(updatedTag).catch(() => {});
    }
    showToast('Tag updated', 'success');
  };

  const deleteChatTag = (id: string) => {
    deleteTag(id);
  };

  const resetChatData = () => {
    refreshChatSessions(false);
    showToast('Synced live conversations from server', 'info');
  };

  // Quotation Management
  const addQuotation = (q: Quotation) => {
    setQuotations((prev) => [q, ...prev]);
    showToast(`RFQ ${q.rfqNumber} registered successfully!`, 'success');
    enquiriesApi.submitQuotation(q).catch(() => {});
  };

  const updateQuotationStatus = (id: string, status: Quotation['status']) => {
    setQuotations((prev) =>
      prev.map((q) => (q.id === id ? { ...q, status } : q))
    );
    showToast(`RFQ status updated to ${status}`, 'info');
    enquiriesApi.updateStatus(id, status).catch(() => {});
  };

  const updateQuotation = (id: string, updates: Partial<Quotation>) => {
    setQuotations((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...updates } : q))
    );
    showToast(`Quotation updated`, 'success');
    enquiriesApi.updateQuotation({ id, ...updates }).catch(() => {});
  };

  // Project Management
  const addProject = (proj: ProjectItem) => {
    setProjects((prev) => [proj, ...prev]);
    showToast(`Project "${proj.name}" added to catalog`, 'success');
    contentApi.saveProject(proj).catch(() => {});
  };

  const updateProject = (id: string, updates: Partial<ProjectItem>) => {
    setProjects((prev) => {
      const updated = prev.map((p) => (p.id === id ? { ...p, ...updates } : p));
      const target = updated.find((p) => p.id === id);
      if (target) contentApi.saveProject(target).catch(() => {});
      return updated;
    });
    showToast('Project updated', 'info');
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    showToast('Project removed', 'info');
    contentApi.deleteProject(id).catch(() => {});
  };

  // Blog Moderation
  const updateBlogPostStatus = (id: string, status: BlogPost['status'], feedback?: string) => {
    setBlogPosts((prev) => {
      const updated = prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status,
              moderationFeedback: feedback,
              publishedAt: status === 'published' ? new Date().toISOString().split('T')[0] : b.publishedAt,
            }
          : b
      );
      const target = updated.find((b) => b.id === id);
      if (target) contentApi.saveBlogPost(target).catch(() => {});
      return updated;
    });
    showToast(`Article status updated to ${status}`, 'info');
  };

  const addBlogPost = (post: BlogPost) => {
    setBlogPosts((prev) => [post, ...prev]);
    showToast(`Article "${post.title}" published`, 'success');
    contentApi.saveBlogPost(post).catch(() => {});
  };

  const updateBranding = async (updates: Partial<BrandingConfig>): Promise<boolean> => {
    const updated = { ...branding, ...updates, brandingUpdatedAt: new Date().toISOString() };
    setBranding(updated);
    if (updates.siteFaviconUrl !== undefined) {
      applyFaviconToHead(updates.siteFaviconUrl);
    }
    const res = await contentApi.saveBranding(updates);
    return res.success;
  };

  const resetLogoToDefault = async (): Promise<boolean> => {
    return await updateBranding({
      siteLogoUrl: DEFAULT_BRANDING.siteLogoUrl,
      siteLogoDarkUrl: '',
      siteLogoMobileUrl: DEFAULT_BRANDING.siteLogoMobileUrl,
    });
  };

  const resetFaviconToDefault = async (): Promise<boolean> => {
    applyFaviconToHead('');
    return await updateBranding({
      siteFaviconUrl: '',
    });
  };

  const toast = toasts.length > 0 ? {
    message: toasts[0].message,
    type: (toasts[0].type === 'error' ? 'warning' : toasts[0].type) as 'success' | 'info' | 'warning',
  } : null;

  return (
    <AppContext.Provider
      value={{
        page,
        setPage: navigateToPage,
        selectedServiceSlug,
        setSelectedServiceSlug,
        selectedPostSlug,
        setSelectedPostSlug,
        selectedProjectId,
        setSelectedProjectId,
        isAdminMode,
        setIsAdminMode,
        adminTab,
        setAdminTab,
        isQuoteModalOpen,
        setIsQuoteModalOpen,
        isChatOpen,
        setIsChatOpen,
        projects,
        blogPosts,
        chatTags,
        chatSessions,
        quotations,
        systemTelemetry: telemetry,
        telemetry,
        toast,
        activeSessionId,
        setActiveSessionId,
        visitorSession,
        isChatSyncing,
        lastChatSyncedAt,
        sendCustomerMessage,
        refreshVisitorChat,
        startNewVisitorChat,
        resumeVisitorSession,
        refreshChatSessions,
        sendAgentMessage,
        sendStaffMessage: sendAgentMessage,
        markSessionRead,
        deleteChatSession,
        updateSessionTags,
        updateSessionStatus,
        updateSessionPriority,
        updateSessionNotes,
        assignSessionAgent,
        addTag,
        updateTag,
        deleteTag,
        createChatTag,
        updateChatTag,
        deleteChatTag,
        resetChatData,
        addQuotation,
        updateQuotationStatus,
        updateQuotation,
        addProject,
        updateProject,
        deleteProject,
        updateBlogPostStatus,
        addBlogPost,
        branding,
        updateBranding,
        resetLogoToDefault,
        resetFaviconToDefault,
        // Shared CMS Content Store
        homepageSections,
        setHomepageSections,
        aboutContent,
        setAboutContent,
        aboutTeam,
        setAboutTeam,
        servicesContent,
        setServicesContent,
        clientsContent,
        setClientsContent,
        careersJobs,
        setCareersJobs,
        faqsContent,
        setFaqsContent,
        websiteSettings,
        setWebsiteSettings,
        navigationConfig,
        setNavigationConfig,
        footerConfig,
        setFooterConfig,
        socialLinks,
        setSocialLinks,
        isContentLoading,
        // Shared CMS Save Actions
        saveHomepageSections,
        saveAboutContent,
        saveServicesContent,
        saveClientsContent,
        saveCareersJobs,
        saveFaqsContent,
        saveWebsiteSettings,
        saveNavigationConfig,
        saveSocialLinks,
        refreshAllContent,
        toasts,
        showToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
