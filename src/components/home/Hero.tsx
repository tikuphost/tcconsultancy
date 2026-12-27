import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldCheck,
  Award,
  Building2,
  MapPin,
} from 'lucide-react';
import { RichHomepageSection, PageView } from '../../types';
import { LOCAL_MEDIA, resolveArchitecturalImage } from '../../utils/mediaAssets';

interface HeroProps {
  sectionConfig?: RichHomepageSection;
}

interface HeroSlide {
  id: string;
  chapter: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  primaryCtaLabel: string;
  primaryCtaAction: 'services' | 'projects' | 'quote' | 'about' | 'contact';
  secondaryCtaLabel: string;
  secondaryCtaAction: 'services' | 'projects' | 'quote' | 'about' | 'contact';
  highlightLocation: string;
  highlightMetric: string;
  highlightCaption: string;
}

export const Hero: React.FC<HeroProps> = ({ sectionConfig }) => {
  const { setPage, setIsQuoteModalOpen } = useApp();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const primarySlideImage = resolveArchitecturalImage(
    sectionConfig?.imageUrl,
    'hero dubai skyline',
    0
  );

  const slides: HeroSlide[] = [
    {
      id: 'commercial-qs',
      chapter: 'Commercial & Cost Advisory',
      eyebrow: sectionConfig?.badgeText || 'ISO 9001:2015 Accredited Engineering Practice',
      title: sectionConfig?.title || 'Adding Value Through Precision Engineering & Cost Governance',
      subtitle:
        sectionConfig?.subtitle ||
        'Independent chartered quantity surveying, architectural & MEP design consultancy, and FIDIC project management across the UAE and wider GCC.',
      image: primarySlideImage,
      imageAlt: 'Dubai Marina twilight skyline representing GCC high-rise engineering developments',
      primaryCtaLabel: sectionConfig?.ctaText || 'Explore Our Services',
      primaryCtaAction: (sectionConfig?.ctaLink as HeroSlide['primaryCtaAction']) || 'services',
      secondaryCtaLabel: 'View Project Portfolio',
      secondaryCtaAction: 'projects',
      highlightLocation: 'Dubai & Sharjah, UAE',
      highlightMetric: 'AED 3.5B+',
      highlightCaption: 'Capital works cost-controlled under RICS & FIDIC standards',
    },
    {
      id: 'energy-infra',
      chapter: 'Energy & Utility Infrastructure',
      eyebrow: 'Power Grids, Substations & Industrial Hubs',
      title: 'Resilient Infrastructure Built for Gulf Climate Realities',
      subtitle:
        'From DEWA substations and ADNOC/GASCO operational hubs to mission-critical satellite facilities, we deliver rigorous pre-contract estimating and site supervision.',
      image: LOCAL_MEDIA.heroCleanEnergy,
      imageAlt: 'Utility-scale solar array and electrical substation infrastructure in the Arabian Gulf',
      primaryCtaLabel: 'Request Technical Proposal',
      primaryCtaAction: 'quote',
      secondaryCtaLabel: 'Explore Infrastructure',
      secondaryCtaAction: 'projects',
      highlightLocation: 'Abu Dhabi & Industrial Zones',
      highlightMetric: '250+',
      highlightCaption: 'Institutional, utility, and industrial commissions delivered',
    },
    {
      id: 'cultural-civic',
      chapter: 'Civic, Cultural & Academic Landmarks',
      eyebrow: 'Trusted by Ministries & Ruling Authorities',
      title: 'Engineering Iconic Landmarks Across the Arabian Gulf',
      subtitle:
        'Partnering with HH The Ruler’s Office Sharjah, Kuwait University, Katara Hospitality, and federal ministries from pre-design feasibility through final handover.',
      image: LOCAL_MEDIA.projectCulturalMuseum,
      imageAlt: 'Waterfront Arabian Gulf cultural museum with travertine limestone arches and glass gallery',
      primaryCtaLabel: 'See Institutional Clients',
      primaryCtaAction: 'about',
      secondaryCtaLabel: 'View Case Studies',
      secondaryCtaAction: 'projects',
      highlightLocation: 'UAE · Kuwait · Qatar · Bahrain',
      highlightMetric: '27+ Years',
      highlightCaption: 'Combined director leadership across GCC megaprojects',
    },
  ];

  const handleAction = (action: HeroSlide['primaryCtaAction']) => {
    if (action === 'quote') {
      setIsQuoteModalOpen(true);
      return;
    }
    const validPages: PageView[] = ['home', 'about', 'services', 'projects', 'clients', 'careers', 'blog', 'contact'];
    if (validPages.includes(action as PageView)) {
      setPage(action as PageView);
    } else {
      setPage('services');
    }
  };

  const nextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(nextSlide, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, nextSlide]);

  const current = slides[activeSlide] || slides[0];

  return (
    <section className="relative bg-[#071528] text-white overflow-hidden">
      {/* Full-bleed Architectural Photography Stage */}
      <div className="relative min-h-[580px] lg:min-h-[650px] flex flex-col justify-between">
        {/* Background Crossfade Images */}
        <div className="absolute inset-0 z-0">
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                idx === activeSlide ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.imageAlt}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-center transition-transform duration-[7000ms] ease-out ${
                  idx === activeSlide ? 'scale-105' : 'scale-100'
                }`}
              />
            </div>
          ))}
          {/* Measured Directional Scrim for High-Contrast Editorial Legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#061224]/95 via-[#0B1F3A]/80 to-[#0B1F3A]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061224]/90 via-transparent to-[#061224]/30" />
        </div>

        {/* Hero Foreground Composition */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-16 pb-12 lg:pt-24 lg:pb-16 flex-1 flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end w-full">
            {/* Left Dominant Copy Column */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5A623]">
                <span className="w-8 h-[2px] bg-[#F5A623] shrink-0" />
                <span>{current.eyebrow}</span>
              </div>

              <h1 className="font-heading font-bold text-white text-[clamp(2.15rem,4.3vw,3.65rem)] leading-[1.08] tracking-[-0.025em] max-w-3xl">
                {current.title}
              </h1>

              <p className="text-slate-200/95 text-base sm:text-lg leading-relaxed max-w-2xl font-normal">
                {current.subtitle}
              </p>

              {/* Focused CTA Pair */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => handleAction(current.primaryCtaAction)}
                  className="inline-flex items-center gap-2.5 bg-[#F5A623] hover:bg-[#E29412] text-[#0B1F3A] font-bold text-sm px-6 py-3.5 rounded-lg transition-all duration-200 shadow-lg shadow-black/25 cursor-pointer"
                >
                  <span>{current.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleAction(current.secondaryCtaAction)}
                  className="inline-flex items-center gap-2 text-white hover:text-[#F5A623] bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-white/25 font-semibold text-sm px-6 py-3.5 rounded-lg transition-all duration-200 cursor-pointer"
                >
                  <span>{current.secondaryCtaLabel}</span>
                </button>
              </div>
            </div>

            {/* Right Architectural Spotlight Card (Desktop) */}
            <div className="hidden lg:block lg:col-span-4">
              <div className="bg-[#0B1F3A]/80 backdrop-blur-md border border-white/15 rounded-xl p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#F5A623]" />
                    {current.highlightLocation}
                  </span>
                  <span className="font-mono text-[#F5A623] tabular-nums">
                    0{activeSlide + 1} / 0{slides.length}
                  </span>
                </div>

                <div className="pt-1 border-t border-white/10">
                  <div className="font-heading text-3xl font-bold text-white tracking-tight tabular-nums">
                    {current.highlightMetric}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
                    {current.highlightCaption}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[11px] text-slate-300 font-medium">
                    SAIF Zone HQ, Sharjah · UAE
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsQuoteModalOpen(true)}
                    className="text-xs font-semibold text-[#F5A623] hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Start RFQ</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Interactive Slide Chapter Rail */}
        <div className="relative z-10 border-t border-white/15 bg-[#061224]/70 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4">
              {/* Chapter Tabs */}
              <div className="grid grid-cols-3 gap-3 sm:gap-6 flex-1">
                {slides.map((slide, idx) => {
                  const isActive = idx === activeSlide;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className="text-left group cursor-pointer focus:outline-none"
                    >
                      <div className="h-[2px] w-full bg-white/15 rounded-full overflow-hidden mb-2.5">
                        {isActive && (
                          <div
                            key={`${activeSlide}-${isPaused ? 'paused' : 'play'}`}
                            className={`h-full bg-[#F5A623] ${
                              isPaused ? 'w-full' : 'animate-hero-progress'
                            }`}
                          />
                        )}
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`text-[11px] font-mono tabular-nums ${
                            isActive ? 'text-[#F5A623] font-bold' : 'text-slate-400'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <span
                          className={`text-xs sm:text-[13px] font-semibold truncate transition-colors ${
                            isActive
                              ? 'text-white'
                              : 'text-slate-400 group-hover:text-slate-200'
                          }`}
                        >
                          {slide.chapter}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Playback Controls */}
              <div className="hidden md:flex items-center gap-1.5 pl-6 border-l border-white/15 shrink-0">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="w-8 h-8 rounded-md border border-white/20 hover:border-[#F5A623] hover:text-[#F5A623] flex items-center justify-center text-slate-200 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                  className="w-8 h-8 rounded-md border border-white/20 hover:border-[#F5A623] hover:text-[#F5A623] flex items-center justify-center text-slate-200 transition-colors cursor-pointer"
                >
                  {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="w-8 h-8 rounded-md border border-white/20 hover:border-[#F5A623] hover:text-[#F5A623] flex items-center justify-center text-slate-200 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grounded Accreditation & Governance Strip */}
      <div className="bg-white border-b border-slate-200 text-[#0B1F3A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:divide-x lg:divide-slate-200">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#F5A623] shrink-0" />
              <div>
                <div className="text-xs font-bold tracking-tight text-[#0B1F3A]">ISO 9001:2015 Certified</div>
                <div className="text-[11px] text-slate-500">Audited Quality Management</div>
              </div>
            </div>
            <div className="flex items-center gap-3 lg:pl-6">
              <Award className="w-5 h-5 text-[#F5A623] shrink-0" />
              <div>
                <div className="text-xs font-bold tracking-tight text-[#0B1F3A]">RICS &amp; AACEI Standards</div>
                <div className="text-[11px] text-slate-500">Chartered Cost Governance</div>
              </div>
            </div>
            <div className="flex items-center gap-3 lg:pl-6">
              <Building2 className="w-5 h-5 text-[#F5A623] shrink-0" />
              <div>
                <div className="text-xs font-bold tracking-tight text-[#0B1F3A] tabular-nums">AED 3.5B+ Governed</div>
                <div className="text-[11px] text-slate-500">Across 250+ GCC Projects</div>
              </div>
            </div>
            <div className="flex items-center gap-3 lg:pl-6">
              <MapPin className="w-5 h-5 text-[#F5A623] shrink-0" />
              <div>
                <div className="text-xs font-bold tracking-tight text-[#0B1F3A]">Sharjah HQ · India Desk</div>
                <div className="text-[11px] text-slate-500">UAE · Kuwait · Qatar · Bahrain</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
