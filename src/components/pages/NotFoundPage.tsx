import React from 'react';
import { useApp } from '../../context/AppContext';
import { withBasePath } from '../../utils/mediaAssets';
import { Building2, ArrowLeft, Home, Compass } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const { setPage, setIsAdminMode } = useApp();

  const handleReturnHome = () => {
    setIsAdminMode(false);
    setPage('home');
    if (typeof window !== 'undefined' && window.history) {
      window.history.pushState({}, '', withBasePath('/'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center p-6 text-slate-800">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F5A623] to-[#D97D0B] text-[#0B1F3A] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-amber-900/20 font-extrabold">
          <Compass className="w-8 h-8 text-[#0B1F3A]" />
        </div>

        <div className="text-[#F5A623] font-mono text-xs font-bold tracking-widest uppercase mb-1">
          Error 404 · Page Not Found
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] uppercase tracking-tight font-heading mb-3">
          Document Or Route Not Found
        </h1>

        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-8">
          The requested engineering resource or link does not exist, has been archived, or is restricted. Please check the URL or return to our homepage.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={handleReturnHome}
            className="w-full sm:w-auto px-6 py-3 bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold uppercase tracking-wider text-xs rounded-lg transition shadow flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Return to Homepage</span>
          </button>

          <button
            onClick={() => {
              setPage('services');
              if (typeof window !== 'undefined' && window.history) {
                window.history.pushState({}, '', withBasePath('/services'));
              }
            }}
            className="w-full sm:w-auto px-5 py-3 bg-white hover:bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-xs rounded-lg transition border border-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Explore Services</span>
          </button>
        </div>
      </div>
    </div>
  );
};
