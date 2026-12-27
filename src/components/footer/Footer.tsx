import React from 'react';
import { useApp } from '../../context/AppContext';
import { MapPin, Phone, Mail, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { PageView } from '../../types';

export const Footer: React.FC = () => {
  const { setPage, setSelectedServiceSlug, setIsQuoteModalOpen, branding, websiteSettings, footerConfig } =
    useApp();

  const sharjahPhone = websiteSettings?.contact_phone || '+971 6 557 3924';
  const indiaPhone = websiteSettings?.india_phone || '+91 89714 82255';
  const whatsappPhone = websiteSettings?.whatsapp_phone || '+91 8105233700';
  const contactEmail = websiteSettings?.contact_email || 'info@tcconsultancy.in';
  const officeAddress =
    websiteSettings?.office_address || 'P. O. Box 7970, SAIF Zone, Sharjah, United Arab Emirates';

  const footerDescription =
    footerConfig?.description ||
    'An ISO 9001:2015 accredited multidisciplinary engineering consultancy delivering architectural & MEP design, project management, and RICS commercial management across the Middle East.';
  const copyrightText =
    footerConfig?.copyright ||
    `© ${new Date().getFullYear()} TC Consultancy FZC. All rights reserved.`;

  const companyLinks: { label: string; target: PageView }[] = [
    { label: 'Home', target: 'home' },
    { label: 'About Us', target: 'about' },
    { label: 'Delivered Projects', target: 'projects' },
    { label: 'Institutional Clients', target: 'clients' },
    { label: 'Careers', target: 'careers' },
    { label: 'Technical Insights', target: 'blog' },
    { label: 'Contact', target: 'contact' },
  ];

  const disciplineLinks = [
    { label: 'Design Consultancy', slug: 'design-consultancy' },
    { label: 'Project Management', slug: 'project-management' },
    { label: 'Commercial Management & QS', slug: 'commercial-management' },
    { label: 'Procurement Strategy', slug: 'procurement-strategy' },
  ];

  const handleServiceNav = (slug: string) => {
    setSelectedServiceSlug(slug);
    setPage('services');
  };

  return (
    <footer className="bg-[#071528] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand & Accreditations */}
          <div className="lg:col-span-4 space-y-5">
            <button
              type="button"
              onClick={() => setPage('home')}
              className="flex items-center gap-3 text-left cursor-pointer focus:outline-none"
            >
              {branding.siteLogoDarkUrl || branding.siteLogoUrl ? (
                <img
                  src={branding.siteLogoDarkUrl || branding.siteLogoUrl}
                  alt={branding.siteName || 'TC Consultancy FZC'}
                  referrerPolicy="no-referrer"
                  className="h-10 max-w-[190px] w-auto object-contain"
                />
              ) : (
                <>
                  <div className="w-10 h-10 bg-white/10 border border-white/15 rounded-lg flex items-center justify-center relative overflow-hidden shrink-0">
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-[#F5A623]" />
                    <span className="font-heading font-extrabold text-[15px] text-white">TC</span>
                  </div>
                  <div>
                    <div className="font-heading font-bold text-base text-white tracking-tight">
                      {branding.siteName || 'TC Consultancy FZC'}
                    </div>
                    <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                      Engineering &amp; Cost Advisory
                    </div>
                  </div>
                </>
              )}
            </button>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">{footerDescription}</p>

            <div className="flex items-center gap-2 text-xs text-slate-300 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#F5A623] shrink-0" />
              <span>ISO 9001:2015 · RICS · AACEI · FIDIC</span>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-2 pt-2">
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#0A66C2] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
              <a
                href={`https://wa.me/${whatsappPhone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#25D366] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
                </svg>
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white hover:text-[#0B1F3A] border border-white/10 text-slate-300 flex items-center justify-center transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#1877F2] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#E4405F] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162z" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#FF0000] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              {companyLinks.map((link) => (
                <li key={link.target}>
                  <button
                    type="button"
                    onClick={() => setPage(link.target)}
                    className="text-slate-400 hover:text-[#F5A623] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Engineering Services */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-4">
              Disciplines
            </h3>
            <ul className="space-y-2.5 text-sm">
              {disciplineLinks.map((d) => (
                <li key={d.slug}>
                  <button
                    type="button"
                    onClick={() => handleServiceNav(d.slug)}
                    className="text-slate-400 hover:text-[#F5A623] transition-colors text-left cursor-pointer"
                  >
                    {d.label}
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setIsQuoteModalOpen(true)}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#F5A623] hover:text-white transition-colors cursor-pointer"
            >
              <span>Submit Project Requirement</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Column 4: Regional Offices */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-4">
              Regional Offices
            </h3>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F5A623] shrink-0 mt-1" />
                <span>{officeAddress}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F5A623] shrink-0" />
                <a
                  href={`tel:${sharjahPhone.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  UAE HQ: {sharjahPhone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F5A623] shrink-0" />
                <a
                  href={`tel:${indiaPhone.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  India Desk: {indiaPhone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F5A623] shrink-0" />
                <a
                  href={`mailto:${contactEmail}`}
                  className="hover:text-white transition-colors"
                >
                  {contactEmail}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>{copyrightText}</p>
          <p>Sharjah · Abu Dhabi · Dubai · Kuwait · Doha · India</p>
        </div>
      </div>
    </footer>
  );
};
