import React, { useState } from 'react';
import { ClientPartner } from '../../types';
import { withBasePath } from '../../utils/mediaAssets';

interface ClientLogoMarkProps {
  client: Pick<ClientPartner, 'name' | 'logoPlaceholder' | 'logoUrl' | 'sector'>;
  variant?: 'card' | 'strip';
  className?: string;
}

/**
 * Renders an authentic-feeling vector corporate / institutional emblem for each GCC client,
 * or displays an admin-uploaded logoUrl with graceful fallback to the custom SVG mark.
 */
export const ClientLogoMark: React.FC<ClientLogoMarkProps> = ({
  client,
  variant = 'card',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const code = (client.logoPlaceholder || client.name || 'TC').toUpperCase().trim();
  const resolvedLogoUrl = client.logoUrl ? withBasePath(client.logoUrl) : '';
  const hasCustomLogo = Boolean(resolvedLogoUrl && !imgFailed);

  if (hasCustomLogo) {
    if (variant === 'strip') {
      return (
        <div className={`flex items-center gap-3.5 min-w-0 ${className}`}>
          <div className="w-16 h-11 rounded-lg bg-slate-50/80 border border-slate-100 px-2 py-1.5 flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src={resolvedLogoUrl}
              alt={`${client.name} logo`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="max-h-full max-w-full w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="min-w-0 text-left">
            <div className="font-heading text-[13px] font-bold tracking-tight text-[#0B1F3A] truncate">
              {client.name}
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {client.sector}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={`flex items-center justify-start ${className}`}>
        <img
          src={resolvedLogoUrl}
          alt={`${client.name} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-12 max-w-[165px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  const renderEmblemSvg = () => {
    // 1. Government / Sharjah Ruler's Office / Ministries
    if (code.includes('SHJ') || code.includes('MOFA') || code.includes('MOL')) {
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="36" height="36" rx="8" fill="#0B1F3A" />
          <path d="M20 9L28 14.5V22.5C28 27 24.4 30.2 20 31.5C15.6 30.2 12 27 12 22.5V14.5L20 9Z" stroke="#F5A623" strokeWidth="1.8" />
          <path d="M16 20.5H24M20 15V26" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    }

    // 2. DEWA (Power & Water Utility)
    if (code.includes('DEWA')) {
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="36" height="36" rx="8" fill="#065F46" />
          <path d="M21.5 9L13 21.5H20L18.5 31L27 18.5H20L21.5 9Z" fill="#F5A623" />
          <circle cx="29" cy="11" r="2.2" fill="#34D399" />
        </svg>
      );
    }

    // 3. DoT Abu Dhabi (Transport & Mobility)
    if (code.includes('DOT')) {
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="36" height="36" rx="8" fill="#0F294A" />
          <path d="M10 26L17 14H23L30 26" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 26L19 18.5H21L25 26" stroke="#F5A623" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    }

    // 4. HFZA (Free Zone / Maritime Trade)
    if (code.includes('HFZA')) {
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="36" height="36" rx="8" fill="#1E3A5F" />
          <path d="M11 24C14 21.5 17 21.5 20 24C23 26.5 26 26.5 29 24" stroke="#F5A623" strokeWidth="2" strokeLinecap="round" />
          <path d="M13 19L20 11L27 19H13Z" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    }

    // 5. Education (Kuwait University / GIS)
    if (code.includes('KUWAIT') || code.includes('GIS') || client.sector === 'Education') {
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="36" height="36" rx="8" fill="#162D4C" />
          <path d="M20 11L30 16L20 21L10 16L20 11Z" stroke="#F5A623" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M14 19V25.5C14 27 16.7 28.5 20 28.5C23.3 28.5 26 27 26 25.5V19" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }

    // 6. Hospitality (Katara / Kerzner)
    if (code.includes('KATARA') || code.includes('KERZNER') || client.sector === 'Hospitality') {
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="36" height="36" rx="8" fill="#3B1D38" />
          <path d="M12 28V20C12 15.6 15.6 12 20 12C24.4 12 28 15.6 28 20V28" stroke="#F5A623" strokeWidth="2" strokeLinecap="round" />
          <path d="M16 28V21C16 18.8 17.8 17 20 17C22.2 17 24 18.8 24 21V28" stroke="#FFFFFF" strokeWidth="1.6" />
        </svg>
      );
    }

    // 7. Energy & Aerospace (GASCO / Takreer / Yahsat / ZADCO)
    if (code.includes('GASCO') || code.includes('TAKREER') || code.includes('YAHSAT') || code.includes('ZADCO') || client.sector === 'Industrial & Energy') {
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="36" height="36" rx="8" fill="#0E2A47" />
          <circle cx="20" cy="20" r="9" stroke="#38BDF8" strokeWidth="1.6" strokeDasharray="3 2" />
          <path d="M20 11C23.5 16 25 19.5 25 22.2C25 25.1 22.8 27.5 20 27.5C17.2 27.5 15 25.1 15 22.2C15 19.5 16.5 16 20 11Z" fill="#F5A623" />
        </svg>
      );
    }

    // 8. Real Estate & Construction (Sheffield / DSC / Depa / Foresight)
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="36" height="36" rx="8" fill="#0B1F3A" />
        <path d="M11 29V16L18 12V29" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M21 29V10L29 14V29" stroke="#F5A623" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9 29H31" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  };

  return (
    <div className={`flex items-center gap-3 min-w-0 ${className}`}>
      {renderEmblemSvg()}
      <div className="min-w-0 text-left">
        <div
          className={`font-heading font-bold tracking-tight text-[#0B1F3A] truncate ${
            variant === 'strip' ? 'text-sm' : 'text-[15px]'
          }`}
        >
          {code}
        </div>
        {variant === 'strip' && (
          <div className="text-[11px] text-slate-500 truncate max-w-[145px]">
            {client.name}
          </div>
        )}
      </div>
    </div>
  );
};
