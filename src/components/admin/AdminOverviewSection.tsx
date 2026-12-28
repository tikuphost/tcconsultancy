import React from 'react';
import { useApp } from '../../context/AppContext';
import { withBasePath } from '../../utils/mediaAssets';
import {
  Sliders,
  Building2,
  Users,
  Palette,
  Phone,
  Globe,
  FileText,
  MessageCircle,
  ArrowRight,
  Plus,
  ExternalLink,
} from 'lucide-react';

interface AdminOverviewProps {
  onNavigateTab: (tab: string) => void;
}

export const AdminOverviewSection: React.FC<AdminOverviewProps> = ({ onNavigateTab }) => {
  const {
    chatSessions,
    quotations,
    projects,
    clientsContent,
    setIsAdminMode,
    homepageSections,
  } = useApp();

  const unreadChats = chatSessions.reduce(
    (acc, s) => acc + (s.unreadStaffCount || s.unreadAdminCount || 0),
    0
  );
  const pendingQuotes = quotations.filter((q) => q.status === 'Pending').length;
  const activeSectionsCount = homepageSections.filter((s) => s.enabled !== false).length;

  const quickTasks = [
    {
      tab: 'homepage',
      icon: Sliders,
      title: 'Homepage & Hero Banner',
      desc: 'Update main headlines, hero photos, or show and hide homepage sections.',
      meta: `${activeSectionsCount} active sections`,
    },
    {
      tab: 'projects',
      icon: Building2,
      title: 'Projects Portfolio',
      desc: 'Add new delivered projects, upload site photos, and choose homepage highlights.',
      meta: `${projects.length} projects published`,
    },
    {
      tab: 'clients',
      icon: Users,
      title: 'Clients & Partner Logos',
      desc: 'Manage government authorities, ministries, and upload client logos.',
      meta: `${clientsContent.length} client partners`,
    },
    {
      tab: 'branding',
      icon: Palette,
      title: 'Logo & Brand Identity',
      desc: 'Upload your header logo, dark footer logo, browser icon, and company name.',
      meta: 'Brand assets',
    },
    {
      tab: 'settings',
      icon: Phone,
      title: 'Phone, WhatsApp & Address',
      desc: 'Update Sharjah HQ, India office number, WhatsApp link, and contact email.',
      meta: 'Contact details',
    },
    {
      tab: 'services',
      icon: Globe,
      title: 'Services, About & Careers',
      desc: 'Keep your engineering services, leadership team, FAQs, and job openings fresh.',
      meta: 'Core website pages',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcoming Hero Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-semibold text-[#B87308]">Welcome back</div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
            Manage Your TC Consultancy Website
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Pick any section below to update text, swap photos, add projects, or reply to customer quote requests. Every saved change updates your live website automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('projects')}
            className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#16345C] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#F5A623]" />
            <span>Add a Project</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem('tc_preview_active');
              window.history.pushState({}, '', withBasePath('/'));
              setIsAdminMode(false);
            }}
            className="inline-flex items-center gap-2 border border-slate-200 hover:border-[#0B1F3A] text-[#0B1F3A] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Preview Live Site</span>
          </button>
        </div>
      </div>

      {/* 4 Clean At-a-Glance Summary Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('quotations')}
          className="bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
            <span className="font-medium">Quote Requests</span>
            <FileText className="w-4 h-4 text-[#B87308]" />
          </div>
          <div className="font-heading text-3xl font-bold text-[#0B1F3A] tabular-nums">
            {quotations.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {pendingQuotes > 0 ? `${pendingQuotes} awaiting your reply` : 'All requests reviewed'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('chat')}
          className="bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
            <span className="font-medium">Live Chat Messages</span>
            <MessageCircle className="w-4 h-4 text-[#B87308]" />
          </div>
          <div className="font-heading text-3xl font-bold text-[#0B1F3A] tabular-nums">
            {unreadChats}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Unread across {chatSessions.length} conversations
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('projects')}
          className="bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
            <span className="font-medium">Published Projects</span>
            <Building2 className="w-4 h-4 text-[#0B1F3A]" />
          </div>
          <div className="font-heading text-3xl font-bold text-[#0B1F3A] tabular-nums">
            {projects.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {projects.filter((p) => p.isFeatured).length} featured on homepage
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('clients')}
          className="bg-white border border-slate-200 hover:border-[#0B1F3A]/40 rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
            <span className="font-medium">Client Logos</span>
            <Users className="w-4 h-4 text-[#0B1F3A]" />
          </div>
          <div className="font-heading text-3xl font-bold text-[#0B1F3A] tabular-nums">
            {clientsContent.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Shown in client showcase</div>
        </button>
      </div>

      {/* Guided Visual Website Map ("What would you like to update?") */}
      <div className="space-y-4">
        <div>
          <h3 className="font-heading text-lg font-bold text-[#0B1F3A]">
            What would you like to update?
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a card to open its step-by-step editor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickTasks.map((task) => {
            const Icon = task.icon;
            return (
              <button
                key={task.tab}
                type="button"
                onClick={() => onNavigateTab(task.tab)}
                className="group bg-white border border-slate-200 hover:border-[#0B1F3A] rounded-xl p-5 text-left transition-all flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 group-hover:bg-[#0B1F3A] text-[#0B1F3A] group-hover:text-[#F5A623] flex items-center justify-center transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-heading text-sm font-bold text-[#0B1F3A]">
                      {task.title}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{task.desc}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">{task.meta}</span>
                  <span className="font-semibold text-[#0B1F3A] group-hover:text-[#B87308] inline-flex items-center gap-1 transition-colors">
                    Edit
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Customer Inquiries & Live Chat Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Quote Requests */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-sm font-bold text-[#0B1F3A]">
                Recent Quote Requests
              </h3>
              <p className="text-xs text-slate-500">Latest project briefs submitted by visitors</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('quotations')}
              className="text-xs font-semibold text-[#0B1F3A] hover:text-[#B87308] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {quotations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No quote requests received yet. When visitors click "Get a Quote" on the website, their submissions appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-medium">
                    <th className="py-3 px-6">Client &amp; Project</th>
                    <th className="py-3 px-4 text-right">Estimate</th>
                    <th className="py-3 px-6 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {quotations.slice(0, 4).map((rfq) => (
                    <tr
                      key={rfq.id}
                      onClick={() => onNavigateTab('quotations')}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-6">
                        <div className="font-semibold text-[#0B1F3A]">{rfq.customerName}</div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[240px]">
                          {rfq.projectTitle}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-[#0B1F3A] tabular-nums whitespace-nowrap">
                        {rfq.totalAED > 0
                          ? `AED ${rfq.totalAED.toLocaleString()}`
                          : 'Awaiting Pricing'}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <span
                          className={`text-xs font-semibold ${
                            rfq.status === 'Confirmed'
                              ? 'text-emerald-700'
                              : rfq.status === 'Pending'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {rfq.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Live Chat Messages */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-sm font-bold text-[#0B1F3A]">
                Recent Live Chats
              </h3>
              <p className="text-xs text-slate-500">Direct visitor questions</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('chat')}
              className="text-xs font-semibold text-[#0B1F3A] hover:text-[#B87308] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Open inbox</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {chatSessions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No live chat messages yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {chatSessions.slice(0, 4).map((session) => {
                const unread = session.unreadStaffCount || session.unreadAdminCount || 0;
                return (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => onNavigateTab('chat')}
                    className="w-full px-6 py-3.5 text-left hover:bg-slate-50 transition-colors flex items-start justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#0B1F3A] truncate">
                          {session.customerName}
                        </span>
                        {unread > 0 && (
                          <span className="text-[11px] font-bold text-amber-700">
                            · {unread} new
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {session.lastMessageText}
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                      {session.lastMessageTime}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
