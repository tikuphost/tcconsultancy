import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Award, Target, ArrowRight, CheckCircle2 } from 'lucide-react';
import { LOCAL_MEDIA, withBasePath } from '../../utils/mediaAssets';

export const AboutPage: React.FC = () => {
  const { aboutContent, aboutTeam, setPage, setIsQuoteModalOpen } = useApp();

  const getInitials = (name: string) => {
    const cleaned = (name || 'TC').replace(/^(Eng\.|Arch\.|Dr\.|Mr\.|Ms\.)\s*/i, '');
    return cleaned
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
  };

  const pillars = [
    {
      number: '01',
      title: aboutContent.pillar1Title || 'Precision & Technical Rigor',
      desc:
        aboutContent.pillar1Desc ||
        'Uncompromising adherence to detailed bills of quantities, engineering tolerances, and statutory compliance.',
    },
    {
      number: '02',
      title: aboutContent.pillar2Title || 'Commercial Transparency',
      desc:
        aboutContent.pillar2Desc ||
        'Independent cost governance aligned with RICS and AACEI standards, protecting capital investments.',
    },
    {
      number: '03',
      title: aboutContent.pillar3Title || 'Sustainable Engineering',
      desc:
        aboutContent.pillar3Desc ||
        'Energy-efficient MEP systems and durable structural designs tailored to Arabian Gulf climate realities.',
    },
  ];

  return (
    <div className="bg-white min-h-screen">
      {/* Page Header */}
      <section className="bg-[#0B1F3A] text-white py-16 lg:py-22 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5A623] mb-3">
            <span className="w-6 h-[2px] bg-[#F5A623]" />
            <span>About TC Consultancy</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight max-w-3xl leading-tight">
            {aboutContent.headline || 'Adding Value Through Professional Integrity'}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-4 max-w-2xl leading-relaxed">
            {aboutContent.introText}
          </p>
        </div>
      </section>

      {/* Firm Overview & Architectural Visual */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-baseline gap-3">
                <span className="font-heading text-5xl font-bold text-[#0B1F3A] tabular-nums">
                  {aboutContent.directorExperienceYears || '30'}+
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B87308]">
                  Years Combined Director Experience
                </span>
              </div>

              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight leading-snug">
                Independent Engineering &amp; Cost Governance From Inception to Handover
              </h2>

              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                {aboutContent.directorBio}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  'ISO 9001:2015 Certified QMS',
                  'RICS & AACEI Chartered Standards',
                  'FIDIC Red, Yellow & White Book',
                  'UAE Municipality & Civil Defence Approvals',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A]">
                    <CheckCircle2 className="w-4 h-4 text-[#F5A623] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setPage('projects')}
                  className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#16345C] text-white text-sm font-semibold px-5 py-3 rounded-lg transition-colors cursor-pointer"
                >
                  <span>Explore Delivered Projects</span>
                  <ArrowRight className="w-4 h-4 text-[#F5A623]" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsQuoteModalOpen(true)}
                  className="inline-flex items-center gap-2 border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] text-sm font-semibold px-5 py-3 rounded-lg transition-colors cursor-pointer"
                >
                  <span>Submit Project Brief</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-lg aspect-[4/3] bg-[#0B1F3A]">
                <img
                  src={LOCAL_MEDIA.projectUniversityCampus}
                  alt="Modern Gulf architectural campus representing TC Consultancy institutional projects"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071528]/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-white text-xs">
                  <span className="font-semibold">SAIF Zone HQ · Sharjah, UAE</span>
                  <span className="text-[#F5A623] font-mono">Est. 2017 · GCC Operations</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Operating Pillars */}
      <section className="py-16 lg:py-22 bg-[#F8FAFC] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#B87308] mb-2.5">
              <span className="w-6 h-[2px] bg-[#F5A623]" />
              <span>Guiding Principles</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              How We Protect Patron Capital &amp; Schedule
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pillars.map((p) => (
              <div
                key={p.number}
                className="bg-white border border-slate-200 rounded-xl p-7 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#B87308]">{p.number}</span>
                  {p.number === '01' ? (
                    <Target className="w-5 h-5 text-[#0B1F3A]" />
                  ) : p.number === '02' ? (
                    <Award className="w-5 h-5 text-[#0B1F3A]" />
                  ) : (
                    <ShieldCheck className="w-5 h-5 text-[#0B1F3A]" />
                  )}
                </div>
                <h3 className="font-heading text-lg font-bold text-[#0B1F3A]">{p.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#B87308] mb-2.5">
              <span className="w-6 h-[2px] bg-[#F5A623]" />
              <span>Executive Leadership</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              Chartered Directors &amp; Principal Consultants
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {aboutTeam
              .filter((member) => member.enabled !== false)
              .map((member) => (
              <div
                key={member.id}
                className="bg-[#F8FAFC] border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  {member.image?.trim() ? (
                    <img
                      src={withBasePath(member.image)}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-[#0B1F3A] text-white font-heading font-bold text-lg flex items-center justify-center relative overflow-hidden">
                      <div className="absolute bottom-0 inset-x-0 h-1 bg-[#F5A623]" />
                      <span>{getInitials(member.name)}</span>
                    </div>
                  )}

                  <div>
                    <h3 className="font-heading text-base font-bold text-[#0B1F3A]">
                      {member.name}
                    </h3>
                    <div className="text-xs font-semibold text-[#B87308] mt-0.5">
                      {member.role}
                    </div>
                    {member.credentials && (
                      <div className="text-[11px] text-slate-500 mt-1">{member.credentials}</div>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
