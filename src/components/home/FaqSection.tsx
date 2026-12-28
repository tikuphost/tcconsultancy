import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { RichHomepageSection } from '../../types';

interface FaqSectionProps {
  sectionConfig?: RichHomepageSection;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ sectionConfig }) => {
  const { faqsContent, setIsQuoteModalOpen } = useApp();
  const [openId, setOpenId] = useState<string | null>(faqsContent?.[0]?.id || 'faq-1');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const faqs = (
    Array.isArray(faqsContent) && faqsContent.length > 0 ? faqsContent : []
  ).filter((f) => f.enabled !== false);

  const categories = [
    { id: 'all', label: 'All Topics' },
    ...Array.from(
      new Map(
        faqs.map((f) => [f.category || 'general', f.categoryLabel || f.category || 'General'])
      ).entries()
    ).map(([id, label]) => ({ id, label })),
  ];

  const filteredFaqs =
    activeCategory === 'all' ? faqs : faqs.filter((f) => (f.category || 'general') === activeCategory);

  return (
    <section className="py-20 lg:py-26 bg-[#F8FAFC] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Sticky Header */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#B87308]">
              <span className="w-6 h-[2px] bg-[#F5A623]" />
              <span>{sectionConfig?.badgeText || 'Technical FAQ'}</span>
            </div>
            <h2 className="font-heading text-3xl font-bold text-[#0B1F3A] tracking-tight leading-tight">
              {sectionConfig?.title || 'Frequently Asked Technical Questions'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {sectionConfig?.subtitle ||
                'Key answers regarding FIDIC contract governance, fee structures, statutory municipality approvals, and site supervision.'}
            </p>

            {categories.length > 2 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      activeCategory === cat.id
                        ? 'bg-[#0B1F3A] text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-500 mb-3">
                Have a project-specific commercial or engineering question?
              </p>
              <button
                type="button"
                onClick={() => setIsQuoteModalOpen(true)}
                className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1F3A] hover:text-[#B87308] transition-colors cursor-pointer"
              >
                <span>Submit your project brief</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#F5A623]" />
              </button>
            </div>
          </div>

          {/* Right Clean Accordion List */}
          <div className="lg:col-span-8 divide-y divide-slate-200 bg-white border border-slate-200 rounded-xl overflow-hidden">
            {filteredFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="transition-colors">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-5 text-left flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <div>
                      {faq.categoryLabel && (
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#B87308] mb-1">
                          {faq.categoryLabel}
                        </span>
                      )}
                      <span className="font-heading text-base font-bold text-[#0B1F3A] leading-snug">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0B1F3A]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 text-sm text-slate-600 leading-relaxed space-y-3">
                      <p>{faq.answer}</p>
                      {Array.isArray(faq.points) && faq.points.length > 0 && (
                        <ul className="space-y-2 pt-2 border-t border-slate-100">
                          {faq.points.map((pt, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#F5A623] mt-2 shrink-0" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
