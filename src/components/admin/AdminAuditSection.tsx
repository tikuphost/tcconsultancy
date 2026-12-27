import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import {
  FileText,
  RefreshCw,
  Search,
  ShieldCheck,
  Clock,
  User,
  Activity
} from 'lucide-react';

interface AuditLogItem {
  id: number;
  action: string;
  details: string;
  username: string;
  ip_address: string;
  created_at: string;
}

export const AdminAuditSection: React.FC = () => {
  const { showToast } = useApp();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const res = await contentApi.getAuditLogs(100);
      if (res && Array.isArray(res)) {
        setLogs(res);
      }
    } catch {
      // Fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filtered = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      (l.details && l.details.toLowerCase().includes(search.toLowerCase())) ||
      (l.username && l.username.toLowerCase().includes(search.toLowerCase())) ||
      (l.ip_address && l.ip_address.includes(search))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] uppercase tracking-wider font-mono mb-1">
            <Activity className="w-3.5 h-3.5" />
            <span>SECURITY AUDIT TRAIL</span>
          </div>
          <h1 className="text-xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading">
            System Audit Log
          </h1>
          <p className="text-xs text-[#5A6678]">
            Tamper-evident record of administrative operations, login verifications, content modifications, and security events.
          </p>
        </div>

        <button
          onClick={loadLogs}
          className="bg-white border border-[#E3E6EB] hover:bg-slate-50 text-[#0B1F3A] font-bold text-xs uppercase px-4 py-2.5 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Audit Logs</span>
        </button>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-xl border border-[#E3E6EB] shadow-xs overflow-hidden">
        {/* Search */}
        <div className="p-3.5 border-b border-[#E3E6EB] bg-slate-50 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search audit actions, users, IPs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#E3E6EB] bg-white focus:outline-none focus:border-[#F5A623]"
            />
          </div>

          <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
            Showing {filtered.length} event(s)
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs font-mono">
            No audit log entries recorded.
          </div>
        ) : (
          <div className="divide-y divide-[#E3E6EB]">
            {filtered.map((log) => (
              <div
                key={log.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/70 transition"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-[#0B1F3A] font-mono">
                      {log.action}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                      IP: {log.ip_address || '127.0.0.1'}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {log.created_at}
                    </span>
                  </div>

                  <p className="text-xs text-[#5A6678] font-sans break-words">
                    {log.details || 'Event logged successfully'}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-slate-600 shrink-0 self-end md:self-auto">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-bold">{log.username || 'system'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
