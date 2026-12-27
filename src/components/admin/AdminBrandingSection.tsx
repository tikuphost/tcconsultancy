import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { authApi, mediaApi, contentApi } from '../../services/api';
import {
  Building2,
  Upload,
  RotateCcw,
  CheckCircle,
  AlertTriangle,
  Lock,
  Globe,
  Sparkles,
  Shield,
  Copy,
  ExternalLink,
  Eye,
  KeyRound,
  FileImage,
  RefreshCw,
} from 'lucide-react';

export const AdminBrandingSection: React.FC = () => {
  const { branding, updateBranding, resetLogoToDefault, resetFaviconToDefault, showToast } = useApp();

  // Branding Form State
  const [siteName, setSiteName] = useState(branding.siteName || 'TC Consultancy FZC');
  const [siteTagline, setSiteTagline] = useState(branding.siteTagline || 'Engineering & Project Management');
  const [logoUrl, setLogoUrl] = useState(branding.siteLogoUrl || '');
  const [logoDarkUrl, setLogoDarkUrl] = useState(branding.siteLogoDarkUrl || '');
  const [faviconUrl, setFaviconUrl] = useState(branding.siteFaviconUrl || '');

  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingDarkLogo, setIsUploadingDarkLogo] = useState(false);
  const [isUploadingFavicon, setIsUploadingFavicon] = useState(false);
  const [isSavingBranding, setIsSavingBranding] = useState(false);

  // Slug Security State
  const [currentSlug, setCurrentSlug] = useState('tcdashboard');
  const [newSlug, setNewSlug] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [slugModalOpen, setSlugModalOpen] = useState(false);
  const [isUpdatingSlug, setIsUpdatingSlug] = useState(false);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [slugCopied, setSlugCopied] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const logoDarkInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSiteName(branding.siteName || 'TC Consultancy FZC');
    setSiteTagline(branding.siteTagline || 'Engineering & Project Management');
    setLogoUrl(branding.siteLogoUrl || '');
    setLogoDarkUrl(branding.siteLogoDarkUrl || '');
    setFaviconUrl(branding.siteFaviconUrl || '');
  }, [branding]);

  useEffect(() => {
    // Fetch current private admin slug securely from backend
    authApi.getAdminSlug().then((res) => {
      if (res.success && res.admin_slug) {
        setCurrentSlug(res.admin_slug);
        setNewSlug(res.admin_slug);
      }
    });
  }, []);

  // Handle Logo Upload (PNG, JPG, WEBP, SVG max 5MB)
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>, isDark: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('Logo file size exceeds 5MB limit', 'warning');
      return;
    }

    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      showToast('Allowed formats: PNG, JPG, WebP, SVG', 'warning');
      return;
    }

    if (isDark) {
      setIsUploadingDarkLogo(true);
    } else {
      setIsUploadingLogo(true);
    }

    try {
      const res = await mediaApi.upload(file);
      if (res.success && res.url) {
        if (isDark) {
          setLogoDarkUrl(res.url);
          await updateBranding({ siteLogoDarkUrl: res.url });
          showToast('Dark / Contrast logo updated successfully', 'success');
        } else {
          setLogoUrl(res.url);
          await updateBranding({ siteLogoUrl: res.url });
          showToast('Primary website logo updated successfully', 'success');
        }
      } else {
        showToast(res.error || 'Failed to upload logo', 'warning');
      }
    } catch {
      showToast('Network error while uploading logo', 'error');
    } finally {
      setIsUploadingLogo(false);
      setIsUploadingDarkLogo(false);
      if (e.target) e.target.value = '';
    }
  };

  // Handle Favicon Upload (.ico, .png, .svg)
  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToast('Favicon file size exceeds 2MB limit', 'warning');
      return;
    }

    const validTypes = ['image/x-icon', 'image/vnd.microsoft.icon', 'image/png', 'image/svg+xml', 'image/ico'];
    const ext = file.name.split('.').pop()?.toLowerCase();

    if (!validTypes.includes(file.type) && ext !== 'ico') {
      showToast('Allowed favicon formats: ICO, PNG, SVG', 'warning');
      return;
    }

    setIsUploadingFavicon(true);
    try {
      const res = await mediaApi.upload(file);
      if (res.success && res.url) {
        setFaviconUrl(res.url);
        await updateBranding({ siteFaviconUrl: res.url });
        showToast('Website favicon updated with cache-busting', 'success');
      } else {
        showToast(res.error || 'Failed to upload favicon', 'warning');
      }
    } catch {
      showToast('Network error while uploading favicon', 'error');
    } finally {
      setIsUploadingFavicon(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSaveTextBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingBranding(true);
    try {
      const ok = await updateBranding({
        siteName,
        siteTagline,
      });
      if (ok) {
        showToast('Site branding metadata saved', 'success');
      } else {
        showToast('Branding updated in local state', 'info');
      }
    } catch {
      showToast('Failed to save branding metadata', 'error');
    } finally {
      setIsSavingBranding(false);
    }
  };

  const handleResetLogo = async () => {
    if (confirm('Reset primary and contrast logos to the default TC Consultancy brand mark?')) {
      await resetLogoToDefault();
      setLogoUrl('');
      setLogoDarkUrl('');
      showToast('Logo reset to corporate default SVG monogram', 'info');
    }
  };

  const handleResetFavicon = async () => {
    if (confirm('Reset website favicon to the default vector icon?')) {
      await resetFaviconToDefault();
      setFaviconUrl('');
      showToast('Favicon reset to default /favicon.svg', 'info');
    }
  };

  // Handle Admin Slug Update with Strict Server Reauthentication
  const handleUpdateSlug = async (e: React.FormEvent) => {
    e.preventDefault();
    setSlugError(null);

    const clean = newSlug.trim().replace(/^\/+|\/+$/g, '');
    if (!clean) {
      setSlugError('Please enter a valid slug.');
      return;
    }

    if (!/^[a-zA-Z0-9_-]{6,64}$/.test(clean)) {
      setSlugError('Slug must be 6 to 64 characters long and contain only letters, numbers, hyphens, and underscores.');
      return;
    }

    const reserved = ['admin', 'administrator', 'company-control', 'api', 'uploads', 'assets', 'services', 'projects', 'blog', 'contact', 'about', 'careers', 'clients', 'install.php', 'index.html'];
    if (reserved.includes(clean.toLowerCase())) {
      setSlugError(`"${clean}" is a reserved system route. Please choose a private unique slug.`);
      return;
    }

    if (!passwordConfirm) {
      setSlugError('Please enter your Super Admin password to confirm this security change.');
      return;
    }

    setIsUpdatingSlug(true);
    try {
      const res = await authApi.updateAdminSlug(clean, passwordConfirm);
      if (res.success && res.admin_slug) {
        setCurrentSlug(res.admin_slug);
        setSlugModalOpen(false);
        setPasswordConfirm('');
        showToast('Admin access URL updated successfully!', 'success');

        // Update address bar without reload
        if (typeof window !== 'undefined' && window.history) {
          window.history.replaceState({}, '', `/${res.admin_slug}/`);
        }
      } else {
        setSlugError(res.error || 'Failed to update admin slug. Verify your password.');
      }
    } catch {
      setSlugError('Network error connecting to security endpoint.');
    } finally {
      setIsUpdatingSlug(false);
    }
  };

  const copyAdminUrl = () => {
    const fullUrl = `https://tcconsultancy.in/${currentSlug}/`;
    navigator.clipboard.writeText(fullUrl);
    setSlugCopied(true);
    showToast('Secret Admin URL copied to clipboard', 'success');
    setTimeout(() => setSlugCopied(false), 2500);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Top Header */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#F5A623] uppercase tracking-wider font-bold mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Visual Identity & Security Gateway</span>
          </div>
          <h2 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            Branding, Logos & Confidential Access
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Manage public website logos, dynamic cache-busted favicons, and configure your private administrative access URL.
          </p>
        </div>

        <button
          onClick={handleResetLogo}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition border border-slate-300"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All Logos to Default</span>
        </button>
      </div>

      {/* Grid: Logos & Favicon */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: Primary Logo */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <span className="text-xs font-bold text-[#0B1F3A] uppercase tracking-wider font-mono flex items-center gap-2">
                <FileImage className="w-4 h-4 text-[#F5A623]" />
                Primary Header Logo
              </span>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono font-bold">
                Max 5MB
              </span>
            </div>

            {/* Preview Box (Navbar Background Simulation) */}
            <div className="p-4 rounded-xl bg-[#0B1F3A] border border-slate-800 flex items-center justify-center min-h-[120px] mb-4 relative overflow-hidden group">
              {logoUrl ? (
                <img src={logoUrl} alt="Primary Logo" className="max-h-14 max-w-full object-contain" />
              ) : (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-[#F5A623] flex items-center justify-center text-[#0B1F3A] font-extrabold text-xl shadow-md">
                    <Building2 className="w-6 h-6 text-[#0B1F3A]" />
                  </div>
                  <div>
                    <div className="text-white font-extrabold tracking-wider text-sm font-heading leading-tight">
                      {branding.siteName || 'TC CONSULTANCY'}
                    </div>
                    <div className="text-[#F5A623] text-[9px] font-bold tracking-widest uppercase">
                      {branding.siteTagline || 'ENGINEERING & PROJECT MANAGEMENT'}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Displayed in the sticky navigation bar across desktop and mobile. Supports transparent PNG, WebP, JPG, or clean SVG.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <input
              type="file"
              ref={logoInputRef}
              onChange={(e) => handleLogoUpload(e, false)}
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
            />
            <button
              onClick={() => logoInputRef.current?.click()}
              disabled={isUploadingLogo}
              className="w-full py-2.5 bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-bold text-xs uppercase tracking-wider rounded-lg transition shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isUploadingLogo ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{logoUrl ? 'Replace Primary Logo' : 'Upload Primary Logo'}</span>
            </button>

            {logoUrl && (
              <button
                onClick={handleResetLogo}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Monogram</span>
              </button>
            )}
          </div>
        </div>

        {/* Card 2: Contrast / Dark Mode Logo */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <span className="text-xs font-bold text-[#0B1F3A] uppercase tracking-wider font-mono flex items-center gap-2">
                <FileImage className="w-4 h-4 text-slate-500" />
                Footer & Contrast Logo
              </span>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono font-bold">
                Optional
              </span>
            </div>

            {/* Preview Box (Deep Blue Footer Background) */}
            <div className="p-4 rounded-xl bg-[#071528] border border-slate-800 flex items-center justify-center min-h-[120px] mb-4 relative overflow-hidden group">
              {logoDarkUrl || logoUrl ? (
                <img
                  src={logoDarkUrl || logoUrl}
                  alt="Footer Logo"
                  className="max-h-14 max-w-full object-contain"
                />
              ) : (
                <div className="flex items-center gap-2.5 text-slate-400 text-xs">
                  <div className="w-8 h-8 rounded bg-[#F5A623] flex items-center justify-center text-[#0B1F3A] font-bold">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <span className="font-heading font-extrabold text-white text-xs">TC CONSULTANCY</span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Used in the deep-navy footer column. If not uploaded, the primary logo or corporate mark will be used automatically.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <input
              type="file"
              ref={logoDarkInputRef}
              onChange={(e) => handleLogoUpload(e, true)}
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
            />
            <button
              onClick={() => logoDarkInputRef.current?.click()}
              disabled={isUploadingDarkLogo}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isUploadingDarkLogo ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{logoDarkUrl ? 'Replace Contrast Logo' : 'Upload Contrast Logo'}</span>
            </button>

            {logoDarkUrl && (
              <button
                onClick={() => {
                  updateBranding({ siteLogoDarkUrl: '' });
                  setLogoDarkUrl('');
                  showToast('Contrast logo reset', 'info');
                }}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Remove Custom Contrast Logo</span>
              </button>
            )}
          </div>
        </div>

        {/* Card 3: Dynamic Favicon */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <span className="text-xs font-bold text-[#0B1F3A] uppercase tracking-wider font-mono flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-500" />
                Browser Tab Favicon
              </span>
              <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-mono font-bold">
                Cache-Busted
              </span>
            </div>

            {/* Preview Box (Browser Tab Simulation) */}
            <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 min-h-[120px] mb-4 flex flex-col justify-center items-center gap-3">
              <div className="w-full max-w-xs bg-white rounded-t-lg border-t border-x border-slate-300 p-2 shadow-sm flex items-center gap-2">
                <div className="w-5 h-5 rounded flex items-center justify-center overflow-hidden shrink-0 border border-slate-200 bg-white">
                  {faviconUrl ? (
                    <img src={faviconUrl} alt="Favicon" className="w-4 h-4 object-contain" />
                  ) : (
                    <div className="w-4 h-4 rounded bg-[#F5A623] text-[#0B1F3A] font-bold text-[8px] flex items-center justify-center">
                      TC
                    </div>
                  )}
                </div>
                <div className="text-[11px] font-semibold text-slate-700 truncate">
                  {branding.siteName || 'TC Consultancy'} — Engineering
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">16×16 to 512×512 icon</span>
            </div>

            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Updates HTML head icon with timestamp cache-busting. Supports .ico, .png, and clean vector .svg.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <input
              type="file"
              ref={faviconInputRef}
              onChange={handleFaviconUpload}
              accept=".ico,image/x-icon,image/png,image/svg+xml"
              className="hidden"
            />
            <button
              onClick={() => faviconInputRef.current?.click()}
              disabled={isUploadingFavicon}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isUploadingFavicon ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{faviconUrl ? 'Replace Favicon (.ico / .png)' : 'Upload Favicon'}</span>
            </button>

            {faviconUrl && (
              <button
                onClick={handleResetFavicon}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to /favicon.svg</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Security Gateway: Private Admin Access URL */}
      <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0 border border-amber-500/20">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
                Confidential Admin Access Gateway
              </h3>
              <p className="text-xs text-slate-500">
                Hidden administrative route protection. Public visitors cannot find or browse to this entrance.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={copyAdminUrl}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition border border-slate-300"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{slugCopied ? 'Copied!' : 'Copy Secret URL'}</span>
            </button>

            <button
              onClick={() => {
                setSlugError(null);
                setPasswordConfirm('');
                setSlugModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#152e50] text-[#F5A623] text-xs font-bold uppercase tracking-wider transition shadow"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Change Admin Access URL</span>
            </button>
          </div>
        </div>

        {/* Current Active Route Display */}
        <div className="mt-5 p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-1">
              Currently Configured Private Access URL
            </div>
            <div className="font-mono text-amber-400 font-bold select-all break-all text-sm">
              https://tcconsultancy.in/{currentSlug}/
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono text-[10px] font-bold">
              Protected by PHP Auth
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-500">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
            <strong className="text-slate-800 block mb-0.5 font-semibold">Strict Character Allowlist</strong>
            Allowed: 6-64 characters consisting of <code className="text-slate-700">a-z, A-Z, 0-9, -, _</code>.
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
            <strong className="text-slate-800 block mb-0.5 font-semibold">No Public Footprint</strong>
            Never listed in sitemap.xml, robots.txt, or public API endpoints.
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60">
            <strong className="text-slate-800 block mb-0.5 font-semibold">Zero Leaking Redirects</strong>
            Invalid slugs render a 404 response without disclosing the valid route.
          </div>
        </div>
      </div>

      {/* Company Name & Tagline Text Branding Form */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
        <h3 className="text-sm font-bold text-[#0B1F3A] uppercase tracking-wider font-mono mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
          <span>Website Title & Corporate Brand Text</span>
          <span className="text-[11px] text-slate-400 font-normal">Stored in MySQL website_settings</span>
        </h3>

        <form onSubmit={handleSaveTextBranding} className="space-y-4 max-w-2xl">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 font-mono">
              Company Full Legal Trade Name
            </label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-800 text-xs focus:border-[#F5A623] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 font-mono">
              Corporate Tagline / Subtitle
            </label>
            <input
              type="text"
              value={siteTagline}
              onChange={(e) => setSiteTagline(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-800 text-xs focus:border-[#F5A623] focus:outline-none"
              required
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSavingBranding}
              className="px-6 py-2.5 bg-[#0B1F3A] hover:bg-[#152e50] text-[#F5A623] font-bold text-xs uppercase tracking-wider rounded-lg transition shadow flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSavingBranding ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
              <span>Save Corporate Identity</span>
            </button>
          </div>
        </form>
      </div>

      {/* Change Slug Modal with Super Admin Password Re-authentication */}
      {slugModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#0B1F3A] border border-slate-700 rounded-2xl p-6 sm:p-8 shadow-2xl relative text-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-[#F5A623] flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-black text-white uppercase tracking-tight font-heading">
                  Configure Admin URL Slug
                </h4>
                <p className="text-xs text-slate-400">Super Admin Reauthentication Required</p>
              </div>
            </div>

            {slugError && (
              <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
                {slugError}
              </div>
            )}

            <form onSubmit={handleUpdateSlug} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1 font-mono">
                  New Private Admin Route
                </label>
                <div className="flex items-center rounded-lg bg-slate-900 border border-slate-700 overflow-hidden text-xs">
                  <span className="px-3 text-slate-500 font-mono">tcconsultancy.in/</span>
                  <input
                    type="text"
                    value={newSlug}
                    onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    placeholder="e.g. portal-9x7"
                    className="flex-1 py-2.5 pr-3 bg-transparent text-[#F5A623] font-mono font-bold focus:outline-none"
                    required
                    autoFocus
                  />
                  <span className="px-2 text-slate-500 font-mono">/</span>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  6-64 chars: alphanumeric, hyphens, underscores.
                </span>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1 font-mono">
                  Confirm Super Admin Password
                </label>
                <input
                  type="password"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono focus:border-[#F5A623] focus:outline-none"
                  required
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Verified with server-side bcrypt before updating MySQL.
                </span>
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-[11px] text-amber-200">
                <AlertTriangle className="w-3.5 h-3.5 inline mr-1 text-[#F5A623]" />
                Changing this slug invalidates the previous access URL immediately. Make sure to note down your new URL.
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSlugModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingSlug}
                  className="px-5 py-2 rounded-lg bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold uppercase tracking-wider transition shadow cursor-pointer disabled:opacity-50"
                >
                  {isUpdatingSlug ? 'Updating...' : 'Confirm Slug Change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
