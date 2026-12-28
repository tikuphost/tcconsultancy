import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { contactApi } from '../../services/api';
import { MapPin, Briefcase, Clock, CheckCircle2, Send, X } from 'lucide-react';

export const CareersPage: React.FC = () => {
  const { careersJobs, showToast, websiteSettings } = useApp();
  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [applicantNote, setApplicantNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openJobs = (Array.isArray(careersJobs) ? careersJobs : []).filter(
    (j) => j.enabled !== false && j.status !== 'closed'
  );
  const contactEmail = websiteSettings?.contact_email || 'info@tcconsultancy.in';

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !applicantEmail.trim()) {
      showToast('Please enter your full name and email address.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await contactApi.submitMessage({
        fullName: applicantName,
        email: applicantEmail,
        phone: applicantPhone,
        company: 'Career Applicant',
        subject: `Career Application: ${selectedJob?.title || 'General Inquiry'}`,
        message: applicantNote || `Application for ${selectedJob?.title || 'Engineering role'}`,
      });
      showToast('Your application has been submitted to our Sharjah HR desk.', 'success');
      setSelectedJob(null);
      setApplicantName('');
      setApplicantEmail('');
      setApplicantPhone('');
      setApplicantNote('');
    } catch {
      showToast(`Unable to submit right now. Please email your CV to ${contactEmail}.`, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Page Header */}
      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5A623] mb-3">
            <span className="w-6 h-[2px] bg-[#F5A623]" />
            <span>Careers at TC Consultancy</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight max-w-3xl">
            Build Landmark Infrastructure Across the Middle East
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
            Join chartered quantity surveyors, structural engineers, architects, and resident project directors working on premier public and private developments.
          </p>
        </div>
      </section>

      {/* Why Work With Us */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: '01',
                title: 'Chartered Mentorship',
                desc: 'Direct collaboration with MRICS, AACEI, and CEng directors with 27+ years of GCC delivery experience.',
              },
              {
                num: '02',
                title: 'Flagship GCC Exposure',
                desc: 'Contribute to supertall towers, ministries, universities, museums, and utility substations across 6 nations.',
              },
              {
                num: '03',
                title: 'ISO 9001 Practice Rigor',
                desc: 'Structured engineering methodologies, modern BIM/QS tooling, and transparent career progression.',
              },
            ].map((item) => (
              <div
                key={item.num}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 space-y-2.5"
              >
                <span className="font-mono text-xs font-bold text-[#B87308]">{item.num}</span>
                <h2 className="font-heading text-base font-bold text-[#0B1F3A]">{item.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Roles */}
      <section className="py-14 lg:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                Current Openings ({openJobs.length})
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Applications are reviewed directly by our Sharjah and India technical recruitment leads.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setSelectedJob({
                  title: 'General Engineering Application',
                  department: 'All Disciplines',
                  location: 'Sharjah HQ / India Desk',
                })
              }
              className="text-xs font-bold text-[#0B1F3A] hover:text-[#B87308] underline underline-offset-4 cursor-pointer self-start sm:self-auto"
            >
              Submit a general CV inquiry
            </button>
          </div>

          <div className="space-y-4">
            {openJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white border border-slate-200/90 hover:border-[#0B1F3A]/35 rounded-xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all"
              >
                <div className="space-y-2.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="font-semibold text-[#B87308]">{job.department}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {job.location}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                      {job.type || 'Full-time'}
                    </span>
                    {job.experience && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {job.experience}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="font-heading text-xl font-bold text-[#0B1F3A]">{job.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{job.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className="bg-[#0B1F3A] hover:bg-[#16345C] text-white text-xs font-semibold px-6 py-3 rounded-lg transition-colors shrink-0 cursor-pointer"
                >
                  Apply for Role
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Application Modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 bg-[#071528]/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#B87308]">{selectedJob.department}</span>
                <h3 className="font-heading text-xl font-bold text-[#0B1F3A] mt-0.5">
                  {selectedJob.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                aria-label="Close application modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Eng. Your Full Name"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    placeholder="name@email.com"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={applicantPhone}
                    onChange={(e) => setApplicantPhone(e.target.value)}
                    placeholder="+971 50 000 0000"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Qualifications, Certifications &amp; Experience Summary
                </label>
                <textarea
                  rows={4}
                  value={applicantNote}
                  onChange={(e) => setApplicantNote(e.target.value)}
                  placeholder="Summarize your degree, RICS/CEng/PE credentials, GCC years of experience, and notice period..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A] resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Sent to Sharjah HR Desk
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#16345C] disabled:opacity-60 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-[#F5A623]" />
                  <span>{isSubmitting ? 'Submitting...' : 'Submit Application'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
