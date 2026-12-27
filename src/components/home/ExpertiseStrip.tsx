import React from 'react';
import { EXPERTISE_ITEMS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  Compass,
  Calculator,
  Zap,
  Ruler,
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
} from 'lucide-react';
import { RichHomepageSection } from '../../types';

const iconMap: Record<string, React.ReactNode> = {
  Building2: <Building2 className="w-5 h-5" />,
  Compass: <Compass className="w-5 h-5" />,
  Calculator: <Calculator className="w-5 h-5" />,
  Zap: <Zap className="w-5 h-5" />,
  Ruler: <Ruler className="w-5 h-5" />,
  ShieldCheck: <ShieldCheck className="w-5 h-5" />,
};

interface ExpertiseStripProps {
  sectionConfig?: RichHomepageSection;
}

export const ExpertiseStrip: React.FC<ExpertiseStripProps> = ({ sectionConfig }) => {
  const { setPage, setSelectedServiceSlug, servicesContent } = useApp();

  const items =
    servicesContent && servicesContent.length > 0
      ? [
          ...servicesContent.map((s) => ({
            id: s.id,
            slug: s.slug,
            title: s.title,
            desc: s.shortDesc,
            icon: s.iconName || 'Building2',
          })),
          ...EXPERTISE_ITEMS.filter(
            (seed) =>
              !servicesContent.some(
                (live) =>
                  live.id === seed.id ||
                  live.title.toLowerCase().includes(seed.title.toLowerCase().split(' ')[0])
              )
          ).map((seed) => ({
            id: seed.id,
            slug: seed.id === 'qs' ? 'commercial-management' : 'design-consultancy',
            title: seed.title.replace(/\b\w+/g, (w) => w.charAt(0) + w.slice(1).toLowerCase()).replace('Mep', 'MEP').replace('Qa', 'QA'),
            desc: seed.desc,
            icon: seed.icon,
          })),
        ].slice(0, 6)
      : EXPERTISE_ITEMS.map((seed) => ({
          id: seed.id,
          slug: 'design-consultancy',
          title: seed.title,
          desc: seed.desc,
          icon: seed.icon,
        }));

  const handleOpenDiscipline = (slug: string) => {
    setSelectedServiceSlug(slug);
    setPage('services');
  };

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#B87308] mb-3">
              <span className="w-6 h-[2px] bg-[#F5A623]" />
              <span>{sectionConfig?.badgeText || 'Core Engineering Disciplines'}</span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight leading-[1.15]">
              {sectionConfig?.title || 'Comprehensive Engineering & Commercial Capabilities'}
            </h2>
          </div>

          <div className="lg:max-w-md space-y-3">
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {sectionConfig?.subtitle ||
                'From pre-design feasibility and RICS bills of quantities to resident site supervision and final account resolution.'}
            </p>
            <button
              type="button"
              onClick={() => setPage('services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3A] hover:text-[#B87308] transition-colors cursor-pointer"
            >
              <span>View all engineering services</span>
              <ArrowRight className="w-4 h-4 text-[#F5A623]" />
            </button>
          </div>
        </div>

        {/* Clean Hairline 3x2 Capability Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, idx) => (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              onClick={() => handleOpenDiscipline(item.slug)}
              className="group text-left bg-white hover:bg-[#0B1F3A] border border-slate-200/90 hover:border-[#0B1F3A] rounded-xl p-7 transition-all duration-300 flex flex-col justify-between min-h-[230px] shadow-[0_1px_2px_rgba(11,31,58,0.03)] hover:shadow-xl cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-11 h-11 rounded-lg bg-[#F8FAFC] group-hover:bg-white/10 border border-slate-200/80 group-hover:border-white/15 flex items-center justify-center text-[#0B1F3A] group-hover:text-[#F5A623] transition-colors">
                    {iconMap[item.icon] || <Building2 className="w-5 h-5" />}
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-400 group-hover:text-[#F5A623] tabular-nums transition-colors">
                    0{idx + 1}
                  </span>
                </div>

                <h3 className="font-heading text-lg font-bold text-[#0B1F3A] group-hover:text-white leading-snug mb-2.5 transition-colors">
                  {item.title}
                </h3>

                <p className="text-sm text-slate-600 group-hover:text-slate-300 leading-relaxed line-clamp-3 transition-colors">
                  {item.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 group-hover:border-white/10 flex items-center justify-between text-xs font-semibold text-[#0B1F3A] group-hover:text-[#F5A623] transition-colors">
                <span>Explore methodology</span>
                <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
