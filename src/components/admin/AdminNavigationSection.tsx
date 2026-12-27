import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import {
  Menu,
  Save,
  Plus,
  Trash2,
  CheckCircle,
  RefreshCw,
  MoveUp,
  MoveDown,
  Eye,
  EyeOff,
  Globe,
  Link as LinkIcon
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  path: string;
  page: string;
  isExternal: boolean;
  isVisible: boolean;
  order: number;
}

const DEFAULT_NAV: NavItem[] = [
  { id: 'nav-home', label: 'Home', path: '/', page: 'home', isExternal: false, isVisible: true, order: 1 },
  { id: 'nav-about', label: 'About Us', path: '/about', page: 'about', isExternal: false, isVisible: true, order: 2 },
  { id: 'nav-services', label: 'Services', path: '/services', page: 'services', isExternal: false, isVisible: true, order: 3 },
  { id: 'nav-projects', label: 'Projects', path: '/projects', page: 'projects', isExternal: false, isVisible: true, order: 4 },
  { id: 'nav-clients', label: 'Clients', path: '/clients', page: 'clients', isExternal: false, isVisible: true, order: 5 },
  { id: 'nav-careers', label: 'Careers', path: '/careers', page: 'careers', isExternal: false, isVisible: true, order: 6 },
  { id: 'nav-blog', label: 'Bulletin', path: '/blog', page: 'blog', isExternal: false, isVisible: true, order: 7 },
  { id: 'nav-contact', label: 'Contact', path: '/contact', page: 'contact', isExternal: false, isVisible: true, order: 8 }
];

export const AdminNavigationSection: React.FC = () => {
  const { showToast } = useApp();
  const [navItems, setNavItems] = useState<NavItem[]>(DEFAULT_NAV);
  const [footerBlurb, setFooterBlurb] = useState('TC Consultancy (Group of Companies) is a comprehensive engineering consulting firm established in 1999 at Sharjah Airport International Free Zone (SAIF Zone), UAE. Specializing in Cost Advice, Quantity Surveying, Pre-Design Feasibility, and FIDIC Contract Governance.');
  const [footerCopyright, setFooterCopyright] = useState('© 2026 TC Consultancy FZC. All rights reserved. Registered in Sharjah Airport International Free Zone, UAE.');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await contentApi.getNavigationConfig();
        if (res) {
          if (res.navigation_config && Array.isArray(res.navigation_config)) {
            setNavItems(res.navigation_config);
          }
          if (res.footer_config) {
            if (res.footer_config.blurb) setFooterBlurb(res.footer_config.blurb);
            if (res.footer_config.copyright) setFooterCopyright(res.footer_config.copyright);
          }
        }
      } catch {
        // Fallback
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const ok = await contentApi.saveNavigationConfig({
        navigation: navItems,
        footer: {
          blurb: footerBlurb,
          copyright: footerCopyright
        }
      });
      if (ok) {
        showToast('Navigation & Footer saved to MySQL', 'success');
      } else {
        showToast('Saved to local session', 'info');
      }
    } catch {
      showToast('Error saving navigation', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleVisible = (id: string) => {
    setNavItems(navItems.map((n) => (n.id === id ? { ...n, isVisible: !n.isVisible } : n)));
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= navItems.length) return;
    const items = [...navItems];
    const [moved] = items.splice(index, 1);
    items.splice(targetIdx, 0, moved);
    setNavItems(items.map((item, idx) => ({ ...item, order: idx + 1 })));
  };

  const handleAddNavItem = () => {
    const newI: NavItem = {
      id: 'nav-' + Date.now(),
      label: 'New Link',
      path: '/new-link',
      page: 'home',
      isExternal: false,
      isVisible: true,
      order: navItems.length + 1
    };
    setNavItems([...navItems, newI]);
  };

  const handleDeleteNavItem = (id: string) => {
    setNavItems(navItems.filter((n) => n.id !== id));
    showToast('Nav item removed', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] uppercase tracking-wider font-mono mb-1">
            <Menu className="w-3.5 h-3.5" />
            <span>GLOBAL ARCHITECTURE</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            Navigation Menus & Footer Configuration
          </h1>
          <p className="text-xs text-[#5A6678]">
            Configure primary desktop/mobile navigation menu order and corporate footer governance blurbs.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2.5 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Navigation</span>
        </button>
      </div>

      {/* Header Navigation Menu */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#E3E6EB] shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase font-mono tracking-wider">
            Primary Header Menu Items ({navItems.length})
          </h2>
          <button
            onClick={handleAddNavItem}
            className="px-3 py-1.5 rounded-lg bg-[#0B1F3A] hover:bg-[#122B4E] text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#F5A623]" />
            <span>Add Menu Item</span>
          </button>
        </div>

        <div className="divide-y divide-[#E3E6EB]">
          {navItems.map((item, idx) => (
            <div
              key={item.id}
              className={`py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !item.isVisible ? 'opacity-40' : ''
              }`}
            >
              <div className="flex items-center gap-3 flex-1">
                <span className="w-6 h-6 rounded bg-slate-100 text-slate-700 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const updated = navItems.map((n) =>
                        n.id === item.id ? { ...n, label: e.target.value } : n
                      );
                      setNavItems(updated);
                    }}
                    placeholder="Label"
                    className="px-2.5 py-1 text-xs font-bold rounded border border-[#E3E6EB]"
                  />
                  <input
                    type="text"
                    value={item.path}
                    onChange={(e) => {
                      const updated = navItems.map((n) =>
                        n.id === item.id ? { ...n, path: e.target.value } : n
                      );
                      setNavItems(updated);
                    }}
                    placeholder="/route"
                    className="px-2.5 py-1 text-xs font-mono rounded border border-[#E3E6EB]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <div className="inline-flex rounded border border-[#E3E6EB] bg-white overflow-hidden">
                  <button
                    onClick={() => handleMove(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    title="Move Up"
                  >
                    <MoveUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleMove(idx, 'down')}
                    disabled={idx === navItems.length - 1}
                    className="p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    title="Move Down"
                  >
                    <MoveDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => handleToggleVisible(item.id)}
                  className={`p-1.5 rounded text-xs font-bold ${
                    item.isVisible ? 'text-slate-500 hover:bg-slate-100' : 'text-emerald-700 bg-emerald-50'
                  }`}
                  title={item.isVisible ? 'Hide from Navbar' : 'Show in Navbar'}
                >
                  {item.isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => handleDeleteNavItem(item.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50"
                  title="Remove"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Settings */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#E3E6EB] shadow-xs space-y-4">
        <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase font-mono tracking-wider border-b border-slate-100 pb-2">
          Footer Corporate Text & Accreditation Blurb
        </h2>

        <div>
          <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
            Company Blurb (Column 1)
          </label>
          <textarea
            rows={3}
            value={footerBlurb}
            onChange={(e) => setFooterBlurb(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
            Copyright Line
          </label>
          <input
            type="text"
            value={footerCopyright}
            onChange={(e) => setFooterCopyright(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
          />
        </div>
      </div>
    </div>
  );
};
