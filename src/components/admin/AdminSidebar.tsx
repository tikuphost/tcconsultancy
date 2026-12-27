import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Sliders,
  Globe,
  Building,
  Compass,
  Building2,
  Users,
  Briefcase,
  Newspaper,
  HelpCircle,
  MessageSquare,
  MessageCircle,
  FileText,
  Image as ImageIcon,
  Palette,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Activity,
  ChevronDown,
  ChevronRight,
  Database,
  Tag,
  X,
} from 'lucide-react';

interface AdminSidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentTab,
  onSelectTab,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { chatSessions, quotations, blogPosts, branding } = useApp();

  const advancedTabIds = ['seo', 'tags', 'users', 'audit', 'database'];
  const [showAdvanced, setShowAdvanced] = useState<boolean>(() =>
    advancedTabIds.includes(currentTab)
  );

  const totalUnreadChats = chatSessions.reduce(
    (acc, s) => acc + (s.unreadStaffCount || s.unreadAdminCount || 0),
    0
  );
  const pendingRFQs = quotations.filter((q) => q.status === 'Pending').length;
  const pendingPosts = blogPosts.filter((b) => b.status === 'pending').length;

  const mainGroups: NavGroup[] = [
    {
      label: 'Start Here',
      items: [{ id: 'dashboard', label: 'Overview', icon: LayoutDashboard }],
    },
    {
      label: 'Edit Website Content',
      items: [
        { id: 'homepage', label: 'Homepage & Banners', icon: Sliders },
        { id: 'projects', label: 'Projects Portfolio', icon: Building2 },
        { id: 'clients', label: 'Clients & Logos', icon: Users },
        { id: 'services', label: 'Services', icon: Compass },
        { id: 'about', label: 'About & Team', icon: Building },
        { id: 'careers', label: 'Careers & Jobs', icon: Briefcase },
        {
          id: 'blog',
          label: 'Blog & Articles',
          icon: Newspaper,
          badge: pendingPosts > 0 ? pendingPosts : undefined,
        },
        { id: 'faqs', label: 'FAQs', icon: HelpCircle },
        { id: 'pages', label: 'All Pages Editor', icon: Globe },
      ],
    },
    {
      label: 'Customer Inbox',
      items: [
        {
          id: 'quotations',
          label: 'Quote Requests',
          icon: FileText,
          badge: pendingRFQs > 0 ? pendingRFQs : undefined,
        },
        {
          id: 'chat',
          label: 'Live Chat',
          icon: MessageCircle,
          badge: totalUnreadChats > 0 ? totalUnreadChats : undefined,
        },
        { id: 'contact', label: 'Contact Messages', icon: MessageSquare },
      ],
    },
    {
      label: 'Look & Settings',
      items: [
        { id: 'branding', label: 'Logo & Branding', icon: Palette },
        { id: 'navigation', label: 'Menu & Footer', icon: Menu },
        { id: 'media', label: 'Photos & Files', icon: ImageIcon },
        { id: 'settings', label: 'Office & Contact Info', icon: Settings },
      ],
    },
  ];

  const advancedItems: NavItem[] = [
    { id: 'seo', label: 'Search Engine (SEO)', icon: Search },
    { id: 'tags', label: 'Chat Labels', icon: Tag },
    { id: 'users', label: 'Team Accounts', icon: ShieldCheck },
    { id: 'audit', label: 'Activity History', icon: Activity },
    { id: 'database', label: 'Data & Backup', icon: Database },
  ];

  const handleSelect = (id: string) => {
    onSelectTab(id);
    if (onCloseMobile) onCloseMobile();
  };

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const isActive =
      currentTab === item.id ||
      (item.id === 'dashboard' && currentTab === 'overview') ||
      (item.id === 'homepage' && currentTab === 'builder');

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleSelect(item.id)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
          isActive
            ? 'bg-[#0B1F3A] text-white font-semibold shadow-xs'
            : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100'
        }`}
      >
        <Icon
          className={`w-4 h-4 shrink-0 ${
            isActive ? 'text-[#F5A623]' : 'text-slate-400'
          }`}
        />
        <span className="truncate flex-1 text-left">{item.label}</span>
        {item.badge !== undefined && (
          <span
            className={`text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
              isActive
                ? 'bg-[#F5A623] text-[#0B1F3A]'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64 shrink-0">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left cursor-pointer focus:outline-none min-w-0"
        >
          <div className="w-8 h-8 rounded-lg bg-[#0B1F3A] flex items-center justify-center relative overflow-hidden shrink-0">
            <div className="absolute bottom-0 inset-x-0 h-1 bg-[#F5A623]" />
            <span className="font-heading font-extrabold text-xs text-white">TC</span>
          </div>
          <div className="min-w-0">
            <div className="font-heading font-bold text-sm text-[#0B1F3A] truncate">
              {branding.siteName || 'TC Consultancy'}
            </div>
            <div className="text-[11px] text-slate-500 leading-none mt-0.5">
              Website Manager
            </div>
          </div>
        </button>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Navigation Groups */}
      <nav aria-label="Dashboard navigation" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {mainGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400">
              {group.label}
            </div>
            {group.items.map(renderNavItem)}
          </div>
        ))}

        {/* Collapsible Advanced Section so non-technical editors stay focused */}
        <div className="pt-3 border-t border-slate-100 space-y-1">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-500 hover:text-[#0B1F3A] rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span>Advanced Settings</span>
            {showAdvanced ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {showAdvanced && (
            <div className="space-y-1 pt-1">{advancedItems.map(renderNavItem)}</div>
          )}
        </div>
      </nav>

      {/* Quiet Signed-In Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#0B1F3A] text-[#F5A623] flex items-center justify-center font-heading font-bold text-xs shrink-0">
            TC
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0B1F3A] truncate">Director Desk</div>
            <div className="text-[11px] text-slate-500 truncate">Full Website Access</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex h-screen sticky top-0 shrink-0">{sidebarContent}</aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0B1F3A]/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
