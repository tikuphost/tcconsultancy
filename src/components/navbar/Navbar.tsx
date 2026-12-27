import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Menu, X, Phone, Mail, ArrowRight } from 'lucide-react';
import { PageView } from '../../types';

export const Navbar: React.FC = () => {
  const { page, setPage, setIsQuoteModalOpen, branding, navigationConfig, websiteSettings } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const sharjahPhone = websiteSettings?.contact_phone || '+971 6 557 3924';
  const indiaPhone = websiteSettings?.india_phone || '+91 89714 82255';
  const contactEmail = websiteSettings?.contact_email || 'info@tcconsultancy.in';

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const defaultNavItems: { label: string; target: PageView }[] = [
    { label: 'Home', target: 'home' },
    { label: 'About', target: 'about' },
    { label: 'Services', target: 'services' },
    { label: 'Projects', target: 'projects' },
    { label: 'Clients', target: 'clients' },
    { label: 'Careers', target: 'careers' },
    { label: 'Blog', target: 'blog' },
    { label: 'Contact', target: 'contact' },
  ];

  const validTargets: PageView[] = ['home', 'about', 'services', 'projects', 'clients', 'careers', 'blog', 'contact'];

  const navItems: { label: string; target: PageView }[] =
    Array.isArray(navigationConfig) && navigationConfig.length > 0
      ? navigationConfig
          .filter((item) => item.enabled !== false && validTargets.includes((item.target || item.id) as PageView))
          .map((item) => ({
            label: item.label === 'About Us' ? 'About' : item.label,
            target: (item.target || item.id) as PageView,
          }))
      : defaultNavItems;

  const handleNavClick = (target: PageView) => {
    setPage(target);
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-[0_1px_0_0_rgba(15,23,42,0.08),0_8px_24px_-12px_rgba(11,31,58,0.12)]'
          : 'bg-white border-b border-slate-200/80'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-[76px] flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 shrink-0 group cursor-pointer focus:outline-none"
            aria-label="TC Consultancy Home"
          >
            {branding.siteLogoUrl ? (
              <img
                src={branding.siteLogoUrl}
                alt={branding.siteName || 'TC Consultancy FZC'}
                referrerPolicy="no-referrer"
                className="h-10 sm:h-11 max-w-[200px] w-auto object-contain"
              />
            ) : (
              <>
                <div className="w-10 h-10 bg-[#0B1F3A] rounded-lg flex items-center justify-center relative overflow-hidden shrink-0 group-hover:bg-[#132E52] transition-colors">
                  <div className="absolute bottom-0 inset-x-0 h-1 bg-[#F5A623]" />
                  <span className="font-heading font-extrabold text-[15px] tracking-tight text-white">
                    TC
                  </span>
                </div>
                <div className="text-left leading-none">
                  <span className="block font-heading font-bold text-[15px] sm:text-base tracking-tight text-[#0B1F3A] whitespace-nowrap">
                    {branding.siteName || 'TC Consultancy'}
                  </span>
                  <span className="block text-[10px] font-medium tracking-[0.14em] uppercase text-slate-500 mt-1 whitespace-nowrap">
                    Engineering &amp; Cost Advisory
                  </span>
                </div>
              </>
            )}
          </button>

          {/* Zone 2: Clean Single-Row Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => {
              const isActive = page === item.target;
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => handleNavClick(item.target)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-3 py-2 text-[13px] font-semibold tracking-tight whitespace-nowrap shrink-0 transition-colors cursor-pointer rounded-md ${
                    isActive
                      ? 'text-[#0B1F3A]'
                      : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-3 right-3 -bottom-[19px] h-[2.5px] bg-[#F5A623] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsQuoteModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#16345C] text-white text-[13px] font-semibold px-4.5 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <span>Get a Quote</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#F5A623]" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-[#0B1F3A] hover:bg-slate-50 transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white shadow-xl">
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-1">
            {navItems.map((item) => {
              const isActive = page === item.target;
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => handleNavClick(item.target)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#F5A623]" />}
                </button>
              );
            })}

            <div className="pt-3 mt-3 border-t border-slate-100 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsQuoteModalOpen(true);
                }}
                className="w-full bg-[#F5A623] hover:bg-[#E09212] text-[#0B1F3A] font-bold text-sm py-3 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Submit Project Requirement</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-slate-600">
                <a
                  href={`tel:${sharjahPhone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100"
                >
                  <Phone className="w-3.5 h-3.5 text-[#0B1F3A]" />
                  <span>UAE: {sharjahPhone}</span>
                </a>
                <a
                  href={`tel:${indiaPhone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100"
                >
                  <Phone className="w-3.5 h-3.5 text-[#0B1F3A]" />
                  <span>India: {indiaPhone}</span>
                </a>
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 sm:col-span-2"
                >
                  <Mail className="w-3.5 h-3.5 text-[#0B1F3A]" />
                  <span>{contactEmail}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
