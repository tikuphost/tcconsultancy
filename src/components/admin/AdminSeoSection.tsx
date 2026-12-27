import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import { PageMetaConfig } from '../../types';
import {
  Globe,
  Save,
  CheckCircle,
  RefreshCw,
  Search,
  Sliders,
  ExternalLink,
  ShieldCheck,
  Tag
} from 'lucide-react';

const DEFAULT_PAGES_META: PageMetaConfig[] = [
  {
    id: 'home',
    slug: '/',
    title: 'TC Consultancy FZC | Engineering & Commercial Project Management UAE',
    metaDescription: 'Chartered cost consultancy, quantity surveying, structural engineering, and FIDIC commercial advisory across UAE, Sharjah, Dubai, and the Arabian Gulf.',
    keywords: 'engineering consultancy UAE, quantity surveying Sharjah, cost advice Dubai, FIDIC contracts GCC'
  },
  {
    id: 'about',
    slug: '/about',
    title: 'About Us | 27 Years of Engineering Governance | TC Consultancy',
    metaDescription: 'Founded in 1999 in Sharjah SAIF Zone, TC Consultancy delivers multidisciplinary engineering, dispute resolution, and commercial governance.',
    keywords: 'about TC consultancy, SAIF zone engineering, RICS chartered surveyors UAE'
  },
  {
    id: 'services',
    slug: '/services',
    title: 'Professional Disciplines & Services | TC Consultancy FZC',
    metaDescription: 'Explore our core capabilities: Cost Consultancy, Pre-Design Feasibility, Project Management, Commercial Governance, and Forensic Engineering.',
    keywords: 'BOQ preparation UAE, project management Sharjah, structural design Dubai, MEP consultancy'
  },
  {
    id: 'projects',
    slug: '/projects',
    title: 'Delivered Projects & Case Studies | TC Consultancy FZC',
    metaDescription: 'Browse our landmark portfolio across high-rise residential towers, military facilities, cultural institutions, and sports resorts in the UAE.',
    keywords: 'marina 101 dubai, ferrari world cost consultancy, sharjah maritime museum engineering'
  },
  {
    id: 'clients',
    slug: '/clients',
    title: 'Clients & Government Authorities | TC Consultancy FZC',
    metaDescription: 'Collaborating with federal ministries, sovereign wealth developers, and international engineering consortia throughout the GCC.',
    keywords: 'ministry of public works UAE, aldar properties consultant, sorouh real estate'
  },
  {
    id: 'careers',
    slug: '/careers',
    title: 'Careers & Technical Opportunities | TC Consultancy FZC',
    metaDescription: 'Join our chartered team of senior quantity surveyors, contract administrators, and civil engineers in Sharjah and regional GCC project hubs.',
    keywords: 'quantity surveyor jobs sharjah, civil engineer careers dubai, RICS vacancies UAE'
  },
  {
    id: 'blog',
    slug: '/blog',
    title: 'Engineering News Bulletin & Perspectives | TC Consultancy',
    metaDescription: 'Technical viewpoint papers, FIDIC cost modeling articles, and moderated GCC construction industry bulletins from chartered directors.',
    keywords: 'construction cost trends UAE, FIDIC dispute review gcc, engineering viewpoint'
  },
  {
    id: 'contact',
    slug: '/contact',
    title: 'Contact Engineering Desk | Sharjah HQ | TC Consultancy',
    metaDescription: 'Get in touch with TC Consultancy FZC at SAIF Zone Sharjah. Telephone: +971 6 557 3924. Rapid commercial and design consultation.',
    keywords: 'contact TC consultancy, SAIF zone office, sharjah engineering phone'
  }
];

export const AdminSeoSection: React.FC = () => {
  const { showToast } = useApp();
  const [pagesMeta, setPagesMeta] = useState<PageMetaConfig[]>(DEFAULT_PAGES_META);
  const [activePageId, setActivePageId] = useState<string>('home');
  const [globalTitleFormat, setGlobalTitleFormat] = useState('%page% | TC Consultancy FZC');
  const [ogImageUrl, setOgImageUrl] = useState('https://images.unsplash.com/photo-1545558014-8692077e9b5c?auto=format&fit=crop&w=1200&q=80');
  const [robotsIndex, setRobotsIndex] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await contentApi.getSeoConfig();
        if (res) {
          if (res.page_meta_config && Array.isArray(res.page_meta_config)) {
            setPagesMeta(res.page_meta_config);
          }
          if (res.seo_global_config) {
            if (res.seo_global_config.titleFormat) setGlobalTitleFormat(res.seo_global_config.titleFormat);
            if (res.seo_global_config.ogImageUrl) setOgImageUrl(res.seo_global_config.ogImageUrl);
            if (typeof res.seo_global_config.robotsIndex === 'boolean') setRobotsIndex(res.seo_global_config.robotsIndex);
          }
        }
      } catch {
        // Fallback
      }
    };
    load();
  }, []);

  const activeMeta = pagesMeta.find((p) => p.id === activePageId) || pagesMeta[0];

  const handleUpdateActiveMeta = (field: keyof PageMetaConfig, value: string) => {
    setPagesMeta((prev) =>
      prev.map((p) => (p.id === activePageId ? { ...p, [field]: value } : p))
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const ok = await contentApi.saveSeoConfig({
        global: {
          titleFormat: globalTitleFormat,
          ogImageUrl,
          robotsIndex
        },
        pages: pagesMeta
      });
      if (ok) {
        showToast('SEO settings and metadata saved to MySQL', 'success');
      } else {
        showToast('Saved to local session', 'info');
      }
    } catch {
      showToast('Error saving SEO settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] uppercase tracking-wider font-mono mb-1">
            <Globe className="w-3.5 h-3.5" />
            <span>SEARCH ENGINE VISIBILITY</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            SEO & OpenGraph Social Cards
          </h1>
          <p className="text-xs text-[#5A6678]">
            Configure per-page title tags, meta descriptions, search engine index rules, and OpenGraph social share previews.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2.5 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save SEO Settings</span>
        </button>
      </div>

      {/* Global SEO Settings */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#E3E6EB] shadow-xs space-y-4">
        <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase font-mono tracking-wider border-b border-slate-100 pb-2">
          Global Indexing & Social Share Cards
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
              Title Pattern Formula
            </label>
            <input
              type="text"
              value={globalTitleFormat}
              onChange={(e) => setGlobalTitleFormat(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
              Default OpenGraph / Social Share Image URL
            </label>
            <input
              type="text"
              value={ogImageUrl}
              onChange={(e) => setOgImageUrl(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
            />
          </div>

          <div className="sm:col-span-2 flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="robots-index"
              checked={robotsIndex}
              onChange={(e) => setRobotsIndex(e.target.checked)}
              className="w-4 h-4 text-[#F5A623] rounded border-slate-300"
            />
            <label htmlFor="robots-index" className="text-xs font-semibold text-[#0B1F3A]">
              Allow search engines to index this site (robots.txt index, follow)
            </label>
          </div>
        </div>
      </div>

      {/* Per-Page Meta Configuration */}
      <div className="bg-white rounded-xl border border-[#E3E6EB] shadow-xs p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E3E6EB] pb-3">
          <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase font-mono tracking-wider">
            Page-by-Page Metadata
          </h2>
          <div className="flex overflow-x-auto no-scrollbar gap-1">
            {pagesMeta.map((p) => (
              <button
                key={p.id}
                onClick={() => setActivePageId(p.id)}
                className={`px-3 py-1 rounded text-xs font-bold uppercase transition ${
                  activePageId === p.id
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.id}
              </button>
            ))}
          </div>
        </div>

        {activeMeta && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                HTML Title Tag ({activeMeta.slug})
              </label>
              <input
                type="text"
                value={activeMeta.title}
                onChange={(e) => handleUpdateActiveMeta('title', e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold rounded-lg border border-[#E3E6EB]"
              />
              <span className="text-[10px] font-mono text-slate-400">
                {activeMeta.title.length} characters (Recommended: 50-65)
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                Meta Description
              </label>
              <textarea
                rows={3}
                value={activeMeta.metaDescription}
                onChange={(e) => handleUpdateActiveMeta('metaDescription', e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
              <span className="text-[10px] font-mono text-slate-400">
                {activeMeta.metaDescription.length} characters (Recommended: 120-160)
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                Target SEO Keywords
              </label>
              <input
                type="text"
                value={activeMeta.keywords}
                onChange={(e) => handleUpdateActiveMeta('keywords', e.target.value)}
                placeholder="keyword 1, keyword 2, keyword 3"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            {/* Google Search Result Preview Snippet */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                Google Search Result Preview
              </span>
              <div className="text-blue-700 text-sm font-semibold truncate hover:underline cursor-pointer">
                {activeMeta.title}
              </div>
              <div className="text-emerald-700 text-[11px] font-mono">
                https://tcconsultancy.in{activeMeta.slug === '/' ? '' : activeMeta.slug}
              </div>
              <div className="text-slate-600 text-xs line-clamp-2">
                {activeMeta.metaDescription}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
