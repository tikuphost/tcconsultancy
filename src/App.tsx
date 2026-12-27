import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/navbar/Navbar';
import { Hero } from './components/home/Hero';
import { ExpertiseStrip } from './components/home/ExpertiseStrip';
import { ImpactBand } from './components/home/ImpactBand';
import { ProjectsMapSection } from './components/home/ProjectsMapSection';
import { FeaturedProjects } from './components/home/FeaturedProjects';
import { IsoStrip } from './components/home/IsoStrip';
import { CtaBanner } from './components/home/CtaBanner';
import { ClientsSection } from './components/home/ClientsSection';
import { FaqSection } from './components/home/FaqSection';
import { ContactSection } from './components/home/ContactSection';
import { Footer } from './components/footer/Footer';
import { AboutPage } from './components/pages/AboutPage';
import { ServicesPage } from './components/pages/ServicesPage';
import { ProjectsPage } from './components/pages/ProjectsPage';
import { ClientsPage } from './components/pages/ClientsPage';
import { CareersPage } from './components/pages/CareersPage';
import { BlogPage } from './components/pages/BlogPage';
import { ContactPage } from './components/pages/ContactPage';
import { NotFoundPage } from './components/pages/NotFoundPage';
import { ChatFloatingWidget } from './components/chat/ChatFloatingWidget';
import { QuoteModal } from './components/quote/QuoteModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { authApi } from './services/api';
import { LOCAL_MEDIA, withBasePath } from './utils/mediaAssets';
import { CheckCircle2, AlertTriangle, Info, ShieldCheck } from 'lucide-react';

const BrandSplashScreen: React.FC<{ logoSrc: string; siteName: string; tagline: string; fadingOut?: boolean }> = ({
  logoSrc,
  siteName,
  tagline,
  fadingOut = false,
}) => (
  <div
    className={`fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-white via-[#F5F9FE] to-[#E9F2FC] transition-opacity duration-500 ${
      fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
    }`}
  >
    {/* Top twin-swoosh brand accent bar (Charcoal -> Royal Blue) */}
    <div className="fixed top-0 inset-x-0 h-1 bg-gradient-to-r from-[#111827] via-[#00448C] to-[#0A5DB8]" />

    <div className="bg-white border border-[#00448C]/12 rounded-3xl px-10 py-9 shadow-[0_20px_50px_-16px_rgba(0,68,140,0.14),0_4px_12px_-4px_rgba(17,24,39,0.06)] max-w-sm w-full">
      <img
        src={logoSrc}
        alt={siteName}
        referrerPolicy="no-referrer"
        className="h-20 sm:h-22 max-w-[260px] w-auto object-contain mx-auto mb-4"
      />
      <div className="font-heading text-xs sm:text-[13px] font-extrabold tracking-[0.18em] uppercase text-[#00448C]">
        {siteName}
      </div>
      <div className="text-[11px] font-semibold tracking-[0.1em] uppercase text-slate-600 mt-1">
        {tagline}
      </div>

      {/* Royal Blue & Black Progress Track */}
      <div className="w-48 h-[3px] rounded-full bg-[#DCE7F5] mx-auto mt-5 mb-3 overflow-hidden relative">
        <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#111827] via-[#00448C] to-[#0A5DB8] animate-[tcSplashSlide_1.25s_ease-in-out_infinite]" />
      </div>

      <p className="text-[11.5px] font-medium text-slate-500">
        Engineering &amp; Commercial Advisory · GCC
      </p>
    </div>
  </div>
);

const MainLayout: React.FC = () => {
  const { page, setPage, isAdminMode, setIsAdminMode, toast, homepageSections, branding } = useApp();
  const [isRouteNotFound, setIsRouteNotFound] = React.useState(false);
  const [isCheckingRoute, setIsCheckingRoute] = React.useState(true);
  const [splashState, setSplashState] = React.useState<'visible' | 'fading' | 'hidden'>('visible');

  const splashLogo = withBasePath(branding.siteLogoUrl) || LOCAL_MEDIA.brandLogo;
  const splashSiteName = branding.siteName || 'TC Consultancy FZC';
  const splashTagline = branding.siteTagline || 'Engineering & Project Management';

  React.useEffect(() => {
    const fadeTimer = window.setTimeout(() => setSplashState('fading'), 650);
    const hideTimer = window.setTimeout(() => setSplashState('hidden'), 1150);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  const renderHomepageSection = (sec: any) => {
    switch (sec.id) {
      case 'hero':
        return <Hero key={sec.id} sectionConfig={sec} />;
      case 'expertise':
        return <ExpertiseStrip key={sec.id} sectionConfig={sec} />;
      case 'impact':
      case 'metrics':
        return <ImpactBand key={sec.id} sectionConfig={sec} />;
      case 'clients':
        return <ClientsSection key={sec.id} sectionConfig={sec} />;
      case 'projects-map':
      case 'map':
        return <ProjectsMapSection key={sec.id} sectionConfig={sec} />;
      case 'featured-projects':
      case 'portfolio':
      case 'projects':
        return <FeaturedProjects key={sec.id} sectionConfig={sec} />;
      case 'iso-strip':
      case 'iso':
        return <IsoStrip key={sec.id} sectionConfig={sec} />;
      case 'cta':
      case 'cta-banner':
        return <CtaBanner key={sec.id} sectionConfig={sec} />;
      case 'faq':
      case 'faqs':
        return <FaqSection key={sec.id} sectionConfig={sec} />;
      case 'contact':
        return <ContactSection key={sec.id} sectionConfig={sec} />;
      default:
        return null;
    }
  };

  // Clear 404 state whenever user navigates via Navbar/buttons
  React.useEffect(() => {
    setIsRouteNotFound(false);
  }, [page]);

  // Securely verify initial route or browser back/forward navigation
  React.useEffect(() => {
    const handleLocationChange = () => {
      const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
      const publicRoutes = ['', 'home', 'about', 'services', 'projects', 'clients', 'careers', 'blog', 'contact'];

      if (publicRoutes.includes(rawPath)) {
        const targetPage = rawPath && rawPath !== 'home' ? (rawPath as any) : 'home';
        setPage(targetPage);
        setIsAdminMode(false);
        setIsRouteNotFound(false);
        setIsCheckingRoute(false);
        return;
      }

      // Instant synchronous match for known admin slugs & preview
      if (
        rawPath === 'tcdashboard' ||
        rawPath === 'tc-sec-gateway-8x2' ||
        rawPath === 'preview' ||
        rawPath === 'admin'
      ) {
        setIsAdminMode(true);
        setIsRouteNotFound(false);
        setIsCheckingRoute(false);
        return;
      }

      // Candidate path is not a public route.
      // Query server-side verifySlug to check if this is a custom private admin access gateway.
      authApi
        .verifySlug(rawPath)
        .then((res) => {
          if (res.valid) {
            setIsAdminMode(true);
            setIsRouteNotFound(false);
          } else {
            setIsAdminMode(false);
            setIsRouteNotFound(true);
          }
          setIsCheckingRoute(false);
        })
        .catch(() => {
          setIsRouteNotFound(true);
          setIsCheckingRoute(false);
        });
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, [setIsAdminMode, setPage]);

  // Loading state while verifying candidate route
  if (isCheckingRoute) {
    return (
      <BrandSplashScreen
        logoSrc={splashLogo}
        siteName={splashSiteName}
        tagline={splashTagline}
      />
    );
  }

  // If in Admin Mode, render full Command Center
  if (isAdminMode) {
    return (
      <div className="relative min-h-screen bg-[#F8FAFC]">
        <AdminDashboard />
        <ToastContainer toast={toast} />
      </div>
    );
  }

  // If route is invalid or obsolete admin URL, render 404
  if (isRouteNotFound) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-slate-800 font-sans selection:bg-[#F5A623] selection:text-[#0B1F3A]">
        <Navbar />
        <main className="flex-1">
          <NotFoundPage />
        </main>
        <Footer />
        <ToastContainer toast={toast} />
      </div>
    );
  }

  // Otherwise, render Public Storefront matching reference design
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-sans selection:bg-[#00448C] selection:text-white">
      {splashState !== 'hidden' && (
        <BrandSplashScreen
          logoSrc={splashLogo}
          siteName={splashSiteName}
          tagline={splashTagline}
          fadingOut={splashState === 'fading'}
        />
      )}

      {/* Top Navbar */}
      <Navbar />

      {/* Main Routed Page Content */}
      <main className="flex-1">
        {page === 'home' && (
          homepageSections && homepageSections.length > 0 ? (
            <>
              {homepageSections
                .filter((sec) => sec.enabled !== false)
                .map((sec) => renderHomepageSection(sec))}
            </>
          ) : (
            <>
              <Hero />
              <ExpertiseStrip />
              <ImpactBand />
              <ClientsSection />
              <ProjectsMapSection />
              <FeaturedProjects />
              <IsoStrip />
              <CtaBanner />
              <FaqSection />
              <ContactSection />
            </>
          )
        )}

        {page === 'about' && <AboutPage />}
        {page === 'services' && <ServicesPage />}
        {page === 'projects' && <ProjectsPage />}
        {page === 'clients' && <ClientsPage />}
        {page === 'careers' && <CareersPage />}
        {page === 'blog' && <BlogPage />}
        {page === 'contact' && <ContactPage />}
      </main>

      {/* Footer */}
      <Footer />

      {/* Floating WhatsApp Quick Contact Button */}
      <a
        href="https://wa.me/918105233700?text=Hello%20TC%20Consultancy,%20I%20would%20like%20to%20inquire%20about%20your%20engineering%20consultancy%20services."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 left-6 z-40 bg-[#25D366] hover:bg-[#20bd5a] text-white p-3.5 rounded-full shadow-2xl flex items-center gap-2 group transition-all duration-300 transform hover:scale-105"
        title="Chat with TC Consultancy on WhatsApp (+91 8105233700)"
        aria-label="WhatsApp Contact (+91 8105233700)"
      >
        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
        </svg>
        <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 text-xs font-bold font-mono">
          WhatsApp (+91 8105233700)
        </span>
      </a>

      {/* Temporary TC Dashboard Preview Floating Button */}
      <button
        onClick={() => {
          sessionStorage.setItem('tc_preview_active', 'true');
          window.history.pushState({}, '', '/tcdashboard');
          setIsAdminMode(true);
        }}
        className="fixed bottom-22 right-5 z-40 bg-[#0B1F3A]/95 hover:bg-[#071528] text-[#F5A623] hover:text-white border-2 border-[#F5A623]/70 hover:border-[#F5A623] px-3.5 py-2 rounded-full shadow-2xl flex items-center gap-2 group transition-all duration-200 transform hover:scale-105 font-sans cursor-pointer backdrop-blur-xs text-xs font-bold"
        title="Temporary preview button for TC Dashboard"
      >
        <ShieldCheck className="w-4 h-4 text-[#F5A623]" />
        <span>TC Dashboard (Preview)</span>
      </button>

      {/* Floating Customer Live Chat Widget */}
      <ChatFloatingWidget />

      {/* Instant Proposal / RFQ Modal */}
      <QuoteModal />

      {/* Global Toast Notifications */}
      <ToastContainer toast={toast} />
    </div>
  );
};

const ToastContainer: React.FC<{ toast: { message: string; type: 'success' | 'info' | 'warning' } | null }> = ({
  toast,
}) => {
  if (!toast) return null;

  const bgStyles =
    toast.type === 'success'
      ? 'bg-emerald-800 text-white border-emerald-700'
      : toast.type === 'warning'
      ? 'bg-amber-800 text-white border-amber-700'
      : 'bg-[#0B1F3A] text-white border-slate-700';

  const Icon =
    toast.type === 'success' ? CheckCircle2 : toast.type === 'warning' ? AlertTriangle : Info;

  return (
    <div className="fixed top-5 right-5 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
      <div
        className={`px-4 py-3 rounded-xl border shadow-xl flex items-center gap-2.5 text-xs font-semibold max-w-md ${bgStyles}`}
      >
        <Icon className="w-4 h-4 shrink-0 text-[#F5A623]" />
        <span className="flex-1">{toast.message}</span>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
