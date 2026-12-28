import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { SEED_CLIENTS } from '../../data/seedData';
import { ClientLogoMark } from '../common/ClientLogoMark';
import { ArrowRight, MapPin } from 'lucide-react';

export const ClientsPage: React.FC = () => {
  const { setIsQuoteModalOpen, clientsContent } = useApp();
  const [activeSector, setActiveSector] = useState<string>('ALL');

  const allClients = (
    clientsContent && clientsContent.length > 0 ? clientsContent : SEED_CLIENTS
  ).filter((c) => c.enabled !== false);

  const sectors = useMemo(() => {
    const unique = Array.from(new Set(allClients.map((c) => c.sector).filter(Boolean)));
    return [
      { id: 'ALL', label: `All Sectors (${allClients.length})` },
      ...unique.map((s) => ({
        id: s,
        label: `${s} (${allClients.filter((c) => c.sector === s).length})`,
      })),
    ];
  }, [allClients]);

  const filteredClients =
    activeSector === 'ALL'
      ? allClients
      : allClients.filter((c) => c.sector === activeSector);

  return (
    <div className="bg-white min-h-screen">
      {/* Page Header */}
      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5A623] mb-3">
            <span className="w-6 h-[2px] bg-[#F5A623]" />
            <span>Institutional Partnerships</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight max-w-3xl">
            Our Clients &amp; Patrons Across the Gulf
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
            Our objective is to earn and establish the trust and goodwill of every patron through transparent commercial governance and dependable engineering delivery.
          </p>
        </div>
      </section>

      {/* Sector Filter Bar */}
      <section className="bg-white border-b border-slate-200 sticky top-[76px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {sectors.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSector(sec.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeSector === sec.id
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-200/70'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Client Directory Grid */}
      <section className="py-14 lg:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                className="group bg-white border border-slate-200/90 hover:border-[#0B1F3A]/35 rounded-xl p-6 transition-all duration-200 hover:shadow-md flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <ClientLogoMark client={client} variant="card" />
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 shrink-0">
                      <MapPin className="w-3.5 h-3.5 text-[#F5A623]" />
                      {client.country || 'UAE'}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-heading text-base font-bold text-[#0B1F3A] leading-snug">
                      {client.name}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">{client.sector}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Completed Commissions</span>
                  <span className="font-heading font-bold text-[#0B1F3A] tabular-nums">
                    {client.projectsCount || 1} {client.projectsCount === 1 ? 'Project' : 'Projects'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Partner CTA */}
          <div className="mt-14 bg-[#0B1F3A] rounded-2xl p-8 sm:p-10 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="font-heading text-2xl font-bold text-white">
                Partner With TC Consultancy on Your Next Development
              </h3>
              <p className="text-sm text-slate-300 mt-1.5 max-w-xl">
                Request our pre-qualification dossier, ISO 9001:2015 certification package, and chartered director CVs for your tender vendor list.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsQuoteModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-[#F5A623] hover:bg-[#E09212] text-[#0B1F3A] font-bold text-sm px-6 py-3.5 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              <span>Request Pre-Qualification</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
