import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { mediaApi } from '../../services/api';
import { ProjectItem } from '../../types';
import {
  LOCAL_MEDIA,
  formatProjectValueShort,
  normalizeProjectCoordinates,
  resolveArchitecturalImage,
} from '../../utils/mediaAssets';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Star,
  MapPin,
  X,
  Upload,
  Check,
  LayoutGrid,
  List,
} from 'lucide-react';

const BUILTIN_PROJECT_PHOTOS = [
  { label: 'Marina Tower', url: LOCAL_MEDIA.projectMarinaTower },
  { label: 'Cultural Museum', url: LOCAL_MEDIA.projectCulturalMuseum },
  { label: 'University Campus', url: LOCAL_MEDIA.projectUniversityCampus },
  { label: 'Dubai Skyline', url: LOCAL_MEDIA.heroDubai },
  { label: 'Energy & Utility', url: LOCAL_MEDIA.heroCleanEnergy },
];

const SECTORS: ProjectItem['category'][] = [
  'Commercial',
  'Government',
  'Education',
  'Hospitality',
  'Industrial',
  'Real Estate & Development',
];

export const AdminProjectsSection: React.FC = () => {
  const { projects, addProject, updateProject, deleteProject, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: '',
    client: '',
    location: 'Dubai, UAE',
    category: 'Commercial' as ProjectItem['category'],
    service: 'Cost Consultancy',
    consultant: 'TC Consultancy FZC',
    value: 'AED 50,000,000',
    year: '2025',
    status: 'completed' as ProjectItem['status'],
    image: LOCAL_MEDIA.projectMarinaTower as string,
    isFeatured: false,
    description: '',
  });

  const filtered = projects.filter((p) => {
    const matchesSector = sectorFilter === 'ALL' || p.category === sectorFilter;
    if (!matchesSector) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.client || '').toLowerCase().includes(q) ||
      (p.location || '').toLowerCase().includes(q)
    );
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      name: '',
      client: '',
      location: 'Dubai, UAE',
      category: 'Commercial',
      service: 'Cost Consultancy',
      consultant: 'TC Consultancy FZC',
      value: 'AED 50,000,000',
      year: String(new Date().getFullYear()),
      status: 'completed',
      image: LOCAL_MEDIA.projectMarinaTower,
      isFeatured: false,
      description: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (proj: ProjectItem) => {
    setEditingId(proj.id);
    setForm({
      name: proj.name || '',
      client: proj.client || '',
      location: proj.location || 'Dubai, UAE',
      category: proj.category || 'Commercial',
      service: proj.service || 'Cost Consultancy',
      consultant: proj.consultant || 'TC Consultancy FZC',
      value: proj.value || 'AED 50,000,000',
      year: proj.year || '2024',
      status: proj.status || 'completed',
      image: resolveArchitecturalImage(proj.image, `${proj.name} ${proj.category}`),
      isFeatured: Boolean(proj.isFeatured ?? proj.featured),
      description: proj.description || '',
    });
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const res = await mediaApi.upload(file);
      if (res.success && res.url) {
        setForm((prev) => ({ ...prev, image: res.url! }));
        showToast('Project photo uploaded!', 'success');
      } else {
        showToast(res.error || 'Could not upload photo.', 'error');
      }
    } catch {
      showToast('Photo upload failed. Please try a JPG or PNG image.', 'error');
    } finally {
      setIsUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.client.trim()) {
      showToast('Please enter the Project Name and Client Name.', 'warning');
      return;
    }

    const coordinates = normalizeProjectCoordinates(undefined, form.location, form.name.split(',')[0]);

    if (editingId) {
      updateProject(editingId, {
        ...form,
        featured: form.isFeatured,
        coordinates,
      });
    } else {
      addProject({
        id: `proj-${Date.now()}`,
        ...form,
        featured: form.isFeatured,
        coordinates,
      });
    }
    setModalOpen(false);
  };

  const toggleFeatured = (proj: ProjectItem) => {
    const next = !Boolean(proj.isFeatured ?? proj.featured);
    updateProject(proj.id, { isFeatured: next, featured: next });
    showToast(
      next
        ? `"${proj.name}" will now appear on the Homepage.`
        : `Removed "${proj.name}" from Homepage highlights.`,
      'info'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">
            Projects Portfolio ({projects.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add projects, upload photos, and click the star icon to choose which projects appear on your homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 bg-[#0B1F3A] hover:bg-[#16345C] text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#F5A623]" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects by name, client, or city..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
            />
          </div>

          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
          >
            <option value="ALL">All Sectors</option>
            {SECTORS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-lg self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Card view"
            className={`p-1.5 rounded-md cursor-pointer ${
              viewMode === 'grid' ? 'bg-[#0B1F3A] text-white' : 'text-slate-500 hover:text-[#0B1F3A]'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="List view"
            className={`p-1.5 rounded-md cursor-pointer ${
              viewMode === 'list' ? 'bg-[#0B1F3A] text-white' : 'text-slate-500 hover:text-[#0B1F3A]'
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Visual Grid or Compact List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((proj, idx) => {
            const isFeatured = Boolean(proj.isFeatured ?? proj.featured);
            return (
              <div
                key={proj.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-40 bg-[#0B1F3A] overflow-hidden">
                    <img
                      src={resolveArchitecturalImage(proj.image, `${proj.name} ${proj.category}`, idx)}
                      alt={proj.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleFeatured(proj)}
                      title={isFeatured ? 'Featured on Homepage' : 'Click to feature on Homepage'}
                      className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 shadow-sm cursor-pointer transition-colors ${
                        isFeatured
                          ? 'bg-[#F5A623] text-[#0B1F3A]'
                          : 'bg-black/60 text-white hover:bg-black/80'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isFeatured ? 'fill-current' : ''}`} />
                      <span>{isFeatured ? 'Homepage' : 'Feature'}</span>
                    </button>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="text-[11px] text-slate-500">
                      {proj.category} · {formatProjectValueShort(proj.value)}
                    </div>
                    <h3 className="font-heading text-sm font-bold text-[#0B1F3A] leading-snug">
                      {proj.name}
                    </h3>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{proj.location}</span>
                    </div>
                    <div className="text-xs text-slate-600 truncate">Client: {proj.client}</div>
                  </div>
                </div>

                <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(proj)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] hover:text-[#B87308] cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Details</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProject(proj.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold">
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4 text-right">Value</th>
                  <th className="py-3 px-4 text-center">Homepage</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((proj) => {
                  const isFeatured = Boolean(proj.isFeatured ?? proj.featured);
                  return (
                    <tr key={proj.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-semibold text-[#0B1F3A]">{proj.name}</td>
                      <td className="py-3 px-4 text-slate-600">{proj.client}</td>
                      <td className="py-3 px-4 text-slate-500">{proj.location}</td>
                      <td className="py-3 px-4 text-right font-semibold text-[#0B1F3A] tabular-nums">
                        {formatProjectValueShort(proj.value)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => toggleFeatured(proj)}
                          className={`p-1.5 rounded-md cursor-pointer ${
                            isFeatured ? 'text-[#F5A623]' : 'text-slate-300 hover:text-slate-500'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${isFeatured ? 'fill-current' : ''}`} />
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditModal(proj)}
                          className="text-xs font-semibold text-[#0B1F3A] hover:text-[#B87308] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProject(proj.id)}
                          className="text-xs font-medium text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Clean Add / Edit Project Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#071528]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-[#0B1F3A]">
                {editingId ? 'Edit Project Details' : 'Add a New Project'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Marina Pearl Residential Tower, Dubai"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Client / Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.client}
                    onChange={(e) => setForm({ ...form, client: e.target.value })}
                    placeholder="e.g. DEWA / Sheffield Real Estate"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City &amp; Country
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Dubai, UAE"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sector / Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as ProjectItem['category'] })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] bg-white focus:outline-none focus:border-[#0B1F3A]"
                  >
                    {SECTORS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project Value (AED)
                  </label>
                  <input
                    type="text"
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: e.target.value })}
                    placeholder="e.g. AED 120,000,000"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Service Provided
                  </label>
                  <input
                    type="text"
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    placeholder="e.g. Cost Consultancy / Project Management"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Lead Consultant
                  </label>
                  <input
                    type="text"
                    value={form.consultant}
                    onChange={(e) => setForm({ ...form, consultant: e.target.value })}
                    placeholder="e.g. AECOM / TC Consultancy FZC"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the work delivered on this project in 1–2 plain sentences..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A] resize-none"
                />
              </div>

              {/* Project Photo Upload + Built-In Picker */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Project Photo</label>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#0B1F3A] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Uploading...' : 'Upload Photo'}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {BUILTIN_PROJECT_PHOTOS.map((photo) => (
                    <button
                      key={photo.url}
                      type="button"
                      onClick={() => setForm({ ...form, image: photo.url })}
                      className={`rounded-lg overflow-hidden aspect-[4/3] border-2 cursor-pointer ${
                        form.image === photo.url
                          ? 'border-[#F5A623]'
                          : 'border-transparent hover:border-slate-300'
                      }`}
                      title={photo.label}
                    >
                      <img src={photo.url} alt={photo.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#0B1F3A]"
                />
                <span className="text-xs font-semibold text-[#0B1F3A]">
                  Highlight this project on the Homepage
                </span>
              </label>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#0B1F3A] hover:bg-[#16345C] text-white text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-4 h-4 text-[#F5A623]" />
                  <span>{editingId ? 'Save Changes' : 'Add Project'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
