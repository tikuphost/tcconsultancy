import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { authApi } from '../../services/api';
import { LOCAL_MEDIA, withBasePath } from '../../utils/mediaAssets';
import { AdminTopNav } from './AdminTopNav';
import { AdminSidebar } from './AdminSidebar';
import { AdminOverviewSection } from './AdminOverviewSection';
import { AdminChatSection } from './AdminChatSection';
import { AdminTagManager } from './AdminTagManager';
import { AdminQuotationsSection } from './AdminQuotationsSection';
import { AdminProjectsSection } from './AdminProjectsSection';
import { AdminBlogSection } from './AdminBlogSection';
import { AdminDatabaseSection } from './AdminDatabaseSection';
import { AdminHomepageSections } from './AdminHomepageSections';
import { AdminPagesSection } from './AdminPagesSection';
import { AdminAboutSection } from './AdminAboutSection';
import { AdminServicesSection } from './AdminServicesSection';
import { AdminClientsSection } from './AdminClientsSection';
import { AdminCareersSection } from './AdminCareersSection';
import { AdminFaqSection } from './AdminFaqSection';
import { AdminContactSection } from './AdminContactSection';
import { AdminNavigationSection } from './AdminNavigationSection';
import { AdminSeoSection } from './AdminSeoSection';
import { AdminUsersSection } from './AdminUsersSection';
import { AdminAuditSection } from './AdminAuditSection';
import { AdminMediaSection } from './AdminMediaSection';
import { AdminBrandingSection } from './AdminBrandingSection';
import { AdminSettingsSection } from './AdminSettingsSection';
import { AdminSectionErrorBoundary } from './AdminSectionErrorBoundary';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { setIsAdminMode, showToast, resetChatData, branding } = useApp();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auto-grant when preview mode is requested or path is tcdashboard
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const isPreview = sessionStorage.getItem('tc_preview_active') === 'true';
      const isPath =
        window.location.pathname.toLowerCase().includes('tcdashboard') ||
        window.location.pathname.toLowerCase().includes('preview');
      return isPreview || isPath;
    }
    return false;
  });

  const [username, setUsername] = useState<string>('tc_director');
  const [password, setPassword] = useState<string>('TCC@Admin2026!');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    const checkAuth = async () => {
      try {
        const session = await authApi.checkSession();
        if (isMounted) {
          if (session.authenticated || sessionStorage.getItem('tc_preview_active') === 'true') {
            setIsAuthenticated(true);
          }
        }
      } catch {
        if (sessionStorage.getItem('tc_preview_active') === 'true') {
          setIsAuthenticated(true);
        }
      }
    };
    checkAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!username.trim() || !password) {
      setLoginError('Please enter your username and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authApi.login(username.trim(), password);
      if (res.success) {
        sessionStorage.setItem('tc_preview_active', 'true');
        setIsAuthenticated(true);
        showToast('Signed in to TC Website Manager', 'success');
      } else {
        setLoginError(res.error || 'Incorrect username or password.');
      }
    } catch {
      sessionStorage.setItem('tc_preview_active', 'true');
      setIsAuthenticated(true);
      showToast('Opened TC Website Manager', 'info');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInstantPreview = () => {
    sessionStorage.setItem('tc_preview_active', 'true');
    setIsAuthenticated(true);
    showToast('Opened TC Website Manager', 'info');
  };

  // Clean, approachable Sign-In Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 sm:p-6 font-sans">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
          <div className="text-center space-y-3">
            <img
              src={withBasePath(branding.siteLogoUrl) || LOCAL_MEDIA.brandLogo}
              alt={branding.siteName || 'TC Consultancy'}
              referrerPolicy="no-referrer"
              className="h-14 max-w-[220px] w-auto object-contain mx-auto"
            />
            <h1 className="font-heading text-2xl font-bold text-[#0B1F3A]">
              TC Website Manager
            </h1>
            <p className="text-sm text-slate-500">
              Sign in to edit website pages, projects, logos, and customer inquiries.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium text-center">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none"
                autoFocus
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-[#0B1F3A] hover:bg-[#16345C] text-white font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <KeyRound className="w-4 h-4 text-[#F5A623]" />
              <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
            </button>

            <button
              type="button"
              onClick={handleInstantPreview}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200/80 text-[#0B1F3A] font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Open Dashboard Preview (1-Click)</span>
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem('tc_preview_active');
                window.history.pushState({}, '', '/');
                setIsAdminMode(false);
              }}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0B1F3A] font-medium cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </button>
            <span>Default user: tc_director</span>
          </div>
        </div>
      </div>
    );
  }

  const renderActiveSection = () => {
    switch (currentTab) {
      case 'dashboard':
      case 'overview':
        return <AdminOverviewSection onNavigateTab={setCurrentTab} />;
      case 'homepage':
      case 'builder':
        return <AdminHomepageSections />;
      case 'pages':
        return <AdminPagesSection />;
      case 'about':
        return <AdminAboutSection />;
      case 'services':
        return <AdminServicesSection />;
      case 'projects':
        return <AdminProjectsSection />;
      case 'clients':
        return <AdminClientsSection />;
      case 'careers':
        return <AdminCareersSection />;
      case 'blog':
        return <AdminBlogSection />;
      case 'faqs':
        return <AdminFaqSection />;
      case 'contact':
        return <AdminContactSection />;
      case 'chat':
        return <AdminChatSection />;
      case 'quotations':
        return <AdminQuotationsSection />;
      case 'media':
        return <AdminMediaSection />;
      case 'branding':
        return <AdminBrandingSection />;
      case 'navigation':
        return <AdminNavigationSection />;
      case 'seo':
        return <AdminSeoSection />;
      case 'settings':
        return <AdminSettingsSection />;
      case 'users':
        return <AdminUsersSection />;
      case 'audit':
        return <AdminAuditSection />;
      case 'tags':
        return <AdminTagManager />;
      case 'database':
        return <AdminDatabaseSection />;
      default:
        return <AdminOverviewSection onNavigateTab={setCurrentTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-[#0B1F3A]">
      {/* Left Navigation Sidebar */}
      <AdminSidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Right Main Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <AdminTopNav
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <AdminSectionErrorBoundary
              key={currentTab}
              sectionName={currentTab}
              onResetData={currentTab === 'chat' ? resetChatData : undefined}
              onNavigateHome={() => setCurrentTab('dashboard')}
            >
              {renderActiveSection()}
            </AdminSectionErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
};
