import React from 'react';
import { ContactSection } from '../home/ContactSection';

export const ContactPage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen">
      {/* Page Header */}
      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5A623] mb-3">
            <span className="w-6 h-[2px] bg-[#F5A623]" />
            <span>Contact Operations</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight max-w-3xl">
            Sharjah HQ &amp; India Engineering Desk
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
            Connect directly with our multidisciplinary engineering directors, quantity surveyors, and contract specialists for proposals or tender pre-qualification.
          </p>
        </div>
      </section>

      <ContactSection />
    </div>
  );
};
