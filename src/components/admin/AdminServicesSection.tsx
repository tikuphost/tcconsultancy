import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import { SERVICE_PILLARS } from '../../data/seedData';
import { ServiceDetail } from '../../types';
import {
  Compass,
  Save,
  Plus,
  Trash2,
  Edit2,
  CheckCircle,
  Building2,
  Calculator,
  RefreshCw,
  Layers,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Eye,
  EyeOff
} from 'lucide-react';

export const AdminServicesSection: React.FC = () => {
  const { showToast, servicesContent, saveServicesContent } = useApp();
  const [isSaving, setIsSaving] = useState(false);
  const [services, setServices] = useState<ServiceDetail[]>(
    servicesContent && servicesContent.length > 0 ? servicesContent : SERVICE_PILLARS
  );
  const [activeServiceId, setActiveServiceId] = useState<string>(
    (servicesContent && servicesContent[0]?.id) || SERVICE_PILLARS[0]?.id || 'design'
  );
  const [expandedStageIndex, setExpandedStageIndex] = useState<number | null>(0);

  useEffect(() => {
    if (servicesContent && servicesContent.length > 0) {
      setServices(servicesContent);
    }
  }, [servicesContent]);

  const currentService = services.find((s) => s.id === activeServiceId) || services[0];

  const handleUpdateCurrentService = (field: keyof ServiceDetail, val: any) => {
    setServices((prev) =>
      prev.map((s) => (s.id === activeServiceId ? { ...s, [field]: val } : s))
    );
  };

  const handleToggleServiceEnabled = async (id: string) => {
    const target = services.find((s) => s.id === id);
    if (!target) return;
    const nextEnabled = target.enabled === false;
    const updated = services.map((s) => (s.id === id ? { ...s, enabled: nextEnabled } : s));
    setServices(updated);
    const ok = await saveServicesContent(updated);
    showToast(
      ok
        ? `"${target.title}" is now ${nextEnabled ? 'enabled' : 'disabled'} on the live website.`
        : `Updated "${target.title}" visibility.`,
      'info'
    );
  };

  const handleUpdateStage = (stageIdx: number, field: string, val: any) => {
    if (!currentService) return;
    const stages = [...(currentService.stages || [])];
    stages[stageIdx] = {
      ...stages[stageIdx],
      [field]: val
    };
    handleUpdateCurrentService('stages', stages);
  };

  const handleAddStage = () => {
    if (!currentService) return;
    const existingStages = currentService.stages || [];
    const newStage = {
      title: `Stage ${existingStages.length + 1}: Technical Milestone`,
      description: 'Comprehensive deliverable milestone managed by senior consultants.',
      points: [
        'Initial baseline coordination and client requirements survey',
        'Verification of authority compliance and statutory submission'
      ]
    };
    handleUpdateCurrentService('stages', [...existingStages, newStage]);
    setExpandedStageIndex(existingStages.length);
    showToast('New stage workflow added', 'info');
  };

  const handleDeleteStage = (stageIdx: number) => {
    if (!currentService) return;
    const stages = (currentService.stages || []).filter((_, idx) => idx !== stageIdx);
    handleUpdateCurrentService('stages', stages);
    showToast('Stage removed', 'info');
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const ok = await saveServicesContent(services);
      if (ok) {
        showToast('Services & Stage workflows saved to MySQL & published', 'success');
      } else {
        showToast('Saved to local session', 'info');
      }
    } catch {
      showToast('Error saving services', 'error');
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
            <Compass className="w-3.5 h-3.5" />
            <span>DISCIPLINE & WORKFLOW CMS</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            Services & Multi-Stage Workflows
          </h1>
          <p className="text-xs text-[#5A6678]">
            Configure core engineering disciplines, stage descriptions, deliverable checklists, and fee estimator integration.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2.5 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Services</span>
        </button>
      </div>

      {/* Service Selector Tabs */}
      <div className="bg-white p-2 rounded-xl border border-[#E3E6EB] shadow-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          {services.map((s) => {
            const isSelected = s.id === activeServiceId;
            const isEnabled = s.enabled !== false;
            return (
              <button
                key={s.id}
                onClick={() => {
                  setActiveServiceId(s.id);
                  setExpandedStageIndex(0);
                }}
                className={`p-3 rounded-lg text-left transition flex flex-col gap-1 cursor-pointer ${
                  isSelected
                    ? 'bg-[#0B1F3A] text-white shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100 text-[#5A6678] hover:text-[#0B1F3A]'
                } ${!isEnabled ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isSelected ? 'bg-white/10 text-[#F5A623]' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {(s.stages || []).length} Stages
                  </span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    isEnabled
                      ? isSelected
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-200 text-slate-500'
                  }`}>
                    {isEnabled ? 'On' : 'Off'}
                  </span>
                </div>
                <span className="text-xs font-extrabold truncate">{s.title}</span>
                <span className="text-[10px] font-mono truncate text-slate-400">/{s.slug}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Service Editor Card */}
      {currentService && (
        <div className="bg-white rounded-xl border border-[#E3E6EB] shadow-xs p-6 space-y-6">
          <div className="border-b border-[#E3E6EB] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono text-[#F5A623] uppercase tracking-wider block font-bold">
                EDITING DISCIPLINE
              </span>
              <h2 className="text-lg font-black text-[#0B1F3A] uppercase font-heading">
                {currentService.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => handleToggleServiceEnabled(currentService.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                currentService.enabled !== false
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {currentService.enabled !== false ? (
                <>
                  <Eye className="w-4 h-4" />
                  <span>Enabled on Website</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-4 h-4" />
                  <span>Hidden from Website</span>
                </>
              )}
            </button>
          </div>

          {/* Core Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase tracking-wider mb-1 font-mono">
                Discipline Title
              </label>
              <input
                type="text"
                value={currentService.title}
                onChange={(e) => handleUpdateCurrentService('title', e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold rounded-lg border border-[#E3E6EB] focus:outline-none focus:border-[#F5A623]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase tracking-wider mb-1 font-mono">
                URL Slug
              </label>
              <input
                type="text"
                value={currentService.slug}
                onChange={(e) => handleUpdateCurrentService('slug', e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB] focus:outline-none focus:border-[#F5A623]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase tracking-wider mb-1 font-mono">
                Short Description / Scope Summary
              </label>
              <textarea
                rows={2}
                value={currentService.shortDesc}
                onChange={(e) => handleUpdateCurrentService('shortDesc', e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB] focus:outline-none focus:border-[#F5A623]"
              />
            </div>
          </div>

          {/* Stages List */}
          <div className="space-y-4 pt-4 border-t border-[#E3E6EB]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-extrabold text-[#0B1F3A] uppercase font-mono tracking-wider">
                  Stage-By-Stage Workflow Deliverables ({(currentService.stages || []).length})
                </h3>
                <p className="text-[11px] text-[#5A6678]">
                  Detailed client milestones and deliverable checklist items.
                </p>
              </div>

              <button
                onClick={handleAddStage}
                className="px-3 py-1.5 rounded-lg bg-[#0B1F3A] hover:bg-[#122B4E] text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#F5A623]" />
                <span>Add Stage</span>
              </button>
            </div>

            <div className="space-y-3">
              {(currentService.stages || []).map((stage, sIdx) => {
                const isExpanded = expandedStageIndex === sIdx;
                return (
                  <div
                    key={sIdx}
                    className="rounded-xl border border-[#E3E6EB] bg-slate-50 overflow-hidden transition"
                  >
                    {/* Header */}
                    <div
                      onClick={() => setExpandedStageIndex(isExpanded ? null : sIdx)}
                      className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-100/70"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded bg-[#0B1F3A] text-white font-mono text-xs font-bold flex items-center justify-center">
                          {sIdx + 1}
                        </span>
                        <span className="text-xs font-extrabold text-[#0B1F3A] uppercase">
                          {stage.title}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          ({stage.points?.length || 0} deliverables)
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteStage(sIdx);
                          }}
                          className="p-1 text-slate-400 hover:text-red-600 transition"
                          title="Delete Stage"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
                      </div>
                    </div>

                    {/* Body */}
                    {isExpanded && (
                      <div className="p-4 bg-white border-t border-[#E3E6EB] space-y-3">
                        <div>
                          <label className="block text-[11px] font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                            Stage Title
                          </label>
                          <input
                            type="text"
                            value={stage.title}
                            onChange={(e) => handleUpdateStage(sIdx, 'title', e.target.value)}
                            className="w-full px-3 py-1.5 text-xs rounded border border-[#E3E6EB]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                            Stage Overview Description
                          </label>
                          <textarea
                            rows={2}
                            value={stage.description}
                            onChange={(e) => handleUpdateStage(sIdx, 'description', e.target.value)}
                            className="w-full px-3 py-1.5 text-xs rounded border border-[#E3E6EB]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                            Deliverables (One per line)
                          </label>
                          <textarea
                            rows={4}
                            value={(stage.points || []).join('\n')}
                            onChange={(e) => {
                              const pts = e.target.value.split('\n').filter((p) => p.trim());
                              handleUpdateStage(sIdx, 'points', pts);
                            }}
                            placeholder="Deliverable bullet point 1..."
                            className="w-full px-3 py-1.5 text-xs rounded border border-[#E3E6EB] font-sans"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
