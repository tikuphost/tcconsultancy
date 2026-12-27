import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { MapPin, ArrowRight, Building2 } from 'lucide-react';
import { ProjectItem, RichHomepageSection } from '../../types';
import {
  formatProjectValueShort,
  normalizeProjectCoordinates,
  resolveArchitecturalImage,
} from '../../utils/mediaAssets';

interface ProjectsMapSectionProps {
  sectionConfig?: RichHomepageSection;
}

export const ProjectsMapSection: React.FC<ProjectsMapSectionProps> = ({ sectionConfig }) => {
  const { projects, setPage, setSelectedProjectId } = useApp();
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | 'UAE' | 'Kuwait' | 'Qatar' | 'Bahrain'>('ALL');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const normalizedProjects = useMemo(
    () =>
      projects.map((p, idx) => ({
        ...p,
        coordinates: normalizeProjectCoordinates(p.coordinates, p.location, p.name),
        image: resolveArchitecturalImage(p.image, `${p.name} ${p.category}`, idx),
      })),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    if (selectedRegion === 'ALL') return normalizedProjects;
    return normalizedProjects.filter((p) => {
      const loc = (p.location || '').toLowerCase();
      if (selectedRegion === 'UAE') {
        return (
          loc.includes('uae') ||
          loc.includes('dubai') ||
          loc.includes('abu dhabi') ||
          loc.includes('sharjah') ||
          loc.includes('ajman')
        );
      }
      return loc.includes(selectedRegion.toLowerCase());
    });
  }, [normalizedProjects, selectedRegion]);

  const currentProject =
    activeProject && filteredProjects.some((p) => p.id === activeProject.id)
      ? activeProject
      : filteredProjects[0] || normalizedProjects[0];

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
              {sectionConfig?.title || 'GCC Project Delivery Across the Arabian Gulf'}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
              {sectionConfig?.subtitle ||
                'Select any location marker to inspect commissioned developments across the UAE, Kuwait, Qatar, and Bahrain.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 p-1 rounded-lg self-start lg:self-auto">
            {regions.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive GCC Architectural Map */}
          <div className="lg:col-span-7 bg-[#0B1F3A] rounded-xl border border-slate-800 relative min-h-[380px] sm:min-h-[430px] overflow-hidden shadow-lg">
            {/* Technical Coordinate Grid SVG */}
            <svg
              viewBox="0 0 800 500"
              className="w-full h-full absolute inset-0"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <pattern id="gcc-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.08)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="800" height="500" fill="#0B1F3A" />
              <rect width="800" height="500" fill="url(#gcc-grid)" />

              {/* Arabian Peninsula Coastline Silhouette */}
              <path
                d="M 110 85 L 225 110 L 295 160 L 325 190 L 380 218 L 420 205 L 448 250 L 530 245 L 620 198 L 680 170 L 735 200 L 760 285 L 675 375 L 550 435 L 260 470 L 125 380 Z"
                fill="#122B4C"
                stroke="#334E73"
                strokeWidth="1.5"
              />

              {/* Subtle Regional Labels */}
              <text x="195" y="102" fill="#94A3B8" fontSize="10" fontWeight="600" letterSpacing="2">
                KUWAIT
              </text>
              <text x="275" y="172" fill="#94A3B8" fontSize="10" fontWeight="600" letterSpacing="2">
                BAHRAIN
              </text>
              <text x="362" y="212" fill="#94A3B8" fontSize="10" fontWeight="600" letterSpacing="2">
                QATAR
              </text>
              <text x="530" y="295" fill="#CBD5E1" fontSize="12" fontWeight="700" letterSpacing="3">
                UNITED ARAB EMIRATES
              </text>
              <text x="175" y="340" fill="#64748B" fontSize="11" fontWeight="600" letterSpacing="3">
                SAUDI ARABIA
              </text>
              <text x="645" y="345" fill="#64748B" fontSize="10" fontWeight="600" letterSpacing="2">
                OMAN
              </text>
            </svg>

            {/* Interactive Project Markers */}
            {filteredProjects.map((proj) => {
              const coords = proj.coordinates!;
              const isSelected = currentProject?.id === proj.id;

              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setActiveProject(proj)}
                  style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'w-5 h-5 bg-[#F5A623] ring-4 ring-[#F5A623]/30 z-20 scale-110'
                      : 'w-3.5 h-3.5 bg-white/90 hover:bg-[#F5A623] ring-2 ring-[#0B1F3A] hover:scale-125'
                  }`}
                  title={`${proj.name} (${proj.location})`}
                  aria-label={`Select project ${proj.name}`}
                />
              );
            })}

            {/* Map Legend Footer */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] text-slate-300 bg-[#071528]/85 backdrop-blur-sm border border-white/10 rounded-lg px-4 py-2.5">
              <span className="font-medium">
                Showing <strong className="text-white tabular-nums">{filteredProjects.length}</strong>{' '}
                mapped commissions
              </span>
              <span className="text-[#F5A623] font-medium hidden sm:inline">
                Click any marker to inspect
              </span>
            </div>
          </div>

          {/* Selected Assignment Detail Panel */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between shadow-xs">
            {currentProject ? (
              <>
                <div>
                  <div className="relative h-52 bg-[#0B1F3A] overflow-hidden">
                    <img
                      src={currentProject.image}
                      alt={currentProject.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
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
