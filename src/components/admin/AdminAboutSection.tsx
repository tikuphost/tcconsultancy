import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import { withBasePath } from '../../utils/mediaAssets';
import {
  Building,
  Save,
  Plus,
  Trash2,
  CheckCircle,
  Users,
  ShieldCheck,
  Award,
  RefreshCw,
  Edit2,
  Eye,
  EyeOff
} from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  credentials: string;
  bio: string;
  image: string;
  enabled?: boolean;
}

const DEFAULT_TEAM: TeamMember[] = [
  {
    id: 'team-1',
    name: 'Eng. Tariq Al-Mansoor',
    role: 'Managing Director & Chartered Surveyor',
    credentials: 'BSc Civil Eng., MRICS, Chartered Project Professional',
    bio: 'Over 28 years directing multidisciplinary engineering teams across GCC megaprojects, specialized in FIDIC contract arbitration and commercial feasibility.',
    image: '',
    enabled: true
  },
  {
    id: 'team-2',
    name: 'Simon K. Davies',
    role: 'Head of Commercial Management & QS',
    credentials: 'BSc (Hons) Quantity Surveying, MRICS, AACEI',
    bio: 'Chartered quantity surveyor with extensive track record in high-rise towers, marine structures, and independent final account reconciliation.',
    image: '',
    enabled: true
  },
  {
    id: 'team-3',
    name: 'Arch. Noha El-Sayed',
    role: 'Chief Architect & Design Lead',
    credentials: 'MArch, RIBA, Certified Sustainable Design Professional',
    bio: 'Lead architect specializing in pre-design spatial programming, statutory municipality approvals, and climate-responsive commercial designs.',
    image: '',
    enabled: true
  },
  {
    id: 'team-4',
    name: 'Dr. Farooq Hassan',
    role: 'Principal Structural & Geotechnical Engineer',
    credentials: 'PhD Structural Mechanics, CEng, FICE',
    bio: 'Forensic structural engineering specialist advising on deep marine diaphragm walls, high-rise wind engineering, and seismic risk mitigation.',
    image: '',
    enabled: true
  }
];

export const AdminAboutSection: React.FC = () => {
  const { showToast, aboutContent, aboutTeam, saveAboutContent } = useApp();
  const [isSaving, setIsSaving] = useState(false);

  // Content fields
  const [headline, setHeadline] = useState('ADDING VALUE THROUGH PROFESSIONAL INTEGRITY');
  const [introText, setIntroText] = useState('TC Consultancy (Group of Companies) is a comprehensive engineering consulting firm fulfilling client needs in a timely and efficient manner across the GCC region.');
  const [directorExperienceYears, setDirectorExperienceYears] = useState('30');
  const [directorBio, setDirectorBio] = useState('Our Directors have a combined experience of 30 years, which has enriched their knowledge and expertise in the field of construction and infrastructure. Our objective is to earn and establish the trust and goodwill of every patron in order to embark on a long-lasting and mutually beneficial professional relationship with them.');

  // 3 Pillars
  const [pillar1Title, setPillar1Title] = useState('Precision & Rigor');
  const [pillar1Desc, setPillar1Desc] = useState('Uncompromising adherence to detailed bills of quantities, engineering tolerances, and accurate statutory compliance.');
  const [pillar2Title, setPillar2Title] = useState('Commercial Transparency');
  const [pillar2Desc, setPillar2Desc] = useState('Independent cost governance following RICS standards, protecting client investments against inflated variations.');
  const [pillar3Title, setPillar3Title] = useState('Sustainable Engineering');
  const [pillar3Desc, setPillar3Desc] = useState('Energy-efficient MEP systems and environmentally conscious structural designs built for Gulf climate realities.');

  // Team
  const [team, setTeam] = useState<TeamMember[]>(DEFAULT_TEAM);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);

  useEffect(() => {
    if (aboutContent) {
      if (aboutContent.headline) setHeadline(aboutContent.headline);
      if (aboutContent.introText) setIntroText(aboutContent.introText);
      if (aboutContent.directorExperienceYears) setDirectorExperienceYears(aboutContent.directorExperienceYears);
      if (aboutContent.directorBio) setDirectorBio(aboutContent.directorBio);
      if (aboutContent.pillar1Title) setPillar1Title(aboutContent.pillar1Title);
      if (aboutContent.pillar1Desc) setPillar1Desc(aboutContent.pillar1Desc);
      if (aboutContent.pillar2Title) setPillar2Title(aboutContent.pillar2Title);
      if (aboutContent.pillar2Desc) setPillar2Desc(aboutContent.pillar2Desc);
      if (aboutContent.pillar3Title) setPillar3Title(aboutContent.pillar3Title);
      if (aboutContent.pillar3Desc) setPillar3Desc(aboutContent.pillar3Desc);
    }
    if (aboutTeam && Array.isArray(aboutTeam) && aboutTeam.length > 0) {
      setTeam(aboutTeam);
    }
  }, [aboutContent, aboutTeam]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const content = {
        headline,
        introText,
        directorExperienceYears,
        directorBio,
        pillar1Title,
        pillar1Desc,
        pillar2Title,
        pillar2Desc,
        pillar3Title,
        pillar3Desc
      };
      const ok = await saveAboutContent({ content, team });
      if (ok) {
        showToast('About Us content saved successfully to MySQL & published', 'success');
      } else {
        showToast('Saved to local session', 'info');
      }
    } catch {
      showToast('Error saving About Us content', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddMember = () => {
    const newM: TeamMember = {
      id: 'team-' + Date.now(),
      name: 'New Consultant',
      role: 'Senior Project Consultant',
      credentials: 'BSc Eng., Professional Member',
      bio: 'Professional engineer contributing to multidisciplinary GCC assignments.',
      image: '',
      enabled: true
    };
    setTeam([...team, newM]);
    setEditingMember(newM);
  };

  const handleToggleMemberEnabled = async (id: string) => {
    const target = team.find((m) => m.id === id);
    if (!target) return;
    const nextEnabled = target.enabled === false;
    const updatedTeam = team.map((m) => (m.id === id ? { ...m, enabled: nextEnabled } : m));
    setTeam(updatedTeam);
    await saveAboutContent({
      content: {
        headline,
        introText,
        directorExperienceYears,
        directorBio,
        pillar1Title,
        pillar1Desc,
        pillar2Title,
        pillar2Desc,
        pillar3Title,
        pillar3Desc,
      },
      team: updatedTeam,
    });
    showToast(
      `"${target.name}" is now ${nextEnabled ? 'visible' : 'hidden'} on the About page.`,
      'info'
    );
  };

  const handleDeleteMember = (id: string) => {
    setTeam(team.filter((m) => m.id !== id));
    showToast('Team member removed', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] uppercase tracking-wider font-mono mb-1">
            <Building className="w-3.5 h-3.5" />
            <span>PAGE SECTION EDITOR</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            About Us — Profile, Pillars & Leadership
          </h1>
          <p className="text-xs text-[#5A6678]">
            Manage company background, 30-year director heritage, core philosophy pillars, and executive profiles.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2.5 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save About Content</span>
        </button>
      </div>

      {/* Main Vision & Profile */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#E3E6EB] shadow-xs space-y-4">
        <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase tracking-wider font-mono border-b border-slate-100 pb-2">
          Page Header & Heritage Statement
        </h2>

        <div>
          <label className="block text-xs font-bold text-[#0B1F3A] uppercase tracking-wider mb-1 font-mono">
            Banner Headline
          </label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="w-full px-3 py-2 text-xs font-bold rounded-lg border border-[#E3E6EB] focus:outline-none focus:border-[#F5A623]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0B1F3A] uppercase tracking-wider mb-1 font-mono">
            Introductory Narrative
          </label>
          <textarea
            rows={2}
            value={introText}
            onChange={(e) => setIntroText(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB] focus:outline-none focus:border-[#F5A623]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] uppercase tracking-wider mb-1 font-mono">
              Combined Years
            </label>
            <input
              type="text"
              value={directorExperienceYears}
              onChange={(e) => setDirectorExperienceYears(e.target.value)}
              className="w-full px-3 py-2 text-xs font-bold rounded-lg border border-[#E3E6EB] focus:outline-none focus:border-[#F5A623]"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-[#0B1F3A] uppercase tracking-wider mb-1 font-mono">
              Director Experience Summary
            </label>
            <textarea
              rows={3}
              value={directorBio}
              onChange={(e) => setDirectorBio(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB] focus:outline-none focus:border-[#F5A623]"
            />
          </div>
        </div>
      </div>

      {/* The 3 Pillars */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#E3E6EB] shadow-xs space-y-4">
        <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase tracking-wider font-mono border-b border-slate-100 pb-2">
          Core Operating Pillars
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Pillar 1 */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
            <span className="text-[10px] font-mono font-bold text-[#F5A623] uppercase">Pillar 01</span>
            <input
              type="text"
              value={pillar1Title}
              onChange={(e) => setPillar1Title(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-bold rounded border border-slate-300 bg-white"
            />
            <textarea
              rows={3}
              value={pillar1Desc}
              onChange={(e) => setPillar1Desc(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
            />
          </div>

          {/* Pillar 2 */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
            <span className="text-[10px] font-mono font-bold text-[#F5A623] uppercase">Pillar 02</span>
            <input
              type="text"
              value={pillar2Title}
              onChange={(e) => setPillar2Title(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-bold rounded border border-slate-300 bg-white"
            />
            <textarea
              rows={3}
              value={pillar2Desc}
              onChange={(e) => setPillar2Desc(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
            />
          </div>

          {/* Pillar 3 */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
            <span className="text-[10px] font-mono font-bold text-[#F5A623] uppercase">Pillar 03</span>
            <input
              type="text"
              value={pillar3Title}
              onChange={(e) => setPillar3Title(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-bold rounded border border-slate-300 bg-white"
            />
            <textarea
              rows={3}
              value={pillar3Desc}
              onChange={(e) => setPillar3Desc(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
            />
          </div>
        </div>
      </div>

      {/* Leadership Team Cards */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#E3E6EB] shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#F5A623]" />
            <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase tracking-wider font-mono">
              Executive Leadership Team ({team.length})
            </h2>
          </div>
          <button
            onClick={handleAddMember}
            className="px-3 py-1.5 rounded-lg bg-[#0B1F3A] hover:bg-[#122B4E] text-white text-xs font-bold flex items-center gap-1 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#F5A623]" />
            <span>Add Member</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {team.map((member) => {
            const isEnabled = member.enabled !== false;
            return (
              <div
                key={member.id}
                className={`p-4 rounded-xl border border-[#E3E6EB] bg-slate-50 flex gap-4 items-start transition ${
                  isEnabled ? '' : 'opacity-60'
                }`}
              >
                {member.image?.trim() ? (
                  <img
                    src={withBasePath(member.image)}
                    alt={member.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-[#0B1F3A] text-white font-heading font-bold text-base flex items-center justify-center shrink-0 relative overflow-hidden">
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-[#F5A623]" />
                    <span>
                      {(member.name || 'TC')
                        .replace(/^(Eng\.|Dr\.|Mr\.|Ms\.)\s+/i, '')
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase() || '')
                        .join('') || 'TC'}
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-extrabold text-[#0B1F3A] truncate">{member.name}</h4>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleMemberEnabled(member.id)}
                        className={`p-1 rounded transition cursor-pointer ${
                          isEnabled ? 'text-emerald-700 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-200'
                        }`}
                        title={isEnabled ? 'Hide from About page' : 'Show on About page'}
                      >
                        {isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMember(member)}
                        className="p-1 text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(member.id)}
                        className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] font-bold text-[#F5A623]">{member.role}</div>
                  <div className="text-[10px] font-mono text-slate-500">{member.credentials}</div>
                  <p className="text-[11px] text-[#5A6678] line-clamp-2 pt-1">{member.bio}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-[#0B1F3A] uppercase font-mono">
              Edit Team Member Profile
            </h3>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Name</label>
              <input
                type="text"
                value={editingMember.name}
                onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Role Title</label>
              <input
                type="text"
                value={editingMember.role}
                onChange={(e) => setEditingMember({ ...editingMember, role: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Credentials</label>
              <input
                type="text"
                value={editingMember.credentials}
                onChange={(e) => setEditingMember({ ...editingMember, credentials: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Photo URL</label>
              <input
                type="text"
                value={editingMember.image}
                onChange={(e) => setEditingMember({ ...editingMember, image: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Bio Summary</label>
              <textarea
                rows={3}
                value={editingMember.bio}
                onChange={(e) => setEditingMember({ ...editingMember, bio: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setTeam(team.map((m) => (m.id === editingMember.id ? editingMember : m)));
                  setEditingMember(null);
                  showToast('Member profile updated', 'info');
                }}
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
