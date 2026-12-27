import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import {
  MessageSquare,
  Save,
  Trash2,
  CheckCircle,
  RefreshCw,
  Mail,
  Phone,
  Building,
  Clock,
  Search,
  Filter,
  Eye,
  X
} from 'lucide-react';

interface ContactSubmission {
  id: number;
  full_name: string;
  email: string;
  company?: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied' | 'archived';
  created_at: string;
}

export const AdminContactSection: React.FC = () => {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'submissions' | 'settings'>('submissions');
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<ContactSubmission | null>(null);

  // Office Directory settings
  const [shjAddress, setShjAddress] = useState('P. O. Box 7970, SAIF Zone, Sharjah, United Arab Emirates');
  const [shjPhone, setShjPhone] = useState('+971 6 557 3924');
  const [indiaPhone, setIndiaPhone] = useState('+91 89714 82255');
  const [whatsappPhone, setWhatsappPhone] = useState('+91 8105233700');
  const [shjFax, setShjFax] = useState('+971 6 557 3925');
  const [shjEmail, setShjEmail] = useState('info@tcconsultancy.in');
  const [workingHours, setWorkingHours] = useState('Sunday – Thursday: 08:30 AM – 05:30 PM (GST & IST)');
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const loadSubmissions = async () => {
    setIsLoading(true);
    try {
      const res = await contentApi.getContactSubmissions();
      if (res && Array.isArray(res)) {
        setSubmissions(res);
      }
    } catch {
      // Fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
    const loadSettings = async () => {
      try {
        const s = await contentApi.getSettings();
        if (s) {
          if (s.office_address) setShjAddress(s.office_address);
          if (s.contact_phone) setShjPhone(s.contact_phone);
          if (s.contact_fax) setShjFax(s.contact_fax);
          if (s.contact_email) setShjEmail(s.contact_email);
          if (s.working_hours) setWorkingHours(s.working_hours);
        }
      } catch {
        // Fallback
      }
    };
    loadSettings();
  }, []);

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      const ok = await contentApi.updateContactStatus(id, status);
      if (ok) {
        setSubmissions(submissions.map((s) => (s.id === id ? { ...s, status: status as any } : s)));
        showToast(`Inquiry status updated to ${status.toUpperCase()}`, 'info');
      }
    } catch {
      showToast('Error updating status', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this inquiry message?')) return;
    try {
      const ok = await contentApi.deleteContactSubmission(id);
      if (ok) {
        setSubmissions(submissions.filter((s) => s.id !== id));
        if (selectedSubmission?.id === id) setSelectedSubmission(null);
        showToast('Inquiry removed', 'info');
      }
    } catch {
      showToast('Error deleting inquiry', 'error');
    }
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      const ok = await contentApi.saveSettings({
        office_address: shjAddress,
        contact_phone: shjPhone,
        contact_fax: shjFax,
        contact_email: shjEmail,
        working_hours: workingHours
      });
      if (ok) {
        showToast('Office contact settings saved to MySQL', 'success');
      }
    } catch {
      showToast('Error saving settings', 'error');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const filtered = submissions.filter(
    (s) =>
      s.full_name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.subject.toLowerCase().includes(search.toLowerCase()) ||
      s.message.toLowerCase().includes(search.toLowerCase())
  );

  const unreadCount = submissions.filter((s) => s.status === 'unread').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] uppercase tracking-wider font-mono mb-1">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>COMMUNICATION DESK</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            Contact & Inquiries Desk
          </h1>
          <p className="text-xs text-[#5A6678]">
            Manage client inquiry submissions, response statuses, and official Sharjah SAIF Zone office contact details.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('submissions')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'submissions'
                ? 'bg-[#0B1F3A] text-white shadow-xs'
                : 'bg-white border border-[#E3E6EB] text-[#5A6678] hover:text-[#0B1F3A]'
            }`}
          >
            <span>Customer Inquiries</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-mono">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'settings'
                ? 'bg-[#0B1F3A] text-white shadow-xs'
                : 'bg-white border border-[#E3E6EB] text-[#5A6678] hover:text-[#0B1F3A]'
            }`}
          >
            <span>Office Directory</span>
          </button>
        </div>
      </div>

      {/* Submissions Inbox View */}
      {activeTab === 'submissions' && (
        <div className="bg-white rounded-xl border border-[#E3E6EB] shadow-xs overflow-hidden">
          {/* Search bar */}
          <div className="p-3.5 border-b border-[#E3E6EB] bg-slate-50 flex items-center justify-between gap-4">
            <div className="relative w-full max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, email, subject..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#E3E6EB] bg-white focus:outline-none focus:border-[#F5A623]"
              />
            </div>
            <button
              onClick={loadSubmissions}
              className="px-3 py-1.5 rounded-lg border border-[#E3E6EB] bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {/* Submissions Table / Cards */}
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs font-mono">
              No customer inquiries found.
            </div>
          ) : (
            <div className="divide-y divide-[#E3E6EB]">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    item.status === 'unread' ? 'bg-amber-50/40' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-[#0B1F3A]">
                        {item.full_name}
                      </span>
                      {item.company && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                          {item.company}
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                          item.status === 'unread'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : item.status === 'replied'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {item.created_at}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-[#0B1F3A]">{item.subject}</div>

                    <p className="text-xs text-[#5A6678] line-clamp-2">{item.message}</p>

                    <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500 pt-1">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <a href={`mailto:${item.email}`} className="text-[#0B1F3A] hover:underline">
                          {item.email}
                        </a>
                      </span>
                      {item.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <a href={`tel:${item.phone}`} className="text-[#0B1F3A] hover:underline">
                            {item.phone}
                          </a>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setSelectedSubmission(item)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold transition flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>

                    {item.status === 'unread' && (
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'read')}
                        className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-800 hover:bg-amber-200 text-xs font-bold transition"
                      >
                        Mark Read
                      </button>
                    )}

                    {item.status !== 'replied' && (
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'replied')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold transition"
                      >
                        Mark Replied
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Office Settings View */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-xl border border-[#E3E6EB] shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#E3E6EB] pb-3">
            <h2 className="text-sm font-extrabold text-[#0B1F3A] uppercase font-mono tracking-wider">
              Sharjah SAIF Zone Headquarters & Directory
            </h2>
            <button
              onClick={handleSaveSettings}
              disabled={isSavingSettings}
              className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              {isSavingSettings ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Contact Info</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                Official Head Office Address
              </label>
              <textarea
                rows={2}
                value={shjAddress}
                onChange={(e) => setShjAddress(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                Direct Telephone Desk
              </label>
              <input
                type="text"
                value={shjPhone}
                onChange={(e) => setShjPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                Facsimile (Fax)
              </label>
              <input
                type="text"
                value={shjFax}
                onChange={(e) => setShjFax(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                India Office Telephone
              </label>
              <input
                type="text"
                value={indiaPhone}
                onChange={(e) => setIndiaPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                WhatsApp Direct Hotline
              </label>
              <input
                type="text"
                value={whatsappPhone}
                onChange={(e) => setWhatsappPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                Official Direct Email
              </label>
              <input
                type="email"
                value={shjEmail}
                onChange={(e) => setShjEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                Operating Hours (GST)
              </label>
              <input
                type="text"
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Inquiry Detail Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <span className="text-[10px] font-mono text-[#F5A623] uppercase font-bold">
                  INQUIRY #{selectedSubmission.id}
                </span>
                <h3 className="text-sm font-extrabold text-[#0B1F3A] uppercase">
                  {selectedSubmission.subject}
                </h3>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg space-y-1">
                <div><strong className="text-slate-700">From:</strong> {selectedSubmission.full_name}</div>
                <div><strong className="text-slate-700">Email:</strong> <a href={`mailto:${selectedSubmission.email}`} className="text-[#F5A623] underline">{selectedSubmission.email}</a></div>
                {selectedSubmission.company && <div><strong className="text-slate-700">Company:</strong> {selectedSubmission.company}</div>}
                {selectedSubmission.phone && <div><strong className="text-slate-700">Phone:</strong> {selectedSubmission.phone}</div>}
                <div><strong className="text-slate-700">Received:</strong> {selectedSubmission.created_at}</div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#0B1F3A] uppercase mb-1 font-mono">
                  Message Content:
                </label>
                <div className="p-3 rounded-lg border border-[#E3E6EB] bg-white leading-relaxed text-slate-800 whitespace-pre-wrap">
                  {selectedSubmission.message}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleUpdateStatus(selectedSubmission.id, 'replied');
                    setSelectedSubmission({ ...selectedSubmission, status: 'replied' });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold"
                >
                  Mark Replied
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-bold rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
