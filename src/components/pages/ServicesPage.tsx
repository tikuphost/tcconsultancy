import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { SERVICE_PILLARS } from '../../data/seedData';
import {
  Building2,
  Compass,
  Calculator,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Wrench,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  Building2: <Building2 className="w-5 h-5" />,
  Compass: <Compass className="w-5 h-5" />,
  Calculator: <Calculator className="w-5 h-5" />,
  ShoppingBag: <ShoppingBag className="w-5 h-5" />,
  Zap: <Zap className="w-5 h-5" />,
  ShieldCheck: <ShieldCheck className="w-5 h-5" />,
  Wrench: <Wrench className="w-5 h-5" />,
};

export const ServicesPage: React.FC = () => {
  const { selectedServiceSlug, setSelectedServiceSlug, setIsQuoteModalOpen, servicesContent } =
    useApp();

  const serviceList = (
    Array.isArray(servicesContent) && servicesContent.length > 0
      ? servicesContent
      : SERVICE_PILLARS
  ).filter((s) => s.enabled !== false);

  const [activeId, setActiveId] = useState<string>(serviceList[0]?.id || 'design');

  useEffect(() => {
    if (selectedServiceSlug) {
      const matched = serviceList.find(
        (s) => s.slug === selectedServiceSlug || s.id === selectedServiceSlug
      );
      if (matched) setActiveId(matched.id);
      setSelectedServiceSlug(null);
    }
  }, [selectedServiceSlug, serviceList, setSelectedServiceSlug]);

  const activeService = serviceList.find((s) => s.id === activeId) || serviceList[0];
  const safeStages = Array.isArray(activeService?.stages) ? activeService.stages : [];

  return (
    <div className="bg-white min-h-screen">
      {/* Page Header */}
      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5A623] mb-3">
            <span className="w-6 h-[2px] bg-[#F5A623]" />
            <span>Engineering &amp; Cost Disciplines</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight max-w-3xl">
            End-to-End Consultancy Across Every Project Stage
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
            Structured methodologies spanning pre-design feasibility, statutory municipal approvals, RICS bills of quantities, and post-contract site governance.
          </p>
        </div>
      </section>

      {/* Discipline Selector Tabs */}
      <section className="bg-white border-b border-slate-200 sticky top-[76px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {serviceList.map((service) => {
              const isActive = service.id === activeService?.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setActiveId(service.id)}
                  className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0B1F3A] text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-200/70'
                  }`}
                >
                  <span className={isActive ? 'text-[#F5A623]' : 'text-slate-500'}>
                    {iconMap[service.iconName] || <Building2 className="w-4 h-4" />}
                  </span>
                  <span>{service.title.split('—')[0].trim()}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Discipline Breakdown */}
      {activeService && (
        <section className="py-14 lg:py-20 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Overview Banner */}
            <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B87308]">
                  <span>ISO 9001:2015 · RICS &amp; FIDIC Compliant</span>
                </div>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                  {activeService.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {activeService.shortDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsQuoteModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 bg-[#0B1F3A] hover:bg-[#16345C] text-white text-sm font-semibold px-6 py-3.5 rounded-lg transition-colors shrink-0 cursor-pointer"
              >
                <span>Request Fee Proposal</span>
                <ArrowRight className="w-4 h-4 text-[#F5A623]" />
              </button>
            </div>

            {/* Stage-by-Stage Delivery Timeline */}
            <div className="space-y-6">
              <h3 className="font-heading text-xl font-bold text-[#0B1F3A]">
                Structured Delivery Stages ({safeStages.length})
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {safeStages.map((stage, idx) => {
                  const stagePoints = Array.isArray(stage?.points) ? stage.points : [];
                  return (
                    <div
                      key={`${stage?.title || 'stage'}-${idx}`}
                      className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-[#B87308]">
                            PHASE 0{idx + 1}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            {stagePoints.length} Deliverables
                          </span>
                        </div>
                        <h4 className="font-heading text-lg font-bold text-[#0B1F3A]">
                          {stage?.title || `Stage ${idx + 1}`}
                        </h4>
                        {stage?.description && (
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {stage.description}
                          </p>
                        )}
                      </div>

                      {stagePoints.length > 0 && (
                        <ul className="space-y-2.5 pt-4 border-t border-slate-100">
                          {stagePoints.map((pt, pIdx) => (
                            <li
                              key={pIdx}
                              className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#F5A623] shrink-0 mt-0.5" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
