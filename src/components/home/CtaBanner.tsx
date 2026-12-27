import React from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowRight, Phone } from 'lucide-react';
import { RichHomepageSection, PageView } from '../../types';

interface CtaBannerProps {
  sectionConfig?: RichHomepageSection;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({ sectionConfig }) => {
  const { setIsQuoteModalOpen, setPage, websiteSettings } = useApp();
  const sharjahPhone = websiteSettings?.contact_phone || '+971 6 557 3924';

  const handlePrimaryClick = () => {
    const link = sectionConfig?.ctaLink;
    const validPages: PageView[] = ['about', 'services', 'projects', 'clients', 'careers', 'blog', 'contact'];
    if (link && link !== 'quote' && validPages.includes(link as PageView)) {
      setPage(link as PageView);
    } else {
      setIsQuoteModalOpen(true);
    }
  };

  return (
    <section className="py-16 lg:py-20 bg-[#0B1F3A] text-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-[#112A4C] border border-white/10 rounded-2xl p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5A623]">
              <span className="w-6 h-[2px] bg-[#F5A623]" />
              <span>{sectionConfig?.badgeText || 'Executive Advisory'}</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight">
              {sectionConfig?.title || 'Planning a Capital Development or Commercial Audit?'}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {sectionConfig?.subtitle ||
                'Speak directly with our chartered quantity surveyors and principal engineering directors in Sharjah or India for an independent project proposal.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handlePrimaryClick}
              className="inline-flex items-center justify-center gap-2 bg-[#F5A623] hover:bg-[#E09212] text-[#0B1F3A] font-bold text-sm px-6 py-3.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{sectionConfig?.ctaText || 'Submit Project Requirement'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={`tel:${sharjahPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm px-5 py-3.5 rounded-lg transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-[#F5A623]" />
              <span>{sharjahPhone}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
