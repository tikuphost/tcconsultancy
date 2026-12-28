import React from 'react';
import { useApp } from '../../context/AppContext';
import { SEED_CLIENTS } from '../../data/seedData';
import { ClientLogoMark } from '../common/ClientLogoMark';
import { ArrowRight } from 'lucide-react';
import { RichHomepageSection } from '../../types';

interface ClientsSectionProps {
  sectionConfig?: RichHomepageSection;
}

export const ClientsSection: React.FC<ClientsSectionProps> = ({ sectionConfig }) => {
  const { setPage, clientsContent } = useApp();
  const displayClients = (
    clientsContent && clientsContent.length > 0 ? clientsContent : SEED_CLIENTS
  ).filter((c) => c.enabled !== false);

  return (
    <section className="py-20 lg:py-24 bg-[#F8FAFC] border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#B87308] mb-3">
              <span className="w-6 h-[2px] bg-[#F5A623]" />
              <span>{sectionConfig?.badgeText || 'Institutional Patrons'}</span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              {sectionConfig?.title || 'Trusted by Ministries, Authorities & Leading Developers'}
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 mt-3 leading-relaxed">
              {sectionConfig?.subtitle ||
                'Long-standing advisory partnerships with ruling offices, federal ministries, utility authorities, and blue-chip developers across the Gulf.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPage('clients')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3A] hover:text-[#B87308] transition-colors shrink-0 cursor-pointer"
          >
            <span>View full client directory ({displayClients.length})</span>
            <ArrowRight className="w-4 h-4 text-[#F5A623]" />
          </button>
        </div>

        {/* Clean Architectural Client Logo Wall */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {displayClients.slice(0, 12).map((client) => (
            <button
              key={client.id}
              type="button"
              onClick={() => setPage('clients')}
              className="group bg-white hover:bg-white border border-slate-200/90 hover:border-[#0B1F3A]/35 rounded-xl px-5 py-4 transition-all duration-200 hover:shadow-md flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <ClientLogoMark client={client} variant="strip" className="flex-1 min-w-0" />
              <span className="text-[11px] font-medium text-slate-400 group-hover:text-[#0B1F3A] shrink-0 transition-colors">
                {client.country || 'UAE'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
