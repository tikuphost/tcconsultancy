import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import { AdminUserItem } from '../../types';
import {
  ShieldCheck,
  Plus,
  Trash2,
  Edit2,
  Save,
  CheckCircle,
  RefreshCw,
  KeyRound,
  User,
  Mail,
  Shield,
  X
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

export const AdminUsersSection: React.FC = () => {
  const { showToast } = useApp();
  const [users, setUsers] = useState<AdminUserItem[]>(INITIAL_USERS);
  const [isLoading, setIsLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'super_admin' | 'website_admin' | 'content_editor' | 'blog_moderator' | 'support_agent'>('website_admin');

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const res = await contentApi.getAdminUsers();
      if (res && Array.isArray(res) && res.length > 0) {
        setUsers(res);
      }
    } catch {
      // Fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !name || !password) {
      showToast('Please fill in all required user fields', 'warning');
      return;
    }

    try {
      const res = await contentApi.saveAdminUser({
        username,
        name,
        email,
        password,
        role
      });
      if (res.success) {
        showToast(`User account created: ${username}`, 'success');
        setIsAddModalOpen(false);
        setUsername('');
        setName('');
        setEmail('');
        setPassword('');
        loadUsers();
      } else {
        showToast(res.error || 'Failed to create user', 'error');
      }
    } catch {
      showToast('Error creating user account', 'error');
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (id === 1) {
      showToast('Super Admin account cannot be deleted', 'error');
      return;
    }
    if (!window.confirm('Delete this administrator account?')) return;

    try {
      const res = await contentApi.deleteAdminUser(id);
      if (res.success) {
        setUsers(users.filter((u) => u.id !== id));
        showToast('User account deleted', 'info');
      } else {
        showToast(res.error || 'Failed to delete user', 'error');
      }
    } catch {
      showToast('Error removing user', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] uppercase tracking-wider font-mono mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>ROLE-BASED ACCESS CONTROL</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            Users & Permissions (RBAC)
          </h1>
          <p className="text-xs text-[#5A6678]">
            Manage administrative staff accounts, assign granular permissions, and govern password credentials.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2.5 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Admin User</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-[#E3E6EB] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#E3E6EB] bg-slate-50 flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#0B1F3A] uppercase font-mono">
            Active Accounts ({users.length})
          </span>
          <button
            onClick={loadUsers}
            className="text-xs font-bold text-slate-600 hover:text-[#0B1F3A] flex items-center gap-1"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="divide-y divide-[#E3E6EB]">
          {users.map((u) => (
            <div
              key={u.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-[#0B1F3A]">{u.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold uppercase">
                    {u.role.replace('_', ' ')}
                  </span>
                  {u.id === 1 && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/80 font-bold">
                      PRIMARY
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-500 font-mono">
                  Username: <strong className="text-slate-700">{u.username}</strong> • Email: {u.email}
                </div>

                <div className="text-[11px] text-slate-400 font-mono">
                  Created: {u.created_at || '2026-01-01'} • Last Login: {u.last_login_at || 'Recently'}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                {u.id !== 1 && (
                  <button
                    onClick={() => handleDeleteUser(u.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                    title="Delete User"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-[#0B1F3A] uppercase font-mono">
                Create New Admin Account
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Eng. Khalid Al-Suwaidi"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. ksuwaidi"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Work Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@tcconsultancy.net"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">Role & Permissions</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB] bg-white"
                >
                  <option value="super_admin">Super Admin (Full Access)</option>
                  <option value="website_admin">Website Admin (Content & Settings)</option>
                  <option value="content_editor">Content Editor (Pages & Projects)</option>
                  <option value="blog_moderator">Blog Moderator (Articles & Reviews)</option>
                  <option value="support_agent">Support Agent (Chat & Inquiries)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase rounded-lg"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
