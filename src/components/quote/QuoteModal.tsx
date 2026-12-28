import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Quotation } from '../../types';
import { SERVICE_PILLARS } from '../../data/seedData';
import { X, FileText, CheckCircle2, Building, ShieldCheck, ArrowRight, Clock, Send } from 'lucide-react';

export const QuoteModal: React.FC = () => {
  const { isQuoteModalOpen, setIsQuoteModalOpen, addQuotation, showToast, servicesContent } = useApp();

  const availableServices = (
    Array.isArray(servicesContent) && servicesContent.length > 0 ? servicesContent : SERVICE_PILLARS
  )
    .filter((s) => s.enabled !== false)
    .map((s) => s.title);

  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [city, setCity] = useState('');
  const [sector, setSector] = useState('Real Estate & Development');
  const [selectedServices, setSelectedServices] = useState<string[]>(() =>
    availableServices.length > 0 ? [availableServices[0]] : []
  );
  const [approxAreaSqFt, setApproxAreaSqFt] = useState('');
  const [estimatedDurationMonths, setEstimatedDurationMonths] = useState('');
  const [projectBrief, setProjectBrief] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedRfqNumber, setSubmittedRfqNumber] = useState('');

  if (!isQuoteModalOpen) return null;

  const handleToggleService = (srv: string) => {
    setSelectedServices((prev) =>
      prev.includes(srv) ? prev.filter((s) => s !== srv) : [...prev, srv]
    );
  };

  const handleClose = () => {
    setIsQuoteModalOpen(false);
    setIsSuccess(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !email || !projectTitle || !city || !projectBrief) {
      showToast('Please complete all required fields (Name, Email, Project Title, City, and Project Brief)', 'warning');
      return;
    }

    setIsSubmitting(true);

    const rfqNumber = `TCC-REQ-2026-${Math.floor(100 + Math.random() * 900)}`;

    const newQuotation: Quotation = {
      id: 'rfq-' + Date.now(),
      rfqNumber,
      customerName,
      companyName: companyName || 'Independent Client',
      email,
      phone: phone || '+91 8105233700',
      projectTitle,
      projectLocation: city,
      city,
      projectBrief,
      sector,
      status: 'Pending',
      dateIssued: new Date().toISOString().split('T')[0],
      validUntil: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      items: selectedServices.map((srv, idx) => ({
        id: `item-${idx + 1}`,
        service: srv,
        description: `Scope requested by client for ${projectTitle} (${city}). Awaiting formal pricing by TC Consultancy Directorate.`,
        unit: 'Lump Sum',
        quantity: 1,
        unitRateAED: 0,
        amountAED: 0,
      })),
      subtotalAED: 0,
      discountPercent: 0,
      vatPercent: 5,
      totalAED: 0,
      notes: `Target Area: ${approxAreaSqFt || 'Not specified'} sq ft • Est. Timeline: ${estimatedDurationMonths || 'Standard'} months • Client Brief: ${projectBrief}`,
      customPricingAdded: false,
    };

    addQuotation(newQuotation);
    setSubmittedRfqNumber(rfqNumber);
    setIsSubmitting(false);
    setIsSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="bg-[#0B1F3A] text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#F5A623] flex items-center justify-center text-[#0B1F3A] font-bold">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold uppercase tracking-wide font-heading">
                SUBMIT PROJECT REQUIREMENT & REQUEST QUOTE
              </h2>
              <p className="text-xs text-slate-300">
                Sharjah HQ & India Directorate · Custom Proposal Prepared by Chartered Engineers
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Success confirmation view */}
        {isSuccess ? (
          <div className="p-8 sm:p-12 text-center space-y-5 my-auto">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-mono font-bold text-[#F5A623] uppercase tracking-wider block mb-1">
                REQUIREMENT REGISTERED: {submittedRfqNumber}
              </span>
              <h3 className="text-2xl font-black text-[#0B1F3A] uppercase font-heading">
                Requirement Submitted Successfully
              </h3>
            </div>

            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              Thank you, <strong className="text-[#0B1F3A]">{customerName}</strong>. Your project brief has been routed to our commercial engineering directorate in Sharjah and India.
            </p>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 max-w-md mx-auto text-xs text-slate-700 space-y-1.5 text-left">
              <div className="flex justify-between">
                <span className="text-slate-400">Project:</span>
                <span className="font-bold text-[#0B1F3A]">{projectTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">City / Location:</span>
                <span className="font-bold text-[#0B1F3A]">{city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Delivery Email:</span>
                <span className="font-bold text-[#0B1F3A]">{email}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 text-emerald-700 font-semibold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Our team will prepare a formal priced quotation and email it to you within 24 hours.</span>
              </div>
            </div>

            <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#F5F9FE] border border-[#00448C]/15 text-xs font-medium text-[#0B1F3A] max-w-md mx-auto">
              <ShieldCheck className="w-4 h-4 text-[#00448C] shrink-0" />
              <span>Note: We respect your data privacy while handling the services</span>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-2.5 rounded-lg bg-[#0B1F3A] hover:bg-[#122B4E] text-white text-xs font-extrabold uppercase tracking-wider transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Requirement Submission Form */
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
            {/* Section 1: Client & Contact */}
            <div>
              <h3 className="text-xs font-extrabold text-[#0B1F3A] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F5A623]"></span>
                1. CONTACT & CLIENT PROFILE
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Representative Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Eng. Tariq Al-Nuaimi / Rajesh Kumar"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Organization / Client Company</label>
                  <input
                    type="text"
                    placeholder="e.g. Gulf Horizon Properties / Infrastructure Corp"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Official Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mobile / WhatsApp Number</label>
                  <input
                    type="tel"
                    placeholder="+91 89714 82255 / +971 50 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Project Specifications & City */}
            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-extrabold text-[#0B1F3A] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F5A623]"></span>
                2. PROJECT SCOPE & LOCATION
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs mb-4">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Project Title / Development Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mixed-Use Commercial Complex / Solar Substation"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-[#F5A623]"
                  />
                </div>

                {/* Plain text input for City as requested */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sharjah, Dubai, Bangalore, Mumbai..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs mb-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Sector Classification</label>
                  <select
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-slate-800 bg-white focus:outline-none focus:border-[#F5A623]"
                  >
                    <option value="Real Estate & Development">Real Estate & High-Rise</option>
                    <option value="Government & Authorities">Government & Public Works</option>
                    <option value="Hospitality & Leisure">Hospitality & Resorts</option>
                    <option value="Education & Healthcare">Education & Campuses</option>
                    <option value="Industrial & Energy">Industrial & Clean Energy</option>
                    <option value="Telecom & Technology">Telecom & High-Tech Towers</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Approx. Built-up Area (Sq Ft)</label>
                  <input
                    type="text"
                    placeholder="e.g. 50,000 sq ft or 12 Acres"
                    value={approxAreaSqFt}
                    onChange={(e) => setApproxAreaSqFt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-[#F5A623]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Timeline (Months)</label>
                  <input
                    type="text"
                    placeholder="e.g. 12 - 18 Months"
                    value={estimatedDurationMonths}
                    onChange={(e) => setEstimatedDurationMonths(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-slate-800 focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
              </div>

              {/* Required Consulting Disciplines Multi-select */}
              <div className="mb-4">
                <label className="block font-bold text-xs text-slate-700 mb-2 uppercase">
                  Discipline Required (Select all that apply)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {availableServices.map((srv) => {
                    const isSelected = selectedServices.includes(srv);
                    return (
                      <button
                        type="button"
                        key={srv}
                        onClick={() => handleToggleService(srv)}
                        className={`p-2.5 rounded-lg border text-left transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white shadow-xs'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="font-semibold text-xs leading-snug">{srv}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-[#F5A623] shrink-0 ml-2" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Section 3: Dedicated Project Brief textarea field */}
            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-extrabold text-[#0B1F3A] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F5A623]"></span>
                3. PROJECT BRIEF & REQUIREMENTS *
              </h3>
              <p className="text-[11px] text-slate-500 mb-2">
                Please explain your project in brief (scope of work, current project phase, site details, key technical deliverables, and specific questions for our engineering directors).
              </p>
              <textarea
                required
                rows={4}
                value={projectBrief}
                onChange={(e) => setProjectBrief(e.target.value)}
                placeholder="Briefly explain your project here. Example: We are planning a G+14 residential tower in Sharjah. Architectural preliminary drawings are completed. We require comprehensive POMI Bill of Quantities (BOQ), FIDIC tender documents, structural peer review, and resident project management supervision..."
                className="w-full p-3 text-xs rounded-lg border border-slate-300 text-slate-800 focus:outline-none focus:border-[#F5A623] leading-relaxed"
              />
            </div>

            {/* Note about admin proposal process */}
            <div className="p-3.5 rounded-lg bg-amber-500/10 border border-[#F5A623]/30 text-xs text-slate-700 flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#F5A623] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#0B1F3A] block">ISO 9001:2015 & RICS Commercial Workflow</strong>
                <span className="text-[11px] text-slate-600">
                  To ensure maximum cost accuracy, our engineering team will evaluate your project brief and prepare an itemized formal proposal with certified rates, then email it directly to you.
                </span>
              </div>
            </div>

            {/* Submit Action */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-7 py-3 rounded-lg shadow hover:shadow-amber-500/25 tracking-wider inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <span>SUBMIT REQUIREMENT</span>
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
