import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import {
  Briefcase,
  Plus,
  Trash2,
  Edit2,
  Save,
  CheckCircle,
  RefreshCw,
  MapPin,
  Clock,
  UserCheck,
  X,
  FileText,
  Eye,
  EyeOff
} from 'lucide-react';

interface JobOpening {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  status: 'open' | 'closed';
  description: string;
  enabled?: boolean;
}

const DEFAULT_JOBS: JobOpening[] = [
  {
    id: 'job-1',
    title: 'Senior Quantity Surveyor (MRICS)',
    department: 'Commercial & Cost Advisory',
    location: 'Sharjah HQ (SAIF Zone)',
    type: 'Full-time',
    experience: '8+ Years',
    status: 'open',
    description: 'Chartered surveyor to oversee FIDIC pre-contract BOQ preparation, variation pricing, and monthly contractor valuation certificates.'
  },
  {
    id: 'job-2',
    title: 'Principal Structural Engineer (PE / CEng)',
    department: 'Civil & Structural Engineering',
    location: 'Sharjah HQ / Dubai Site Desk',
    type: 'Full-time',
    experience: '10+ Years',
    status: 'open',
    description: 'Senior structural engineer experienced in high-rise concrete structures, post-tensioned slabs, and deep foundation systems in the GCC.'
  },
  {
    id: 'job-3',
    title: 'Senior MEP Design Consultant',
    department: 'Electro-Mechanical Engineering',
    location: 'Sharjah HQ',
    type: 'Full-time',
    experience: '7+ Years',
    status: 'open',
    description: 'Lead engineer for HVAC, life-safety, power distribution, and utility authority approvals (SEWA, DEWA, ADDC).'
  }
];

export const AdminCareersSection: React.FC = () => {
  const { showToast, careersJobs, saveCareersJobs } = useApp();
  const [jobs, setJobs] = useState<JobOpening[]>(
    careersJobs && careersJobs.length > 0 ? careersJobs : DEFAULT_JOBS
  );
  const [isSaving, setIsSaving] = useState(false);
  const [editingJob, setEditingJob] = useState<JobOpening | null>(null);

  useEffect(() => {
    if (careersJobs && careersJobs.length > 0) {
      setJobs(careersJobs);
    }
  }, [careersJobs]);

  const handleSaveToDatabase = async () => {
    setIsSaving(true);
    try {
      const ok = await saveCareersJobs(jobs);
      if (ok) {
        showToast('Job openings saved to MySQL & published', 'success');
      } else {
        showToast('Saved to local session', 'info');
      }
    } catch {
      showToast('Error saving careers', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddNew = () => {
    const newJ: JobOpening = {
      id: 'job-' + Date.now(),
      title: 'Senior Project Manager',
      department: 'Project Management & Governance',
      location: 'Sharjah HQ',
      type: 'Full-time',
      experience: '5+ Years',
      status: 'open',
      description: 'Site project manager ensuring contract programme adherence and quality compliance.'
    };
    setJobs([newJ, ...jobs]);
    setEditingJob(newJ);
  };

  const handleDelete = (id: string) => {
    setJobs(jobs.filter((j) => j.id !== id));
    showToast('Job opening removed', 'info');
  };

  const handleToggleEnabled = async (id: string) => {
    const target = jobs.find((j) => j.id === id);
    if (!target) return;
    const nextEnabled = target.enabled === false;
    const updated = jobs.map((j) => (j.id === id ? { ...j, enabled: nextEnabled } : j));
    setJobs(updated);
    await saveCareersJobs(updated);
    showToast(
      `"${target.title}" is now ${nextEnabled ? 'visible' : 'hidden'} on the Careers page.`,
      'info'
    );
  };

  const handleApplyEdit = () => {
    if (!editingJob) return;
    setJobs(jobs.map((j) => (j.id === editingJob.id ? editingJob : j)));
    setEditingJob(null);
    showToast('Vacancy updated', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] uppercase tracking-wider font-mono mb-1">
            <Briefcase className="w-3.5 h-3.5" />
            <span>TALENT ACQUISITION</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            Careers & Technical Vacancies ({jobs.length})
          </h1>
          <p className="text-xs text-[#5A6678]">
            Manage open opportunities for chartered quantity surveyors, structural engineers, and MEP consultants.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleAddNew}
            className="px-3.5 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#122B4E] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#F5A623]" />
            <span>Add Vacancy</span>
          </button>

          <button
            onClick={handleSaveToDatabase}
            disabled={isSaving}
            className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save to MySQL</span>
          </button>
        </div>
      </div>

      {/* Vacancies List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {jobs.map((job) => {
          const isEnabled = job.enabled !== false;
          return (
            <div
              key={job.id}
              className={`p-5 rounded-xl border border-[#E3E6EB] bg-white shadow-xs hover:border-[#F5A623] transition flex flex-col justify-between space-y-3 ${
                isEnabled ? '' : 'opacity-60'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                      job.status === 'open'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}>
                      {job.status.toUpperCase()}
                    </span>
                    {!isEnabled && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-500 font-bold uppercase">
                        HIDDEN
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{job.type}</span>
                </div>

                <h3 className="text-xs font-extrabold text-[#0B1F3A]">{job.title}</h3>

                <div className="text-[11px] font-semibold text-[#F5A623]">{job.department}</div>

                <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-500 pt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {job.location}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {job.experience}
                  </span>
                </div>

                <p className="text-xs text-[#5A6678] line-clamp-3 pt-1">
                  {job.description}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleToggleEnabled(job.id)}
                  className={`px-2.5 py-1.5 rounded text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                    isEnabled ? 'text-emerald-700 hover:bg-emerald-50' : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{isEnabled ? 'Visible' : 'Hidden'}</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingJob(job)}
                    className="px-3 py-1.5 rounded text-xs font-bold text-slate-700 hover:text-[#0B1F3A] hover:bg-slate-100 transition flex items-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(job.id)}
                    className="px-3 py-1.5 rounded text-xs font-bold text-red-600 hover:bg-red-50 transition flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Vacancy Modal */}
      {editingJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-[#0B1F3A] uppercase font-mono">
                Edit Vacancy
              </h3>
              <button onClick={() => setEditingJob(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Job Title</label>
              <input
                type="text"
                value={editingJob.title}
                onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Department</label>
                <input
                  type="text"
                  value={editingJob.department}
                  onChange={(e) => setEditingJob({ ...editingJob, department: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Location</label>
                <input
                  type="text"
                  value={editingJob.location}
                  onChange={(e) => setEditingJob({ ...editingJob, location: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Experience</label>
                <input
                  type="text"
                  value={editingJob.experience}
                  onChange={(e) => setEditingJob({ ...editingJob, experience: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Status</label>
                <select
                  value={editingJob.status}
                  onChange={(e) => setEditingJob({ ...editingJob, status: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB] bg-white"
                >
                  <option value="open">Open / Recruiting</option>
                  <option value="closed">Closed / Archived</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Role Description</label>
              <textarea
                rows={3}
                value={editingJob.description}
                onChange={(e) => setEditingJob({ ...editingJob, description: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyEdit}
                className="px-4 py-2 bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase rounded-lg"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
