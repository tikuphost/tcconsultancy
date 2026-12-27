import React from 'react';
import { ShieldCheck, Award, Scale, CheckCircle2 } from 'lucide-react';
import { RichHomepageSection } from '../../types';

interface IsoStripProps {
  sectionConfig?: RichHomepageSection;
}

export const IsoStrip: React.FC<IsoStripProps> = ({ sectionConfig }) => {
  const credentials = [
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#F5A623]" />,
      code: 'ISO 9001:2015',
      title: 'Quality Management System',
      desc: 'Audited operating protocols across all design reviews, cost models, and site supervision deliverables.',
    },
    {
      icon: <Award className="w-5 h-5 text-[#F5A623]" />,
      code: 'RICS',
      title: 'Chartered Cost Standards',
      desc: 'Independent bills of quantities and valuations governed by Royal Institution of Chartered Surveyors rules.',
    },
    {
      icon: <Scale className="w-5 h-5 text-[#F5A623]" />,
      code: 'FIDIC Suite',
      title: 'Contract Administration',
      desc: 'Red, Yellow, and White Book administration protecting employer interests against schedule and cost claims.',
    },
    {
      icon: <CheckCircle2 className="w-5 h-5 text-[#F5A623]" />,
      code: 'AACEI',
      title: 'Total Cost Management',
      desc: 'Elemental cost planning, value engineering, and earned-value forecasting aligned with international benchmarks.',
    },
  ];

  return (
    <section className="py-18 lg:py-22 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#B87308] mb-2.5">
              <span className="w-6 h-[2px] bg-[#F5A623]" />
              <span>{sectionConfig?.badgeText || 'Governance & Standards'}</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
              {sectionConfig?.title || 'Accredited Quality & Commercial Governance'}
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md leading-relaxed">
            {sectionConfig?.subtitle ||
              'Every design submission, tender BOQ, and interim payment certificate adheres strictly to verifiable international standards.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {credentials.map((item) => (
            <div
              key={item.code}
              className="bg-[#F8FAFC] border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-lg bg-[#0B1F3A] flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0B1F3A] tracking-wider">
                    {item.code}
                  </span>
                </div>
                <h3 className="font-heading text-base font-bold text-[#0B1F3A] mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
