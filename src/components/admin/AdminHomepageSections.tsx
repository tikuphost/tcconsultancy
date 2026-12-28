import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { mediaApi } from '../../services/api';
import { RichHomepageSection } from '../../types';
import { LOCAL_MEDIA, resolveArchitecturalImage } from '../../utils/mediaAssets';
import {
  Save,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Upload,
  CheckCircle2,
  RotateCcw,
  Image as ImageIcon,
} from 'lucide-react';

const FRIENDLY_SECTION_NAMES: Record<string, { name: string; help: string }> = {
  hero: {
    name: 'Hero Banner & Slides',
    help: 'Top hero slideshow including the Sharjah Excellence Award banner and primary call-to-action.',
  },
  expertise: {
    name: 'Comprehensive Engineering Capabilities',
    help: 'The 6 engineering service cards shown directly below the Hero Banner.',
  },
  metrics: {
    name: 'Measurable Track Record (Metrics)',
    help: 'The dark navy band highlighting years of experience, projects delivered, and AED value.',
  },
  clients: {
    name: 'Trusted by Ministries & Operators (Clients)',
    help: 'Government authorities, ministries, and institutional client logos displayed on Home.',
  },
  map: {
    name: 'Regional Footprint Across the Arabian Gulf',
    help: 'Interactive Arabian Gulf map with location pin indicators across UAE, Kuwait, Qatar, and Bahrain.',
  },
  portfolio: {
    name: 'Signature Assignments & Landmarks (Projects)',
    help: 'Your highlighted featured projects with photography and AED values.',
  },
  iso: {
    name: 'Accredited Quality Management Systems (ISO)',
    help: 'Displays your ISO 9001:2015, RICS, FIDIC, and AACEI governance standards.',
  },
  cta: {
    name: 'Request Technical Proposal Banner (CTA)',
    help: 'Direct banner inviting visitors to submit an RFQ or call Sharjah HQ.',
  },
  faqs: {
    name: 'Frequently Asked Technical Questions (FAQs)',
    help: 'Expandable technical questions about FIDIC contracts, fees, and approvals.',
  },
  contact: {
    name: 'Sharjah HQ & Contact Section',
    help: 'Shows your Sharjah HQ, India office, WhatsApp desk, social channels, and direct inquiry form.',
  },
};

const BUILTIN_HERO_PHOTOS = [
  { label: 'Sharjah Excellence Award 2024', url: LOCAL_MEDIA.heroSharjahAward },
  { label: 'Dubai Marina Skyline', url: LOCAL_MEDIA.heroDubai },
  { label: 'Energy & Utility Grid', url: LOCAL_MEDIA.heroCleanEnergy },
  { label: 'Waterfront Cultural Museum', url: LOCAL_MEDIA.projectCulturalMuseum },
  { label: 'Supertall Marina Tower', url: LOCAL_MEDIA.projectMarinaTower },
  { label: 'Gulf University Campus', url: LOCAL_MEDIA.projectUniversityCampus },
];

export const AdminHomepageSections: React.FC = () => {
  const { homepageSections, saveHomepageSections, showToast } = useApp();
  const [sections, setSections] = useState<RichHomepageSection[]>(homepageSections);
  const [selectedId, setSelectedId] = useState<string>(homepageSections[0]?.id || 'hero');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!hasUnsavedChanges && homepageSections.length > 0) {
      setSections(homepageSections);
    }
  }, [homepageSections, hasUnsavedChanges]);

  const activeSection = sections.find((s) => s.id === selectedId) || sections[0];
  const activeMeta = activeSection
    ? FRIENDLY_SECTION_NAMES[activeSection.id] || {
        name: activeSection.label || 'Page Section',
        help: 'Edit the heading and description shown in this homepage block.',
      }
    : null;

  const updateField = (field: keyof RichHomepageSection, value: any) => {
    if (!activeSection) return;
    setSections((prev) =>
      prev.map((sec) => (sec.id === activeSection.id ? { ...sec, [field]: value } : sec))
    );
    setHasUnsavedChanges(true);
  };

  const toggleVisibility = (id: string) => {
    setSections((prev) =>
      prev.map((sec) => (sec.id === id ? { ...sec, enabled: sec.enabled === false ? true : false } : sec))
    );
    setHasUnsavedChanges(true);
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    setSections(copy);
    setHasUnsavedChanges(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const res = await mediaApi.upload(file);
      if (res.success && res.url) {
        updateField('imageUrl', res.url);
        showToast('Banner photo uploaded. Click "Save & Publish" to make it live.', 'success');
      } else {
        showToast(res.error || 'Could not upload photo. Please try a JPG or PNG image.', 'error');
      }
    } catch {
      showToast('Could not upload photo. Please try again.', 'error');
    } finally {
      setIsUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const ok = await saveHomepageSections(sections);
      if (ok) {
        setHasUnsavedChanges(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    setSections(homepageSections);
    setHasUnsavedChanges(false);
    showToast('Reverted to last published version.', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
            Homepage &amp; Hero Banner Editor
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any section on the left to edit its text or photo, reorder blocks, or hide sections temporarily.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {hasUnsavedChanges ? (
            <>
              <button
                type="button"
                onClick={handleDiscard}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Undo Changes</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1F3A] hover:bg-[#16345C] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4 text-[#F5A623]" />
                <span>{isSaving ? 'Publishing...' : 'Save & Publish'}</span>
              </button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              <span>All changes are live</span>
            </span>
          )}
        </div>
      </div>

      {/* Two-Column Visual Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Ordered Section List */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-[#0B1F3A]">
              Homepage Sections ({sections.length})
            </span>
            <span className="text-[11px] text-slate-400">Top to bottom order</span>
          </div>

          <div className="divide-y divide-slate-100">
            {sections.map((sec, idx) => {
              const friendly = FRIENDLY_SECTION_NAMES[sec.id]?.name || sec.label;
              const isSelected = activeSection?.id === sec.id;
              const isEnabled = sec.enabled !== false;

              return (
                <div
                  key={sec.id}
                  onClick={() => setSelectedId(sec.id)}
                  className={`px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#0B1F3A]/5' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#0B1F3A] text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-semibold truncate ${
                          isEnabled ? 'text-[#0B1F3A]' : 'text-slate-400 line-through'
                        }`}
                      >
                        {friendly}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {isEnabled ? 'Visible on website' : 'Hidden from visitors'}
                      </div>
                    </div>
                  </div>

                  {/* Simple Reorder & Visibility Controls */}
                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      title="Move up"
                      aria-label={`Move ${friendly} up`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-[#0B1F3A] hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      title="Move down"
                      aria-label={`Move ${friendly} down`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-[#0B1F3A] hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleVisibility(sec.id)}
                      title={isEnabled ? 'Hide this section' : 'Show this section'}
                      aria-label={isEnabled ? `Hide ${friendly}` : `Show ${friendly}`}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        isEnabled
                          ? 'text-emerald-700 hover:bg-emerald-50'
                          : 'text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      {isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Clean Form for Selected Section */}
        {activeSection && activeMeta && (
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-heading text-base font-bold text-[#0B1F3A]">
                  Editing: {activeMeta.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{activeMeta.help}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleVisibility(activeSection.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                  activeSection.enabled !== false
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                {activeSection.enabled !== false ? 'Visible' : 'Hidden'}
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Small Label Above Title
                </label>
                <input
                  type="text"
                  value={activeSection.badgeText || ''}
                  onChange={(e) => updateField('badgeText', e.target.value)}
                  placeholder="e.g. Engineering Excellence Since 2017"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Main Headline
                </label>
                <input
                  type="text"
                  value={activeSection.title || ''}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Enter section headline..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Short Description
                </label>
                <textarea
                  rows={3}
                  value={activeSection.subtitle || ''}
                  onChange={(e) => updateField('subtitle', e.target.value)}
                  placeholder="Write a clear 1–2 sentence description..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A] resize-none"
                />
              </div>

              {(activeSection.id === 'hero' || activeSection.id === 'cta') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Primary Button Label
                    </label>
                    <input
                      type="text"
                      value={activeSection.ctaText || ''}
                      onChange={(e) => updateField('ctaText', e.target.value)}
                      placeholder="e.g. Explore Our Services"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      When Clicked, Open
                    </label>
                    <select
                      value={(activeSection.ctaLink || 'services').replace(/^\//, '')}
                      onChange={(e) => updateField('ctaLink', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] bg-white focus:outline-none focus:border-[#0B1F3A]"
                    >
                      <option value="services">Services Page</option>
                      <option value="projects">Projects Portfolio</option>
                      <option value="quote">Get a Quote Popup</option>
                      <option value="about">About Us Page</option>
                      <option value="clients">Clients Page</option>
                      <option value="contact">Contact Page</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Hero Background Photo Picker */}
              {activeSection.id === 'hero' && (
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-[#B87308]" />
                      <span>Hero Banner Photo</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#0B1F3A] cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploading ? 'Uploading...' : 'Upload From Computer'}</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </div>

                  {/* Live Preview */}
                  <div className="relative rounded-xl overflow-hidden aspect-[16/7] bg-[#0B1F3A] border border-slate-200">
                    <img
                      src={resolveArchitecturalImage(activeSection.imageUrl, 'hero dubai skyline', 0)}
                      alt="Hero banner preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#071528]/80 via-[#0B1F3A]/40 to-transparent flex items-end p-4">
                      <div className="text-white max-w-md">
                        <div className="text-[10px] uppercase tracking-wider text-[#F5A623] font-semibold">
                          Live Preview
                        </div>
                        <div className="font-heading text-sm font-bold truncate">
                          {activeSection.title}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 1-Click Built-In Photo Gallery */}
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 mb-2">
                      Or choose a ready-to-use architectural photo:
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {BUILTIN_HERO_PHOTOS.map((photo) => {
                        const isPicked =
                          resolveArchitecturalImage(activeSection.imageUrl, 'hero dubai', 0) ===
                          photo.url;
                        return (
                          <button
                            key={photo.url}
                            type="button"
                            onClick={() => updateField('imageUrl', photo.url)}
                            title={photo.label}
                            className={`rounded-lg overflow-hidden aspect-[4/3] border-2 transition-all cursor-pointer ${
                              isPicked
                                ? 'border-[#F5A623] ring-2 ring-[#F5A623]/30'
                                : 'border-transparent hover:border-slate-300'
                            }`}
                          >
                            <img
                              src={photo.url}
                              alt={photo.label}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {hasUnsavedChanges && (
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1F3A] hover:bg-[#16345C] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4 text-[#F5A623]" />
                  <span>{isSaving ? 'Publishing...' : 'Save & Publish Changes'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
