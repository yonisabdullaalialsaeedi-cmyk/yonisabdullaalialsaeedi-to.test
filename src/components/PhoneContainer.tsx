/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Smartphone, Monitor, Wifi, Battery, Signal, ArrowRight } from 'lucide-react';

interface PhoneContainerProps {
  children: React.ReactNode;
  onBack?: () => void;
  showBackButton?: boolean;
  title?: string;
  isCompactMode?: boolean;
}

export const PhoneContainer: React.FC<PhoneContainerProps> = ({
  children,
  onBack,
  showBackButton = false,
  title = '',
  isCompactMode = false
}) => {
  const [isPhoneFrame, setIsPhoneFrame] = useState(true);
  const [time, setTime] = useState('');

  // Clock in status bar
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'م' : 'ص';
      hours = hours % 12 || 12;
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Adaptively disable phone frame on narrow screens (e.g., real mobile phones)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setIsPhoneFrame(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-800 flex flex-col items-center justify-center p-0 sm:p-4 md:p-8 font-sans transition-colors duration-300" dir="rtl">
      
      {/* Top Controller Bar - only visible on tablet/desktop */}
      <div className="hidden sm:flex items-center justify-between w-full max-w-md mb-4 bg-slate-800 text-slate-300 p-2.5 rounded-2xl border border-slate-700 shadow-lg">
        <span className="text-xs font-semibold mr-1 flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          تطبيق فتوى الديار اليمنية
        </span>
        <button
          id="toggle-view-mode"
          onClick={() => setIsPhoneFrame(!isPhoneFrame)}
          className="flex items-center gap-1.5 text-xs bg-slate-700 hover:bg-emerald-600 hover:text-white px-3 py-1.5 rounded-lg font-medium transition-all"
        >
          {isPhoneFrame ? (
            <>
              <Monitor size={14} />
              <span>عرض ملء الشاشة</span>
            </>
          ) : (
            <>
              <Smartphone size={14} />
              <span>عرض هاتف أندرويد</span>
            </>
          )}
        </button>
      </div>

      {/* Main Container */}
      <div
        id="app-device-frame"
        className={`relative transition-all duration-300 ease-in-out ${
          isPhoneFrame
            ? 'w-[390px] h-[820px] rounded-[48px] border-[12px] border-slate-950 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden bg-slate-50 flex flex-col ring-1 ring-slate-800'
            : 'w-full max-w-lg min-h-screen sm:min-h-[800px] sm:rounded-3xl shadow-2xl overflow-hidden bg-slate-50 flex flex-col'
        }`}
      >
        {/* Android Notch / Camera Grill - only in Phone mode */}
        {isPhoneFrame && (
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-40 h-7 bg-slate-950 rounded-b-2xl z-50 flex items-center justify-center pointer-events-none">
            {/* Camera */}
            <div className="w-3.5 h-3.5 rounded-full bg-slate-900 border-2 border-slate-800 mr-4" />
            {/* Speaker */}
            <div className="w-16 h-1 bg-slate-800 rounded-full" />
          </div>
        )}

        {/* Android Status Bar */}
        <div className={`bg-slate-950 text-slate-300 px-6 pt-3 pb-1.5 flex justify-between items-center text-[11px] font-medium z-40 select-none ${isPhoneFrame ? 'h-9 pt-3' : 'h-8 pt-1.5'}`}>
          <div className="flex items-center gap-1.5">
            <span>{time}</span>
          </div>
          {/* Status Bar Icons */}
          <div className="flex items-center gap-1.5">
            <Signal size={12} className="opacity-80" />
            <Wifi size={12} className="opacity-80" />
            <div className="flex items-center gap-0.5">
              <Battery size={14} className="opacity-80 rotate-180" />
              <span>96%</span>
            </div>
          </div>
        </div>

        {/* Custom AppBar */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-800 text-white shadow-md z-30 relative px-4 py-3 flex items-center justify-between border-b border-emerald-900">
          <div className="flex items-center gap-2">
            {showBackButton && (
              <button
                id="app-back-button"
                onClick={onBack}
                className="p-1.5 hover:bg-emerald-900/40 rounded-full transition-colors"
                title="رجوع"
              >
                <ArrowRight size={20} className="text-white" />
              </button>
            )}
            <h1 className="text-sm font-bold tracking-tight line-clamp-1">
              {title || 'مفتي الديار اليمنية'}
            </h1>
          </div>
          
          {/* Islamic Emblem or Mini App Logo */}
          <div className="flex items-center justify-center h-8 w-8 rounded-full bg-amber-500/10 border border-amber-400/20 text-amber-300 text-xs font-bold font-serif shadow-inner">
            ﷽
          </div>
        </div>

        {/* Device Content Area (Main Scrollable View) */}
        <div className="flex-1 overflow-y-auto flex flex-col relative bg-slate-50">
          {children}
        </div>

        {/* Android Native Navigation Bar (Simulated bottom gesture / soft keys) - only in Phone mode */}
        {isPhoneFrame && (
          <div className="bg-slate-950 h-8 flex items-center justify-around px-12 pb-1 text-slate-500 border-t border-slate-900 select-none z-40">
            {/* Back (Triangle) */}
            <button className="p-1 hover:text-slate-300 transition-colors" onClick={onBack}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <polygon points="19,12 5,20 5,4" />
              </svg>
            </button>
            {/* Home (Circle) */}
            <button className="p-1 hover:text-slate-300 transition-colors" onClick={() => window.dispatchEvent(new CustomEvent('go-home'))}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none">
                <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2.5" />
              </svg>
            </button>
            {/* Recent (Square) */}
            <button className="p-1 hover:text-slate-300 transition-colors">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none">
                <rect x="5" y="5" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="2.5" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
