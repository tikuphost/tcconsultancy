import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import { withBasePath } from '../../utils/mediaAssets';
import { ContentEditor } from './ContentEditor';
import {
  Globe,
  Sliders,
  CheckCircle,
  Eye,
  EyeOff,
  MoveUp,
  MoveDown,
  Edit3,
  Save,
  Search,
  Layers,
  ArrowRight,
  Plus,
  RefreshCw,
  FileText,
  Building,
  Briefcase,
  Users,
  Compass,
  MessageSquare,
  Sparkles,
  X,
  ExternalLink
} from 'lucide-react';

interface SectionItem {
  id: string;
  name: string;
  label: string;
  enabled: boolean;
  status: 'published' | 'draft';
  lastModified: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  ctaText?: string;
  ctaLink?: string;
  imageUrl?: string;
}

interface PageConfig {
  id: string;
  name: string;
  slug: string;
  icon: any;
  description: string;
  sections: SectionItem[];
}

const DEFAULT_PAGES_CONFIG: Record<string, PageConfig> = {
  home: {
    id: 'home',
    name: 'Homepage',
    slug: '/',
    icon: Globe,
    description: 'Main corporate landing portal with hero, services, statistics, interactive GCC map, and client showcases.',
    sections: [
      {
        id: 'hero',
        name: 'Hero Master Section',
        label: 'Hero Master Section',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'ADDING VALUE THROUGH PROFESSIONAL ENGINEERING',
        subtitle: 'A comprehensive engineering consulting firm delivering design, project management, and commercial management services across the Middle East.',
        badgeText: 'ENGINEERING EXCELLENCE SINCE 2017',
        ctaText: 'OUR SERVICES',
        ctaLink: '/services',
        imageUrl: 'https://images.unsplash.com/photo-1545558014-8692077e9b5c?auto=format&fit=crop&w=2000&q=85'
      },
      {
        id: 'expertise',
        name: 'Core Services & Disciplines Strip',
        label: 'Core Services & Disciplines Strip',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'COMPREHENSIVE ENGINEERING CAPABILITIES',
        subtitle: 'From pre-design feasibility and FIDIC tender bills to on-site project governance and final dispute mitigation.',
        badgeText: 'DISCIPLINE COVERAGE'
      },
      {
        id: 'metrics',
        name: 'Impact Statistics Band',
        label: 'Impact Statistics Band',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'MEASURABLE TRACK RECORD IN GCC INFRASTRUCTURE',
        subtitle: 'Over 27 years of chartered commercial governance and structural engineering excellence.',
        badgeText: 'PORTFOLIO METRICS'
      },
      {
        id: 'map',
        name: 'Regional GCC Presence Map',
        label: 'Regional GCC Presence Map',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'REGIONAL FOOTPRINT ACROSS THE ARABIAN GULF',
        subtitle: 'Strategic operations spanning UAE, Kuwait, Qatar, Bahrain, and the Kingdom of Saudi Arabia.',
        badgeText: 'INTERACTIVE GEOGRAPHY'
      },
      {
        id: 'portfolio',
        name: 'Featured Projects Showcase',
        label: 'Featured Projects Showcase',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'SIGNATURE ASSIGNMENTS & COMMERCIAL LANDMARKS',
        subtitle: 'Representative track record across high-rise residential, aerospace infrastructure, and marine developments.',
        badgeText: 'CASE STUDIES'
      },
      {
        id: 'iso',
        name: 'ISO & Accreditations Trust Strip',
        label: 'ISO & Accreditations Trust Strip',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'ACCREDITED QUALITY MANAGEMENT SYSTEMS',
        subtitle: 'Strict adherence to ISO 9001:2015, RICS, and AACEI international standards.',
        badgeText: 'GOVERNANCE & STANDARDS'
      },
      {
        id: 'cta',
        name: 'Direct Consultation CTA Banner',
        label: 'Direct Consultation CTA Banner',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'COMMISSION AN INDEPENDENT COMMERCIAL AUDIT',
        subtitle: 'Connect directly with chartered quantity surveyors and principal structural consultants in our Sharjah HQ.',
        badgeText: 'EXECUTIVE ADVISORY',
        ctaText: 'REQUEST RFQ PROPOSAL',
        ctaLink: '/contact'
      },
      {
        id: 'faqs',
        name: 'Homepage FAQs Accordion',
        label: 'Homepage FAQs Accordion',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'FREQUENTLY ASKED TECHNICAL QUESTIONS',
        subtitle: 'Everything you need to know about our engagement terms, FIDIC contracts, and rate matrices.',
        badgeText: 'FAQ'
      },
      {
        id: 'contact_strip',
        name: 'Office Inquiries Strip',
        label: 'Office Inquiries Strip',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'SHARJAH AIRPORT INTERNATIONAL FREE ZONE HQ',
        subtitle: 'Sharjah: +971 6 557 3924 • India: +91 89714 82255 • WhatsApp: +91 8105233700 • Email: info@tcconsultancy.in',
        badgeText: 'OPERATIONS'
      }
    ]
  },
  about: {
    id: 'about',
    name: 'About Us',
    slug: '/about',
    icon: Building,
    description: 'Corporate history, director heritage, chartered leadership team, and governance accreditations.',
    sections: [
      {
        id: 'header',
        name: 'Page Header & Vision Banner',
        label: 'Page Header & Vision Banner',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'ADDING VALUE THROUGH PROFESSIONAL INTEGRITY',
        subtitle: 'TC Consultancy (Group of Companies) is a comprehensive engineering consulting firm fulfilling client needs in a timely and efficient manner across the GCC region.',
        badgeText: 'ABOUT TC CONSULTANCY'
      },
      {
        id: 'experience',
        name: '30 Years Combined Director Experience',
        label: '30 Years Combined Director Experience',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: '30 YEARS COMBINED DIRECTOR EXPERIENCE',
        subtitle: 'Our Directors have enriched knowledge and expertise in construction and infrastructure, earning trust across landmark regional developments.',
        badgeText: 'OUR HERITAGE & LEADERSHIP'
      },
      {
        id: 'pillars',
        name: 'Core Operating Pillars',
        label: 'Core Operating Pillars',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'THE THREE PILLARS OF TC CONSULTANCY',
        subtitle: 'Precision engineering, absolute transparency, and sustainable built environments.',
        badgeText: 'PHILOSOPHY'
      },
      {
        id: 'leadership',
        name: 'Leadership Team Showcase',
        label: 'Leadership Team Showcase',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'PRINCIPAL DIRECTORS & CHARTERED CONSULTANTS',
        subtitle: 'Profiles of managing directors, RICS chartered surveyors, lead architects, and principal structural consultants.',
        badgeText: 'TEAM'
      },
      {
        id: 'accreditation',
        name: 'ISO 9001:2015 & RICS Quality Governance',
        label: 'ISO 9001:2015 & RICS Quality Governance',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'CERTIFIED QUALITY STANDARDS',
        subtitle: 'Continuous peer reviews and audited quality management across all Middle East offices.',
        badgeText: 'VERIFIED STANDARDS'
      }
    ]
  },
  services: {
    id: 'services',
    name: 'Services',
    slug: '/services',
    icon: Compass,
    description: 'Detailed multi-stage service workflows from pre-design feasibility to post-contract dispute mitigation.',
    sections: [
      {
        id: 'header',
        name: 'Services Overview Header',
        label: 'Services Overview Header',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'PROFESSIONAL DISCIPLINES & CAPABILITIES',
        subtitle: 'Multi-disciplinary engineering and commercial management delivered in strict compliance with international standards.',
        badgeText: 'OUR CAPABILITIES'
      },
      {
        id: 'categories',
        name: '6 Core Service Pillars with Stages',
        label: '6 Core Service Pillars with Stages',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'STAGE-BY-STAGE ENGINEERING DISCIPLINES',
        subtitle: 'Pre-Design, Concept, Preliminary, Detail Design, and Post-Contract Supervision.',
        badgeText: 'WORKFLOW'
      },
      {
        id: 'estimator_cta',
        name: 'Instant RFQ Fee Estimator Callout',
        label: 'Instant RFQ Fee Estimator Callout',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'CALCULATE PRELIMINARY CONSULTANCY FEES',
        subtitle: 'Generate a transparent fee projection based on built-up area and engineering scope.',
        badgeText: 'INSTANT ESTIMATOR'
      }
    ]
  },
  projects: {
    id: 'projects',
    name: 'Projects',
    slug: '/projects',
    icon: Building,
    description: 'Portfolio of delivered landmarks, high-rises, theme parks, and government infrastructure.',
    sections: [
      {
        id: 'header',
        name: 'Projects Gallery Banner',
        label: 'Projects Gallery Banner',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'DELIVERED ASSIGNMENTS & CASE STUDIES',
        subtitle: 'Explore our multi-billion dirham track record across UAE, Qatar, Kuwait, and the wider Arabian Gulf.',
        badgeText: 'PORTFOLIO'
      },
      {
        id: 'filter_grid',
        name: 'Interactive Project Catalog & Filters',
        label: 'Interactive Project Catalog & Filters',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'SEARCHABLE COMMERCIAL ASSIGNMENTS',
        subtitle: 'Filter by sector: Commercial, Infrastructure, Education, Hospitality, Government, and Industrial.',
        badgeText: 'CATALOG'
      }
    ]
  },
  clients: {
    id: 'clients',
    name: 'Clients & Stakeholders',
    slug: '/clients',
    icon: Users,
    description: 'Government ministries, sovereign developers, and major contracting partners across the GCC.',
    sections: [
      {
        id: 'header',
        name: 'Clients Header Banner',
        label: 'Clients Header Banner',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'OUR CLIENTS & STAKEHOLDERS',
        subtitle: 'Earning and establishing the trust and goodwill of ministries, leading developers, and international operators.',
        badgeText: 'TRUSTED PARTNERSHIPS'
      },
      {
        id: 'sector_cards',
        name: 'Sector Client Matrix',
        label: 'Sector Client Matrix',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'STRATEGIC COLLABORATORS ACROSS SECTORS',
        subtitle: 'Government, Real Estate, Education, Hospitality, and Energy entities.',
        badgeText: 'PARTNERS'
      }
    ]
  },
  careers: {
    id: 'careers',
    name: 'Careers',
    slug: '/careers',
    icon: Briefcase,
    description: 'Technical job openings, corporate culture, and direct candidate CV submission portal.',
    sections: [
      {
        id: 'header',
        name: 'Careers Opportunity Banner',
        label: 'Careers Opportunity Banner',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'BUILD YOUR ENGINEERING CAREER WITH US',
        subtitle: 'Join a chartered multidisciplinary team delivering high-profile infrastructure projects in the UAE and regional GCC hubs.',
        badgeText: 'CAREERS AT TCC'
      },
      {
        id: 'culture',
        name: 'Culture & Professional Environment',
        label: 'Culture & Professional Environment',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'PRECISION IN ENGINEERING, INTEGRITY IN COMMERCE',
        subtitle: 'We foster a collaborative culture grounded in technical excellence, continuous CPD training, and RICS accreditation.',
        badgeText: 'CULTURE'
      },
      {
        id: 'openings',
        name: 'Current Open Positions',
        label: 'Current Open Positions',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'ACTIVE TECHNICAL VACANCIES',
        subtitle: 'Quantity Surveyors, Structural Engineers, MEP Consultants, and Project Managers.',
        badgeText: 'VACANCIES'
      },
      {
        id: 'application_form',
        name: 'Direct Candidate Application Portal',
        label: 'Direct Candidate Application Portal',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'TRANSMIT YOUR CURRICULUM VITAE',
        subtitle: 'Apply directly to our HR directorate in Sharjah SAIF Zone.',
        badgeText: 'APPLY'
      }
    ]
  },
  blog: {
    id: 'blog',
    name: 'Blog & Articles',
    slug: '/blog',
    icon: FileText,
    description: 'Engineering viewpoints, FIDIC contractual analyses, and moderated industry articles.',
    sections: [
      {
        id: 'header',
        name: 'Bulletin Header Banner',
        label: 'Bulletin Header Banner',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'ENGINEERING BULLETIN & PERSPECTIVES',
        subtitle: 'Technical viewpoint papers, FIDIC cost modeling articles, and moderated GCC construction industry bulletins from chartered directors.',
        badgeText: 'KNOWLEDGE BASE'
      },
      {
        id: 'feed',
        name: 'Published Articles Feed',
        label: 'Published Articles Feed',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'LATEST TECHNICAL ARTICLES & ANALYSES',
        subtitle: 'Commercial management, geotechnical engineering, and architectural pre-design.',
        badgeText: 'ARTICLES'
      },
      {
        id: 'guest_submission',
        name: '"Write For Us" Guest Contributor Callout',
        label: '"Write For Us" Guest Contributor Callout',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'CONTRIBUTE TO THE TC TECHNICAL BULLETIN',
        subtitle: 'Submit your peer-reviewed viewpoint paper for publication by our editorial board.',
        badgeText: 'PEER REVIEW'
      }
    ]
  },
  contact: {
    id: 'contact',
    name: 'Contact & Enquiries',
    slug: '/contact',
    icon: MessageSquare,
    description: 'Sharjah SAIF Zone headquarters, regional desks, interactive inquiry form, and telephone contacts.',
    sections: [
      {
        id: 'header',
        name: 'Contact Header Banner',
        label: 'Contact Header Banner',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'CONTACT OUR ENGINEERING DESK',
        subtitle: 'Get in touch with TC Consultancy FZC at SAIF Zone Sharjah. Rapid commercial and design consultation.',
        badgeText: 'GET IN TOUCH'
      },
      {
        id: 'offices',
        name: 'Office Locations & Directory',
        label: 'Office Locations & Directory',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'HEADQUARTERS & REGIONAL LIAISON DESKS',
        subtitle: 'Sharjah SAIF Zone HQ, Dubai Branch Office, and Abu Dhabi Desk.',
        badgeText: 'LOCATIONS'
      },
      {
        id: 'inquiry_form',
        name: 'Direct Technical Inquiry Form',
        label: 'Direct Technical Inquiry Form',
        enabled: true,
        status: 'published',
        lastModified: '2026-10-28',
        title: 'SEND A DIRECT COMMERCIAL INQUIRY',
        subtitle: 'Direct dispatch to certified directors with 1-hour response SLA during GST business hours.',
        badgeText: 'INQUIRY'
      }
    ]
  }
};

export const AdminPagesSection: React.FC = () => {
  const { showToast, setPage, setIsAdminMode, setHomepageSections, refreshAllContent } = useApp();
  const [selectedPageId, setSelectedPageId] = useState<string>('home');
  const [pagesConfig, setPagesConfig] = useState<Record<string, PageConfig>>(DEFAULT_PAGES_CONFIG);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingSection, setEditingSection] = useState<SectionItem | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [previewMode, setPreviewMode] = useState<boolean>(false);

  const normalizeLoadedSections = (rawSections: any[], defaultSections: SectionItem[]): SectionItem[] => {
    const today = new Date().toISOString().split('T')[0];
    return rawSections
      .filter((item) => item && typeof item === 'object')
      .map((item, idx) => {
        const fallback = defaultSections.find((d) => d.id === item.id) || defaultSections[idx];
        const resolvedName = item.name || item.label || fallback?.name || `Section ${idx + 1}`;
        return {
          ...fallback,
          ...item,
          id: item.id || fallback?.id || `section-${idx + 1}`,
          name: resolvedName,
          label: item.label || resolvedName,
          enabled: item.enabled !== false,
          status: item.status === 'draft' ? 'draft' : 'published',
          lastModified: item.lastModified || fallback?.lastModified || today,
          title: item.title ?? fallback?.title ?? '',
          subtitle: item.subtitle ?? fallback?.subtitle ?? ''
        };
      });
  };

  // Load from API (robust against both map of pages and array)
  useEffect(() => {
    let isMounted = true;
    const loadSections = async () => {
      try {
        const res = await contentApi.getPageSections('all');
        if (isMounted && res && typeof res === 'object') {
          setPagesConfig((prev) => {
            const next = { ...prev };
            // If res is an object mapping pageId -> sections array
            if (!Array.isArray(res)) {
              Object.keys(res).forEach((key) => {
                if (next[key] && Array.isArray(res[key]) && res[key].length > 0) {
                  next[key] = {
                    ...next[key],
                    sections: normalizeLoadedSections(res[key], next[key].sections)
                  };
                }
              });
            } else if (Array.isArray(res) && res.length > 0 && next.home) {
              // Direct array fallback for home
              next.home = {
                ...next.home,
                sections: normalizeLoadedSections(res, next.home.sections)
              };
            }
            return next;
          });
        }
      } catch {
        // Fallback to default
      }
    };
    loadSections();
    return () => {
      isMounted = false;
    };
  }, []);

  const currentPage = pagesConfig[selectedPageId] || pagesConfig.home;

  // Toggle enabled/disabled with instant sync
  const handleToggleSection = async (sectionId: string) => {
    const page = pagesConfig[selectedPageId];
    if (!page) return;
    const updatedSections = page.sections.map((s) =>
      s.id === sectionId ? { ...s, enabled: !s.enabled, lastModified: new Date().toISOString().split('T')[0] } : s
    );

    setPagesConfig((prev) => ({
      ...prev,
      [selectedPageId]: {
        ...page,
        sections: updatedSections
      }
    }));

    // Auto-save change to backend
    try {
      const ok = await contentApi.savePageSections(selectedPageId, updatedSections);
      if (ok) {
        if (selectedPageId === 'home') {
          setHomepageSections(updatedSections as any);
        }
        await refreshAllContent();
        showToast('Section visibility updated and published', 'success');
      } else {
        showToast('Failed to save visibility change to backend', 'error');
      }
    } catch {
      showToast('Error saving visibility change', 'error');
    }
  };

  // Reorder sections up/down
  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const page = pagesConfig[selectedPageId];
    if (!page) return;

    const sections = [...page.sections];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const [moved] = sections.splice(index, 1);
    sections.splice(targetIndex, 0, moved);

    setPagesConfig((prev) => ({
      ...prev,
      [selectedPageId]: {
        ...page,
        sections
      }
    }));
  };

  // Save changes to MySQL / Shared Store and sync to live public site
  const handleSavePage = async () => {
    setIsSaving(true);
    try {
      const success = await contentApi.savePageSections(selectedPageId, currentPage.sections);
      if (success) {
        if (selectedPageId === 'home') {
          setHomepageSections(currentPage.sections as any);
        }
        await refreshAllContent();
        showToast(`Saved and published ${currentPage.name} sections to live website`, 'success');
      } else {
        showToast(`Failed to save ${currentPage.name} sections to backend`, 'error');
      }
    } catch {
      showToast(`Error saving sections`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Filter sections defensively
  const filteredSections = (currentPage?.sections || []).filter(
    (s) =>
      (s.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] uppercase tracking-wider font-mono mb-1">
            <Sliders className="w-3.5 h-3.5" />
            <span>VISUAL WEBSITE SECTION MANAGER</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            Website Pages & Visual Sections
          </h1>
          <p className="text-xs text-[#5A6678]">
            Configure section order, visibility, titles, subtitles, and CTA buttons for every public page without writing code.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              previewMode ? 'bg-[#0B1F3A] text-white' : 'bg-white border border-[#E3E6EB] text-[#0B1F3A] hover:bg-slate-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-[#F5A623]" />
            <span>{previewMode ? 'Exit Preview' : 'Section Preview'}</span>
          </button>

          <button
            onClick={handleSavePage}
            disabled={isSaving}
            className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2.5 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Page Selector Tabs */}
      <div className="bg-white p-2 rounded-xl border border-[#E3E6EB] shadow-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
          {Object.values(pagesConfig).map((p) => {
            const Icon = p.icon;
            const isSelected = p.id === selectedPageId;
            return (
              <button
                key={p.id}
                onClick={() => {
                  setSelectedPageId(p.id);
                  setSearchQuery('');
                }}
                className={`px-3 py-2.5 rounded-lg text-left transition flex flex-col gap-1 cursor-pointer ${
                  isSelected
                    ? 'bg-[#0B1F3A] text-white shadow-sm'
                    : 'bg-transparent hover:bg-slate-50 text-[#5A6678] hover:text-[#0B1F3A]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#F5A623]' : 'text-slate-400'}`} />
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isSelected ? 'bg-white/10 text-slate-200' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {p.sections.length}
                  </span>
                </div>
                <span className="text-xs font-bold truncate">{p.name}</span>
                <span className={`text-[10px] font-mono truncate ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                  {p.slug}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Page Banner */}
      <div className="bg-gradient-to-r from-[#0B1F3A] to-[#122B4E] rounded-xl p-5 text-white border border-slate-700/60 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded bg-[#F5A623] text-[#0B1F3A] text-[10px] font-extrabold uppercase font-mono">
              ACTIVE PAGE
            </span>
            <span className="text-slate-300 text-xs font-mono">{currentPage.slug}</span>
          </div>
          <h2 className="text-lg font-black uppercase tracking-tight font-heading">
            {currentPage.name} — Section Architecture
          </h2>
          <p className="text-slate-300 text-xs mt-1 max-w-2xl">
            {currentPage.description}
          </p>
        </div>

        <button
          onClick={() => {
            window.history.pushState({}, '', withBasePath(currentPage.slug));
            setPage(currentPage.id as any);
            setIsAdminMode(false);
            showToast(`Viewing live ${currentPage.name} page`, 'info');
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition self-start md:self-auto cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#F5A623]" />
          <span>View Live Page</span>
        </button>
      </div>

      {/* Filter and Section List */}
      <div className="bg-white rounded-xl border border-[#E3E6EB] shadow-xs overflow-hidden">
        {/* Search Bar */}
        <div className="p-3.5 border-b border-[#E3E6EB] bg-slate-50 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Search sections in ${currentPage.name}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#E3E6EB] bg-white focus:outline-none focus:border-[#F5A623]"
            />
          </div>

          <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
            {filteredSections.length} of {currentPage.sections.length} sections displayed
          </span>
        </div>

        {/* Section Cards List */}
        <div className="divide-y divide-[#E3E6EB]">
          {filteredSections.map((section, index) => {
            return (
              <div
                key={section.id}
                className={`p-4 sm:p-5 transition hover:bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  !section.enabled ? 'opacity-50 bg-slate-50/40' : ''
                }`}
              >
                {/* Left: Drag Handle, Number, Title & Subtitle */}
                <div className="flex items-start gap-3 sm:gap-4 flex-1">
                  {/* Order Index */}
                  <div className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-[#0B1F3A] uppercase tracking-tight">
                        {section.name}
                      </span>

                      {section.badgeText && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/60 font-semibold">
                          {section.badgeText}
                        </span>
                      )}

                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                          section.enabled
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {section.enabled ? 'Active / Visible' : 'Hidden'}
                      </span>

                      <span className="text-[10px] text-slate-400 font-mono">
                        Modified: {section.lastModified}
                      </span>
                    </div>

                    <div className="text-xs text-[#0B1F3A] font-semibold line-clamp-1">
                      {section.title}
                    </div>

                    <p className="text-xs text-[#5A6678] line-clamp-2">
                      {section.subtitle}
                    </p>

                    {section.ctaText && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#F5A623] pt-1">
                        <span>Button: {section.ctaText}</span>
                        {section.ctaLink && <span className="text-slate-400 font-mono">({section.ctaLink})</span>}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 self-end lg:self-center shrink-0">
                  {/* Reorder Buttons */}
                  <div className="inline-flex rounded-lg border border-[#E3E6EB] bg-white overflow-hidden shadow-xs">
                    <button
                      onClick={() => handleMoveSection(index, 'up')}
                      disabled={index === 0}
                      className="p-1.5 text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition"
                      title="Move Up"
                    >
                      <MoveUp className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-px bg-[#E3E6EB]" />
                    <button
                      onClick={() => handleMoveSection(index, 'down')}
                      disabled={index === currentPage.sections.length - 1}
                      className="p-1.5 text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition"
                      title="Move Down"
                    >
                      <MoveDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Toggle Visible */}
                  <button
                    onClick={() => handleToggleSection(section.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                      section.enabled
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                    }`}
                  >
                    {section.enabled ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{section.enabled ? 'Hide' : 'Show'}</span>
                  </button>

                  {/* Edit Content Button */}
                  <button
                    onClick={() => setEditingSection({ ...section })}
                    className="bg-[#0B1F3A] hover:bg-[#122B4E] text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#F5A623]" />
                    <span>Edit Content</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visual Live Preview Drawer */}
      {previewMode && (
        <div className="bg-slate-900 rounded-xl p-6 text-white border border-slate-700 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F5A623]" />
              <span className="text-xs font-bold uppercase tracking-wider font-mono">
                Real-Time Visual Structure Preview: {currentPage.name}
              </span>
            </div>
            <button
              onClick={() => setPreviewMode(false)}
              className="text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {currentPage.sections
              .filter((s) => s.enabled)
              .map((sec, idx) => (
                <div
                  key={sec.id}
                  className="p-4 rounded-lg bg-[#0B1F3A] border border-slate-700/80 hover:border-[#F5A623]/50 transition"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-1">
                    <span>
                      Section {idx + 1}: {sec.name}
                    </span>
                    {sec.badgeText && (
                      <span className="text-[#F5A623]">{sec.badgeText}</span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-white uppercase">{sec.title}</h3>
                  <p className="text-xs text-slate-300 mt-1">{sec.subtitle}</p>
                  {sec.ctaText && (
                    <div className="mt-2 inline-block px-2.5 py-1 rounded bg-[#F5A623] text-[#0B1F3A] text-[10px] font-extrabold uppercase">
                      {sec.ctaText}
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Unified Content Editor Modal with Save Draft & Publish */}
      {editingSection && (
        <ContentEditor
          structureType={
            editingSection.id === 'hero'
              ? 'hero'
              : editingSection.id === 'cta'
              ? 'cta-banner'
              : editingSection.id === 'metrics'
              ? 'impact-metric'
              : editingSection.id === 'faqs'
              ? 'faq-item'
              : editingSection.id === 'leadership'
              ? 'team-member'
              : editingSection.id === 'portfolio'
              ? 'project-entry'
              : editingSection.id === 'categories' || editingSection.id === 'expertise'
              ? 'service-card'
              : 'generic-section'
          }
          initialData={editingSection}
          titleOverride={`${currentPage.name} • ${editingSection.name}`}
          onSaveDraft={async (draftData) => {
            const updated: SectionItem[] = currentPage.sections.map((s) =>
              s.id === editingSection.id
                ? {
                    ...s,
                    ...draftData,
                    name: draftData.name || s.name || s.label,
                    label: draftData.label || draftData.name || s.label || s.name,
                    status: 'draft' as const,
                    lastModified: new Date().toISOString().split('T')[0]
                  }
                : s
            );
            const ok = await contentApi.savePageSections(selectedPageId, updated);
            if (ok) {
              setPagesConfig((prev) => ({
                ...prev,
                [selectedPageId]: {
                  ...currentPage,
                  sections: updated
                }
              }));
              if (selectedPageId === 'home') {
                setHomepageSections(updated as any);
              }
              await refreshAllContent();
              showToast(`Draft saved for "${editingSection.name || editingSection.label}"`, 'info');
            } else {
              showToast(`Failed to save draft to backend`, 'error');
            }
            return ok;
          }}
          onPublish={async (publishedData) => {
            const updated: SectionItem[] = currentPage.sections.map((s) =>
              s.id === editingSection.id
                ? {
                    ...s,
                    ...publishedData,
                    name: publishedData.name || s.name || s.label,
                    label: publishedData.label || publishedData.name || s.label || s.name,
                    status: 'published' as const,
                    lastModified: new Date().toISOString().split('T')[0]
                  }
                : s
            );
            const ok = await contentApi.savePageSections(selectedPageId, updated);
            if (ok) {
              setPagesConfig((prev) => ({
                ...prev,
                [selectedPageId]: {
                  ...currentPage,
                  sections: updated
                }
              }));
              if (selectedPageId === 'home') {
                setHomepageSections(updated as any);
              }
              await refreshAllContent();
              setEditingSection(null);
              showToast(`Published "${editingSection.name || editingSection.label}" to live ${currentPage.name}`, 'success');
            } else {
              showToast(`Failed to publish changes to backend`, 'error');
            }
            return ok;
          }}
          onClose={() => setEditingSection(null)}
          isModal={true}
        />
      )}
    </div>
  );
};
