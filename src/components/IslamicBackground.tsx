/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import muftiLogo from '../assets/images/mufti_logo_green_gold_17830111_1783008800245.jpg';

interface IslamicBackgroundProps {
  children: React.ReactNode;
  className?: string;
}

export const IslamicBackground: React.FC<IslamicBackgroundProps> = ({ children, className = '' }) => {
  return (
    <div className={`relative min-h-full w-full bg-slate-50 overflow-hidden islamic-pattern ${className}`}>
      {/* Watermark Logo Background */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.14] pointer-events-none select-none z-0">
        <img
          src={muftiLogo}
          alt="خلفية الشعار"
          className="w-4/5 max-w-sm h-auto object-contain mix-blend-multiply"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Spiritual Top Soft Gradient */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-emerald-100/50 to-transparent pointer-events-none" />
      
      {/* Decorative Golden Corner Islamic Art */}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-15 pointer-events-none text-amber-700">
        <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full transform scale-x-[-1]">
          <path d="M0,0 L100,0 C100,40 60,100 0,100 Z" opacity="0.3" />
          <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="20" cy="20" r="10" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" />
          <path d="M0,40 C30,40 40,30 40,0" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M0,60 C40,60 60,40 60,0" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M0,80 C50,80 80,50 80,0" fill="none" stroke="currentColor" strokeWidth="0.5" />
        </svg>
      </div>

      <div className="absolute top-0 left-0 w-32 h-32 opacity-15 pointer-events-none text-amber-700">
        <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full">
          <path d="M0,0 L100,0 C100,40 60,100 0,100 Z" opacity="0.3" />
          <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="20" cy="20" r="10" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" />
          <path d="M0,40 C30,40 40,30 40,0" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M0,60 C40,60 60,40 60,0" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M0,80 C50,80 80,50 80,0" fill="none" stroke="currentColor" strokeWidth="0.5" />
        </svg>
      </div>

      {/* Decorative Bottom Corner Art */}
      <div className="absolute bottom-0 right-0 w-24 h-24 opacity-10 pointer-events-none text-emerald-800">
        <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full transform rotate-180">
          <path d="M0,40 C30,40 40,30 40,0" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M0,60 C40,60 60,40 60,0" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      <div className="absolute bottom-0 left-0 w-24 h-24 opacity-10 pointer-events-none text-emerald-800">
        <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full transform rotate-270">
          <path d="M0,40 C30,40 40,30 40,0" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M0,60 C40,60 60,40 60,0" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      {/* Content wrapper */}
      <div className="relative z-10 w-full h-full flex flex-col">
        {children}
      </div>
    </div>
  );
};
