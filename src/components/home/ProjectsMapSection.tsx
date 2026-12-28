import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { MapPin, ArrowRight, Building2, Compass } from 'lucide-react';
import { ProjectItem, RichHomepageSection } from '../../types';
import {
  LOCAL_MEDIA,
  formatProjectValueShort,
  resolveArchitecturalImage,
} from '../../utils/mediaAssets';

interface ProjectsMapSectionProps {
  sectionConfig?: RichHomepageSection;
}

/**
 * Exact equirectangular projection for /images/arabian-gulf-map.png
 * Geographic bounds: North 31°N, South 23°N, West 47°E, East 58°E (1100 x 896).
 */
function latLonToMapPercent(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon - 47) / (58 - 47)) * 100;
  const y = ((31 - lat) / (31 - 23)) * 100;
  return {
    x: Math.max(4, Math.min(96, Number(x.toFixed(2)))),
    y: Math.max(6, Math.min(94, Number(y.toFixed(2)))),
  };
}

/**
 * Maps each GCC project to its real-world latitude/longitude on the Arabian Gulf relief map,
 * applying tiny clean separation offsets when multiple landmarks sit in the same metropolitan hub.
 */
function getProjectMapPin(project: ProjectItem, index: number): { x: number; y: number; hubLabel: string } {
  const text = `${project.name || ''} ${project.location || ''} ${project.client || ''}`.toLowerCase();

  // Kuwait
  if (text.includes('kuwait') || text.includes('shadadiyah') || text.includes('sabah al-salem')) {
    return { ...latLonToMapPercent(29.27, 47.92), hubLabel: 'Kuwait City' };
  }

  // Bahrain
  if (text.includes('bahrain') || text.includes('manama') || text.includes('arcapita')) {
    return { ...latLonToMapPercent(26.24, 50.58), hubLabel: 'Manama, Bahrain' };
  }

  // Qatar / Doha
  if (text.includes('doha') || text.includes('qatar') || text.includes('katara')) {
    if (text.includes('embassy') || text.includes('diplomatic')) {
      return { ...latLonToMapPercent(25.18, 51.45), hubLabel: 'Diplomatic Area, Doha' };
    }
    if (text.includes('marriott') || text.includes('katara') || text.includes('sheraton')) {
      return { ...latLonToMapPercent(25.40, 51.55), hubLabel: 'Lusail & Doha Bay' };
    }
    return { ...latLonToMapPercent(25.29, 51.53), hubLabel: 'Doha, Qatar' };
  }

  // Western Region Abu Dhabi (Ruwais / Habshan / Zirku)
  if (text.includes('habshan')) {
    return { ...latLonToMapPercent(23.95, 53.62), hubLabel: 'Bab Habshan, Abu Dhabi' };
  }
  if (text.includes('ruwais')) {
    return { ...latLonToMapPercent(24.11, 52.73), hubLabel: 'Ruwais, Abu Dhabi' };
  }
  if (text.includes('zirku')) {
    return { ...latLonToMapPercent(24.88, 53.07), hubLabel: 'Zirku Island, Abu Dhabi' };
  }

  // Abu Dhabi Metro
  if (text.includes('yas island') || text.includes('ferrari')) {
    return { ...latLonToMapPercent(24.52, 54.60), hubLabel: 'Yas Island, Abu Dhabi' };
  }
  if (text.includes('al falah') || text.includes('yahsat')) {
    return { ...latLonToMapPercent(24.30, 54.78), hubLabel: 'Al Falah, Abu Dhabi' };
  }
  if (text.includes('abu dhabi')) {
    return { ...latLonToMapPercent(24.45, 54.37), hubLabel: 'Abu Dhabi, UAE' };
  }

  // Sharjah
  if (text.includes('university of sharjah') || text.includes('university city') || text.includes('teaching hospital')) {
    return { ...latLonToMapPercent(25.30, 55.66), hubLabel: 'University City, Sharjah' };
  }
  if (text.includes('hamriya')) {
    return { ...latLonToMapPercent(25.47, 55.52), hubLabel: 'Hamriya Free Zone, Sharjah' };
  }
  if (text.includes('sharjah') || text.includes('al khan')) {
    return { ...latLonToMapPercent(25.42, 55.38), hubLabel: 'Al Khan, Sharjah' };
  }

  // Dubai
  if (text.includes('marina') || text.includes('101') || text.includes('palm')) {
    return { ...latLonToMapPercent(25.10, 55.08), hubLabel: 'Dubai Marina, UAE' };
  }
  if (text.includes('sports city')) {
    return { ...latLonToMapPercent(24.92, 55.20), hubLabel: 'Dubai Sports City, UAE' };
  }
  if (text.includes('ruwaiyah') || text.includes('dewa')) {
    return { ...latLonToMapPercent(25.05, 55.50), hubLabel: 'Al Ruwaiyah, Dubai' };
  }
  if (text.includes('dubai')) {
    const jitter = (index % 3) * 0.08;
    return { ...latLonToMapPercent(25.18 - jitter, 55.27 + jitter), hubLabel: 'Dubai, UAE' };
  }

  // Default fallback in UAE
  return { ...latLonToMapPercent(25.25, 55.35), hubLabel: project.location || 'UAE' };
}

const REGION_LABELS = [
  { label: 'KUWAIT', ...latLonToMapPercent(29.75, 47.75), tone: 'land' as const },
  { label: 'BAHRAIN', ...latLonToMapPercent(26.62, 50.45), tone: 'land' as const },
  { label: 'QATAR', ...latLonToMapPercent(25.68, 51.18), tone: 'land' as const },
  { label: 'ARABIAN GULF', ...latLonToMapPercent(26.75, 52.75), tone: 'sea' as const },
  { label: 'UNITED ARAB EMIRATES', ...latLonToMapPercent(23.58, 54.45), tone: 'land' as const },
  { label: 'SAUDI ARABIA', ...latLonToMapPercent(24.85, 48.65), tone: 'land' as const },
  { label: 'OMAN', ...latLonToMapPercent(23.55, 56.65), tone: 'land' as const },
];

export const ProjectsMapSection: React.FC<ProjectsMapSectionProps> = ({ sectionConfig }) => {
  const { projects, setPage, setSelectedProjectId } = useApp();
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | 'UAE' | 'Kuwait' | 'Qatar' | 'Bahrain'>('ALL');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const mappedProjects = useMemo(
    () =>
      projects
        .filter((p) => p.enabled !== false)
        .map((p, idx) => ({
          ...p,
          pin: getProjectMapPin(p, idx),
          resolvedImage: resolveArchitecturalImage(p.image, `${p.name} ${p.category}`, idx),
        })),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    if (selectedRegion === 'ALL') return mappedProjects;
    return mappedProjects.filter((p) => {
      const loc = (p.location || '').toLowerCase();
      if (selectedRegion === 'UAE') {
        return (
          loc.includes('uae') ||
          loc.includes('dubai') ||
          loc.includes('abu dhabi') ||
          loc.includes('sharjah') ||
          loc.includes('ajman') ||
          loc.includes('habshan') ||
          loc.includes('ruwais')
        );
      }
      return loc.includes(selectedRegion.toLowerCase());
    });
  }, [mappedProjects, selectedRegion]);

  const currentProject =
    filteredProjects.find((p) => p.id === activeProjectId) ||
    filteredProjects[0] ||
    mappedProjects[0];

  const regions: ('ALL' | 'UAE' | 'Kuwait' | 'Qatar' | 'Bahrain')[] = [
    'ALL',
    'UAE',
    'Kuwait',
    'Qatar',
    'Bahrain',
  ];

  const handleOpenProject = (proj: ProjectItem) => {
    setSelectedProjectId(proj.id);
    setPage('projects');
  };

  return (
    <section className="py-20 lg:py-28 bg-[#F8FAFC] border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Country Filters */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#B87308] mb-3">
              <span className="w-6 h-[2px] bg-[#F5A623]" />
              <span>{sectionConfig?.badgeText || 'Regional Footprint'}</span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              {sectionConfig?.title || 'Regional Footprint Across the Arabian Gulf'}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
              {sectionConfig?.subtitle ||
                'Select any location indicator on the Arabian Gulf map to inspect delivered commissions across the UAE, Kuwait, Qatar, and Bahrain.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 p-1 rounded-lg self-start lg:self-auto">
            {regions.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => {
                  setSelectedRegion(region);
                  setActiveProjectId(null);
                }}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  selectedRegion === region
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
                }`}
              >
                {region === 'ALL' ? 'All GCC' : region}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Geographic Arabian Gulf Relief Map with Accurate Pin Indicators */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Exact aspect-ratio wrapper guarantees 1:1 lat/lon pin alignment on every viewport */}
            <div className="relative w-full aspect-[1100/896] bg-[#CBE5F6] overflow-hidden select-none">
              <img
                src={LOCAL_MEDIA.arabianGulfMap}
                alt="Topographic relief map of the Arabian Gulf covering Kuwait, Bahrain, Qatar, the United Arab Emirates, Saudi Arabia, and Oman"
                referrerPolicy="no-referrer"
                className="w-full h-full block object-fill contrast-[1.03] saturate-[0.92]"
              />

              {/* Subtle Top Vignette for Cartographic Polish */}
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#0B1F3A]/15 via-transparent to-[#0B1F3A]/20" />

              {/* Clean Geographic Region Labels */}
              {REGION_LABELS.map((reg) => (
                <div
                  key={reg.label}
                  style={{ left: `${reg.x}%`, top: `${reg.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none"
                >
                  <span
                    className={
                      reg.tone === 'sea'
                        ? 'text-[10px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-[#0B3B66]/70 italic whitespace-nowrap'
                        : 'text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B1F3A]/75 bg-white/65 backdrop-blur-[2px] px-1.5 py-0.5 rounded whitespace-nowrap shadow-2xs'
                    }
                  >
                    {reg.label}
                  </span>
                </div>
              ))}

              {/* Interactive Location Pin Indicators */}
              {filteredProjects.map((proj) => {
                const isSelected = currentProject?.id === proj.id;
                const isHovered = hoveredId === proj.id;
                const showTooltip = isSelected || isHovered;
                const flipLeft = proj.pin.x > 66;
                const flipBelow = proj.pin.y < 24;

                return (
                  <div
                    key={proj.id}
                    style={{ left: `${proj.pin.x}%`, top: `${proj.pin.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                      isSelected ? 'z-30' : isHovered ? 'z-25' : 'z-10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveProjectId(proj.id)}
                      onMouseEnter={() => setHoveredId(proj.id)}
                      onMouseLeave={() => setHoveredId((curr) => (curr === proj.id ? null : curr))}
                      aria-label={`Inspect ${proj.name} in ${proj.location}`}
                      className={`group relative flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer focus:outline-none ${
                        isSelected
                          ? 'w-7 h-7 bg-[#F5A623] text-[#0B1F3A] ring-4 ring-[#0B1F3A]/35 border-2 border-white shadow-lg scale-110'
                          : 'w-4 h-4 sm:w-4.5 sm:h-4.5 bg-[#0B1F3A] text-white border-2 border-white shadow-md hover:bg-[#F5A623] hover:text-[#0B1F3A] hover:scale-125'
                      }`}
                    >
                      {isSelected && <MapPin className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </button>

                    {/* Crisp Location Callout Tooltip */}
                    {showTooltip && (
                      <div
                        className={`pointer-events-none absolute whitespace-nowrap rounded-lg bg-[#0B1F3A]/95 text-white px-2.5 py-1.5 shadow-xl border border-white/15 text-left transition-opacity ${
                          flipBelow ? 'top-full mt-2' : 'bottom-full mb-2'
                        } ${flipLeft ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}
                      >
                        <div className="text-[11px] font-bold leading-tight max-w-[200px] truncate">
                          {proj.name}
                        </div>
                        <div className="text-[10px] text-[#F5A623] font-medium mt-0.5 flex items-center gap-1.5">
                          <span>{proj.pin.hubLabel}</span>
                          <span className="text-white/40">•</span>
                          <span className="tabular-nums">{formatProjectValueShort(proj.value)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Compass & Scale Badge */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[#0B1F3A]/85 backdrop-blur-sm text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1.5 rounded-lg border border-white/15">
                <Compass className="w-3.5 h-3.5 text-[#F5A623]" />
                <span>Arabian Gulf · 23°N–31°N</span>
              </div>
            </div>

            {/* Map Footer Legend */}
            <div className="px-4 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#F5A623] border-2 border-[#0B1F3A]" />
                  <span className="font-medium text-[#0B1F3A]">Selected Commission</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0B1F3A]" />
                  <span>Delivered Site</span>
                </span>
              </div>
              <span className="font-medium text-slate-500 tabular-nums">
                {filteredProjects.length} {filteredProjects.length === 1 ? 'commission' : 'commissions'} mapped
              </span>
            </div>
          </div>

          {/* Selected Assignment Detail Panel */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm">
            {currentProject ? (
              <>
                <div>
                  <div className="relative h-56 bg-[#0B1F3A] overflow-hidden">
                    <img
                      src={currentProject.resolvedImage}
                      alt={currentProject.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-[center_20%]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071528]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-white">
                      <span className="text-xs font-medium flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#F5A623]" />
                        {currentProject.location}
                      </span>
                      <span className="text-xs font-mono text-slate-200 tabular-nums">
                        {currentProject.year || 'Completed'}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <div>
                      <div className="text-xs font-medium text-[#B87308] mb-1">
                        {currentProject.category} · {currentProject.service}
                      </div>
                      <h3 className="font-heading text-xl font-bold text-[#0B1F3A] leading-snug">
                        {currentProject.name}
                      </h3>
                    </div>

                    {currentProject.description && (
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {currentProject.description}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <span className="text-slate-400 uppercase tracking-wider text-[10px] block mb-0.5">
                          Client
                        </span>
                        <span className="font-semibold text-[#0B1F3A]">{currentProject.client}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 uppercase tracking-wider text-[10px] block mb-0.5">
                          Project Value
                        </span>
                        <span className="font-heading font-bold text-[#0B1F3A] tabular-nums">
                          {formatProjectValueShort(currentProject.value)}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-400 uppercase tracking-wider text-[10px] block mb-0.5">
                          Lead Consultant
                        </span>
                        <span className="font-medium text-slate-700">{currentProject.consultant}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleOpenProject(currentProject)}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1F3A] hover:text-[#B87308] transition-colors cursor-pointer"
                  >
                    <span>Open full project brief</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#F5A623]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage('projects')}
                    className="text-xs font-medium text-slate-500 hover:text-[#0B1F3A] transition-colors cursor-pointer"
                  >
                    All projects
                  </button>
                </div>
              </>
            ) : (
              <div className="p-10 flex flex-col items-center justify-center text-center text-slate-500 h-full">
                <Building2 className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-sm">Select a GCC project pin to inspect details.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
