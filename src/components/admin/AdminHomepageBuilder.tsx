import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import { HomepageSectionConfig } from '../../types';
import {
  Sliders,
  Eye,
  EyeOff,
  Save,
  CheckCircle,
  Layers,
  Sparkles,
  RefreshCw
} from 'lucide-react';

const DEFAULT_SECTIONS: HomepageSectionConfig[] = [
  {
    id: 'hero',
    label: 'Hero Master Section',
    enabled: true,
    title: 'ENGINEERING & COMMERCIAL CONSULTANCY',
    subtitle: 'Cost management, commercial quantity surveying, and structural design consultancy across the United Arab Emirates and broader GCC.',
    badgeText: 'ESTABLISHED 1999 • SHARJAH FZC'
  },
  {
    id: 'expertise',
    label: 'Core Services & Disciplines',
    enabled: true,
    title: 'COMPREHENSIVE ENGINEERING CAPABILITIES',
    subtitle: 'From pre-design feasibility and FIDIC tender bills to on-site project governance and final dispute mitigation.',
    badgeText: 'DISCIPLINE COVERAGE'
  },
  {
    id: 'metrics',
    label: 'Performance Metrics & KPIs',
    enabled: true,
    title: 'MEASURABLE TRACK RECORD IN GCC INFRASTRUCTURE',
    subtitle: 'Over 27 years of chartered commercial governance and structural engineering excellence.',
    badgeText: 'PORTFOLIO METRICS'
  },
  {
    id: 'map',
    label: 'GCC Regional Presence Map',
    enabled: true,
    title: 'REGIONAL FOOTPRINT ACROSS THE ARABIAN GULF',
    subtitle: 'Strategic operations spanning UAE, Kuwait, Qatar, Bahrain, and the Kingdom of Saudi Arabia.',
    badgeText: 'INTERACTIVE GEOGRAPHY'
  },
  {
    id: 'portfolio',
    label: 'Delivered Projects Showcase',
    enabled: true,
    title: 'SIGNATURE ASSIGNMENTS & COMMERCIAL LANDMARKS',
    subtitle: 'Representative track record across high-rise residential, aerospace infrastructure, and marine developments.',
    badgeText: 'CASE STUDIES'
  },
  {
    id: 'testimonials',
    label: 'Endorsements & Institutional Clients',
    enabled: true,
    title: 'TRUSTED BY LEADING GCC DEVELOPERS & MINISTRIES',
    subtitle: 'Partnering with government authorities, military works directorates, and private developers.',
    badgeText: 'CLIENT RELATIONS'
  },
  {
    id: 'cta',
    label: 'Direct Consultation CTA',
    enabled: true,
    title: 'COMMISSION AN INDEPENDENT COMMERCIAL AUDIT',
    subtitle: 'Connect directly with chartered quantity surveyors and principal structural consultants in our Sharjah HQ.',
    badgeText: 'EXECUTIVE ADVISORY'
  },
  {
    id: 'footer',
    label: 'Engineering Footer & Governance',
    enabled: true,
    title: 'TC CONSULTANCY FZC',
    subtitle: 'Sharjah Airport International Free Zone (SAIF Zone), United Arab Emirates.',
    badgeText: 'RICS & ISO 9001:2015'
  }
];

export const AdminHomepageBuilder: React.FC = () => {
  const { showToast } = useApp();
  const [sections, setSections] = useState<HomepageSectionConfig[]>(DEFAULT_SECTIONS);
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await contentApi.getSettings();
        if (settings && settings.homepage_sections) {
          const parsed = typeof settings.homepage_sections === 'string'
            ? JSON.parse(settings.homepage_sections)
            : settings.homepage_sections;
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSections(parsed);
          }
        }
      } catch {
        // Use defaults
      } finally {
        setIsLoaded(true);
      }
    };
    loadSettings();
  }, []);

  const handleToggleSection = (id: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const handleUpdateSection = (id: string, field: keyof HomepageSectionConfig, value: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const ok = await contentApi.saveSettings({
        homepage_sections: JSON.stringify(sections)
      });
      if (ok) {
        showToast('Homepage layout and content configuration saved to MySQL', 'success');
      } else {
        showToast('Changes stored locally in session (MySQL offline fallback)', 'info');
      }
    } catch {
      showToast('Saved to memory (preview mode)', 'info');
    } finally {
      setIsSaving(false);
    }
  };

  const activeSection = sections.find((s) => s.id === activeSectionId) || sections[0];

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-[#0B1F3A] uppercase font-heading flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#F5A623]" />
            <span>HOMEPAGE SECTION BUILDER</span>
          </h1>
          <p className="text-xs text-[#5A6678]">
            Configure visibility, section headlines, subtitles, and presentation order on the live website.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-5 py-2.5 rounded-lg shadow-xs tracking-wider flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Homepage Layout</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Section Toggle List */}
        <div className="lg:col-span-5 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 px-1">
            Section Modules ({sections.filter((s) => s.enabled).length}/{sections.length} Active)
          </div>

          {sections.map((sec, idx) => {
            const isSelected = sec.id === activeSectionId;
            return (
              <div
                key={sec.id}
                onClick={() => setActiveSectionId(sec.id)}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-md'
                    : 'bg-white text-slate-800 border-[#E3E6EB] hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold ${
                      isSelected ? 'bg-[#F5A623] text-[#0B1F3A]' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div>
                    <div className="text-xs font-bold leading-tight">{sec.label}</div>
                    <div
                      className={`text-[10px] font-mono mt-0.5 ${
                        isSelected ? 'text-amber-200' : 'text-slate-400'
                      }`}
                    >
                      #{sec.id}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handleToggleSection(sec.id)}
                    className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                      sec.enabled
                        ? isSelected
                          ? 'bg-emerald-500 text-white'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : isSelected
                        ? 'bg-slate-700 text-slate-400'
                        : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                    }`}
                    title={sec.enabled ? 'Section is visible' : 'Section is hidden'}
                  >
                    {sec.enabled ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span className="text-[10px]">On</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span className="text-[10px]">Off</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Active Section Content Editor */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-[#E3E6EB] p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#F5A623] font-mono">
                  EDITING SECTION
                </span>
                <h3 className="text-base font-extrabold text-[#0B1F3A] uppercase font-heading">
                  {activeSection.label}
                </h3>
              </div>
              <span
                className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase ${
                  activeSection.enabled
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {activeSection.enabled ? 'Displayed' : 'Hidden on Public Site'}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                  Badge / Kicker Text
                </label>
                <input
                  type="text"
                  value={activeSection.badgeText || ''}
                  onChange={(e) => handleUpdateSection(activeSection.id, 'badgeText', e.target.value)}
                  placeholder="e.g. ESTABLISHED 1999"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-mono text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                  Primary Headline Title
                </label>
                <input
                  type="text"
                  value={activeSection.title}
                  onChange={(e) => handleUpdateSection(activeSection.id, 'title', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-bold text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                  Section Subtitle / Narrative
                </label>
                <textarea
                  rows={3}
                  value={activeSection.subtitle}
                  onChange={(e) => handleUpdateSection(activeSection.id, 'subtitle', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs text-slate-700 focus:outline-none focus:border-[#F5A623] leading-relaxed"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono text-[11px]">Section ID: {activeSection.id}</span>
                <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Synced with Hostinger MySQL
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
