import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { mediaApi } from '../../services/api';
import { SEED_CLIENTS } from '../../data/seedData';
import { ClientPartner } from '../../types';
import { ClientLogoMark } from '../common/ClientLogoMark';
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  Search,
  CheckCircle2,
  RefreshCw,
  Upload,
  X,
  RotateCcw,
  Building2,
  Eye,
  EyeOff,
} from 'lucide-react';

const SECTORS = [
  'Government & Authorities',
  'Hospitality',
  'Education',
  'Industrial & Energy',
  'Real Estate & Development',
];

export const AdminClientsSection: React.FC = () => {
  const { showToast, clientsContent, saveClientsContent } = useApp();
  const initialClients = useMemo(
    () => (clientsContent && clientsContent.length > 0 ? clientsContent : SEED_CLIENTS),
    [clientsContent]
  );

  const [clients, setClients] = useState<ClientPartner[]>(initialClients);
  const [selectedSector, setSelectedSector] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientPartner | null>(null);
  const [isNewClient, setIsNewClient] = useState(false);

  useEffect(() => {
    if (clientsContent && clientsContent.length > 0 && !hasChanges) {
      setClients(clientsContent);
    }
  }, [clientsContent, hasChanges]);

  const handlePublish = async () => {
    setIsSaving(true);
    try {
      const ok = await saveClientsContent(clients);
      if (ok) {
        setHasChanges(false);
        showToast('Client list & logos published to your website', 'success');
      } else {
        showToast('Could not save changes to the server. Please try again.', 'error');
      }
    } catch {
      showToast('Could not save changes to the server. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setClients(initialClients);
    setHasChanges(false);
    showToast('Unsaved changes discarded', 'info');
  };

  const handleOpenNew = () => {
    setIsNewClient(true);
    setEditingClient({
      id: `c-${Date.now()}`,
      name: '',
      sector: 'Government & Authorities',
      logoPlaceholder: '',
      projectsCount: 1,
      country: 'UAE',
      logoUrl: '',
    });
  };

  const handleOpenEdit = (client: ClientPartner) => {
    setIsNewClient(false);
    setEditingClient({ ...client });
  };

  const handleDelete = (client: ClientPartner) => {
    setClients((prev) => prev.filter((c) => c.id !== client.id));
    setHasChanges(true);
    showToast(`Removed "${client.name}". Click Save & Publish to update the live site.`, 'info');
  };

  const handleToggleEnabled = async (client: ClientPartner) => {
    const nextEnabled = client.enabled === false;
    const updated = clients.map((c) => (c.id === client.id ? { ...c, enabled: nextEnabled } : c));
    setClients(updated);
    const ok = await saveClientsContent(updated);
    if (ok) {
      setHasChanges(false);
    } else {
      setHasChanges(true);
    }
    showToast(
      `"${client.name}" is now ${nextEnabled ? 'visible' : 'hidden'} on the live website.`,
      'info'
    );
  };

  const handleApplyEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;

    const trimmedName = editingClient.name.trim();
    if (!trimmedName) {
      showToast('Please enter the organization name', 'error');
      return;
    }

    const fallbackAcronym = trimmedName
      .split(/\s+/)
      .slice(0, 3)
      .map((w) => w[0])
      .join('')
      .toUpperCase();

    const normalized: ClientPartner = {
      ...editingClient,
      name: trimmedName,
      country: editingClient.country.trim() || 'UAE',
      logoPlaceholder: (editingClient.logoPlaceholder || fallbackAcronym || 'PARTNER').trim().toUpperCase(),
      projectsCount: Math.max(1, Number(editingClient.projectsCount) || 1),
      logoUrl: editingClient.logoUrl?.trim() || undefined,
    };

    if (isNewClient) {
      setClients((prev) => [normalized, ...prev]);
    } else {
      setClients((prev) => prev.map((c) => (c.id === normalized.id ? normalized : c)));
    }

    setHasChanges(true);
    setEditingClient(null);
    setIsNewClient(false);
    showToast(
      isNewClient
        ? 'Client added. Click Save & Publish to make it live.'
        : 'Client updated. Click Save & Publish to make it live.',
      'info'
    );
  };

  const handleUploadLogo = async (file: File) => {
    if (!editingClient) return;
    setIsUploading(true);
    try {
      const res = await mediaApi.upload(file);
      if (res && res.url) {
        setEditingClient({ ...editingClient, logoUrl: res.url });
        showToast('Logo uploaded successfully', 'success');
      } else {
        showToast('Upload failed. Please try a PNG, JPG, or SVG file.', 'error');
      }
    } catch {
      showToast('Could not upload logo file. Please try again.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const filtered = clients.filter((c) => {
    const matchesSector = selectedSector === 'all' || c.sector === selectedSector;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q) ||
      c.logoPlaceholder.toLowerCase().includes(q);
    return matchesSector && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header & Save Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A] tracking-tight">
            Clients &amp; Partner Logos
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Add or update the organizations and logos displayed on your homepage and Clients page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#0B1F3A] text-sm font-semibold text-[#0B1F3A] transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#F5A623]" />
            <span>Add Client</span>
          </button>

          {hasChanges ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-medium text-slate-700 transition cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={handlePublish}
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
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
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              <span>All changes are live</span>
            </div>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex overflow-x-auto no-scrollbar gap-1.5 pb-0.5 lg:pb-0">
          <button
            type="button"
            onClick={() => setSelectedSector('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              selectedSector === 'all'
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Sectors (<span className="tabular-nums">{clients.length}</span>)
          </button>
          {SECTORS.map((sector) => {
            const count = clients.filter((c) => c.sector === sector).length;
            return (
              <button
                type="button"
                key={sector}
                onClick={() => setSelectedSector(sector)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  selectedSector === sector
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sector} (<span className="tabular-nums">{count}</span>)
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by client or country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#0B1F3A] bg-slate-50/50 focus:bg-white transition"
          />
        </div>
      </div>

      {/* Client Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-base font-semibold text-[#0B1F3A]">No clients match your search</p>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing the filter or add a new client organization.
          </p>
          <button
            type="button"
            onClick={handleOpenNew}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#132E54] transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#F5A623]" />
            <span>Add Client</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((client) => {
            const isEnabled = client.enabled !== false;
            return (
              <div
                key={client.id}
                className={`group bg-white rounded-2xl border p-4 transition flex flex-col justify-between gap-4 ${
                  isEnabled ? 'border-slate-200 hover:border-slate-300' : 'border-slate-200/80 opacity-65'
                }`}
              >
                <div className="space-y-3">
                  {/* Live Logo Preview Box */}
                  <div className="h-16 px-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3">
                    <ClientLogoMark
                      key={client.logoUrl || client.logoPlaceholder}
                      client={client}
                      variant="card"
                    />
                    <span className="text-[11px] font-medium text-slate-500 shrink-0">
                      {!isEnabled ? 'Hidden' : client.logoUrl ? 'Custom logo' : 'Auto emblem'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-[#0B1F3A] leading-snug">
                      {client.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {client.sector}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>{client.country}</span>
                    <span className="text-slate-300">•</span>
                    <span className="font-semibold text-[#0B1F3A] tabular-nums">
                      {client.projectsCount} {client.projectsCount === 1 ? 'project' : 'projects'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleEnabled(client)}
                      className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        isEnabled
                          ? 'text-emerald-700 hover:bg-emerald-50'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                      title={isEnabled ? 'Hide from website' : 'Show on website'}
                    >
                      {isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{isEnabled ? 'On' : 'Off'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(client)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100 transition cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(client)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                      title="Remove client"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Client Modal */}
      {editingClient && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleApplyEdit}
            className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0B1F3A]">
                  {isNewClient ? 'Add a Client Partner' : 'Edit Client Partner'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload their official logo or use the automatic corporate emblem.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingClient(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Live Website Preview */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="text-xs font-semibold text-slate-500 mb-2.5">
                  How this logo will look on your website
                </p>
                <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between">
                  <ClientLogoMark
                    key={editingClient.logoUrl || editingClient.logoPlaceholder || 'preview'}
                    client={{
                      name: editingClient.name || 'Client Organization',
                      logoPlaceholder: editingClient.logoPlaceholder || 'CLIENT',
                      logoUrl: editingClient.logoUrl,
                      sector: editingClient.sector,
                    }}
                    variant="card"
                  />
                  {editingClient.logoUrl && (
                    <button
                      type="button"
                      onClick={() => setEditingClient({ ...editingClient, logoUrl: '' })}
                      className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                    >
                      Remove image
                    </button>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#132E54] text-white text-xs font-semibold transition cursor-pointer">
                    {isUploading ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#F5A623]" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-[#F5A623]" />
                    )}
                    <span>{isUploading ? 'Uploading...' : 'Upload Logo From Computer'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={isUploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadLogo(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <span className="text-xs text-slate-400">PNG, SVG, or JPG</span>
                </div>

                <div className="mt-2.5">
                  <input
                    type="url"
                    value={editingClient.logoUrl || ''}
                    onChange={(e) => setEditingClient({ ...editingClient, logoUrl: e.target.value })}
                    placeholder="Or paste a logo image link (https://...)"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                  Organization Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dubai Electricity & Water Authority"
                  value={editingClient.name}
                  onChange={(e) => setEditingClient({ ...editingClient, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#0B1F3A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Industry Sector
                  </label>
                  <select
                    value={editingClient.sector}
                    onChange={(e) => setEditingClient({ ...editingClient, sector: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0B1F3A]"
                  >
                    {SECTORS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Short Label / Acronym
                  </label>
                  <input
                    type="text"
                    value={editingClient.logoPlaceholder}
                    onChange={(e) =>
                      setEditingClient({
                        ...editingClient,
                        logoPlaceholder: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="e.g. DEWA, DoT, RTA"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Country
                  </label>
                  <input
                    type="text"
                    value={editingClient.country}
                    onChange={(e) => setEditingClient({ ...editingClient, country: e.target.value })}
                    placeholder="e.g. UAE, Qatar, Kuwait"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                    Projects Completed
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingClient.projectsCount}
                    onChange={(e) =>
                      setEditingClient({
                        ...editingClient,
                        projectsCount: Math.max(1, parseInt(e.target.value, 10) || 1),
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#0B1F3A] tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingClient(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/70 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] text-white text-sm font-semibold transition cursor-pointer"
              >
                {isNewClient ? 'Add Client' : 'Apply Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
