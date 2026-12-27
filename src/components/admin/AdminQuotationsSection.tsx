import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Quotation, RFQLineItem } from '../../types';
import { enquiriesApi } from '../../services/api';
import {
  FileText,
  Printer,
  X,
  CheckCircle,
  Building2,
  ShieldCheck,
  Award,
  Mail,
  Send,
  Plus,
  Trash2,
  Edit3,
  DollarSign,
  Clock,
  Sparkles,
  MapPin,
  HelpCircle,
  Eye,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const AdminQuotationsSection: React.FC = () => {
  const { quotations, updateQuotationStatus, updateQuotation, showToast } = useApp();

  // Modals state
  const [selectedQuoteForPI, setSelectedQuoteForPI] = useState<Quotation | null>(null);
  const [pricingQuote, setPricingQuote] = useState<Quotation | null>(null);
  const [emailModalQuote, setEmailModalQuote] = useState<Quotation | null>(null);
  const [viewBriefQuote, setViewBriefQuote] = useState<Quotation | null>(null);

  // Email form state
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Pricing form temporary state
  const [pricingCurrency, setPricingCurrency] = useState('AED');
  const [pricingItems, setPricingItems] = useState<RFQLineItem[]>([]);
  const [pricingDiscount, setPricingDiscount] = useState<number>(0);
  const [pricingVat, setPricingVat] = useState<number>(5);
  const [pricingNotes, setPricingNotes] = useState<string>('');
  const [pricingValidityDays, setPricingValidityDays] = useState<number>(30);

  const statuses: Quotation['status'][] = [
    'Pending',
    'Quoted',
    'Negotiating',
    'Confirmed',
    'Shipped',
    'Declined',
  ];

  const handlePrint = () => {
    window.print();
  };

  // Open Pricing Modal
  const handleOpenPricingModal = (rfq: Quotation) => {
    setPricingQuote(rfq);
    setPricingCurrency(rfq.currency || 'AED');
    setPricingItems(
      rfq.items && rfq.items.length > 0
        ? JSON.parse(JSON.stringify(rfq.items))
        : [
            {
              id: 'it-' + Date.now(),
              service: 'Design & Commercial Consultancy',
              description: 'Detailed structural & architectural review, BOQ preparation, and authority approvals.',
              unit: 'Package',
              quantity: 1,
              unitRateAED: 125000,
              amountAED: 125000,
            },
          ]
    );
    setPricingDiscount(rfq.discountPercent || 0);
    setPricingVat(rfq.vatPercent ?? 5);
    setPricingNotes(rfq.adminPricingNotes || rfq.notes || 'Proposal prepared under ISO 9001:2015 engineering standards.');
    setPricingValidityDays(30);
  };

  // Line item manipulation
  const handleAddLineItem = () => {
    const newItem: RFQLineItem = {
      id: 'it-' + Date.now() + Math.random().toString(36).substring(2, 5),
      service: 'Engineering Service',
      description: 'Scope item description',
      unit: 'Lump Sum',
      quantity: 1,
      unitRateAED: 25000,
      amountAED: 25000,
    };
    setPricingItems([...pricingItems, newItem]);
  };

  const handleRemoveLineItem = (id: string) => {
    setPricingItems(pricingItems.filter((i) => i.id !== id));
  };

  const handleUpdateLineItem = (id: string, field: keyof RFQLineItem, val: any) => {
    setPricingItems(
      pricingItems.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: val };
        if (field === 'quantity' || field === 'unitRateAED') {
          const qty = field === 'quantity' ? Number(val) || 0 : item.quantity;
          const rate = field === 'unitRateAED' ? Number(val) || 0 : item.unitRateAED;
          updated.amountAED = Math.round(qty * rate);
        }
        return updated;
      })
    );
  };

  // Calculated totals
  const subtotal = pricingItems.reduce((acc, it) => acc + (it.amountAED || 0), 0);
  const discountAmount = Math.round((subtotal * (pricingDiscount || 0)) / 100);
  const discountedSubtotal = subtotal - discountAmount;
  const vatAmount = Math.round((discountedSubtotal * (pricingVat || 0)) / 100);
  const finalTotal = discountedSubtotal + vatAmount;

  // Save Pricing
  const handleSavePricing = () => {
    if (!pricingQuote) return;

    const validUntilDate = new Date(Date.now() + pricingValidityDays * 86400000)
      .toISOString()
      .split('T')[0];

    const updates: Partial<Quotation> = {
      items: pricingItems,
      subtotalAED: subtotal,
      discountPercent: pricingDiscount,
      vatPercent: pricingVat,
      totalAED: finalTotal,
      currency: pricingCurrency,
      adminPricingNotes: pricingNotes,
      customPricingAdded: true,
      status: 'Quoted',
      validUntil: validUntilDate,
    };

    updateQuotation(pricingQuote.id, updates);
    showToast(`Quotation for ${pricingQuote.rfqNumber} saved with total ${pricingCurrency} ${finalTotal.toLocaleString()}`, 'success');
    setPricingQuote(null);
  };

  // Open Email Modal
  const handleOpenEmailModal = (rfq: Quotation) => {
    setEmailModalQuote(rfq);
    setEmailSubject(`Formal Engineering Proposal & Fee Quotation: ${rfq.projectTitle} (Ref: ${rfq.rfqNumber})`);
    setEmailMessage(
      `Dear ${rfq.customerName},\n\n` +
      `Thank you for submitting your project requirement to TC Consultancy (Sharjah HQ & India Directorate).\n\n` +
      `Our chartered commercial engineering team has evaluated your scope of work for "${rfq.projectTitle}" located in ${rfq.city || rfq.projectLocation}.\n\n` +
      `Please find attached our formal itemized proposal and fee quotation. Total proposal value: ${rfq.currency || 'AED'} ${rfq.totalAED.toLocaleString()}.\n\n` +
      `Should you have any technical queries or wish to discuss contract milestones under FIDIC governance, please reply directly or contact our directorate at +971 6 557 3924 / +91 89714 82255.\n\n` +
      `Warm regards,\n` +
      `Director of Commercial Engineering\n` +
      `TC Consultancy FZC (SAIF Zone, Sharjah & India Directorate)\n` +
      `Email: info@tcconsultancy.in | WhatsApp: +91 8105233700`
    );
  };

  // Send Email
  const handleSendEmail = async () => {
    if (!emailModalQuote) return;
    setIsSendingEmail(true);

    try {
      await enquiriesApi.sendQuoteEmail({
        quoteId: emailModalQuote.id,
        recipientEmail: emailModalQuote.email,
        recipientName: emailModalQuote.customerName,
        rfqNumber: emailModalQuote.rfqNumber,
        projectTitle: emailModalQuote.projectTitle,
        currency: emailModalQuote.currency || 'AED',
        totalAmount: emailModalQuote.totalAED,
        subject: emailSubject,
        customMessage: emailMessage,
        items: emailModalQuote.items,
      });

      const nowIso = new Date().toISOString();
      updateQuotation(emailModalQuote.id, {
        status: 'Quoted',
        emailSentAt: nowIso,
      });

      showToast(`Formal quote successfully emailed to ${emailModalQuote.email}`, 'success');
      setEmailModalQuote(null);
    } catch {
      showToast('Error dispatching quote email', 'error');
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5A623] uppercase tracking-wider font-mono mb-1">
            <DollarSign className="w-3.5 h-3.5" />
            <span>COMMERCIAL DIRECTORATE & QUOTATION CONTROL</span>
          </div>
          <h1 className="text-xl font-extrabold text-[#0B1F3A] uppercase font-heading flex items-center gap-2">
            <span>Client Requirements & Quotations ({quotations.length})</span>
          </h1>
          <p className="text-xs text-[#5A6678]">
            Review client project briefs, input custom itemized engineering pricing, and dispatch formal proposals directly to clients via email.
          </p>
        </div>
      </div>

      {/* RFQ Pipeline Table */}
      <div className="bg-white rounded-xl border border-[#E3E6EB] overflow-hidden shadow-xs">
        <div className="p-4 border-b border-[#E3E6EB] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-extrabold text-[#0B1F3A] uppercase tracking-wider font-mono">
              ALL SUBMITTED REQUIREMENTS & RFQ RECORDS
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-bold border border-amber-200">
              Admin Pricing Enabled
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Direct Mail Server: info@tcconsultancy.in
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                <th className="py-3 px-4">RFQ / Req ID</th>
                <th className="py-3 px-4">Client Representative</th>
                <th className="py-3 px-4">Project & City</th>
                <th className="py-3 px-4">Project Brief</th>
                <th className="py-3 px-4 text-right">Quoted Value</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quotations.map((rfq) => {
                const isPriced = rfq.customPricingAdded || (rfq.totalAED && rfq.totalAED > 0);
                const hasBrief = Boolean(rfq.projectBrief || rfq.notes);

                return (
                  <tr key={rfq.id} className="hover:bg-slate-50/70 transition">
                    {/* RFQ Number */}
                    <td className="py-3 px-4 font-mono font-bold text-[#0B1F3A] whitespace-nowrap">
                      <div>{rfq.rfqNumber}</div>
                      <div className="text-[10px] text-slate-400 font-normal">
                        Received: {rfq.dateIssued}
                      </div>
                      {rfq.emailSentAt && (
                        <div className="text-[9px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>Emailed</span>
                        </div>
                      )}
                    </td>

                    {/* Client Details */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800">{rfq.customerName}</div>
                      <div className="text-[11px] text-slate-500">{rfq.companyName || 'Independent'}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{rfq.email}</div>
                      {rfq.phone && <div className="text-[10px] text-slate-400">{rfq.phone}</div>}
                    </td>

                    {/* Project & City */}
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-bold text-[#0B1F3A] truncate">{rfq.projectTitle}</div>
                      <div className="text-[11px] text-[#F5A623] font-bold flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#F5A623]" />
                        <span>{rfq.city || rfq.projectLocation}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">{rfq.sector}</div>
                    </td>

                    {/* Project Brief */}
                    <td className="py-3 px-4 max-w-xs">
                      {hasBrief ? (
                        <div>
                          <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed italic">
                            "{rfq.projectBrief || rfq.notes}"
                          </p>
                          <button
                            onClick={() => setViewBriefQuote(rfq)}
                            className="text-[10px] font-bold text-[#0B1F3A] hover:text-[#F5A623] underline mt-0.5 cursor-pointer"
                          >
                            Read Full Brief
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[10px]">Standard Scope</span>
                      )}
                    </td>

                    {/* Quoted Value */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {isPriced ? (
                        <div>
                          <div className="font-mono font-bold text-[#0B1F3A] text-xs">
                            {rfq.currency || 'AED'} {rfq.totalAED.toLocaleString()}
                          </div>
                          <div className="text-[10px] text-emerald-600 font-normal">
                            Custom Priced
                          </div>
                        </div>
                      ) : (
                        <div>
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-50 text-amber-700 border border-amber-200">
                            Awaiting Pricing
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Status Workflow */}
                    <td className="py-3 px-4 text-center">
                      <select
                        value={rfq.status}
                        onChange={(e) => updateQuotationStatus(rfq.id, e.target.value as any)}
                        className={`px-2.5 py-1 rounded text-xs font-bold uppercase transition focus:outline-none cursor-pointer ${
                          rfq.status === 'Confirmed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : rfq.status === 'Quoted'
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : rfq.status === 'Pending'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-slate-100 text-slate-700 border border-slate-300'
                        }`}
                      >
                        {statuses.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Price Requirement button */}
                        <button
                          onClick={() => handleOpenPricingModal(rfq)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] text-[11px] font-extrabold uppercase transition cursor-pointer shadow-xs"
                          title="Set / Edit Custom Price Breakdown"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>{isPriced ? 'Edit Price' : 'Price It'}</span>
                        </button>

                        {/* Send via Email button */}
                        <button
                          onClick={() => handleOpenEmailModal(rfq)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold uppercase transition cursor-pointer shadow-xs"
                          title="Send Quotation to Client via Email"
                        >
                          <Mail className="w-3 h-3" />
                          <span>Email</span>
                        </button>

                        {/* Print / Proforma Invoice button */}
                        <button
                          onClick={() => setSelectedQuoteForPI(rfq)}
                          className="p-1.5 rounded bg-[#0B1F3A] hover:bg-[#122B4E] text-white text-[11px] transition cursor-pointer"
                          title="View / Print Official Proposal"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#F5A623]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: Client Project Brief Viewer */}
      {viewBriefQuote && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-mono text-[#F5A623] font-bold uppercase tracking-wider">
                  SUBMITTED CLIENT BRIEF
                </span>
                <h3 className="text-base font-extrabold text-[#0B1F3A] uppercase font-heading">
                  {viewBriefQuote.projectTitle}
                </h3>
              </div>
              <button
                onClick={() => setViewBriefQuote(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-mono">Client</span>
                  <span className="font-bold text-[#0B1F3A]">{viewBriefQuote.customerName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-mono">City / Location</span>
                  <span className="font-bold text-[#0B1F3A]">{viewBriefQuote.city || viewBriefQuote.projectLocation}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-mono">Email</span>
                  <span className="font-mono text-slate-800">{viewBriefQuote.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-mono">Phone</span>
                  <span className="font-mono text-slate-800">{viewBriefQuote.phone || 'N/A'}</span>
                </div>
              </div>

              <div>
                <span className="text-xs font-bold text-[#0B1F3A] uppercase tracking-wider block mb-1">
                  Project Brief & Technical Specifications:
                </span>
                <div className="p-3.5 bg-amber-50/50 rounded-lg border border-amber-200/60 text-slate-800 leading-relaxed font-sans whitespace-pre-wrap">
                  {viewBriefQuote.projectBrief || viewBriefQuote.notes}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => {
                  const target = viewBriefQuote;
                  setViewBriefQuote(null);
                  handleOpenPricingModal(target);
                }}
                className="px-4 py-2 rounded-lg bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase tracking-wider transition cursor-pointer"
              >
                Price This Requirement Now
              </button>
              <button
                onClick={() => setViewBriefQuote(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Admin Price & Scope Breakdown Editor */}
      {pricingQuote && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col border border-slate-200 shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="bg-[#0B1F3A] text-white p-5 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#F5A623] flex items-center justify-center text-[#0B1F3A] font-bold">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[10px] font-mono text-[#F5A623] uppercase font-bold tracking-wider">
                    ADMIN CUSTOM PRICING WORKFLOW • {pricingQuote.rfqNumber}
                  </div>
                  <h2 className="text-base sm:text-lg font-black uppercase font-heading truncate max-w-md">
                    Price: {pricingQuote.projectTitle}
                  </h2>
                </div>
              </div>
              <button
                onClick={() => setPricingQuote(null)}
                className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
              {/* Client Info Strip */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] font-mono uppercase block">Client</span>
                  <span className="font-bold text-[#0B1F3A]">{pricingQuote.customerName}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] font-mono uppercase block">City</span>
                  <span className="font-bold text-[#0B1F3A]">{pricingQuote.city || pricingQuote.projectLocation}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] font-mono uppercase block">Email</span>
                  <span className="font-mono text-slate-800">{pricingQuote.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] font-mono uppercase block">Pricing Currency</span>
                  <select
                    value={pricingCurrency}
                    onChange={(e) => setPricingCurrency(e.target.value)}
                    className="font-bold text-[#0B1F3A] bg-slate-100 rounded px-2 py-0.5 border border-slate-200 focus:outline-none"
                  >
                    <option value="AED">AED (UAE Dirham)</option>
                    <option value="INR">INR (Indian Rupee)</option>
                    <option value="USD">USD (US Dollar)</option>
                    <option value="SAR">SAR (Saudi Riyal)</option>
                    <option value="EUR">EUR (Euro)</option>
                  </select>
                </div>
              </div>

              {/* Client Submitted Brief Callout */}
              {(pricingQuote.projectBrief || pricingQuote.notes) && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-slate-800">
                  <div className="font-bold text-[#0B1F3A] uppercase font-mono text-[10px] mb-1">
                    Client's Stated Requirement:
                  </div>
                  <p className="italic leading-relaxed">{pricingQuote.projectBrief || pricingQuote.notes}</p>
                </div>
              )}

              {/* Itemized Breakdown Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="p-3.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#0B1F3A] uppercase font-mono tracking-wider">
                    ITEMIZED SCOPE & FEE SCHEDULE ({pricingCurrency})
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="px-2.5 py-1 rounded bg-[#0B1F3A] hover:bg-[#122B4E] text-white text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-[#F5A623]" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="p-3 space-y-3">
                  {pricingItems.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-black text-slate-400">
                          #{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={item.service}
                          onChange={(e) => handleUpdateLineItem(item.id, 'service', e.target.value)}
                          placeholder="Service Name (e.g. Design Consultancy)"
                          className="flex-1 px-2.5 py-1.5 rounded border border-slate-200 bg-white font-bold text-[#0B1F3A] focus:outline-none focus:border-[#F5A623]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveLineItem(item.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 transition cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) => handleUpdateLineItem(item.id, 'description', e.target.value)}
                        placeholder="Detailed deliverables & statutory permits included..."
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 bg-white text-[11px] text-slate-700 focus:outline-none focus:border-[#F5A623]"
                      />

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-400 block font-mono">Unit / Deliverable</label>
                          <input
                            type="text"
                            value={item.unit}
                            onChange={(e) => handleUpdateLineItem(item.id, 'unit', e.target.value)}
                            className="w-full px-2 py-1 rounded border border-slate-200 bg-white font-mono text-[11px]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 block font-mono">Quantity</label>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateLineItem(item.id, 'quantity', e.target.value)}
                            className="w-full px-2 py-1 rounded border border-slate-200 bg-white font-mono text-[11px]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 block font-mono">Unit Rate ({pricingCurrency})</label>
                          <input
                            type="number"
                            value={item.unitRateAED}
                            onChange={(e) => handleUpdateLineItem(item.id, 'unitRateAED', e.target.value)}
                            className="w-full px-2 py-1 rounded border border-slate-200 bg-white font-mono text-[11px] font-bold text-[#0B1F3A]"
                          />
                        </div>
                      </div>

                      <div className="text-right text-[11px] font-mono text-slate-600 pt-1">
                        Amount: <strong className="text-[#0B1F3A]">{pricingCurrency} {item.amountAED.toLocaleString()}</strong>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Calculation Footer */}
                <div className="p-4 bg-slate-100 border-t border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 font-semibold">Scope Subtotal:</span>
                    <span className="font-mono font-bold text-slate-800">{pricingCurrency} {subtotal.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between items-center gap-4">
                    <span className="text-slate-600 font-semibold flex items-center gap-2">
                      <span>Volume Discount (%):</span>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={pricingDiscount}
                        onChange={(e) => setPricingDiscount(Number(e.target.value) || 0)}
                        className="w-16 px-2 py-0.5 rounded border border-slate-300 bg-white font-mono text-center text-xs"
                      />
                    </span>
                    <span className="font-mono text-emerald-600 font-bold">
                      -{pricingCurrency} {discountAmount.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between items-center gap-4">
                    <span className="text-slate-600 font-semibold flex items-center gap-2">
                      <span>Tax / VAT (%):</span>
                      <input
                        type="number"
                        min="0"
                        max="25"
                        value={pricingVat}
                        onChange={(e) => setPricingVat(Number(e.target.value) || 0)}
                        className="w-16 px-2 py-0.5 rounded border border-slate-300 bg-white font-mono text-center text-xs"
                      />
                    </span>
                    <span className="font-mono text-slate-800">
                      +{pricingCurrency} {vatAmount.toLocaleString()}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-300 flex justify-between items-center text-sm">
                    <span className="font-extrabold uppercase text-[#0B1F3A]">TOTAL PROPOSAL PRICE:</span>
                    <span className="font-mono font-black text-base text-[#0B1F3A] bg-[#F5A623] px-3 py-1 rounded">
                      {pricingCurrency} {finalTotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Proposal Notes / Terms */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                <label className="text-xs font-bold text-[#0B1F3A] uppercase font-mono block">
                  Proposal Commercial Terms & Engineer Notes:
                </label>
                <textarea
                  rows={3}
                  value={pricingNotes}
                  onChange={(e) => setPricingNotes(e.target.value)}
                  placeholder="e.g. Terms: 30% advance on signing, 40% on preliminary design submission, 30% on permit release..."
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#F5A623]"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => setPricingQuote(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSavePricing}
                className="px-6 py-2.5 rounded-lg bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase tracking-wider transition shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Save Custom Quotation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Send Formal Proposal via Email */}
      {emailModalQuote && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="bg-[#0B1F3A] text-white p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold uppercase font-heading">
                    Send Formal Quotation via Email
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Dispatched from info@tcconsultancy.in mail server
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEmailModalQuote(null)}
                className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Email form */}
            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 block font-mono">Recipient:</span>
                  <strong className="text-slate-800">{emailModalQuote.customerName} ({emailModalQuote.email})</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-mono">Quotation Value:</span>
                  <strong className="text-[#0B1F3A] font-mono font-black">
                    {emailModalQuote.currency || 'AED'} {emailModalQuote.totalAED.toLocaleString()}
                  </strong>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Email Subject</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-[#F5A623] font-sans"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Proposal Letter & Message Body</label>
                <textarea
                  rows={10}
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 font-mono text-[11px] leading-relaxed text-slate-800 focus:outline-none focus:border-[#F5A623]"
                />
              </div>

              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  The quotation summary and itemized deliverables will be automatically rendered in the email template.
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setEmailModalQuote(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isSendingEmail}
                onClick={handleSendEmail}
                className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase tracking-wider transition shadow-md cursor-pointer flex items-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{isSendingEmail ? 'Dispatching Email...' : 'Send Quote to Client'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Official Printable Proforma Invoice & Proposal */}
      {selectedQuoteForPI && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[95vh] flex flex-col shadow-2xl border border-slate-300 overflow-hidden my-auto animate-in fade-in duration-150">
            {/* Top Toolbar */}
            <div className="bg-[#0B1F3A] text-white p-4 flex items-center justify-between border-b border-slate-800 print:hidden shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#F5A623]">
                  OFFICIAL PROFORMA INVOICE · {selectedQuoteForPI.rfqNumber}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] text-xs font-extrabold uppercase transition"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Document</span>
                </button>
                <button
                  onClick={() => setSelectedQuoteForPI(null)}
                  className="p-1 rounded text-slate-400 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Document Body */}
            <div className="flex-1 overflow-y-auto p-8 sm:p-12 text-slate-800 space-y-8 bg-white font-sans">
              {/* Document Header */}
              <div className="flex justify-between items-start border-b-2 border-[#0B1F3A] pb-6">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-[#F5A623] flex items-center justify-center text-[#0B1F3A] font-extrabold">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h1 className="text-xl font-extrabold text-[#0B1F3A] tracking-wider uppercase font-heading">
                        TC CONSULTANCY (GROUP OF COMPANIES)
                      </h1>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Sharjah Airport International Free Zone (SAIF Zone) · P.O. Box 7970 · UAE
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        India Directorate: +91 89714 82255 · WhatsApp: +91 8105233700 · Email: info@tcconsultancy.in
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-black text-[#0B1F3A] tracking-tight font-heading uppercase">
                    PROFORMA INVOICE
                  </div>
                  <div className="text-xs font-mono font-bold text-[#F5A623]">
                    REF: {selectedQuoteForPI.rfqNumber}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Date: {selectedQuoteForPI.dateIssued}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Valid Until: {selectedQuoteForPI.validUntil}
                  </div>
                </div>
              </div>

              {/* Billed To */}
              <div className="grid grid-cols-2 gap-8 text-xs">
                <div>
                  <h4 className="font-extrabold text-[#0B1F3A] uppercase tracking-wider mb-2 font-mono text-[11px]">
                    CLIENT / DEVELOPER:
                  </h4>
                  <div className="font-bold text-sm text-slate-900">{selectedQuoteForPI.customerName}</div>
                  <div className="text-slate-600">{selectedQuoteForPI.companyName}</div>
                  <div className="text-slate-500">{selectedQuoteForPI.email}</div>
                  <div className="text-slate-500">{selectedQuoteForPI.phone}</div>
                </div>

                <div>
                  <h4 className="font-extrabold text-[#0B1F3A] uppercase tracking-wider mb-2 font-mono text-[11px]">
                    PROJECT PARTICULARS:
                  </h4>
                  <div className="font-bold text-sm text-slate-900">{selectedQuoteForPI.projectTitle}</div>
                  <div className="text-slate-600 font-semibold">{selectedQuoteForPI.city || selectedQuoteForPI.projectLocation}</div>
                  <div className="text-slate-500">{selectedQuoteForPI.sector}</div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-300 rounded overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-[#0B1F3A] text-white text-[11px] font-bold uppercase">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Scope Description</th>
                      <th className="py-2.5 px-3 text-center">Unit</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Unit Rate ({selectedQuoteForPI.currency || 'AED'})</th>
                      <th className="py-2.5 px-3 text-right">Amount ({selectedQuoteForPI.currency || 'AED'})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {(selectedQuoteForPI.items || []).map((it, idx) => (
                      <tr key={it.id || idx}>
                        <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-[#0B1F3A]">{it.service}</div>
                          <div className="text-[11px] text-slate-500 leading-tight">{it.description}</div>
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono">{it.unit}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold">{it.quantity}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{(it.unitRateAED || 0).toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold">{(it.amountAED || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold border-t border-slate-300">
                    <tr>
                      <td colSpan={5} className="py-2 px-3 text-right text-slate-600">Subtotal:</td>
                      <td className="py-2 px-3 text-right font-mono">
                        {selectedQuoteForPI.currency || 'AED'} {selectedQuoteForPI.subtotalAED.toLocaleString()}
                      </td>
                    </tr>
                    {selectedQuoteForPI.discountPercent > 0 && (
                      <tr>
                        <td colSpan={5} className="py-1.5 px-3 text-right text-slate-600">
                          Partner Discount ({selectedQuoteForPI.discountPercent}%):
                        </td>
                        <td className="py-1.5 px-3 text-right font-mono text-emerald-600">
                          -{selectedQuoteForPI.currency || 'AED'} {Math.round((selectedQuoteForPI.subtotalAED * selectedQuoteForPI.discountPercent) / 100).toLocaleString()}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td colSpan={5} className="py-1.5 px-3 text-right text-slate-600">
                        Applicable Tax / VAT ({selectedQuoteForPI.vatPercent}%):
                      </td>
                      <td className="py-1.5 px-3 text-right font-mono">
                        +{selectedQuoteForPI.currency || 'AED'} {Math.round((selectedQuoteForPI.totalAED * selectedQuoteForPI.vatPercent) / (100 + selectedQuoteForPI.vatPercent)).toLocaleString()}
                      </td>
                    </tr>
                    <tr className="bg-[#0B1F3A] text-white text-sm font-black">
                      <td colSpan={5} className="py-3 px-3 text-right uppercase tracking-wider">
                        TOTAL PAYABLE AMOUNT:
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[#F5A623]">
                        {selectedQuoteForPI.currency || 'AED'} {selectedQuoteForPI.totalAED.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Notes & Seal */}
              <div className="grid grid-cols-2 gap-8 text-xs pt-4 border-t border-slate-200">
                <div>
                  <h5 className="font-extrabold text-[#0B1F3A] uppercase tracking-wider mb-1 font-mono text-[10px]">
                    TERMS & CONDITIONS:
                  </h5>
                  <p className="text-slate-500 leading-relaxed text-[11px]">
                    {selectedQuoteForPI.adminPricingNotes || selectedQuoteForPI.notes || '1. Payments subject to project milestones agreed under FIDIC White Book terms.\n2. Invoices payable within 30 days of submittal.\n3. All statutory municipal and civil defense approval fees are reimbursed at net cost.'}
                  </p>
                </div>

                <div className="flex flex-col items-end justify-between">
                  <div className="text-right">
                    <div className="font-mono text-[10px] text-slate-400 uppercase">
                      ISSUED BY COMMERCIAL DIRECTORATE
                    </div>
                    <div className="font-extrabold text-[#0B1F3A] mt-1 text-xs">
                      TC CONSULTANCY FZC
                    </div>
                  </div>

                  <div className="mt-8 border-t border-slate-400 pt-2 w-48 text-center text-[10px] text-slate-500 font-mono">
                    Authorized Signatory & Corporate Seal
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
