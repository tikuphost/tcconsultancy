import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { withBasePath } from '../../utils/mediaAssets';
import {
  Search,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ArrowRight,
  Sliders,
  Building2,
  Users,
  Palette,
  Settings,
  FileText,
  MessageCircle,
  Globe,
  Compass,
  Briefcase,
  Newspaper,
  HelpCircle,
  Image as ImageIcon,
  Mail,
  Share2,
} from 'lucide-react';

interface AdminTopNavProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenMobileMenu: () => void;
  onSignedOut?: () => void;
}

interface QuickJumpItem {
  tab: string;
  title: string;
  hint: string;
  keywords: string;
  icon: React.FC<{ className?: string }>;
}

const TAB_TITLES: Record<string, { section: string; title: string }> = {
  dashboard: { section: 'Overview', title: 'Website Manager' },
  overview: { section: 'Overview', title: 'Website Manager' },
  homepage: { section: 'Website Sections', title: 'Home & Hero Banners' },
  builder: { section: 'Website Sections', title: 'Home & Hero Banners' },
  pages: { section: 'Website Sections', title: 'All Pages Overview' },
  about: { section: 'Website Sections', title: 'About & Leadership Team' },
  services: { section: 'Website Sections', title: 'Services & Capabilities' },
  projects: { section: 'Website Sections', title: 'Projects' },
  clients: { section: 'Website Sections', title: 'Clients' },
  careers: { section: 'Website Sections', title: 'Careers' },
  blog: { section: 'Website Sections', title: 'Blog' },
  faqs: { section: 'Website Sections', title: 'FAQs' },
  social: { section: 'Brand & Channels', title: 'Social Media Links' },
  quotations: { section: 'Customer Inbox', title: 'RFQ / Quote Requests' },
  chat: { section: 'Customer Inbox', title: 'Live Chat' },
  contact: { section: 'Customer Inbox', title: 'Contact Inquiries' },
  branding: { section: 'Brand & Channels', title: 'Logo & Branding' },
  navigation: { section: 'Brand & Channels', title: 'Header Menu & Footer' },
  media: { section: 'Brand & Channels', title: 'Media Library (SQL)' },
  settings: { section: 'Brand & Channels', title: 'Office & Contact Info' },
  seo: { section: 'Advanced Tools', title: 'Search Engine (SEO)' },
  tags: { section: 'Advanced Tools', title: 'Chat Labels & Tags' },
  users: { section: 'Advanced Tools', title: 'Team Accounts' },
  audit: { section: 'Advanced Tools', title: 'Activity History' },
  database: { section: 'Advanced Tools', title: 'SQL Database & Backup' },
};

const QUICK_JUMP_ITEMS: QuickJumpItem[] = [
  {
    tab: 'homepage',
    title: 'Homepage & Hero Banner',
    hint: 'Change hero headlines, banner photos, or reorder homepage sections',
    keywords: 'hero banner home slider headline image photo',
    icon: Sliders,
  },
  {
    tab: 'projects',
    title: 'Projects Portfolio',
    hint: 'Add new projects, upload photos, or feature projects on homepage',
    keywords: 'project portfolio tower building aed value map',
    icon: Building2,
  },
  {
    tab: 'clients',
    title: 'Clients & Partner Logos',
    hint: 'Add client names, sectors, or upload custom client logos',
    keywords: 'client logo partner ministry dewa sharjah',
    icon: Users,
  },
  {
    tab: 'social',
    title: 'Social Media Links',
    hint: 'Manage LinkedIn, WhatsApp, Instagram, Facebook, X, YouTube & visibility toggles',
    keywords: 'social media linkedin whatsapp instagram facebook twitter youtube icon links',
    icon: Share2,
  },
  {
    tab: 'branding',
    title: 'Logo & Branding',
    hint: 'Upload website logo, footer logo, favicon, and company name',
    keywords: 'logo brand icon favicon company name tagline',
    icon: Palette,
  },
  {
    tab: 'settings',
    title: 'Phone Numbers, WhatsApp & Address',
    hint: 'Update Sharjah HQ, India office, WhatsApp, and contact email',
    keywords: 'phone whatsapp email address office sharjah india hours smtp',
    icon: Settings,
  },
  {
    tab: 'quotations',
    title: 'Quote Requests (RFQs)',
    hint: 'Review customer project briefs, set pricing, and email proposals',
    keywords: 'quote quotation rfq proposal price estimate',
    icon: FileText,
  },
  {
    tab: 'chat',
    title: 'Live Chat Inbox',
    hint: 'Reply to live visitor messages from the website chat widget',
    keywords: 'chat message visitor reply inbox support',
    icon: MessageCircle,
  },
  {
    tab: 'contact',
    title: 'Contact Form Messages',
    hint: 'View inquiries sent through the Contact Us and Careers forms',
    keywords: 'contact inquiry email form submission',
    icon: Mail,
  },
  {
    tab: 'services',
    title: 'Services & Methodology',
    hint: 'Edit Design Consultancy, Project Management, and QS stages',
    keywords: 'service design project management commercial qs stage',
    icon: Compass,
  },
  {
    tab: 'about',
    title: 'About Us & Leadership Team',
    hint: 'Update company story, director experience, and team profiles',
    keywords: 'about team director leadership bio pillars',
    icon: Globe,
  },
  {
    tab: 'careers',
    title: 'Careers & Job Openings',
    hint: 'Post new job openings or close filled positions',
    keywords: 'career job hiring vacancy recruitment',
    icon: Briefcase,
  },
  {
    tab: 'blog',
    title: 'Blog & Technical Insights',
    hint: 'Write, edit, or publish articles for the website blog',
    keywords: 'blog post article news insights write',
    icon: Newspaper,
  },
  {
    tab: 'faqs',
    title: 'Frequently Asked Questions',
    hint: 'Add or update common questions shown on the homepage',
    keywords: 'faq question answer fidic help',
    icon: HelpCircle,
  },
  {
    tab: 'media',
    title: 'Photos & Media Library',
    hint: 'Upload and manage images used across your website',
    keywords: 'media photo image upload file gallery',
    icon: ImageIcon,
  },
];

export const AdminTopNav: React.FC<AdminTopNavProps> = ({
  currentTab,
  onSelectTab,
  onOpenMobileMenu,
  onSignedOut,
}) => {
  const { setIsAdminMode, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const meta = TAB_TITLES[currentTab] || { section: 'Workspace', title: 'Website Manager' };

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_JUMP_ITEMS.slice(0, 6);
    return QUICK_JUMP_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [query]);

  const handleExitToWebsite = () => {
    window.history.pushState({}, '', withBasePath('/'));
    setIsAdminMode(false);
  };

  const handleSignOut = async () => {
    try {
      const { authApi } = await import('../../services/api');
      await authApi.logout();
    } catch {
      // Proceed cleanly
    }
    if (onSignedOut) onSignedOut();
    window.history.pushState({}, '', withBasePath('/'));
    setIsAdminMode(false);
    showToast('Signed out of TC Website Manager', 'info');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
      {/* Left: Mobile Drawer Toggle + Clean Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400 font-medium whitespace-nowrap">
            {meta.section}
          </span>
          <span className="hidden sm:inline text-slate-300">/</span>
          <h1 className="font-heading font-bold text-[#0B1F3A] text-sm sm:text-base truncate">
            {meta.title}
          </h1>
        </div>
      </div>

      {/* Center: Plain-English Quick Jump Search */}
      <div ref={searchRef} className="hidden md:block relative w-full max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setSearchFocused(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setSearchFocused(true);
          }}
          placeholder="What do you want to edit? (logo, phone, projects...)"
          className="w-full pl-10 pr-8 py-2 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 focus:border-[#0B1F3A] rounded-lg text-xs text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {searchFocused && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-50">
            <div className="px-3.5 py-2 border-b border-slate-100 text-[11px] font-semibold text-slate-400">
              {query.trim() ? 'Matching editors' : 'Popular website updates'}
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
              {searchResults.length === 0 ? (
                <div className="p-4 text-xs text-slate-500 text-center">
                  No matching editor found. Try searching "logo", "projects", or "phone".
                </div>
              ) : (
                searchResults.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.tab}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.tab);
                        setQuery('');
                        setSearchFocused(false);
                      }}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#0B1F3A] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#0B1F3A] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{item.hint}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right: Clean Primary Actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={handleExitToWebsite}
          className="inline-flex items-center gap-1.5 bg-[#0B1F3A] hover:bg-[#16345C] text-white px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#F5A623]" />
          <span>View Live Website</span>
        </button>

        <button
          type="button"
          onClick={handleSignOut}
          title="Sign out of dashboard"
          className="inline-flex items-center gap-1.5 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600 hover:text-[#0B1F3A] px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};
