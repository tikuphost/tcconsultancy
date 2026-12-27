import React from 'react';
import { RichHomepageSection } from '../../types';

interface ImpactBandProps {
  sectionConfig?: RichHomepageSection;
}

export const ImpactBand: React.FC<ImpactBandProps> = ({ sectionConfig }) => {
  const stats = [
    {
      value: '27+',
      label: 'Years Combined Experience',
      detail: 'Chartered leadership across UAE & GCC megaprojects',
    },
    {
      value: '250+',
      label: 'Projects Delivered',
      detail: 'High-rise, civic, cultural, energy, and academic assets',
    },
    {
      value: 'AED 3.5B+',
      label: 'Capital Value Governed',
      detail: 'Independent cost advice & FIDIC contract administration',
    },
    {
      value: '6',
      label: 'GCC Nations Served',
      detail: 'UAE, Kuwait, Qatar, Bahrain, Saudi Arabia & Oman',
    },
  ];

  return (
    <section className="bg-[#0B1F3A] text-white py-18 lg:py-22 relative overflow-hidden">
      {/* Subtle architectural line accent */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#F5A623]/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {(sectionConfig?.title || sectionConfig?.subtitle) && (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-12 mb-12 border-b border-white/10">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5A623] mb-2">
                {sectionConfig?.badgeText || 'Measured Performance'}
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {sectionConfig?.title || 'Measurable Track Record in GCC Infrastructure'}
              </h2>
            </div>
            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              {sectionConfig?.subtitle ||
                'Over two decades of independent commercial governance and multidisciplinary engineering excellence.'}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-white/10">
          {stats.map((stat, idx) => (
            <div
              key={stat.label}
              className={`${idx > 0 ? 'lg:pl-8' : ''} ${idx < stats.length - 1 ? 'lg:pr-8' : ''}`}
            >
              <div className="font-heading text-4xl lg:text-[42px] font-bold text-white tracking-tight tabular-nums leading-none">
                {stat.value}
              </div>
              <div className="h-[2px] w-8 bg-[#F5A623] my-4" />
              <div className="text-sm font-semibold text-white">{stat.label}</div>
              <p className="text-xs text-slate-300/90 mt-1.5 leading-relaxed">{stat.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
