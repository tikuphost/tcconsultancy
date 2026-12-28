import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowRight, ArrowUpRight, MapPin, Building2 } from 'lucide-react';
import { RichHomepageSection } from '../../types';
import { formatProjectValueShort, resolveArchitecturalImage } from '../../utils/mediaAssets';

interface FeaturedProjectsProps {
  sectionConfig?: RichHomepageSection;
}

export const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({ sectionConfig }) => {
  const { projects, setPage, setSelectedProjectId } = useApp();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleProjects = projects.filter((p) => p.enabled !== false);
  const featuredList = visibleProjects.filter((p) => p.isFeatured);
  const displayList = (featuredList.length >= 4 ? featuredList : visibleProjects).slice(0, 4);

  const handleOpenProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setPage('projects');
  };

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#B87308] mb-3">
              <span className="w-6 h-[2px] bg-[#F5A623]" />
              <span>{sectionConfig?.badgeText || 'Selected Commissions'}</span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight leading-[1.15]">
              {sectionConfig?.title || 'Signature Assignments & Commercial Landmarks'}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
              {sectionConfig?.subtitle ||
                'Representative commissions spanning supertall towers, cultural landmarks, tertiary campuses, and critical utility infrastructure.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPage('projects')}
            className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#16345C] text-white text-sm font-semibold px-5 py-3 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <span>Explore All Projects ({visibleProjects.length})</span>
            <ArrowRight className="w-4 h-4 text-[#F5A623]" />
          </button>
        </div>

        {/* Clean 2x2 Architectural Portfolio Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {displayList.map((project, idx) => {
            const imgSrc = resolveArchitecturalImage(
              project.image,
              `${project.name} ${project.category} ${project.client}`,
              idx
            );
            const hasFailed = failedImages[project.id];

            return (
              <article
                key={project.id}
                onClick={() => handleOpenProject(project.id)}
                className="group bg-white border border-slate-200/90 rounded-xl overflow-hidden hover:border-[#0B1F3A]/35 hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer"
              >
                {/* Clean 16:10 Photography Frame */}
                <div className="relative aspect-[16/10] bg-[#0B1F3A] overflow-hidden">
                  {!hasFailed ? (
                    <img
                      src={imgSrc}
                      alt={`${project.name} — ${project.location}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                      }
                      className="w-full h-full object-cover object-[center_20%] group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1F3A] to-[#1A365D] text-slate-300 p-6 text-center">
                      <Building2 className="w-8 h-8 text-[#F5A623] mb-2" />
                      <span className="text-xs font-medium">{project.name}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071528]/70 via-transparent to-transparent" />

                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-white">
                    <span className="text-xs font-medium flex items-center gap-1.5 text-slate-100">
                      <MapPin className="w-3.5 h-3.5 text-[#F5A623]" />
                      {project.location}
                    </span>
                    <span className="font-heading font-bold text-sm text-[#F5A623] tabular-nums">
                      {formatProjectValueShort(project.value)}
                    </span>
                  </div>
                </div>

                {/* Editorial Card Details — Zero Static Pill Clutter */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-medium text-slate-500 mb-2">
                      {project.category} · {project.service}
                    </div>
                    <h3 className="font-heading text-xl font-bold text-[#0B1F3A] group-hover:text-[#16345C] leading-snug mb-2">
                      {project.name}
                    </h3>
                    {project.description && (
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                        {project.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                        Client
                      </span>
                      <span className="text-xs font-semibold text-[#0B1F3A] truncate block">
                        {project.client}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] group-hover:text-[#B87308] shrink-0 transition-colors">
                      <span>Case brief</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
