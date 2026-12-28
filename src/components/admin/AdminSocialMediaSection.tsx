import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { SocialLinkItem, SocialPlatform } from '../../types';
import { sanitizeExternalUrl } from '../../utils/mediaAssets';
import {
  Share2,
  Plus,
  Save,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';

const PLATFORM_META: Record<
  SocialPlatform,
  { name: string; placeholder: string; badgeBg: string }
> = {
  linkedin: {
    name: 'LinkedIn',
    placeholder: 'https://www.linkedin.com/company/tc-consultancy',
    badgeBg: 'bg-[#0A66C2] text-white',
  },
  whatsapp: {
    name: 'WhatsApp',
    placeholder: 'https://wa.me/918105233700',
    badgeBg: 'bg-[#25D366] text-white',
  },
  instagram: {
    name: 'Instagram',
    placeholder: 'https://www.instagram.com/tcconsultancy',
    badgeBg: 'bg-[#E4405F] text-white',
  },
  facebook: {
    name: 'Facebook',
    placeholder: 'https://www.facebook.com/tcconsultancy',
    badgeBg: 'bg-[#1877F2] text-white',
  },
  twitter: {
    name: 'X (Twitter)',
    placeholder: 'https://x.com/tcconsultancy',
    badgeBg: 'bg-slate-900 text-white',
  },
  youtube: {
    name: 'YouTube',
    placeholder: 'https://www.youtube.com/@tcconsultancy',
    badgeBg: 'bg-[#FF0000] text-white',
  },
  website: {
    name: 'Website / Portal',
    placeholder: 'https://tcconsultancy.in',
    badgeBg: 'bg-[#0B1F3A] text-white',
  },
};

export const AdminSocialMediaSection: React.FC = () => {
  const { socialLinks, saveSocialLinks, showToast } = useApp();
  const [links, setLinks] = useState<SocialLinkItem[]>(socialLinks);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!hasChanges) {
      setLinks(socialLinks);
    }
  }, [socialLinks, hasChanges]);

  const updateLink = (id: string, patch: Partial<SocialLinkItem>) => {
    setLinks((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    setHasChanges(true);
  };

  const handleAddPlatform = () => {
    const newItem: SocialLinkItem = {
      id: `social-${Date.now()}`,
      platform: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com',
      enabled: true,
      showInFooter: true,
      showInContact: false,
    };
    setLinks((prev) => [...prev, newItem]);
    setHasChanges(true);
    showToast('Added new social media link. Enter the URL and click Save & Publish.', 'info');
  };

  const handleRemove = (id: string) => {
    setLinks((prev) => prev.filter((item) => item.id !== id));
    setHasChanges(true);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= links.length) return;
    const next = [...links];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setLinks(next);
    setHasChanges(true);
  };

  const handleSave = async () => {
    for (const item of links) {
      if (item.url.trim() && !sanitizeExternalUrl(item.url)) {
        showToast(
          `Invalid URL for "${item.label || item.platform}". Links must start with https:// or http://`,
          'warning'
        );
        return;
      }
    }

    setIsSaving(true);
    try {
      const ok = await saveSocialLinks(links);
      if (ok) {
        setHasChanges(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    setLinks(socialLinks);
    setHasChanges(false);
    showToast('Reverted unsaved social media link changes.', 'info');
  };

  const enabledCount = links.filter((l) => l.enabled !== false).length;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B87308] uppercase tracking-wider mb-1">
            <Share2 className="w-3.5 h-3.5" />
            <span>Website Channels</span>
          </div>
          <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
            Social Media Links ({enabledCount} active / {links.length} total)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage social media icons and URLs shown in the Footer, Contact section, and Floating WhatsApp button. Toggle any icon on or off anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleAddPlatform}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#0B1F3A] text-xs font-semibold text-[#0B1F3A] transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#F5A623]" />
            <span>Add Social Link</span>
          </button>

          {hasChanges ? (
            <>
              <button
                type="button"
                onClick={handleDiscard}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1F3A] hover:bg-[#16345C] text-white text-xs font-semibold transition cursor-pointer disabled:opacity-60"
              >
                {isSaving ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-[#F5A623]" />
                ) : (
                  <Save className="w-4 h-4 text-[#F5A623]" />
                )}
                <span>{isSaving ? 'Publishing...' : 'Save & Publish'}</span>
              </button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              <span>All links are live</span>
            </span>
          )}
        </div>
      </div>

      {/* Social Links Editor List */}
      <div className="space-y-3">
        {links.map((item, idx) => {
          const meta = PLATFORM_META[item.platform] || PLATFORM_META.website;
          const isEnabled = item.enabled !== false;
          const safeHref = sanitizeExternalUrl(item.url);

          return (
            <div
              key={item.id}
              className={`bg-white border rounded-xl p-4 sm:p-5 transition ${
                isEnabled ? 'border-slate-200' : 'border-slate-200/70 opacity-70 bg-slate-50/70'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Platform Selector & Status */}
                <div className="flex items-center gap-3 lg:w-52 shrink-0">
                  <span
                    className={`w-9 h-9 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 uppercase ${meta.badgeBg}`}
                  >
                    {item.platform.slice(0, 2)}
                  </span>

                  <div className="flex-1 min-w-0">
                    <select
                      value={item.platform}
                      onChange={(e) => {
                        const nextPlatform = e.target.value as SocialPlatform;
                        updateLink(item.id, {
                          platform: nextPlatform,
                          label: PLATFORM_META[nextPlatform]?.name || item.label,
                        });
                      }}
                      className="w-full px-2.5 py-1.5 text-xs font-bold text-[#0B1F3A] bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    >
                      {(Object.keys(PLATFORM_META) as SocialPlatform[]).map((key) => (
                        <option key={key} value={key}>
                          {PLATFORM_META[key].name}
                        </option>
                      ))}
                    </select>
                    <div className="text-[11px] mt-1 font-medium text-slate-500">
                      {isEnabled ? 'Visible on website' : 'Hidden from website'}
                    </div>
                  </div>
                </div>

                {/* Label & URL Inputs */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Display Label
                    </label>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateLink(item.id, { label: e.target.value })}
                      placeholder={meta.name}
                      className="w-full px-3 py-2 text-xs font-medium text-[#0B1F3A] bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                    />
                  </div>

                  <div className="sm:col-span-8">
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Profile / Destination URL (https://...)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={item.url}
                        onChange={(e) => updateLink(item.id, { url: e.target.value })}
                        placeholder={meta.placeholder}
                        className="flex-1 px-3 py-2 text-xs text-[#0B1F3A] bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#0B1F3A]"
                      />
                      {safeHref && (
                        <a
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Test link in new tab"
                          className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-50 shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Controls: Reorder, Enable/Disable, Delete */}
                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    title="Move up"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#0B1F3A] hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === links.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    title="Move down"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#0B1F3A] hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateLink(item.id, { enabled: !isEnabled })}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      isEnabled
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{isEnabled ? 'Enabled' : 'Disabled'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    title="Delete link"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Placement Checkboxes */}
              <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-5 text-xs text-slate-600">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.showInFooter !== false}
                    onChange={(e) => updateLink(item.id, { showInFooter: e.target.checked })}
                    className="rounded accent-[#0B1F3A]"
                  />
                  <span>Show icon in Website Footer</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(item.showInContact)}
                    onChange={(e) => updateLink(item.id, { showInContact: e.target.checked })}
                    className="rounded accent-[#0B1F3A]"
                  />
                  <span>Show in Contact Section</span>
                </label>

                {item.platform === 'whatsapp' && (
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.showFloating !== false}
                      onChange={(e) => updateLink(item.id, { showFloating: e.target.checked })}
                      className="rounded accent-[#0B1F3A]"
                    />
                    <span>Show Floating WhatsApp Button</span>
                  </label>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
