import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useApp } from '../../context/AppContext';
import { authApi, AdminUser } from '../../services/api';
import { LOCAL_MEDIA, withBasePath } from '../../utils/mediaAssets';
import { AdminTopNav } from './AdminTopNav';
import { AdminSidebar } from './AdminSidebar';
import { AdminSectionErrorBoundary } from './AdminSectionErrorBoundary';
import { ArrowLeft, KeyRound, ShieldCheck, Lock, UserPlus } from 'lucide-react';

// Lazy-load every dashboard module so the dashboard shell renders instantaneously
const AdminOverviewSection = lazy(() =>
  import('./AdminOverviewSection').then((m) => ({ default: m.AdminOverviewSection }))
);
const AdminHomepageSections = lazy(() =>
  import('./AdminHomepageSections').then((m) => ({ default: m.AdminHomepageSections }))
);
const AdminPagesSection = lazy(() =>
  import('./AdminPagesSection').then((m) => ({ default: m.AdminPagesSection }))
);
const AdminAboutSection = lazy(() =>
  import('./AdminAboutSection').then((m) => ({ default: m.AdminAboutSection }))
);
const AdminServicesSection = lazy(() =>
  import('./AdminServicesSection').then((m) => ({ default: m.AdminServicesSection }))
);
const AdminProjectsSection = lazy(() =>
  import('./AdminProjectsSection').then((m) => ({ default: m.AdminProjectsSection }))
);
const AdminClientsSection = lazy(() =>
  import('./AdminClientsSection').then((m) => ({ default: m.AdminClientsSection }))
);
const AdminCareersSection = lazy(() =>
  import('./AdminCareersSection').then((m) => ({ default: m.AdminCareersSection }))
);
const AdminBlogSection = lazy(() =>
  import('./AdminBlogSection').then((m) => ({ default: m.AdminBlogSection }))
);
const AdminFaqSection = lazy(() =>
  import('./AdminFaqSection').then((m) => ({ default: m.AdminFaqSection }))
);
const AdminSocialMediaSection = lazy(() =>
  import('./AdminSocialMediaSection').then((m) => ({ default: m.AdminSocialMediaSection }))
);
const AdminContactSection = lazy(() =>
  import('./AdminContactSection').then((m) => ({ default: m.AdminContactSection }))
);
const AdminChatSection = lazy(() =>
  import('./AdminChatSection').then((m) => ({ default: m.AdminChatSection }))
);
const AdminQuotationsSection = lazy(() =>
  import('./AdminQuotationsSection').then((m) => ({ default: m.AdminQuotationsSection }))
);
const AdminMediaSection = lazy(() =>
  import('./AdminMediaSection').then((m) => ({ default: m.AdminMediaSection }))
);
const AdminBrandingSection = lazy(() =>
  import('./AdminBrandingSection').then((m) => ({ default: m.AdminBrandingSection }))
);
const AdminNavigationSection = lazy(() =>
  import('./AdminNavigationSection').then((m) => ({ default: m.AdminNavigationSection }))
);
const AdminSeoSection = lazy(() =>
  import('./AdminSeoSection').then((m) => ({ default: m.AdminSeoSection }))
);
const AdminSettingsSection = lazy(() =>
  import('./AdminSettingsSection').then((m) => ({ default: m.AdminSettingsSection }))
);
const AdminUsersSection = lazy(() =>
  import('./AdminUsersSection').then((m) => ({ default: m.AdminUsersSection }))
);
const AdminAuditSection = lazy(() =>
  import('./AdminAuditSection').then((m) => ({ default: m.AdminAuditSection }))
);
const AdminTagManager = lazy(() =>
  import('./AdminTagManager').then((m) => ({ default: m.AdminTagManager }))
);
const AdminDatabaseSection = lazy(() =>
  import('./AdminDatabaseSection').then((m) => ({ default: m.AdminDatabaseSection }))
);

const SectionLoader: React.FC = () => (
  <div className="bg-white border border-slate-200 rounded-xl p-10 flex items-center justify-center gap-3 text-xs font-semibold text-[#0B1F3A]">
    <span className="w-4 h-4 rounded-full border-2 border-[#00448C] border-t-transparent animate-spin" />
    <span>Loading editor...</span>
  </div>
);

export const AdminDashboard: React.FC = () => {
  const { setIsAdminMode, showToast, resetChatData, branding, refreshAllContent, refreshChatSessions } = useApp();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  const [username, setUsername] = useState<string>('tc_director');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [adminEmail, setAdminEmail] = useState<string>('admin@tcconsultancy.in');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    const checkAuth = async () => {
      setIsCheckingSession(true);
      try {
        const session = await authApi.checkSession();
        if (isMounted) {
          setIsAuthenticated(Boolean(session.authenticated));
          setCurrentUser(session.user || null);
          setNeedsSetup(Boolean(session.needsSetup));
        }
      } catch {
        if (isMounted) {
          setIsAuthenticated(false);
        }
      } finally {
        if (isMounted) setIsCheckingSession(false);
      }
    };
    checkAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  // Keep Dashboard live chat conversations synced with backend while authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    refreshChatSessions(true);
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshChatSessions(true);
      }
    }, 6000);
    return () => window.clearInterval(interval);
  }, [isAuthenticated, refreshChatSessions]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!username.trim() || !password) {
      setLoginError('Please enter your administrator username and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authApi.login(username.trim(), password);
      if (res.success) {
        setIsAuthenticated(true);
        setCurrentUser(res.user || null);
        setPassword('');
        showToast('Signed in to TC Website Manager', 'success');
        refreshAllContent();
      } else {
        setLoginError(res.error || 'Incorrect username or password.');
      }
    } catch {
      setLoginError('Unable to reach the authentication server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!username.trim() || username.trim().length < 3) {
      setLoginError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 8) {
      setLoginError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setLoginError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authApi.setupAdmin({
        username: username.trim(),
        password,
        email: adminEmail.trim() || 'admin@tcconsultancy.in',
        name: 'TC Director',
      });
      if (res.success) {
        setNeedsSetup(false);
        setIsAuthenticated(true);
        setCurrentUser(res.user || null);
        setPassword('');
        setConfirmPassword('');
        showToast('Administrator credentials configured and signed in.', 'success');
        refreshAllContent();
      } else {
        setLoginError(res.error || 'Could not configure administrator account.');
      }
    } catch {
      setLoginError('Unable to reach server to complete setup.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignedOut = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setPassword('');
  };

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 font-sans">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center space-y-3 max-w-sm w-full">
          <img
            src={withBasePath(branding.siteLogoUrl) || LOCAL_MEDIA.brandLogo}
            alt={branding.siteName || 'TC Consultancy'}
            referrerPolicy="no-referrer"
            className="h-12 max-w-[200px] w-auto object-contain mx-auto"
          />
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 pt-2">
            <span className="w-4 h-4 rounded-full border-2 border-[#00448C] border-t-transparent animate-spin" />
            <span>Verifying administrator session...</span>
          </div>
        </div>
      </div>
    );
  }

  // Mandatory Login Gate (or First-Run Credential Claim when no admin password exists yet)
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
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F5F9FE] border border-[#00448C]/15 text-[11px] font-semibold text-[#00448C]">
              <Lock className="w-3 h-3" />
              <span>{needsSetup ? 'First-Time Dashboard Setup' : 'Protected Administrator Portal'}</span>
            </div>
            <h1 className="font-heading text-2xl font-bold text-[#0B1F3A]">
              TC Website Manager
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              {needsSetup
                ? 'Set your Super Administrator username and password to protect this dashboard.'
                : 'Sign in with your administrator credentials to manage website sections, projects, social links, and inquiries.'}
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium text-center">
              {loginError}
            </div>
          )}

          {needsSetup ? (
            <form onSubmit={handleFirstRunSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Admin Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="tc_director"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Admin Email
                </label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@tcconsultancy.in"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Create Strong Password (min. 8 characters)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter strong password"
                  minLength={8}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none"
                  autoFocus
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  minLength={8}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#0B1F3A] hover:bg-[#16345C] text-white font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <UserPlus className="w-4 h-4 text-[#F5A623]" />
                <span>{isSubmitting ? 'Saving Account...' : 'Create Admin Account & Sign In'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Username or Email
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. tc_director"
                  autoComplete="username"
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
                  placeholder="Enter your password"
                  autoComplete="current-password"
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
                <span>{isSubmitting ? 'Verifying...' : 'Sign In to Dashboard'}</span>
              </button>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#00448C] shrink-0 mt-0.5" />
                <span>
                  Protected by server-side bcrypt password verification. On Hostinger, credentials are created during <code className="font-mono text-[#0B1F3A]">/install.php</code> setup.
                </span>
              </div>
            </form>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => {
                window.history.pushState({}, '', withBasePath('/'));
                setIsAdminMode(false);
              }}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0B1F3A] font-medium cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </button>
            <span className="font-mono text-[11px]">Route: /tcdashboard</span>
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
      case 'social':
        return <AdminSocialMediaSection />;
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
      <AdminSidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        currentUser={currentUser}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <AdminTopNav
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSignedOut={handleSignedOut}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <AdminSectionErrorBoundary
              key={currentTab}
              sectionName={currentTab}
              onResetData={currentTab === 'chat' ? resetChatData : undefined}
              onNavigateHome={() => setCurrentTab('dashboard')}
            >
              <Suspense fallback={<SectionLoader />}>{renderActiveSection()}</Suspense>
            </AdminSectionErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
};
