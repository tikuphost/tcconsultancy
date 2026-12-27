import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { contentApi } from '../../services/api';
import {
  MessageSquare,
  X,
  Send,
  Paperclip,
  Building2,
  Check,
  CheckCheck,
  Bot,
  User,
  ShieldCheck,
  Sparkles,
  KeyRound,
  History,
  Lock,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

export const ChatFloatingWidget: React.FC = () => {
  const {
    isChatOpen,
    setIsChatOpen,
    chatSessions,
    activeSessionId,
    setActiveSessionId,
    sendCustomerMessage,
    showToast,
  } = useApp();

  const [inputMessage, setInputMessage] = useState('');
  const [firstTouchName, setFirstTouchName] = useState('');
  const [firstTouchEmail, setFirstTouchEmail] = useState('');
  const [firstTouchCompany, setFirstTouchCompany] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Recovery & Continuation State
  const [mode, setMode] = useState<'new' | 'resume'>('new');
  const [recoveryIdentifier, setRecoveryIdentifier] = useState('');
  const [recoverySessionId, setRecoverySessionId] = useState<string | null>(null);
  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryStep, setRecoveryStep] = useState<1 | 2>(1);
  const [isRecovering, setIsRecovering] = useState(false);
  const [testCodeNotice, setTestCodeNotice] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentSession = chatSessions.find((s) => s.id === activeSessionId) || chatSessions[0];
  const totalUnreadCustomer = currentSession?.unreadCustomerCount || 0;

  // Auto-scroll on new message
  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentSession?.messages, isChatOpen]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    sendCustomerMessage(inputMessage.trim());
    setInputMessage('');
  };

  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstTouchName || !firstTouchEmail) {
      showToast('Please provide your name and work email', 'warning');
      return;
    }

    sendCustomerMessage(
      `Hello, I am ${firstTouchName} from ${firstTouchCompany || 'Independent Client'}. I would like to inquire about your engineering consulting services.`,
      {
        name: firstTouchName,
        email: firstTouchEmail,
        company: firstTouchCompany || 'Direct Client',
        country: 'UAE',
      }
    );
  };

  // Step 1: Request Verification Code
  const handleRequestRecoveryCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryIdentifier.trim()) {
      showToast('Please enter your work email or phone number', 'warning');
      return;
    }

    setIsRecovering(true);
    setTestCodeNotice(null);
    try {
      const res = await contentApi.requestChatRecovery(recoveryIdentifier.trim());
      if (res.success && res.sessionId) {
        setRecoverySessionId(res.sessionId);
        setRecoveryStep(2);
        if (res.testCode) {
          setTestCodeNotice(res.testCode);
        }
        showToast(res.message || 'Verification challenge code issued', 'info');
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
      if (res.success && res.sessionId) {
        setActiveSessionId(res.sessionId);
        setMode('new');
        setRecoveryStep(1);
        setRecoveryCode('');
        setRecoveryIdentifier('');
        setTestCodeNotice(null);
        showToast('Consultation session recovered and authenticated', 'success');
      } else {
        showToast(res.error || 'Invalid or expired code', 'warning');
      }
    } catch {
      showToast('Verification failed', 'warning');
    } finally {
      setIsRecovering(false);
    }
  };

  const handleAttachmentClick = () => {
    showToast('Simulated attachment: Specification_Sheet_2026.pdf added', 'info');
    setInputMessage((prev) => (prev ? `${prev} [Attachment: Specification_Sheet_2026.pdf]` : '[Attachment: Specification_Sheet_2026.pdf]'));
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 print:hidden font-sans">
      {/* Floating Action Button (FAB) */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="group relative flex items-center justify-center w-14 h-14 rounded-full bg-[#0B1F3A] hover:bg-[#071528] text-[#F5A623] shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 border-2 border-[#F5A623] cursor-pointer"
          aria-label="Open TC Live Chat Desk"
        >
          <MessageSquare className="w-6 h-6" />

          {/* Unread Badge Counter */}
          {totalUnreadCustomer > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-md tabular-nums">
              {totalUnreadCustomer}
            </span>
          )}

          {/* Tooltip on hover */}
          <span className="absolute right-16 px-3 py-1.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md border border-slate-700">
            Chat with Engineering Desk
          </span>
        </button>
      )}

      {/* Floating Chat Drawer Window */}
      {isChatOpen && (
        <div className="w-[92vw] sm:w-[380px] h-[550px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-[#E3E6EB] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Chat Window Header */}
          <div className="bg-[#0B1F3A] text-white p-4 flex items-center justify-between border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-[#F5A623] flex items-center justify-center text-[#0B1F3A] font-extrabold">
                  <Building2 className="w-5 h-5" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0B1F3A]" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5 leading-tight">
                  <span>TC Engineering Desk</span>
                  <span className="text-[9px] px-1.5 py-0.2 bg-[#F5A623] text-[#0B1F3A] rounded font-extrabold">
                    GST LIVE
                  </span>
                </div>
                <div className="text-[10px] text-slate-300">Sharjah HQ · RICS Consultants</div>
              </div>
            </div>

            <button
              onClick={() => setIsChatOpen(false)}
              className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              aria-label="Close Chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Chat Body */}
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-3 text-xs flex flex-col">
            {/* If no customer name or session exists, show First-Touch onboarding or Resume form */}
            {!currentSession ? (
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs my-auto space-y-4">
                {/* Mode Selector Tabs */}
                <div className="flex rounded-lg bg-slate-100 p-1 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => { setMode('new'); setRecoveryStep(1); }}
                    className={`flex-1 py-1.5 rounded-md transition ${
                      mode === 'new' ? 'bg-[#0B1F3A] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    New Consultation
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('resume')}
                    className={`flex-1 py-1.5 rounded-md transition flex items-center justify-center gap-1 ${
                      mode === 'resume' ? 'bg-[#0B1F3A] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <History className="w-3 h-3 text-[#F5A623]" />
                    <span>Resume Chat</span>
                  </button>
                </div>

                {mode === 'new' ? (
                  <>
                    <div className="text-center">
                      <div className="w-9 h-9 rounded-full bg-[#F5A623]/20 text-[#0B1F3A] flex items-center justify-center mx-auto mb-1.5">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <h4 className="font-extrabold text-xs text-[#0B1F3A] uppercase font-heading">
                        Connect With Our Engineers
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Please provide your contact details to start an advisory session.
                      </p>
                    </div>

                    <form onSubmit={handleStartSession} className="space-y-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Your Full Name *"
                        value={firstTouchName}
                        onChange={(e) => setFirstTouchName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E3E6EB] text-xs focus:outline-none focus:border-[#F5A623]"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Work Email Address *"
                        value={firstTouchEmail}
                        onChange={(e) => setFirstTouchEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E3E6EB] text-xs focus:outline-none focus:border-[#F5A623]"
                      />
                      <input
                        type="text"
                        placeholder="Company / Developer Name"
                        value={firstTouchCompany}
                        onChange={(e) => setFirstTouchCompany(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E3E6EB] text-xs focus:outline-none focus:border-[#F5A623]"
                      />
                      <button
                        type="submit"
                        className="w-full bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase py-2.5 rounded-lg shadow tracking-wider transition cursor-pointer"
                      >
                        START LIVE CHAT
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <div className="text-center">
                      <div className="w-9 h-9 rounded-full bg-slate-100 text-[#0B1F3A] flex items-center justify-center mx-auto mb-1.5">
                        <ShieldCheck className="w-4 h-4 text-[#F5A623]" />
                      </div>
                      <h4 className="font-extrabold text-xs text-[#0B1F3A] uppercase font-heading">
                        Secure Conversation Recovery
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Requires single-use token verification to prevent unauthorized transcript exposure.
                      </p>
                    </div>

                    {recoveryStep === 1 ? (
                      <form onSubmit={handleRequestRecoveryCode} className="space-y-2.5">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 font-mono">
                            Registered Work Email or Phone
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="ahmed.mansoori@aldar-partner.ae"
                            value={recoveryIdentifier}
                            onChange={(e) => setRecoveryIdentifier(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#F5A623]"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={isRecovering}
                          className="w-full bg-[#0B1F3A] hover:bg-[#071528] text-[#F5A623] font-extrabold text-xs uppercase py-2.5 rounded-lg shadow tracking-wider transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {isRecovering ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
                          <span>Request Verification Code</span>
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleVerifyRecoveryCode} className="space-y-2.5">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 font-mono">
                            Enter 6-Digit Verification Code
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={6}
                            placeholder="e.g. 849201"
                            value={recoveryCode}
                            onChange={(e) => setRecoveryCode(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-center font-mono font-bold tracking-widest text-sm focus:outline-none focus:border-[#F5A623]"
                          />
                        </div>

                        {testCodeNotice && (
                          <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-mono text-center">
                            <strong>Test Challenge Code:</strong> {testCodeNotice}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={isRecovering}
                          className="w-full bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase py-2.5 rounded-lg shadow tracking-wider transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {isRecovering ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                          <span>Verify & Resume Chat</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setRecoveryStep(1)}
                          className="w-full text-center text-[10px] text-slate-400 hover:text-slate-600 transition"
                        >
                          ← Change contact identifier
                        </button>
                      </form>
                    )}
                  </>
                )}
              </div>
            ) : (
              <>
                {/* Session Active Chips Bar */}
                <div className="flex items-center justify-between my-1 px-1">
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full font-mono">
                    ID: {currentSession.id}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Verified Client Session
                  </span>
                </div>

                {/* Messages Stream */}
                <div className="space-y-3 flex-1">
                  {currentSession.messages.map((msg) => {
                    const isCustomer = msg.sender === 'customer';
                    const isBot = msg.sender === 'system';

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 mb-0.5 px-1">
                          <span>{msg.senderName}</span>
                          <span>•</span>
                          <span>{msg.timestamp}</span>
                        </div>

                        <div
                          className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed shadow-xs ${
                            isCustomer
                              ? 'bg-[#0B1F3A] text-white rounded-tr-none'
                              : isBot
                              ? 'bg-amber-50 text-amber-950 border border-amber-200/80 rounded-tl-none font-medium'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                          }`}
                        >
                          {msg.message}

                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-slate-200/40 text-[11px] font-mono flex items-center gap-1.5 text-amber-600">
                              <Paperclip className="w-3 h-3" />
                              <span>{msg.attachments.join(', ')}</span>
                            </div>
                          )}
                        </div>

                        {isCustomer && (
                          <div className="text-[9px] text-slate-400 mt-0.5 pr-1 flex items-center gap-0.5">
                            <span>Sent</span>
                            <CheckCheck className="w-3 h-3 text-emerald-500" />
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Typing Indicator */}
                  {isTyping && (
                    <div className="flex items-center gap-1 text-slate-400 text-[11px] italic p-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
                      <span className="ml-1">Consultant reviewing...</span>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </>
            )}
          </div>

          {/* Chat Footer / Input Form */}
          {currentSession && (
            <form
              onSubmit={handleSendMessage}
              className="p-3 bg-white border-t border-[#E3E6EB] flex items-center gap-2 shrink-0"
            >
              <button
                type="button"
                onClick={handleAttachmentClick}
                className="p-2 text-slate-400 hover:text-[#0B1F3A] hover:bg-slate-100 rounded-lg transition cursor-pointer"
                title="Attach specification or file"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <input
                type="text"
                placeholder="Type your engineering inquiry..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-[#F5A623] focus:bg-white transition"
              />

              <button
                type="submit"
                disabled={!inputMessage.trim()}
                className="p-2 bg-[#0B1F3A] hover:bg-[#071528] text-[#F5A623] disabled:opacity-40 rounded-lg transition cursor-pointer"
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
