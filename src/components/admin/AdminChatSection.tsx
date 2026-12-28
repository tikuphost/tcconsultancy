import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ChatSession, ChatMessage } from '../../types';
import {
  Search,
  Tag,
  Send,
  X,
  Plus,
  Clock,
  CheckCircle2,
  RotateCcw,
  RefreshCw,
  MessageSquare,
  PanelRight,
  ChevronLeft,
  Trash2,
  Mail,
  Building2,
  MapPin,
  SlidersHorizontal,
  Check,
  Loader2,
} from 'lucide-react';

const QUICK_REPLIES = [
  {
    label: 'Welcome & SLA',
    text: 'Good day. Thank you for contacting TC Consultancy FZC. How may our engineering directors assist with your project today?',
  },
  {
    label: 'Request Scope / BOQ',
    text: 'Thank you for sharing the overview. Could you please confirm the approximate project area, location, and target timeline so our Chartered Quantity Surveyor can prepare an indicative proposal?',
  },
  {
    label: 'Direct Office Contact',
    text: 'Our headquarters is located at SAIF Zone, Sharjah (P.O. Box 7970). You can also reach our engineering desk directly at +971 6 557 3924 or info@tcconsultancy.in.',
  },
];

function getInitials(name?: string): string {
  const clean = (name || 'Visitor').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase() || 'VI';
}

function formatShortTime(session?: ChatSession | null): string {
  if (!session) return '';
  const raw = session.lastMessageTime || session.lastActive || session.updatedAt || session.createdAt;
  if (!raw) return '';
  const str = String(raw).trim();
  if (str.includes('T')) {
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      const now = new Date();
      const sameDay =
        parsed.getDate() === now.getDate() &&
        parsed.getMonth() === now.getMonth() &&
        parsed.getFullYear() === now.getFullYear();
      return sameDay
        ? parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : parsed.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
    return str.split('T')[0];
  }
  return str.length > 16 ? str.slice(0, 16) : str;
}

function formatStatusLabel(status?: string): string {
  switch (status) {
    case 'resolved':
      return 'Resolved';
    case 'pending':
      return 'Pending';
    case 'waiting_agent':
    case 'active':
    case 'open':
    default:
      return 'Open';
  }
}

export const AdminChatSection: React.FC = () => {
  const {
    chatSessions,
    activeSessionId,
    setActiveSessionId,
    sendStaffMessage,
    markSessionRead,
    deleteChatSession,
    updateSessionTags,
    updateSessionStatus,
    updateSessionPriority,
    updateSessionNotes,
    assignSessionAgent,
    refreshChatSessions,
    isChatSyncing,
    lastChatSyncedAt,
    chatTags,
    createChatTag,
    aboutTeam,
    showToast,
  } = useApp();

  // Inbox filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'unread' | 'resolved'>('all');
  const [selectedFilterTags, setSelectedFilterTags] = useState<string[]>([]);
  const [showTagFilterMenu, setShowTagFilterMenu] = useState(false);

  // Responsive & panel layout state
  const [mobileView, setMobileView] = useState<'list' | 'thread'>('list');
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);

  // Composer & details state
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [staffNotes, setStaffNotes] = useState('');
  const [notesSavedAt, setNotesSavedAt] = useState<string | null>(null);
  const [newTagInput, setNewTagInput] = useState('');
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const tagDropdownRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (tagDropdownRef.current && !tagDropdownRef.current.contains(e.target as Node)) {
        setShowTagDropdown(false);
      }
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target as Node)) {
        setShowTagFilterMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sanitize sessions cleanly
  const sanitizedSessions: ChatSession[] = useMemo(() => {
    if (!Array.isArray(chatSessions)) return [];
    return chatSessions
      .filter((s): s is ChatSession => s !== null && typeof s === 'object')
      .map((s, idx) => {
        const id = s.id ? String(s.id) : `session-${100 + idx}`;
        const rawMsgs = Array.isArray(s.messages) ? s.messages : [];
        const messages: ChatMessage[] = rawMsgs
          .filter((m): m is ChatMessage => m !== null && typeof m === 'object')
          .map((m, mIdx) => ({
            id: m.id ? String(m.id) : `msg-${id}-${mIdx}`,
            sessionId: id,
            sender: m.sender || 'customer',
            senderName:
              m.senderName ||
              (m.sender === 'customer' ? s.customerName || 'Client' : 'TC Consultancy'),
            message:
              typeof m.message === 'string'
                ? m.message
                : String((m as any).text || (m as any).content || ''),
            timestamp: typeof m.timestamp === 'string' ? m.timestamp : 'Just now',
            read: Boolean(m.read),
            attachments: Array.isArray(m.attachments)
              ? m.attachments.map(String).filter(Boolean)
              : [],
          }));

        const lastMsg = messages.length > 0 ? messages[messages.length - 1] : null;
        const unread =
          typeof s.unreadAdminCount === 'number'
            ? s.unreadAdminCount
            : typeof s.unreadStaffCount === 'number'
            ? s.unreadStaffCount
            : 0;

        return {
          id,
          contactIdentifier: s.contactIdentifier || s.customerEmail || '',
          customerName: s.customerName || 'Website Visitor',
          customerEmail: s.customerEmail || '',
          customerCompany: s.customerCompany || 'Direct Inquiry',
          customerCountry: s.customerCountry || 'UAE',
          status: s.status || 'open',
          priority: s.priority || 'normal',
          tags: Array.isArray(s.tags) ? s.tags.filter(Boolean).map(String) : [],
          adminNotes: s.adminNotes || s.staffNotes || '',
          staffNotes: s.staffNotes || s.adminNotes || '',
          assignedAgent: s.assignedAgent || 'Unassigned',
          lastActive: s.lastActive || s.lastMessageTime || s.updatedAt || s.createdAt || '',
          lastMessageText: s.lastMessageText || lastMsg?.message || 'Conversation started',
          lastMessageTime: s.lastMessageTime || s.lastActive || '',
          unreadAdminCount: unread,
          unreadStaffCount: unread,
          unreadCustomerCount:
            typeof s.unreadCustomerCount === 'number' ? s.unreadCustomerCount : 0,
          createdAt: s.createdAt || new Date().toISOString(),
          updatedAt: s.updatedAt || new Date().toISOString(),
          messages,
        };
      });
  }, [chatSessions]);

  // Active session lookup
  const activeSession = useMemo(() => {
    if (sanitizedSessions.length === 0) return null;
    return sanitizedSessions.find((s) => s.id === activeSessionId) || sanitizedSessions[0] || null;
  }, [sanitizedSessions, activeSessionId]);

  // Summary metrics
  const openCount = useMemo(
    () => sanitizedSessions.filter((s) => s.status !== 'resolved').length,
    [sanitizedSessions]
  );
  const unreadTotal = useMemo(
    () => sanitizedSessions.reduce((sum, s) => sum + (s.unreadAdminCount || 0), 0),
    [sanitizedSessions]
  );

  // Consultant options from team + current assignee
  const consultantOptions = useMemo(() => {
    const names = new Set<string>(['Unassigned']);
    (aboutTeam || []).forEach((member) => {
      if (member?.name) names.add(member.name);
    });
    if (activeSession?.assignedAgent) {
      names.add(activeSession.assignedAgent);
    }
    return Array.from(names);
  }, [aboutTeam, activeSession?.assignedAgent]);

  // Sync notes & reset delete confirmation when switching threads
  useEffect(() => {
    if (activeSession) {
      setStaffNotes(activeSession.adminNotes || activeSession.staffNotes || '');
      setNotesSavedAt(null);
      setConfirmDeleteId(null);
    }
  }, [activeSession?.id]);

  // Auto-scroll when messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.id, activeSession?.messages?.length]);

  // Filtered sessions
  const filteredSessions = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return sanitizedSessions.filter((s) => {
      const matchesSearch =
        !query ||
        s.customerName.toLowerCase().includes(query) ||
        s.customerEmail.toLowerCase().includes(query) ||
        s.customerCompany.toLowerCase().includes(query) ||
        s.lastMessageText.toLowerCase().includes(query) ||
        s.messages.some((m) => m.message.toLowerCase().includes(query));

      const isResolved = s.status === 'resolved';
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'open' && !isResolved) ||
        (statusFilter === 'unread' && (s.unreadAdminCount || 0) > 0) ||
        (statusFilter === 'resolved' && isResolved);

      const matchesTags =
        selectedFilterTags.length === 0 ||
        selectedFilterTags.some((t) => s.tags.includes(t));

      return matchesSearch && matchesStatus && matchesTags;
    });
  }, [sanitizedSessions, searchQuery, statusFilter, selectedFilterTags]);

  const handleSelectSession = (session: ChatSession) => {
    setActiveSessionId(session.id);
    setMobileView('thread');
    if ((session.unreadAdminCount || 0) > 0) {
      markSessionRead(session.id);
    }
  };

  const handleSendReply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed || !activeSession || isSending) return;

    setIsSending(true);
    setReplyText('');
    const ok = await sendStaffMessage(activeSession.id, trimmed);
    if (!ok) {
      setReplyText(trimmed);
    }
    setIsSending(false);
    composerRef.current?.focus();
  };

  const handleApplyQuickReply = (text: string) => {
    setReplyText(text);
    composerRef.current?.focus();
  };

  const handleAddTag = (tagName: string) => {
    if (!activeSession) return;
    const clean = tagName.trim();
    if (!clean) return;
    const current = activeSession.tags || [];
    if (current.includes(clean)) {
      showToast(`"${clean}" is already on this chat`, 'info');
      setNewTagInput('');
      setShowTagDropdown(false);
      return;
    }

    const exists = (chatTags || []).some(
      (t) => (t.name || t.label || '').toLowerCase() === clean.toLowerCase()
    );
    if (!exists) {
      createChatTag(clean, '#2563EB');
    }

    updateSessionTags(activeSession.id, [...current, clean]);
    setNewTagInput('');
    setShowTagDropdown(false);
  };

  const handleRemoveTag = (tagName: string) => {
    if (!activeSession) return;
    updateSessionTags(
      activeSession.id,
      (activeSession.tags || []).filter((t) => t !== tagName)
    );
  };

  const handleSaveNotes = () => {
    if (!activeSession) return;
    updateSessionNotes(activeSession.id, staffNotes);
    setNotesSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  const handleConfirmDelete = async () => {
    if (!activeSession || isDeleting) return;
    setIsDeleting(true);
    const ok = await deleteChatSession(activeSession.id);
    setIsDeleting(false);
    if (ok) {
      setConfirmDeleteId(null);
      setMobileView('list');
    }
  };

  const toggleFilterTag = (tagName: string) => {
    setSelectedFilterTags((prev) =>
      prev.includes(tagName) ? prev.filter((t) => t !== tagName) : [...prev, tagName]
    );
  };

  const notesDirty =
    activeSession !== null && staffNotes !== (activeSession.adminNotes || activeSession.staffNotes || '');

  const isActiveResolved = activeSession?.status === 'resolved';

  return (
    <div className="h-[calc(100vh-132px)] min-h-[560px] flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Calm Workspace Top Bar */}
      <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-sm font-semibold text-slate-900 tracking-tight">Live Chat</h2>
          <span className="hidden sm:inline text-slate-300">|</span>
          <p className="hidden sm:block text-xs text-slate-500 tabular-nums truncate">
            {openCount} open · {unreadTotal} unread · {sanitizedSessions.length} total
            {lastChatSyncedAt ? ` · Updated ${lastChatSyncedAt}` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={() => refreshChatSessions(false)}
          disabled={isChatSyncing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isChatSyncing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* ======================================================= */}
        {/* LEFT PANE: CONVERSATION INBOX                           */}
        {/* ======================================================= */}
        <aside
          className={`${
            mobileView === 'thread' ? 'hidden lg:flex' : 'flex'
          } w-full lg:w-80 xl:w-[340px] border-r border-slate-200 flex-col bg-white shrink-0 min-h-0`}
        >
          {/* Search & Filters */}
          <div className="p-3.5 border-b border-slate-100 space-y-2.5 shrink-0">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search client, company, message..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 bg-slate-50/70 focus:bg-white transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Compact Tag Filter Popover */}
              <div className="relative" ref={filterMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowTagFilterMenu((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
                    selectedFilterTags.length > 0
                      ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                  title="Filter by tag"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  {selectedFilterTags.length > 0 && (
                    <span className="tabular-nums">{selectedFilterTags.length}</span>
                  )}
                </button>

                {showTagFilterMenu && (
                  <div className="absolute right-0 mt-1.5 w-56 bg-white border border-slate-200 rounded-xl shadow-lg z-30 p-2">
                    <div className="flex items-center justify-between px-2 py-1 mb-1 border-b border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-700">Filter by tag</span>
                      {selectedFilterTags.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedFilterTags([])}
                          className="text-[11px] text-slate-500 hover:text-slate-900 cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div className="max-h-52 overflow-y-auto space-y-0.5">
                      {(chatTags || []).length === 0 ? (
                        <p className="text-xs text-slate-400 px-2 py-2">No tags created yet.</p>
                      ) : (
                        (chatTags || []).map((tag) => {
                          const tagName = tag.name || tag.label || '';
                          if (!tagName) return null;
                          const checked = selectedFilterTags.includes(tagName);
                          return (
                            <button
                              key={tag.id || tagName}
                              type="button"
                              onClick={() => toggleFilterTag(tagName)}
                              className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs hover:bg-slate-50 transition cursor-pointer text-left"
                            >
                              <span className="flex items-center gap-2 text-slate-700 truncate">
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{ backgroundColor: tag.color || tag.colour || '#3B82F6' }}
                                />
                                <span className="truncate">{tagName}</span>
                              </span>
                              {checked && <Check className="w-3.5 h-3.5 text-[#0B1F3A] shrink-0" />}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Clean Segmented Filter */}
            <div className="grid grid-cols-4 rounded-lg bg-slate-100 p-0.5 text-[11px] font-medium">
              {(['all', 'open', 'unread', 'resolved'] as const).map((tab) => {
                const active = statusFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`py-1 rounded-md capitalize transition cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {selectedFilterTags.length > 0 && (
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                <span className="truncate">
                  Tag: <strong className="text-slate-800 font-medium">{selectedFilterTags.join(', ')}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedFilterTags([])}
                  className="text-slate-500 hover:text-slate-900 ml-2 shrink-0 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredSessions.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <MessageSquare className="w-7 h-7 text-slate-300 mx-auto mb-2.5" />
                <p className="text-xs font-medium text-slate-700">No conversations found</p>
                <p className="text-xs text-slate-400 mt-1">
                  {sanitizedSessions.length === 0
                    ? 'New messages sent from the website chat will appear here.'
                    : 'Try clearing your search or switching filters.'}
                </p>
              </div>
            ) : (
              filteredSessions.map((session) => {
                const isSelected = session.id === activeSession?.id;
                const unreadCount = session.unreadAdminCount || 0;
                const lastMsg =
                  session.messages.length > 0
                    ? session.messages[session.messages.length - 1]
                    : null;
                const previewText = lastMsg?.message || session.lastMessageText || 'No messages yet';

                return (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => handleSelectSession(session)}
                    className={`w-full text-left px-4 py-3.5 transition cursor-pointer block ${
                      isSelected ? 'bg-slate-100/90' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5 ${
                          isSelected || unreadCount > 0
                            ? 'bg-[#0B1F3A] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {getInitials(session.customerName)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs truncate ${
                              unreadCount > 0
                                ? 'font-semibold text-slate-900'
                                : 'font-medium text-slate-800'
                            }`}
                          >
                            {session.customerName}
                          </span>
                          <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                            {formatShortTime(session)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <span className="text-[11px] text-slate-500 truncate">
                            {session.customerCompany}
                            {session.priority === 'urgent' ? ' · Urgent' : ''}
                            {session.status === 'resolved' ? ' · Resolved' : ''}
                          </span>
                          {unreadCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#0B1F3A] text-white text-[10px] font-semibold leading-none tabular-nums shrink-0">
                              {unreadCount}
                            </span>
                          )}
                        </div>

                        <p
                          className={`text-xs truncate mt-1.5 ${
                            unreadCount > 0 ? 'text-slate-800 font-medium' : 'text-slate-500'
                          }`}
                        >
                          {lastMsg && lastMsg.sender !== 'customer' && lastMsg.sender !== 'system'
                            ? `You: ${previewText}`
                            : previewText}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* ======================================================= */}
        {/* CENTER PANE: ACTIVE CONVERSATION                        */}
        {/* ======================================================= */}
        <section
          className={`${
            mobileView === 'list' ? 'hidden lg:flex' : 'flex'
          } flex-1 flex-col bg-white min-w-0 min-h-0`}
        >
          {activeSession ? (
            <>
              {/* Conversation Header */}
              <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 bg-white">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileView('list')}
                    className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                    aria-label="Back to conversations"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="w-9 h-9 rounded-full bg-[#0B1F3A] text-white flex items-center justify-center font-semibold text-xs shrink-0">
                    {getInitials(activeSession.customerName)}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">
                        {activeSession.customerName}
                      </h3>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        · {formatStatusLabel(activeSession.status)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {activeSession.customerCompany}
                      {activeSession.customerEmail ? ` · ${activeSession.customerEmail}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateSessionStatus(
                        activeSession.id,
                        isActiveResolved ? 'open' : 'resolved'
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
                      isActiveResolved
                        ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        : 'border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/70'
                    }`}
                  >
                    {isActiveResolved ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Reopen</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Mark resolved</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsDetailsOpen((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
                      isDetailsOpen
                        ? 'border-slate-300 bg-slate-100 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                    title="Toggle client details"
                  >
                    <PanelRight className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Details</span>
                  </button>
                </div>
              </div>

              {/* Message Stream */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 bg-slate-50/50">
                {activeSession.messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <Clock className="w-6 h-6 text-slate-300 mb-2" />
                    <p className="text-xs font-medium text-slate-600">No messages in this thread yet</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-xs">
                      Send a reply below and it will appear directly in the client&apos;s chat window.
                    </p>
                  </div>
                ) : (
                  activeSession.messages.map((msg, idx) => {
                    const isCustomer = msg.sender === 'customer';
                    const isSystem = msg.sender === 'system';

                    if (isSystem) {
                      return (
                        <div key={msg.id || idx} className="flex justify-center py-1">
                          <div className="max-w-md px-3.5 py-2 rounded-lg bg-slate-100 text-slate-600 text-xs text-center leading-relaxed">
                            {msg.message}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={msg.id || idx}
                        className={`flex flex-col ${isCustomer ? 'items-start' : 'items-end'}`}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1 px-1">
                          <span className="font-medium text-slate-500">
                            {isCustomer ? activeSession.customerName : msg.senderName || 'TC Consultancy'}
                          </span>
                          <span>·</span>
                          <span className="tabular-nums">{msg.timestamp}</span>
                        </div>

                        <div
                          className={`max-w-[82%] sm:max-w-[74%] px-4 py-2.5 rounded-2xl text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                            isCustomer
                              ? 'bg-white text-slate-800 border border-slate-200 rounded-tl-sm'
                              : 'bg-[#0B1F3A] text-white rounded-tr-sm'
                          }`}
                        >
                          {msg.message}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Replies Strip */}
              <div className="px-4 sm:px-5 py-2 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto shrink-0">
                <span className="text-[11px] font-medium text-slate-400 shrink-0">Quick replies:</span>
                {QUICK_REPLIES.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleApplyQuickReply(item.text)}
                    className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs whitespace-nowrap transition cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSendReply}
                className="px-4 sm:px-5 py-3 bg-white border-t border-slate-200 shrink-0"
              >
                <div className="flex items-end gap-2.5 rounded-xl border border-slate-200 focus-within:border-[#0B1F3A] bg-slate-50/50 focus-within:bg-white p-2 transition">
                  <textarea
                    ref={composerRef}
                    rows={2}
                    placeholder={`Reply to ${activeSession.customerName}...`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendReply();
                      }
                    }}
                    className="flex-1 bg-transparent px-2 py-1 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none resize-none"
                  />

                  <button
                    type="submit"
                    disabled={!replyText.trim() || isSending}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#132f54] text-white text-xs font-semibold transition disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    {isSending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Send</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 px-1">
                  Press Enter to send · Shift + Enter for a new line
                </p>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="w-8 h-8 text-slate-300 mb-3" />
              <p className="text-sm font-medium text-slate-700">Select a conversation</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Choose a client inquiry from the left list to read messages and send live replies.
              </p>
            </div>
          )}
        </section>

        {/* ======================================================= */}
        {/* RIGHT PANE: CLIENT DETAILS & WORKFLOW (TOGGLEABLE)      */}
        {/* ======================================================= */}
        {activeSession && isDetailsOpen && (
          <aside className="hidden md:flex w-72 xl:w-80 border-l border-slate-200 bg-white flex-col overflow-y-auto shrink-0">
            <div className="p-5 space-y-6 text-xs">
              {/* Client Details */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Client Details
                </h4>
                <div className="space-y-2.5 text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400">Company</p>
                      <p className="font-medium text-slate-900 break-words">
                        {activeSession.customerCompany || 'Direct Inquiry'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400">Email</p>
                      {activeSession.customerEmail ? (
                        <a
                          href={`mailto:${activeSession.customerEmail}`}
                          className="font-medium text-[#0B1F3A] hover:underline break-all"
                        >
                          {activeSession.customerEmail}
                        </a>
                      ) : (
                        <p className="text-slate-500">Not provided</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400">Region</p>
                      <p className="font-medium text-slate-900">{activeSession.customerCountry || 'UAE'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Workflow Controls */}
              <div className="pt-5 border-t border-slate-100 space-y-3">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Status & Assignment
                </h4>

                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Conversation status</label>
                    <select
                      value={
                        activeSession.status === 'resolved'
                          ? 'resolved'
                          : activeSession.status === 'pending'
                          ? 'pending'
                          : 'open'
                      }
                      onChange={(e) =>
                        updateSessionStatus(activeSession.id, e.target.value as ChatSession['status'])
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-medium focus:outline-none focus:border-slate-400 cursor-pointer"
                    >
                      <option value="open">Open</option>
                      <option value="pending">Pending client reply</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Priority</label>
                    <select
                      value={activeSession.priority || 'normal'}
                      onChange={(e) =>
                        updateSessionPriority(activeSession.id, e.target.value as ChatSession['priority'])
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-medium focus:outline-none focus:border-slate-400 cursor-pointer"
                    >
                      <option value="normal">Normal</option>
                      <option value="urgent">Urgent</option>
                      <option value="low">Low</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Assigned consultant</label>
                    <select
                      value={activeSession.assignedAgent || 'Unassigned'}
                      onChange={(e) => assignSessionAgent(activeSession.id, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-medium focus:outline-none focus:border-slate-400 cursor-pointer"
                    >
                      {consultantOptions.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="pt-5 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Tag className="w-3 h-3" />
                    <span>Tags</span>
                  </h4>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {activeSession.tags.length}
                  </span>
                </div>

                {activeSession.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {activeSession.tags.map((tName) => {
                      const tagDef = (chatTags || []).find((t) => (t.name || t.label) === tName);
                      const dotColor = tagDef?.color || tagDef?.colour || '#3B82F6';
                      return (
                        <span
                          key={tName}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-slate-200 bg-slate-50 text-slate-700 text-[11px] font-medium"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span>{tName}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tName)}
                            className="text-slate-400 hover:text-slate-700 cursor-pointer"
                            aria-label={`Remove ${tName}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="relative" ref={tagDropdownRef}>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="Add or create tag..."
                      value={newTagInput}
                      onChange={(e) => {
                        setNewTagInput(e.target.value);
                        setShowTagDropdown(true);
                      }}
                      onFocus={() => setShowTagDropdown(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newTagInput.trim()) {
                          e.preventDefault();
                          handleAddTag(newTagInput);
                        }
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                    />
                    <button
                      type="button"
                      disabled={!newTagInput.trim()}
                      onClick={() => handleAddTag(newTagInput)}
                      className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 disabled:opacity-40 cursor-pointer"
                      title="Add tag"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {showTagDropdown && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-30 max-h-44 overflow-y-auto divide-y divide-slate-100">
                      {(chatTags || [])
                        .filter((t) => {
                          const tName = t.name || t.label || '';
                          return (
                            tName &&
                            !activeSession.tags.includes(tName) &&
                            tName.toLowerCase().includes(newTagInput.toLowerCase())
                          );
                        })
                        .map((tag) => {
                          const tName = tag.name || tag.label || '';
                          return (
                            <button
                              key={tag.id || tName}
                              type="button"
                              onClick={() => handleAddTag(tName)}
                              className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                            >
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: tag.color || tag.colour || '#3B82F6' }}
                              />
                              <span className="truncate">{tName}</span>
                            </button>
                          );
                        })}

                      {newTagInput.trim() &&
                        !(chatTags || []).some(
                          (t) => (t.name || t.label || '').toLowerCase() === newTagInput.trim().toLowerCase()
                        ) && (
                          <button
                            type="button"
                            onClick={() => handleAddTag(newTagInput)}
                            className="w-full text-left px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-900 font-medium flex items-center gap-1.5 text-xs cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-slate-600" />
                            <span>Create &quot;{newTagInput.trim()}&quot;</span>
                          </button>
                        )}
                    </div>
                  )}
                </div>
              </div>

              {/* Internal Notes */}
              <div className="pt-5 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Internal Notes
                  </h4>
                  {notesSavedAt && !notesDirty && (
                    <span className="text-[11px] text-emerald-600">Saved {notesSavedAt}</span>
                  )}
                </div>

                <textarea
                  rows={3}
                  placeholder="Private notes for your team (never shown to clients)..."
                  value={staffNotes}
                  onChange={(e) => setStaffNotes(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 resize-none"
                />

                <button
                  type="button"
                  disabled={!notesDirty}
                  onClick={handleSaveNotes}
                  className="w-full py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs transition disabled:opacity-40 cursor-pointer"
                >
                  Save Notes
                </button>
              </div>

              {/* Reference & Delete */}
              <div className="pt-5 border-t border-slate-100 space-y-3">
                <p className="text-[11px] text-slate-400 font-mono truncate">
                  Ref: {activeSession.id}
                </p>

                {confirmDeleteId === activeSession.id ? (
                  <div className="p-3 rounded-lg border border-red-200 bg-red-50/70 space-y-2">
                    <p className="text-xs text-red-800 font-medium">
                      Delete this conversation permanently?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="flex-1 py-1.5 rounded-md border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={handleConfirmDelete}
                        className="flex-1 py-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-medium disabled:opacity-50 cursor-pointer"
                      >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeSession.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete conversation</span>
                  </button>
                )}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
