import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import {
  MessageSquare,
  X,
  Send,
  Building2,
  CheckCheck,
  ShieldCheck,
  KeyRound,
  History,
  RefreshCw,
  Plus,
} from 'lucide-react';

export const ChatFloatingWidget: React.FC = () => {
  const {
    isChatOpen,
    setIsChatOpen,
    visitorSession,
    sendCustomerMessage,
    refreshVisitorChat,
    startNewVisitorChat,
    resumeVisitorSession,
    showToast,
  } = useApp();

  const [inputMessage, setInputMessage] = useState('');
  const [firstTouchName, setFirstTouchName] = useState('');
  const [firstTouchEmail, setFirstTouchEmail] = useState('');
  const [firstTouchCompany, setFirstTouchCompany] = useState('');
  const [firstTouchInquiry, setFirstTouchInquiry] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Recovery & Continuation State
  const [mode, setMode] = useState<'new' | 'resume'>('new');
  const [recoveryIdentifier, setRecoveryIdentifier] = useState('');
  const [recoverySessionId, setRecoverySessionId] = useState<string | null>(null);
  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryStep, setRecoveryStep] = useState<1 | 2>(1);
  const [isRecovering, setIsRecovering] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const totalUnreadCustomer = visitorSession?.unreadCustomerCount || 0;

  // Auto-scroll on new message
  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [visitorSession?.messages?.length, isChatOpen]);

  // Live poll for staff replies from the Dashboard while chat drawer is open
  useEffect(() => {
    if (!isChatOpen || !visitorSession?.id) return;
    refreshVisitorChat();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshVisitorChat();
      }
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isChatOpen, visitorSession?.id, refreshVisitorChat]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isSending) return;
    const text = inputMessage.trim();
    setInputMessage('');
    setIsSending(true);
    try {
      await sendCustomerMessage(text);
    } finally {
      setIsSending(false);
    }
  };

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstTouchName.trim() || !firstTouchEmail.trim()) {
      showToast('Please provide your name and work email', 'warning');
      return;
    }

    setIsSending(true);
    try {
      const openingMessage = firstTouchInquiry.trim()
        ? firstTouchInquiry.trim()
        : `Hello, I am ${firstTouchName.trim()} from ${firstTouchCompany.trim() || 'Direct Client'}. I would like to inquire about your engineering consultancy services.`;

      const ok = await sendCustomerMessage(openingMessage, {
        name: firstTouchName.trim(),
        email: firstTouchEmail.trim(),
        company: firstTouchCompany.trim() || 'Direct Client',
        country: 'UAE',
      });
      if (ok) {
        setFirstTouchInquiry('');
      }
    } finally {
      setIsSending(false);
    }
  };

  // Step 1: Request Verification Code
  const handleRequestRecoveryCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryIdentifier.trim()) {
      showToast('Please enter your work email or phone number', 'warning');
      return;
    }

    setIsRecovering(true);
    try {
      const res = await contentApi.requestChatRecovery(recoveryIdentifier.trim());
      if (res.success && res.sessionId) {
        setRecoverySessionId(res.sessionId);
        setRecoveryStep(2);
        showToast(res.message || 'Verification code issued', 'info');
      } else {
        showToast(res.error || 'No active session found for this contact', 'warning');
      }
    } catch {
      showToast('Unable to connect to verification server', 'warning');
    } finally {
      setIsRecovering(false);
    }
  };

  // Step 2: Verify Code and Resume Session
  const handleVerifyRecoveryCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryCode.trim() || !recoverySessionId) {
      showToast('Please enter the 6-digit verification code', 'warning');
      return;
    }

    setIsRecovering(true);
    try {
      const res = await contentApi.verifyChatRecovery(recoverySessionId, recoveryCode.trim());
      if (res.success && res.sessionId && res.token) {
        const resumed = await resumeVisitorSession(res.sessionId, res.token);
        if (resumed) {
          setMode('new');
          setRecoveryStep(1);
          setRecoveryCode('');
          setRecoveryIdentifier('');
          showToast('Consultation session restored', 'success');
        } else {
          showToast('Could not load conversation messages', 'warning');
        }
      } else {
        showToast(res.error || 'Invalid or expired code', 'warning');
      }
    } catch {
      showToast('Verification failed', 'warning');
    } finally {
      setIsRecovering(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 print:hidden font-sans">
      {/* Floating Action Button (FAB) */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-[#0B1F3A] hover:bg-[#071528] text-[#F5A623] shadow-2xl transition-all duration-200 hover:scale-105 active:scale-95 border-2 border-[#F5A623] cursor-pointer"
          aria-label="Open TC Live Chat Desk"
        >
          <MessageSquare className="w-6 h-6" />

          {totalUnreadCustomer > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-md tabular-nums">
              {totalUnreadCustomer}
            </span>
          )}

          <span className="absolute right-16 px-3 py-1.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md border border-slate-700">
            Chat with Engineering Desk
          </span>
        </button>
      )}

      {/* Floating Chat Drawer Window */}
      {isChatOpen && (
        <div className="w-[92vw] sm:w-[390px] h-[560px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          {/* Chat Window Header */}
          <div className="bg-[#0B1F3A] text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#F5A623] flex items-center justify-center text-[#0B1F3A] shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white leading-tight truncate">
                  TC Engineering Desk
                </div>
                <div className="text-[11px] text-slate-300 truncate">
                  Sharjah HQ · Direct Consultant Support
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {visitorSession && (
                <button
                  type="button"
                  onClick={startNewVisitorChat}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                  title="Start a new inquiry"
                  aria-label="Start a new inquiry"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                aria-label="Close Chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chat Body */}
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-3 text-xs flex flex-col">
            {!visitorSession ? (
              <div className="bg-white p-5 rounded-xl border border-slate-200 my-auto space-y-4">
                {/* Mode Selector Tabs */}
                <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('new');
                      setRecoveryStep(1);
                    }}
                    className={`flex-1 py-1.5 rounded-md transition cursor-pointer ${
                      mode === 'new' ? 'bg-white text-[#0B1F3A] shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    New Inquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('resume')}
                    className={`flex-1 py-1.5 rounded-md transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      mode === 'resume' ? 'bg-white text-[#0B1F3A] shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Resume Chat</span>
                  </button>
                </div>

                {mode === 'new' ? (
                  <>
                    <div>
                      <h4 className="font-semibold text-sm text-[#0B1F3A]">
                        Connect with our engineers
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        Enter your details below and our Sharjah consultancy desk will respond directly here.
                      </p>
                    </div>

                    <form onSubmit={handleStartSession} className="space-y-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Your full name *"
                        value={firstTouchName}
                        onChange={(e) => setFirstTouchName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#00448C]"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Work email address *"
                        value={firstTouchEmail}
                        onChange={(e) => setFirstTouchEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#00448C]"
                      />
                      <input
                        type="text"
                        placeholder="Company or organization"
                        value={firstTouchCompany}
                        onChange={(e) => setFirstTouchCompany(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#00448C]"
                      />
                      <textarea
                        rows={2}
                        placeholder="How can our engineering team help you? (optional)"
                        value={firstTouchInquiry}
                        onChange={(e) => setFirstTouchInquiry(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#00448C] resize-none"
                      />
                      <button
                        type="submit"
                        disabled={isSending}
                        className="w-full bg-[#0B1F3A] hover:bg-[#071528] text-white font-semibold text-xs py-2.5 rounded-lg transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                      >
                        {isSending ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5 text-[#F5A623]" />
                        )}
                        <span>Start Live Chat</span>
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <div>
                      <h4 className="font-semibold text-sm text-[#0B1F3A]">
                        Resume a previous conversation
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        Verify your work email with a one-time 6-digit code to reopen your prior transcript.
                      </p>
                    </div>

                    {recoveryStep === 1 ? (
                      <form onSubmit={handleRequestRecoveryCode} className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            Registered Work Email
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="name@company.com"
                            value={recoveryIdentifier}
                            onChange={(e) => setRecoveryIdentifier(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#00448C]"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isRecovering}
                          className="w-full bg-[#0B1F3A] hover:bg-[#071528] text-white font-semibold text-xs py-2.5 rounded-lg transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {isRecovering ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <KeyRound className="w-3.5 h-3.5 text-[#F5A623]" />
                          )}
                          <span>Request Verification Code</span>
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleVerifyRecoveryCode} className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            6-Digit Verification Code
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={6}
                            placeholder="000000"
                            value={recoveryCode}
                            onChange={(e) => setRecoveryCode(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-center font-mono font-bold tracking-widest text-sm focus:outline-none focus:border-[#00448C]"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isRecovering}
                          className="w-full bg-[#0B1F3A] hover:bg-[#071528] text-white font-semibold text-xs py-2.5 rounded-lg transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {isRecovering ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <ShieldCheck className="w-3.5 h-3.5 text-[#F5A623]" />
                          )}
                          <span>Verify &amp; Resume</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setRecoveryStep(1)}
                          className="w-full text-center text-xs text-slate-500 hover:text-slate-800 transition cursor-pointer"
                        >
                          Use a different email
                        </button>
                      </form>
                    )}
                  </>
                )}
              </div>
            ) : (
              <>
                {/* Quiet Session Metadata Line */}
                <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-200/80 text-[11px] text-slate-500">
                  <span className="truncate font-medium text-slate-700">
                    {visitorSession.customerName} · {visitorSession.customerCompany}
                  </span>
                  <span className="shrink-0 text-emerald-700 font-medium">
                    Connected
                  </span>
                </div>

                {/* Messages Stream */}
                <div className="space-y-3 flex-1">
                  {visitorSession.messages.map((msg) => {
                    const isCustomer = msg.sender === 'customer';
                    const isSystem = msg.sender === 'system';

                    if (isSystem) {
                      return (
                        <div key={msg.id} className="px-3 py-2 rounded-lg bg-slate-100 border border-slate-200/80 text-[11px] text-slate-600 leading-relaxed text-center">
                          {msg.message}
                        </div>
                      );
                    }

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-1 px-1 tabular-nums">
                          <span>{msg.senderName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{msg.timestamp}</span>
                        </div>

                        <div
                          className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                            isCustomer
                              ? 'bg-[#0B1F3A] text-white rounded-tr-sm'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-tl-sm'
                          }`}
                        >
                          {msg.message}
                        </div>

                        {isCustomer && (
                          <div className="text-[10px] text-slate-400 mt-0.5 pr-1 flex items-center gap-0.5">
                            <span>Delivered</span>
                            <CheckCheck className="w-3 h-3 text-emerald-600" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              </>
            )}
          </div>

          {/* Chat Footer / Input Form */}
          {visitorSession && (
            <form
              onSubmit={handleSendMessage}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                placeholder="Write a message..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-[#00448C] focus:bg-white transition"
              />

              <button
                type="submit"
                disabled={!inputMessage.trim() || isSending}
                className="p-2.5 bg-[#0B1F3A] hover:bg-[#071528] text-[#F5A623] disabled:opacity-40 rounded-lg transition cursor-pointer"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
