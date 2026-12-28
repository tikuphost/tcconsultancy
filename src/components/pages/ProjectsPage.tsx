import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ProjectItem } from '../../types';
import {
  Search,
  MapPin,
  LayoutGrid,
  Table as TableIcon,
  X,
  Building2,
  Briefcase,
  CheckCircle2,
  ArrowUpRight,
  Calendar,
} from 'lucide-react';
import {
  formatProjectValueFull,
  formatProjectValueShort,
  resolveArchitecturalImage,
} from '../../utils/mediaAssets';

export const ProjectsPage: React.FC = () => {
  const { projects, selectedProjectId, setSelectedProjectId, setIsQuoteModalOpen } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleProjects = useMemo(
    () => projects.filter((p) => p.enabled !== false),
    [projects]
  );

  useEffect(() => {
    if (selectedProjectId) {
      const found = visibleProjects.find((p) => p.id === selectedProjectId);
      if (found) setActiveProject(found);
      setSelectedProjectId(null);
    }
  }, [selectedProjectId, visibleProjects, setSelectedProjectId]);

  const sectors = useMemo(() => {
    const set = new Set<string>(['ALL']);
    visibleProjects.forEach((p) => {
      if (p.category) set.add(String(p.category));
    });
    return Array.from(set);
  }, [visibleProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleProjects.filter((p) => {
      const matchesSector = selectedSector === 'ALL' || p.category === selectedSector;
      if (!matchesSector) return false;
      if (!q) return true;
      return (
        (p.name || '').toLowerCase().includes(q) ||
        (p.client || '').toLowerCase().includes(q) ||
        (p.consultant || '').toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        (p.service || '').toLowerCase().includes(q)
      );
    });
  }, [visibleProjects, searchQuery, selectedSector]);

  return (
    <div className="bg-white min-h-screen">
      {/* Page Header */}
      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5A623] mb-3">
            <span className="w-6 h-[2px] bg-[#F5A623]" />
            <span>GCC Project Register</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
                Delivered Projects &amp; Commissions
              </h1>
              <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
                Independent cost consultancy, architectural &amp; MEP design, and FIDIC project management across supertall towers, ministries, universities, and industrial facilities.
              </p>
            </div>
            <div className="flex items-center gap-6 shrink-0 text-sm">
              <div>
                <div className="font-heading text-2xl font-bold text-white tabular-nums">
                  {visibleProjects.length}
                </div>
                <div className="text-xs text-slate-400">Listed Commissions</div>
              </div>
              <div className="w-[1px] h-10 bg-white/15" />
              <div>
                <div className="font-heading text-2xl font-bold text-[#F5A623] tabular-nums">
                  AED 3.5B+
                </div>
                <div className="text-xs text-slate-400">Aggregate Value</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="sticky top-[76px] z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Sector Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
              {sectors.map((sector) => (
                <button
                  key={sector}
                  type="button"
                  onClick={() => setSelectedSector(sector)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedSector === sector
                      ? 'bg-[#0B1F3A] text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-200/70'
                  }`}
                >
                  {sector === 'ALL' ? `All Sectors (${visibleProjects.length})` : sector}
                </button>
              ))}
            </div>

            {/* Search + View Toggle */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search project, client, city..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A] focus:bg-white"
                />
              </div>

              <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#0B1F3A] shadow-xs'
                      : 'text-slate-500 hover:text-[#0B1F3A]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-label="Table register view"
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewMode === 'table'
                      ? 'bg-white text-[#0B1F3A] shadow-xs'
                      : 'text-slate-500 hover:text-[#0B1F3A]'
                  }`}
                >
                  <TableIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio Listing */}
      <section className="py-12 lg:py-16 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredProjects.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="font-heading text-lg font-bold text-[#0B1F3A]">
                No matching projects found
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Try clearing your search filter or selecting another sector.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSector('ALL');
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-[#0B1F3A] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project, idx) => {
                const imgSrc = resolveArchitecturalImage(
                  project.image,
                  `${project.name} ${project.category} ${project.client}`,
                  idx
                );
                const hasFailed = failedImages[project.id];

                return (
                  <article
                    key={project.id}
                    onClick={() => setActiveProject(project)}
                    className="group bg-white border border-slate-200/90 hover:border-[#0B1F3A]/40 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] bg-[#0B1F3A] overflow-hidden">
                      {!hasFailed ? (
                        <img
                          src={imgSrc}
                          alt={project.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                          }
                          className="w-full h-full object-cover object-[center_20%] group-hover:scale-105 transition-transform duration-700"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#0B1F3A] text-slate-400">
                          <Building2 className="w-8 h-8 text-[#F5A623]" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#071528]/75 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs">
                        <span className="flex items-center gap-1 truncate">
                          <MapPin className="w-3.5 h-3.5 text-[#F5A623] shrink-0" />
                          <span className="truncate">{project.location}</span>
                        </span>
                        <span className="font-heading font-bold text-[#F5A623] tabular-nums shrink-0 ml-2">
                          {formatProjectValueShort(project.value)}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                          {project.category} · {project.service}
                        </div>
                        <h3 className="font-heading text-base font-bold text-[#0B1F3A] group-hover:text-[#16345C] leading-snug mb-2">
                          {project.name}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {project.description || `Commissioned by ${project.client} in collaboration with ${project.consultant}.`}
                        </p>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-medium truncate pr-2">
                          {project.client}
                        </span>
                        <span className="text-[#0B1F3A] font-semibold inline-flex items-center gap-1 shrink-0 group-hover:text-[#B87308]">
                          Details
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0B1F3A] text-white text-[11px] uppercase tracking-wider">
                      <th className="py-3.5 px-5 font-semibold">Project Assignment</th>
                      <th className="py-3.5 px-4 font-semibold">Client</th>
                      <th className="py-3.5 px-4 font-semibold">Scope of Service</th>
                      <th className="py-3.5 px-4 font-semibold">Location</th>
                      <th className="py-3.5 px-5 font-semibold text-right">Est. Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredProjects.map((project) => (
                      <tr
                        key={project.id}
                        onClick={() => setActiveProject(project)}
                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <td className="py-4 px-5 font-semibold text-[#0B1F3A]">
                          <div>{project.name}</div>
                          <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                            {project.category}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-slate-700">{project.client}</td>
                        <td className="py-4 px-4 text-slate-600">{project.service}</td>
                        <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                          {project.location}
                        </td>
                        <td className="py-4 px-5 text-right font-heading font-bold text-[#0B1F3A] tabular-nums whitespace-nowrap">
                          {formatProjectValueFull(project.value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Project Detail Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 bg-[#071528]/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-60 bg-[#0B1F3A] shrink-0">
              <img
                src={resolveArchitecturalImage(
                  activeProject.image,
                  `${activeProject.name} ${activeProject.category}`
                )}
                alt={activeProject.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[center_20%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071528]/85 via-[#071528]/20 to-transparent" />
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project brief"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="text-xs text-[#F5A623] font-semibold mb-1">
                  {activeProject.category} · {activeProject.service}
                </div>
                <h2 className="font-heading text-2xl font-bold leading-snug">
                  {activeProject.name}
                </h2>
              </div>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto">
              <p className="text-sm text-slate-600 leading-relaxed">
                {activeProject.description ||
                  `Delivered comprehensive ${activeProject.service.toLowerCase()} for ${activeProject.client} in ${activeProject.location} under international RICS and ISO 9001:2015 governance standards.`}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-[#F5A623] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 uppercase tracking-wider text-[10px] block">
                      Client / Patron
                    </span>
                    <span className="font-semibold text-[#0B1F3A]">{activeProject.client}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Briefcase className="w-4 h-4 text-[#F5A623] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 uppercase tracking-wider text-[10px] block">
                      Project Value
                    </span>
                    <span className="font-heading font-bold text-[#0B1F3A] tabular-nums">
                      {formatProjectValueFull(activeProject.value)}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#F5A623] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 uppercase tracking-wider text-[10px] block">
                      Location
                    </span>
                    <span className="font-semibold text-[#0B1F3A]">{activeProject.location}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[#F5A623] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 uppercase tracking-wider text-[10px] block">
                      Lead Consultant &amp; Status
                    </span>
                    <span className="font-semibold text-[#0B1F3A]">
                      {activeProject.consultant}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  {activeProject.status === 'in_progress'
                    ? 'Active Commission'
                    : 'Completed & Handed Over'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveProject(null);
                    setIsQuoteModalOpen(true);
                  }}
                  className="bg-[#0B1F3A] hover:bg-[#16345C] text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  Request Similar Consultancy Proposal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
