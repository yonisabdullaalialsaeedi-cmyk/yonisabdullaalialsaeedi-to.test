/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Home as HomeIcon, HelpCircle, Shield, Info, Bell, X, ArrowLeft, Volume2, CheckCircle2 } from 'lucide-react';
import { IslamicBackground } from './components/IslamicBackground';
import { PhoneContainer } from './components/PhoneContainer';
import { UserSection } from './components/UserSection';
import { MuftiSection } from './components/MuftiSection';
import { AboutSection } from './components/AboutSection';
import { AuthGate } from './components/AuthGate';
import { api } from './lib/firebase';
import { AppNotification, Question } from './types';
import muftiLogo from './assets/images/mufti_logo_green_gold_17830111_1783008800245.jpg';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'user' | 'mufti' | 'about'>('home');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotificationBanner, setShowNotificationBanner] = useState(false);
  const [latestNotification, setLatestNotification] = useState<AppNotification | null>(null);

  // Authentication & visibility states
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string } | null>(() => {
    const stored = localStorage.getItem('mufti_current_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loggedInMufti, setLoggedInMufti] = useState<{ email: string; uid: string } | null>(null);
  const [portalVisible, setPortalVisible] = useState(() => {
    return localStorage.getItem('mufti_portal_visible') !== 'false';
  });

  // Watch for notification updates
  useEffect(() => {
    // Custom event to handle home button in phone frame
    const handleGoHome = () => setActiveTab('home');
    window.addEventListener('go-home', handleGoHome);

    const unsubscribeNotifications = api.subscribeNotifications((allNotifs) => {
      setNotifications(allNotifs);
      
      // Trigger instant push notification popup if a new unread notification arrives
      const unread = allNotifs.filter(n => !n.read);
      if (unread.length > 0) {
        const latest = unread[0];
        setLatestNotification(latest);
        setShowNotificationBanner(true);
        
        // Auto-hide push notification banner after 6 seconds
        const timer = setTimeout(() => {
          setShowNotificationBanner(false);
        }, 6000);
        
        return () => clearTimeout(timer);
      }
    });

    // Watch Mufti authentication changes
    const unsubscribeAuth = api.onAuthStateChanged((user) => {
      setLoggedInMufti(user);
      if (user) {
        setActiveTab('mufti');
      }
    });

    // Listen to changes in Mufti portal visibility setting
    const handlePortalChanged = () => {
      setPortalVisible(localStorage.getItem('mufti_portal_visible') !== 'false');
    };

    // Listen to changes in User authentication status
    const handleUserAuthChanged = () => {
      const stored = localStorage.getItem('mufti_current_user');
      setCurrentUser(stored ? JSON.parse(stored) : null);
    };

    window.addEventListener('portal-visibility-changed', handlePortalChanged);
    window.addEventListener('user-auth-changed', handleUserAuthChanged);

    return () => {
      window.removeEventListener('go-home', handleGoHome);
      unsubscribeNotifications();
      unsubscribeAuth();
      window.removeEventListener('portal-visibility-changed', handlePortalChanged);
      window.removeEventListener('user-auth-changed', handleUserAuthChanged);
    };
  }, []);

  const handleNotificationClick = async (notif: AppNotification) => {
    // Mark as read
    await api.markNotificationAsRead(notif.id);
    setShowNotificationBanner(false);
    
    // Route to appropriate tab
    if (notif.type === 'user_reply') {
      setActiveTab('user');
    } else if (notif.type === 'mufti_new_question') {
      setActiveTab('mufti');
    }
  };

  // Determine Title of current tab
  const getTabTitle = () => {
    switch (activeTab) {
      case 'user':
        return 'طرح الأسئلة الشرعية واستقبال الفتاوى';
      case 'mufti':
        return 'بوابة الإفتاء الآمنة لفضيلة المفتي';
      case 'about':
        return 'عن فضيلة المفتي ورابطة علماء اليمن';
      case 'home':
      default:
        return 'فتوى | السيد العلامة شمس الدين شرف الدين';
    }
  };

  const showAuthGate = !currentUser && !loggedInMufti;

  const handleUserLogout = () => {
    if (window.confirm('هل تريد بالتأكيد تسجيل الخروج من حسابك؟')) {
      localStorage.removeItem('mufti_current_user');
      setCurrentUser(null);
      setActiveTab('home');
    }
  };

  return (
    <PhoneContainer
      title={showAuthGate ? "تسجيل دخول المنصة" : getTabTitle()}
      showBackButton={showAuthGate ? false : activeTab !== 'home'}
      onBack={() => setActiveTab('home')}
    >
      <IslamicBackground>
        {showAuthGate ? (
          <AuthGate onSuccess={(user) => {
            setCurrentUser(user);
            setActiveTab('home');
          }} />
        ) : (
          <>
            {/* Push Notification Banner Overlay (Simulated Android notification sliding from top) */}
            {showNotificationBanner && latestNotification && (
              <div className="absolute top-2 left-3 right-3 bg-slate-900/95 backdrop-blur-md text-white rounded-2xl p-3.5 border border-amber-400/30 shadow-[0_10px_30px_rgba(0,0,0,0.5)] z-50 flex items-start gap-3 animate-slideDown pointer-events-auto">
                {/* Notification Logo */}
                <div className="h-9 w-9 rounded-full bg-emerald-800 border border-amber-400/20 flex items-center justify-center shrink-0">
                  <Bell size={16} className="text-amber-400 animate-swing" />
                </div>
                
                {/* Notification Content */}
                <div className="flex-1 min-w-0" onClick={() => handleNotificationClick(latestNotification)}>
                  <h4 className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                    <span>تنبيه فتوى رسمي:</span>
                    <span className="text-[9px] text-slate-400 font-normal">• الآن</span>
                  </h4>
                  <p className="text-xs font-bold text-slate-100 mt-0.5 leading-snug line-clamp-2">
                    {latestNotification.title}
                  </p>
                  <p className="text-[10px] text-slate-300 mt-0.5 line-clamp-1">
                    {latestNotification.body}
                  </p>
                </div>

                {/* Close button */}
                <button
                  onClick={() => setShowNotificationBanner(false)}
                  className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Core Screen Routing */}
            <div className="flex-1 flex flex-col pb-16">
              {activeTab === 'home' && (
                <div className="flex flex-col flex-1 animate-fadeIn">
                  
                  {/* Giant Spiritual Header Area */}
                  <div className="relative w-full bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-850 px-6 py-8 text-center text-white border-b border-amber-400/20 shadow-lg overflow-hidden flex flex-col items-center">
                    
                    {/* Elegant dome outline in gold */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-96 h-96 text-amber-300">
                        <path d="M 50,0 C 70,30 90,40 90,80 L 10,80 C 10,40 30,30 50,0 Z" fill="none" stroke="currentColor" strokeWidth="1" />
                        <circle cx="50" cy="50" r="3" fill="currentColor" />
                      </svg>
                    </div>

                    {/* Main Portrait Logo */}
                    <div className="relative z-10 w-52 h-52 rounded-3xl border-4 border-amber-400/80 shadow-[0_15px_40px_rgba(0,0,0,0.5)] overflow-hidden bg-slate-950 animate-float mb-4">
                      <img
                        src={muftiLogo}
                        alt="مفتي الديار اليمنية"
                        className="w-full h-full object-cover transform hover:scale-102 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Spiritual Welcome Title */}
                    <div className="relative z-10 space-y-2 max-w-sm">
                      <h2 className="text-xs font-serif italic text-amber-300 leading-tight">
                        ﷽
                      </h2>
                      <h1 className="text-base font-black leading-snug tracking-tight text-white drop-shadow-md">
                        فتوى | السيد العلامة شمس الدين شرف الدين
                      </h1>
                      <p className="text-[11px] font-semibold text-emerald-300/90 leading-tight">
                        مفتي الديار اليمنية ورئيس رابطة علماء اليمن
                      </p>
                      
                      {/* Decorative golden border line */}
                      <div className="h-0.5 w-16 bg-gradient-to-r from-transparent via-amber-400 to-transparent mx-auto my-2" />
                      
                      <p className="text-[10px] text-slate-300 leading-relaxed font-medium">
                        بوابة الإفتاء الشرعية المعتمدة للإجابة على المسائل والفتاوى الفقهية والدينية للمواطنين تحت إشراف مباشر من فضيلة المفتي.
                      </p>

                      {/* Authenticated User Status Pill */}
                      {currentUser && (
                        <div className="mt-3 inline-flex items-center gap-2 bg-emerald-950/75 backdrop-blur-sm border border-amber-400/30 px-3.5 py-1.5 rounded-full text-[10px] text-amber-300 font-bold shadow-inner animate-fadeIn">
                          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                          <span>السائل: {currentUser.name}</span>
                          <span className="text-slate-400">|</span>
                          <button 
                            onClick={handleUserLogout} 
                            className="text-[9px] text-rose-300 hover:text-rose-200 hover:underline transition-colors font-sans"
                          >
                            تسجيل الخروج
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Main Selection Buttons (Bento Card style) */}
                  <div className="p-4 space-y-4 flex-1 flex flex-col justify-center">
                    
                    {/* User Section Card */}
                    <button
                      id="home-user-card"
                      onClick={() => setActiveTab('user')}
                      className="w-full text-right bg-white rounded-3xl p-5 border border-emerald-600/10 hover:border-emerald-500/30 shadow-sm hover:shadow-md transition-all active:scale-98 flex items-center justify-between gap-4 group"
                    >
                      <div className="space-y-1">
                        <span className="text-[9px] bg-emerald-50 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full border border-emerald-100">
                          قسم السائلين وطلبات الإفتاء
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                          طرح سؤال شرعي جديد
                        </h3>
                        <p className="text-[10px] text-slate-500 leading-relaxed font-medium max-w-[260px]">
                          أرسل سؤالك الفقهي أو الشرعي كتابياً، وتابع حالة الرد والفتوى الصادرة من فضيلة المفتي بالصوت والكتابة.
                        </p>
                      </div>
                      <div className="h-11 w-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 shadow-sm transition-all group-hover:bg-emerald-800 group-hover:text-white">
                        <HelpCircle size={22} />
                      </div>
                    </button>

                    {/* Mufti Section Card */}
                    {(portalVisible || loggedInMufti) && (
                      <button
                        id="home-mufti-card"
                        onClick={() => setActiveTab('mufti')}
                        className="w-full text-right bg-white rounded-3xl p-5 border border-amber-600/10 hover:border-amber-500/30 shadow-sm hover:shadow-md transition-all active:scale-98 flex items-center justify-between gap-4 group animate-fadeIn"
                      >
                        <div className="space-y-1">
                          <span className="text-[9px] bg-amber-50 text-amber-800 font-bold px-2.5 py-0.5 rounded-full border border-amber-100">
                            خاص بالسادة العلماء والمفتي
                          </span>
                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                            بوابة المفتي والعلماء
                          </h3>
                          <p className="text-[10px] text-slate-500 leading-relaxed font-medium max-w-[260px]">
                            تسجيل الدخول الآمن للمفتي لمراجعة الأسئلة الجديدة وإصدار الفتاوى الرسمية بالنص والتسجيل الصوتي المباشر.
                          </p>
                        </div>
                        <div className="h-11 w-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 shadow-sm transition-all group-hover:bg-amber-600 group-hover:text-white">
                          <Shield size={22} />
                        </div>
                      </button>
                    )}
                  </div>

                  {/* Decorative Islamic Quote banner */}
                  <div className="px-5 py-4 text-center select-none font-serif text-emerald-800 bg-emerald-100/30 border-y border-emerald-500/5">
                    <span className="text-[11px] block text-amber-700 font-bold mb-0.5">✦ قول الحق تبارك وتعالى ✦</span>
                    <p className="text-xs leading-relaxed italic">
                      "فَاسْأَلُوا أَهْلَ الذِّكْرِ إِنْ كُنْتُمْ لَا تَعْلَمُونَ"
                    </p>
                    <span className="text-[9px] text-slate-400 block mt-1 font-sans">سورة النحل - الآية ٤٣</span>
                  </div>
                </div>
              )}

              {activeTab === 'user' && <UserSection />}
              {activeTab === 'mufti' && <MuftiSection />}
              {activeTab === 'about' && <AboutSection />}
            </div>

            {/* BOTTOM TAB NAVIGATION BAR (Simulated Android App Navigation Rail) */}
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-t border-slate-100 z-40 px-4 flex items-center justify-around shadow-lg">
              {/* Home Tab */}
              <button
                id="tab-home-btn"
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center justify-center w-14 h-full transition-colors ${
                  activeTab === 'home' ? 'text-emerald-700 font-bold scale-105' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <HomeIcon size={18} className={activeTab === 'home' ? 'stroke-[2.5px]' : ''} />
                <span className="text-[9px] mt-1">الرئيسية</span>
              </button>

              {/* User Tab */}
              <button
                id="tab-user-btn"
                onClick={() => setActiveTab('user')}
                className={`flex flex-col items-center justify-center w-14 h-full transition-colors relative ${
                  activeTab === 'user' ? 'text-emerald-700 font-bold scale-105' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <HelpCircle size={18} className={activeTab === 'user' ? 'stroke-[2.5px]' : ''} />
                <span className="text-[9px] mt-1">طرح سؤال</span>
              </button>

              {/* Mufti Tab */}
              {(portalVisible || loggedInMufti) && (
                <button
                  id="tab-mufti-btn"
                  onClick={() => setActiveTab('mufti')}
                  className={`flex flex-col items-center justify-center w-14 h-full transition-colors relative ${
                    activeTab === 'mufti' ? 'text-emerald-700 font-bold scale-105' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Shield size={18} className={activeTab === 'mufti' ? 'stroke-[2.5px]' : ''} />
                  <span className="text-[9px] mt-1">بوابة المفتي</span>
                  {notifications.filter(n => !n.read && n.type === 'mufti_new_question').length > 0 && (
                    <span className="absolute top-2 right-3 h-2 w-2 rounded-full bg-amber-500 animate-pulse border border-white" />
                  )}
                </button>
              )}

              {/* About Tab */}
              <button
                id="tab-about-btn"
                onClick={() => setActiveTab('about')}
                className={`flex flex-col items-center justify-center w-14 h-full transition-colors ${
                  activeTab === 'about' ? 'text-emerald-700 font-bold scale-105' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Info size={18} className={activeTab === 'about' ? 'stroke-[2.5px]' : ''} />
                <span className="text-[9px] mt-1">عن المفتي</span>
              </button>
            </div>
          </>
        )}
      </IslamicBackground>
    </PhoneContainer>
  );
}
