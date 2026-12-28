import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { contactApi } from '../../services/api';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, MessageCircle, ShieldCheck, ExternalLink } from 'lucide-react';
import { RichHomepageSection } from '../../types';
import { SERVICE_PILLARS } from '../../data/seedData';
import { sanitizeExternalUrl } from '../../utils/mediaAssets';

interface ContactSectionProps {
  sectionConfig?: RichHomepageSection;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ sectionConfig }) => {
  const { showToast, websiteSettings, servicesContent, socialLinks } = useApp();
  const disciplineOptions = (
    Array.isArray(servicesContent) && servicesContent.length > 0 ? servicesContent : SERVICE_PILLARS
  )
    .filter((s) => s.enabled !== false)
    .map((s) => s.title);

  const contactSocialLinks = (Array.isArray(socialLinks) ? socialLinks : [])
    .filter((s) => s.enabled !== false && s.showInContact)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((s) => ({ ...s, safeUrl: sanitizeExternalUrl(s.url) }))
    .filter((s) => Boolean(s.safeUrl));

  const defaultDiscipline = disciplineOptions[0] || 'Design Consultancy — Architectural & MEP Works';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    service: defaultDiscipline,
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const sharjahPhone = websiteSettings?.contact_phone || '+971 6 557 3924';
  const indiaPhone = websiteSettings?.india_phone || '+91 89714 82255';
  const whatsappPhone = websiteSettings?.whatsapp_phone || '+91 8105233700';
  const contactEmail = websiteSettings?.contact_email || 'info@tcconsultancy.in';
  const officeAddress =
    websiteSettings?.office_address || 'P. O. Box 7970, SAIF Zone, Sharjah, United Arab Emirates';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      showToast('Please complete your name, email, and project inquiry.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await contactApi.submitMessage({
        fullName: formData.name,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        subject: formData.service,
        message: formData.message,
      });
      setSubmitted(true);
      showToast('Your inquiry has been logged with our Sharjah operations desk.', 'success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        service: defaultDiscipline,
        message: '',
      });
    } catch {
      showToast('Unable to reach server right now. Please try email or WhatsApp.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Office Details */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#B87308] mb-3">
                <span className="w-6 h-[2px] bg-[#F5A623]" />
                <span>{sectionConfig?.badgeText || 'Direct Operations Desk'}</span>
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight leading-tight">
                {sectionConfig?.title || 'Connect With Our Engineering Directors'}
              </h2>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Reach our Sharjah Airport International Free Zone headquarters or our India technical coordination desk directly.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80">
                <MapPin className="w-5 h-5 text-[#F5A623] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                    UAE Headquarters
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{officeAddress}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a
                  href={`tel:${sharjahPhone.replace(/\s+/g, '')}`}
                  className="flex items-start gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-[#0B1F3A]/30 transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#F5A623] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Sharjah HQ
                    </div>
                    <div className="text-sm font-semibold text-[#0B1F3A] mt-0.5 tabular-nums">
                      {sharjahPhone}
                    </div>
                  </div>
                </a>

                <a
                  href={`tel:${indiaPhone.replace(/\s+/g, '')}`}
                  className="flex items-start gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-[#0B1F3A]/30 transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#F5A623] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      India Office
                    </div>
                    <div className="text-sm font-semibold text-[#0B1F3A] mt-0.5 tabular-nums">
                      {indiaPhone}
                    </div>
                  </div>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-start gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-[#0B1F3A]/30 transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#F5A623] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Email
                    </div>
                    <div className="text-sm font-semibold text-[#0B1F3A] mt-0.5 truncate">
                      {contactEmail}
                    </div>
                  </div>
                </a>

                <a
                  href={`https://wa.me/${whatsappPhone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 hover:border-emerald-600/40 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      WhatsApp Desk
                    </div>
                    <div className="text-sm font-semibold text-[#0B1F3A] mt-0.5 tabular-nums">
                      {whatsappPhone}
                    </div>
                  </div>
                </a>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-slate-500 pt-1">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Monday – Friday · 08:30 AM – 06:00 PM GST (UTC+4)</span>
              </div>

              {contactSocialLinks.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Official Social Channels
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {contactSocialLinks.map((item) => (
                      <a
                        key={item.id}
                        href={item.safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200 hover:border-[#0B1F3A]/40 text-xs font-semibold text-[#0B1F3A] transition-colors"
                      >
                        <span>{item.label}</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Inquiry Form */}
          <div className="lg:col-span-7 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-8 lg:p-10">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#0B1F3A]">
                  Inquiry Logged Successfully
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Thank you for contacting TC Consultancy. A senior director or chartered quantity surveyor will respond within one business day.
                </p>
                <div className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#F5F9FE] border border-[#00448C]/15 text-xs font-medium text-[#0B1F3A] max-w-md mx-auto">
                  <ShieldCheck className="w-4 h-4 text-[#00448C] shrink-0" />
                  <span>Note: We respect your data privacy while handling the services</span>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#16345C] transition-colors cursor-pointer"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h3 className="font-heading text-xl font-bold text-[#0B1F3A]">
                    Send a Project Inquiry
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Share your scope, location, or tender deadline for a tailored consultancy response.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Eng. Ahmed Al-Mansoori"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="name@organization.ae"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+971 50 000 0000"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Discipline Required
                    </label>
                    <select
                      value={formData.service}
                      onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                    >
                      {disciplineOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Organization / Developer
                  </label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="Organization or Authority Name"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Project Scope &amp; Requirements *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Briefly describe your project location, approximate built-up area, and required consultancy deliverables..."
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0B1F3A] hover:bg-[#16345C] disabled:opacity-60 text-white font-semibold text-sm px-7 py-3.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#F5A623]" />
                  <span>{isSubmitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
