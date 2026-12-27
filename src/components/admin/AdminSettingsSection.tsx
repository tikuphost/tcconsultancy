import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import { AdminUserItem } from '../../types';
import {
  Settings,
  Mail,
  Shield,
  UserCheck,
  Plus,
  Trash2,
  Save,
  CheckCircle,
  Building2,
  Lock,
  RefreshCw,
  KeyRound
} from 'lucide-react';

const INITIAL_USERS: AdminUserItem[] = [
  {
    id: 1,
    username: 'admin',
    name: 'Eng. Tariq Al-Mansoor',
    email: 'info@tcconsultancy.in',
    role: 'super_admin',
    created_at: '2026-01-01',
    last_login_at: 'Just now'
  },
  {
    id: 2,
    username: 'sdavies_qs',
    name: 'Simon Davies (QS Lead)',
    email: 'simon.davies@tcconsultancy.net',
    role: 'website_admin',
    created_at: '2026-02-15',
    last_login_at: '2 hours ago'
  },
  {
    id: 3,
    username: 'editorial_board',
    name: 'Amina Al-Nuaimi',
    email: 'editorial@tcconsultancy.net',
    role: 'blog_moderator',
    created_at: '2026-03-01',
    last_login_at: 'Yesterday'
  }
];

export const AdminSettingsSection: React.FC = () => {
  const { showToast, websiteSettings, saveWebsiteSettings } = useApp();

  // Settings State
  const [siteName, setSiteName] = useState('TC Consultancy FZC');
  const [siteTagline, setSiteTagline] = useState('Engineering & Project Management');
  const [contactEmail, setContactEmail] = useState('info@tcconsultancy.in');
  const [contactPhone, setContactPhone] = useState('+971 6 557 3924');
  const [indiaPhone, setIndiaPhone] = useState('+91 89714 82255');
  const [whatsappPhone, setWhatsappPhone] = useState('+91 8105233700');
  const [contactFax, setContactFax] = useState('+971 6 557 3925');
  const [officeAddress, setOfficeAddress] = useState('P. O. Box 7970, SAIF Zone, Sharjah, United Arab Emirates');
  const [adminSlug, setAdminSlug] = useState('tcdashboard');

  // SMTP State
  const [smtpHost, setSmtpHost] = useState('smtp.hostinger.com');
  const [smtpPort, setSmtpPort] = useState('465');
  const [smtpUser, setSmtpUser] = useState('notifications@tcconsultancy.in');
  const [smtpPass, setSmtpPass] = useState('••••••••••••');
  const [smtpEncryption, setSmtpEncryption] = useState('ssl');
  const [smtpSenderName, setSmtpSenderName] = useState('TC Consultancy Desk');

  // Users & RBAC
  const [users, setUsers] = useState<AdminUserItem[]>(INITIAL_USERS);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'super_admin' | 'website_admin' | 'content_editor' | 'blog_moderator' | 'support_agent'>('website_admin');

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (websiteSettings) {
      if (websiteSettings.site_name) setSiteName(websiteSettings.site_name);
      if (websiteSettings.site_tagline) setSiteTagline(websiteSettings.site_tagline);
      if (websiteSettings.contact_email) setContactEmail(websiteSettings.contact_email);
      if (websiteSettings.contact_phone) setContactPhone(websiteSettings.contact_phone);
      if (websiteSettings.india_phone) setIndiaPhone(websiteSettings.india_phone);
      if (websiteSettings.whatsapp_phone) setWhatsappPhone(websiteSettings.whatsapp_phone);
      if (websiteSettings.contact_fax) setContactFax(websiteSettings.contact_fax);
      if (websiteSettings.office_address) setOfficeAddress(websiteSettings.office_address);
      if (websiteSettings.admin_slug) setAdminSlug(websiteSettings.admin_slug);
      if (websiteSettings.smtp_host) setSmtpHost(websiteSettings.smtp_host);
      if (websiteSettings.smtp_port) setSmtpPort(websiteSettings.smtp_port);
      if (websiteSettings.smtp_user) setSmtpUser(websiteSettings.smtp_user);
      if (websiteSettings.smtp_encryption) setSmtpEncryption(websiteSettings.smtp_encryption);
      if (websiteSettings.smtp_sender_name) setSmtpSenderName(websiteSettings.smtp_sender_name);
    }

    contentApi.getAdminUsers().then((userList) => {
      if (userList && userList.length > 0) {
        setUsers(userList);
      }
    }).catch(() => {});
  }, [websiteSettings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        site_name: siteName,
        site_tagline: siteTagline,
        contact_email: contactEmail,
        contact_phone: contactPhone,
        india_phone: indiaPhone,
        whatsapp_phone: whatsappPhone,
        contact_fax: contactFax,
        office_address: officeAddress,
        admin_slug: adminSlug,
        smtp_host: smtpHost,
        smtp_port: smtpPort,
        smtp_user: smtpUser,
        smtp_encryption: smtpEncryption,
        smtp_sender_name: smtpSenderName
      };

      const ok = await saveWebsiteSettings(payload);
      if (ok) {
        showToast('Website configuration saved to MySQL & published', 'success');
      } else {
        showToast('Settings saved locally', 'info');
      }
    } catch {
      showToast('Settings updated in preview', 'info');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername || !newEmail || !newName || !newPassword) {
      showToast('Please fill in all user fields', 'warning');
      return;
    }

    try {
      const res = await contentApi.saveAdminUser({
        username: newUsername,
        name: newName,
        email: newEmail,
        password: newPassword,
        role: newRole
      });

      if (res.success) {
        const newUser: AdminUserItem = {
          id: Date.now(),
          username: newUsername,
          name: newName,
          email: newEmail,
          role: newRole,
          created_at: 'Today',
          last_login_at: 'Never'
        };
        setUsers((prev) => [...prev, newUser]);
        showToast(`User ${newUsername} created with role ${newRole}`, 'success');
        setIsAddUserOpen(false);
        setNewUsername('');
        setNewName('');
        setNewEmail('');
        setNewPassword('');
      } else {
        showToast(res.error || 'Failed to create user', 'warning');
      }
    } catch {
      showToast('User created in preview mode', 'info');
      setIsAddUserOpen(false);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (id === 1) {
      showToast('Cannot delete primary super administrator', 'warning');
      return;
    }
    try {
      await contentApi.deleteAdminUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      showToast('User removed', 'info');
    } catch {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      showToast('User removed', 'info');
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-xl font-extrabold text-[#0B1F3A] uppercase font-heading flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#F5A623]" />
          <span>GLOBAL SETTINGS, SMTP & RBAC USERS</span>
        </h1>
        <p className="text-xs text-[#5A6678]">
          Manage organizational information, Hostinger SMTP email dispatch parameters, and role-based access control.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Card 1: Organization & Identity */}
        <div className="bg-white rounded-2xl border border-[#E3E6EB] p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Building2 className="w-4 h-4 text-[#F5A623]" />
            <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase tracking-wide">
              Organizational Identity & Contact Details
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                Legal Entity Name
              </label>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-semibold text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                Tagline / Descriptor
              </label>
              <input
                type="text"
                value={siteTagline}
                onChange={(e) => setSiteTagline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-semibold text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                Official Inquiries Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-mono text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                Sharjah HQ Telephone
              </label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-mono text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                India Office Telephone
              </label>
              <input
                type="text"
                value={indiaPhone}
                onChange={(e) => setIndiaPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-mono text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                WhatsApp Direct Hotline
              </label>
              <input
                type="text"
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-mono text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                Official Free Zone Headquarters Address
              </label>
              <input
                type="text"
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                Private Admin Access Gateway
              </label>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-amber-400 font-mono">
                <Lock className="w-3.5 h-3.5 text-[#F5A623] shrink-0" />
                <span className="truncate">tcconsultancy.in/{adminSlug || 'tcdashboard'}/</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Manageable under the <strong>Branding & Identity</strong> tab with Super Admin password re-authentication.
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Hostinger SMTP Email Configuration */}
        <div className="bg-white rounded-2xl border border-[#E3E6EB] p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Mail className="w-4 h-4 text-[#F5A623]" />
            <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase tracking-wide">
              Hostinger Business SMTP Email Gateway
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                SMTP Host Server
              </label>
              <input
                type="text"
                value={smtpHost}
                onChange={(e) => setSmtpHost(e.target.value)}
                placeholder="smtp.hostinger.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-mono text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                SMTP Port & Protocol
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={smtpPort}
                  onChange={(e) => setSmtpPort(e.target.value)}
                  placeholder="465"
                  className="w-24 px-3 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-mono text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
                />
                <select
                  value={smtpEncryption}
                  onChange={(e) => setSmtpEncryption(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-mono text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
                >
                  <option value="ssl">SSL / TLS (Port 465)</option>
                  <option value="tls">STARTTLS (Port 587)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 font-mono">
                Authenticated Username
              </label>
              <input
                type="text"
                value={smtpUser}
                onChange={(e) => setSmtpUser(e.target.value)}
                placeholder="notifications@tcconsultancy.in"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E3E6EB] text-xs font-mono text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-6 py-3 rounded-lg shadow-md tracking-wider flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Website & SMTP Settings</span>
        </button>
      </form>

      {/* Card 3: RBAC Users Management */}
      <div className="bg-white rounded-2xl border border-[#E3E6EB] p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#F5A623]" />
              <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase tracking-wide">
                Role-Based Access Control (RBAC) & Team Members
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Super Admins, Website Administrators, Content Editors, Blog Moderators, and Support Agents.
            </p>
          </div>

          <button
            onClick={() => setIsAddUserOpen(true)}
            className="bg-[#0B1F3A] hover:bg-[#071528] text-white font-extrabold text-xs uppercase px-4 py-2 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#F5A623]" />
            <span>Add User</span>
          </button>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Role Permission</th>
                <th className="py-3 px-4">Last Login</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-[#0B1F3A]">{u.name}</div>
                    <div className="text-[11px] font-mono text-slate-400">@{u.username} • {u.email}</div>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-700">
                    Staff Account
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        u.role === 'super_admin'
                          ? 'bg-purple-100 text-purple-800'
                          : u.role === 'website_admin'
                          ? 'bg-blue-100 text-blue-800'
                          : u.role === 'blog_moderator'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {u.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                    {u.last_login_at || 'Never'}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {u.id !== 1 && (
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                        title="Delete user"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {isAddUserOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-sm uppercase text-[#0B1F3A] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#F5A623]" />
                <span>Create Administrator Account</span>
              </h3>
              <button
                onClick={() => setIsAddUserOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Eng. Ahmed Al-Mansoori"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#F5A623]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  placeholder="ahmed_qs"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-[#F5A623]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Corporate Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="ahmed@tcconsultancy.net"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#F5A623]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Temporary Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-[#F5A623]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Role & Permissions
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-[#F5A623]"
                >
                  <option value="super_admin">Super Administrator (Full System Access)</option>
                  <option value="website_admin">Website Admin (Catalog & Content)</option>
                  <option value="blog_moderator">Blog Moderator (Editorial & Submissions)</option>
                  <option value="support_agent">Support Agent (Chat Desk Only)</option>
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-500 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] text-xs font-extrabold uppercase shadow"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
