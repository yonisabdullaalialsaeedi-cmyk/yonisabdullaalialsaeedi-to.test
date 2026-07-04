/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Lock, Phone, LogIn, UserPlus, Shield, AlertCircle, Sparkles, Key, Eye, EyeOff, Mail } from 'lucide-react';
import { api } from '../lib/firebase';
import muftiLogo from '../assets/images/mufti_logo_green_gold_17830111_1783008800245.jpg';

interface AuthGateProps {
  onSuccess: (user: { name: string; email: string }) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'user_login' | 'user_register' | 'mufti_login'>('user_login');
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Status states
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Secret activation counters
  const [logoClicks, setLogoClicks] = useState(0);

  // Load registered users from local storage or pre-populate
  useEffect(() => {
    const savedUsers = localStorage.getItem('mufti_registered_users');
    if (!savedUsers) {
      // Seed a default test user
      const defaultUsers = [
        { name: 'علي اليماني', email: 'ali@example.com', password: '123456' }
      ];
      localStorage.setItem('mufti_registered_users', JSON.stringify(defaultUsers));
    }
  }, []);

  // Handle User Registration
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!name.trim()) {
      setError('الرجاء إدخال الاسم الكامل لتوثيق الفتوى.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('الرجاء إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (password.length < 6) {
      setError('رمز المرور يجب أن يتكون من 6 أرقام أو حروف على الأقل.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      try {
        const savedUsersStr = localStorage.getItem('mufti_registered_users');
        const users = savedUsersStr ? JSON.parse(savedUsersStr) : [];
        
        // Check if email already exists
        const exists = users.some((u: any) => u.email?.trim().toLowerCase() === email.trim().toLowerCase());
        if (exists) {
          setError('هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول.');
          setIsLoading(false);
          return;
        }

        const newUser = {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: password.trim()
        };

        users.push(newUser);
        localStorage.setItem('mufti_registered_users', JSON.stringify(users));
        
        // Save current session
        localStorage.setItem('mufti_current_user', JSON.stringify({ name: newUser.name, email: newUser.email }));
        window.dispatchEvent(new Event('user-auth-changed'));
        
        onSuccess({ name: newUser.name, email: newUser.email });
      } catch (err) {
        setError('حدث خطأ أثناء إنشاء الحساب.');
      } finally {
        setIsLoading(false);
      }
    }, 800);
  };

  // Handle User Login
  const handleUserLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('الرجاء إدخال البريد الإلكتروني.');
      return;
    }
    if (!password) {
      setError('الرجاء إدخال رمز المرور.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      try {
        const savedUsersStr = localStorage.getItem('mufti_registered_users');
        const users = savedUsersStr ? JSON.parse(savedUsersStr) : [];
        
        const matchedUser = users.find((u: any) => u.email?.trim().toLowerCase() === email.trim().toLowerCase() && u.password === password.trim());
        
        if (matchedUser) {
          localStorage.setItem('mufti_current_user', JSON.stringify({ name: matchedUser.name, email: matchedUser.email }));
          window.dispatchEvent(new Event('user-auth-changed'));
          onSuccess({ name: matchedUser.name, email: matchedUser.email });
        } else {
          setError('البريد الإلكتروني أو رمز المرور غير صحيح. يرجى التحقق وإعادة المحاولة.');
        }
      } catch (err) {
        setError('حدث خطأ أثناء تسجيل الدخول.');
      } finally {
        setIsLoading(false);
      }
    }, 800);
  };

  // Handle Mufti Login
  const handleMuftiLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await api.signIn(phone, password); // Firebase or local config login
      // Success will trigger the global auth change event which App.tsx listens to
    } catch (err: any) {
      setError(err.message || 'خطأ في التحقق من صحة بيانات المفتي.');
    } finally {
      setIsLoading(false);
    }
  };

  // Triple click logo to trigger Mufti panel (Easter egg)
  const handleLogoClick = () => {
    setLogoClicks(prev => {
      const next = prev + 1;
      if (next >= 3) {
        setMode('mufti_login');
        setError('');
        setPhone('');
        setPassword('');
        return 0;
      }
      return next;
    });

    // Reset counter after 2 seconds of inactivity
    setTimeout(() => {
      setLogoClicks(0);
    }, 2000);
  };

  return (
    <div className="flex-1 flex flex-col justify-center px-6 py-10 animate-fadeIn relative select-none">
      
      {/* Subtle Key Icon at Top Corner for Secret Mufti Entrance */}
      <button 
        onClick={() => {
          setError('');
          setMode(mode === 'mufti_login' ? 'user_login' : 'mufti_login');
        }}
        className="absolute top-4 right-4 p-2 bg-emerald-950/20 text-amber-400 hover:text-amber-300 rounded-full border border-amber-400/10 hover:bg-emerald-950/40 transition-all z-20"
        title="بوابة السادة العلماء السرية"
      >
        <Key size={16} />
      </button>

      {/* Main Spiritual Card */}
      <div className="bg-white/95 backdrop-blur-md rounded-[32px] p-6 border border-amber-400/20 shadow-[0_15px_40px_rgba(0,0,0,0.15)] relative overflow-hidden flex flex-col items-center">
        
        {/* Top Gold Border Arc */}
        <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-amber-400 via-emerald-700 to-amber-400" />
        
        {/* Dome Background Accent */}
        <div className="absolute top-10 opacity-5 pointer-events-none w-64 h-64 text-emerald-800">
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.5">
            <path d="M 50,0 C 70,30 90,40 90,80 L 10,80 C 10,40 30,30 50,0 Z" />
          </svg>
        </div>

        {/* Circular Portrait / Logo */}
        <div 
          onClick={handleLogoClick}
          className="relative z-10 w-36 h-36 rounded-3xl border-4 border-amber-400/90 shadow-md overflow-hidden cursor-pointer active:scale-95 transition-transform duration-300 mb-4 bg-slate-950"
        >
          <img
            src={muftiLogo}
            alt="المفتي"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Dynamic Header Titles */}
        <div className="text-center z-10 space-y-1 mb-6">
          <h2 className="text-[10px] font-bold text-amber-600 tracking-wider">
            {mode === 'mufti_login' ? '✦ بَوَّابَةُ الـعُلَمَاءِ الـسِّرِّيَّة ✦' : '✦ مَنْصَّةُ الـفَتْوَى الـيَمَنِيَّة ✦'}
          </h2>
          <h1 className="text-base font-black text-slate-900">
            {mode === 'user_login' && 'تسجيل دخول السائل'}
            {mode === 'user_register' && 'إنشاء حساب سائل جديد'}
            {mode === 'mufti_login' && 'تسجيل دخول فضيلة المفتي'}
          </h1>
          <p className="text-[11px] text-slate-500 max-w-[240px] leading-relaxed mx-auto">
            {mode === 'user_login' && 'الرجاء إدخال بريدك الإلكتروني ورمز المرور للاطلاع على فتاواك الشرعية وطرح المسائل.'}
            {mode === 'user_register' && 'أنشئ حساباً لربط فتاواك ببريدك الإلكتروني لضمان الخصوصية والسرية التامة للفتاوى.'}
            {mode === 'mufti_login' && 'بوابة مشفرة ومؤمنة بالكامل لإصدار الفتاوى وإدارتها من فضيلة المفتي شمس الدين.'}
          </p>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="w-full mb-4 bg-rose-50 text-rose-800 p-3 rounded-2xl border border-rose-100 text-xs flex items-start gap-2 animate-shake">
            <AlertCircle size={14} className="shrink-0 mt-0.5 text-rose-600" />
            <span className="font-semibold leading-relaxed">{error}</span>
          </div>
        )}

        {/* Form area */}
        <form 
          onSubmit={
            mode === 'user_login' ? handleUserLogin :
            mode === 'user_register' ? handleRegister :
            handleMuftiLogin
          } 
          className="w-full space-y-4 z-10"
        >
          {/* Full Name field (Only on Registration) */}
          {mode === 'user_register' && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 mr-2 flex items-center gap-1">
                <User size={10} className="text-emerald-700" />
                <span>الاسم الثلاثي واللقب (للتوثيق الشرعي)</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: يونس عبد الله علي السعيدي"
                className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3.5 py-2.5 outline-none transition-all font-semibold"
              />
            </div>
          )}

          {/* Email or Username/Phone Field */}
          {mode === 'mufti_login' ? (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 mr-2 flex items-center gap-1">
                <User size={10} className="text-emerald-700" />
                <span>اسم المستخدم أو البريد الإلكتروني</span>
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="مثال: mufti"
                className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3.5 py-2.5 outline-none transition-all font-semibold font-mono text-left"
                dir="ltr"
              />
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 mr-2 flex items-center gap-1">
                <Mail size={10} className="text-emerald-700" />
                <span>البريد الإلكتروني للـسَّائِل</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="مثال: user@example.com"
                className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3.5 py-2.5 outline-none transition-all font-semibold font-mono text-left"
                dir="ltr"
              />
            </div>
          )}

          {/* Password / PIN Field */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 mr-2 flex items-center gap-1">
              <Lock size={10} className="text-emerald-700" />
              <span>{mode === 'mufti_login' ? 'رمز الدخول السري المشفر' : 'رمز المرور الشخصي (على الأقل 6 خانات)'}</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl pr-3.5 pl-10 py-2.5 outline-none transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full font-bold py-3 px-4 rounded-xl shadow-md text-xs flex items-center justify-center gap-2 transition-all active:scale-98 text-white ${
              mode === 'mufti_login' 
                ? 'bg-amber-600 hover:bg-amber-700' 
                : 'bg-emerald-800 hover:bg-emerald-700'
            }`}
          >
            {isLoading ? (
              <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                {mode === 'user_register' ? <UserPlus size={14} /> : <LogIn size={14} />}
                <span>
                  {mode === 'user_login' && 'دخول التطبيق'}
                  {mode === 'user_register' && 'تسجيل الحساب والدخول'}
                  {mode === 'mufti_login' && 'تسجيل دخول السادة العلماء'}
                </span>
              </>
            )}
          </button>
        </form>

        {/* Footer Toggle Modes */}
        <div className="mt-6 pt-4 border-t border-slate-100 w-full text-center flex flex-col gap-2 z-10 text-[10px] font-bold">
          {mode === 'user_login' && (
            <p className="text-slate-500">
              ليس لديك حساب سائل بعد؟{' '}
              <button 
                onClick={() => { setError(''); setMode('user_register'); }} 
                className="text-emerald-700 hover:underline cursor-pointer"
              >
                أنشئ حساباً الآن (مجاناً)
              </button>
            </p>
          )}

          {mode === 'user_register' && (
            <p className="text-slate-500">
              لديك حساب بالفعل؟{' '}
              <button 
                onClick={() => { setError(''); setMode('user_login'); }} 
                className="text-emerald-700 hover:underline cursor-pointer"
              >
                سجل دخولك هنا
              </button>
            </p>
          )}

          {mode === 'mufti_login' && (
            <p className="text-amber-700">
              تبحث عن بوابتك كسائل؟{' '}
              <button 
                onClick={() => { setError(''); setMode('user_login'); }} 
                className="text-emerald-800 hover:underline cursor-pointer"
              >
                الرجوع لدخول السائلين
              </button>
            </p>
          )}

          {/* Test credentials hints helper */}
          {!isLoading && (
            <div className="mt-1 p-2 bg-amber-50 rounded-xl border border-amber-200/50 text-[9px] text-amber-800 leading-normal font-sans">
              {mode === 'mufti_login' ? (
                <span>البيانات التجريبية للمفتي: اسم المستخدم <code className="font-mono bg-white px-1 rounded">mufti</code> وكلمة المرور <code className="font-mono bg-white px-1 rounded">123456</code></span>
              ) : (
                <span>الحساب التجريبي الجاهز للسائلين: البريد الإلكتروني <code className="font-mono bg-white px-1 rounded">ali@example.com</code> وكلمة المرور <code className="font-mono bg-white px-1 rounded">123456</code></span>
              )}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
