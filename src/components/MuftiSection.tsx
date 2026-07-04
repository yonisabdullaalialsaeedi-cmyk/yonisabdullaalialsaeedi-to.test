/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Lock, LogIn, Search, CheckCircle2, AlertCircle, Edit3, Trash2, ArrowUpDown, Mic, Square, Trash, Play, Pause, Save, LogOut, Check, ChevronDown, ChevronUp, Volume2, Shield } from 'lucide-react';
import { api } from '../lib/firebase';
import { Question } from '../types';
import { playIslamicTone, AudioRecorder } from '../utils/audioHelper';
import muftiLogo from '../assets/images/mufti_logo_green_gold_17830111_1783008800245.jpg';

export const MuftiSection: React.FC = () => {
  // Authentication states
  const [user, setUser] = useState<{ email: string; uid: string } | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Data states
  const [questions, setQuestions] = useState<Question[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'name'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'answered'>('all');

  // Active responding state
  const [activeRespondId, setActiveRespondId] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');
  
  // Audio recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<string | null>(null);
  const [recordedDuration, setRecordedDuration] = useState(0);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isMicAvailable, setIsMicAvailable] = useState(true);

  // Previewing recorded audio
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const previewStopRef = useRef<(() => void) | null>(null);
  const previewIntervalRef = useRef<any>(null);
  const [previewProgress, setPreviewProgress] = useState(0);

  // References
  const recorderRef = useRef<AudioRecorder>(new AudioRecorder());
  const secondsIntervalRef = useRef<any>(null);

  // Load and listen for changes
  useEffect(() => {
    const unsubscribeAuth = api.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });

    const unsubscribeQuestions = api.subscribeQuestions((allQuestions) => {
      setQuestions(allQuestions);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeQuestions();
      clearInterval(secondsIntervalRef.current);
      if (previewStopRef.current) previewStopRef.current();
      clearInterval(previewIntervalRef.current);
    };
  }, []);

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
      await api.signIn(username, password);
      setUsername('');
      setPassword('');
    } catch (err: any) {
      setLoginError(err.message || 'خطأ في تسجيل الدخول');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    if (window.confirm('هل تريد بالتأكيد تسجيل الخروج من لوحة المفتي؟')) {
      await api.signOut();
    }
  };

  // RECORDING CONTROLS
  const handleStartRecording = async () => {
    setRecordedAudio(null);
    setRecordedDuration(0);
    setRecordingSeconds(0);
    
    const success = await recorderRef.current.start();
    setIsMicAvailable(success);
    setIsRecording(true);

    // Dynamic seconds counter
    secondsIntervalRef.current = setInterval(() => {
      setRecordingSeconds(prev => prev + 1);
    }, 1000);
  };

  const handleStopRecording = async () => {
    clearInterval(secondsIntervalRef.current);
    setIsRecording(false);

    const result = await recorderRef.current.stop();
    setRecordedAudio(result.base64Audio);
    setRecordedDuration(result.duration);
  };

  const handleDeleteRecording = () => {
    setRecordedAudio(null);
    setRecordedDuration(0);
    setRecordingSeconds(0);
    if (previewStopRef.current) {
      previewStopRef.current();
      previewStopRef.current = null;
    }
    setIsPreviewPlaying(false);
  };

  const handlePlayPreview = () => {
    if (isPreviewPlaying) {
      if (previewStopRef.current) previewStopRef.current();
      clearInterval(previewIntervalRef.current);
      setIsPreviewPlaying(false);
      return;
    }

    setIsPreviewPlaying(true);
    setPreviewProgress(0);

    const stop = playIslamicTone(recordedDuration || 5);
    previewStopRef.current = stop;

    let elapsed = 0;
    previewIntervalRef.current = setInterval(() => {
      elapsed += 1;
      setPreviewProgress((elapsed / (recordedDuration || 5)) * 100);

      if (elapsed >= (recordedDuration || 5)) {
        clearInterval(previewIntervalRef.current);
        setIsPreviewPlaying(false);
        setPreviewProgress(100);
      }
    }, 1000);
  };

  // ANSWER OPERATIONS
  const handleOpenRespond = (q: Question) => {
    setActiveRespondId(activeRespondId === q.id ? null : q.id);
    setResponseText(q.replyText || '');
    setRecordedAudio(q.replyAudio || null);
    setRecordedDuration(q.replyAudioDuration || 0);
  };

  const handleSendResponse = async (qId: string) => {
    if (!responseText.trim() && !recordedAudio) {
      alert('الرجاء كتابة إجابة نصية أو تسجيل رد صوتي للتمكن من الإرسال.');
      return;
    }

    try {
      await api.submitAnswer(qId, responseText, recordedAudio || undefined, recordedDuration || undefined);
      setActiveRespondId(null);
      setResponseText('');
      setRecordedAudio(null);
      setRecordedDuration(0);
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء إرسال الفتوى.');
    }
  };

  const handleDeleteResponse = async (qId: string) => {
    if (window.confirm('هل تريد حذف إجابة هذا السؤال والفتوى المتعلقة به وإعادته لحالة "قيد المراجعة"؟')) {
      try {
        await api.deleteAnswer(qId);
        setActiveRespondId(null);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // SEARCH, FILTER, AND SORT LOGIC
  const filteredQuestions = questions
    .filter(q => {
      // Status Filter
      if (filterStatus === 'pending') return q.status === 'pending';
      if (filterStatus === 'answered') return q.status === 'answered';
      return true;
    })
    .filter(q => {
      // Search query (Search by name or question content)
      const qText = q.questionText.toLowerCase();
      const nameText = q.askerName.toLowerCase();
      const query = searchQuery.toLowerCase().trim();
      return qText.includes(query) || nameText.includes(query);
    })
    .sort((a, b) => {
      // Sorting options
      if (sortBy === 'name') {
        return sortOrder === 'asc'
          ? a.askerName.localeCompare(b.askerName)
          : b.askerName.localeCompare(a.askerName);
      } else {
        // Date sort
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      }
    });

  const pendingCount = questions.filter(q => q.status === 'pending').length;

  // Render Login Panel
  if (!user) {
    return (
      <div className="flex flex-col p-6 space-y-6">
        
        {/* Decorative Islamic Dome */}
        <div className="flex flex-col items-center text-center mt-4">
          <div className="relative w-36 h-36 rounded-3xl border-4 border-amber-400 shadow-md mb-3 overflow-hidden bg-slate-950">
            <img
              src={muftiLogo}
              alt="شعار المفتي"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <h2 className="text-sm font-bold text-slate-900 leading-tight">
            بوابة تسجيل الدخول الآمنة
          </h2>
          <p className="text-[11px] text-emerald-800 font-bold mt-1">
            خاص بفضيلة السيد العلامة شمس الدين شرف الدين ومساعديه
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1 bg-amber-400" />
          
          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="bg-rose-50 text-rose-800 p-3 rounded-xl text-xs flex items-start gap-2 border border-rose-100 animate-shake">
                <AlertCircle size={14} className="shrink-0 mt-0.5 text-rose-600" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500">اسم المستخدم المعتمد</label>
              <input
                id="mufti-username-input"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="مثال: admin"
                className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3.5 py-2.5 outline-none transition-all font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500">كلمة المرور السرية</label>
              <input
                id="mufti-password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3.5 py-2.5 outline-none transition-all"
              />
            </div>

            <button
              id="mufti-login-submit"
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-emerald-800 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isLoggingIn ? (
                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn size={14} />
                  <span>تسجيل دخول فضيلة المفتي</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Info Note */}
        <div className="text-[10px] text-slate-400 text-justify bg-slate-50 rounded-2xl p-4 border border-slate-100 leading-relaxed font-sans">
          <p className="font-bold text-slate-500 flex items-center gap-1.5 mb-1">
            <Lock size={12} className="text-amber-500" />
            تنبيه أمان صارم:
          </p>
          لوحة الإدارة مشفرة بالكامل. يمنع منعاً باتاً لغير السادة العلماء مصرحي الإفتاء الوصول لهذه الصفحة أو محاولة تعديل بياناتها. جميع محاولات الدخول الخاطئة يتم رصدها وتخزينها لحماية الشريعة والفتوى الإسلامية المعتمدة.
        </div>
      </div>
    );
  }

  // Render Authenticated Admin Dashboard
  return (
    <div className="flex flex-col p-4 space-y-4">
      
      {/* Header bar with Mufti name and Logout */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-3xl p-4 shadow-sm flex items-center justify-between border border-emerald-950">
        <div>
          <span className="text-[9px] bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full font-bold border border-amber-500/20">
            لوحة الإفتاء الرسمية
          </span>
          <h2 className="text-xs font-bold mt-1">فضيلة شمس الدين شرف الدين</h2>
        </div>
        
        <button
          id="mufti-logout-btn"
          onClick={handleLogout}
          className="p-2 hover:bg-rose-950/40 rounded-full text-rose-300 hover:text-rose-200 transition-colors"
          title="تسجيل خروج"
        >
          <LogOut size={16} />
        </button>
      </div>

      {/* Public Portal Switch Control */}
      <div className="bg-white rounded-3xl p-4 border border-amber-100 shadow-sm relative overflow-hidden flex items-center justify-between gap-3 animate-fadeIn">
        {/* Subtle decorative gold top line */}
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-600 to-amber-400" />
        
        <div className="space-y-0.5 max-w-[70%]">
          <h3 className="text-[11px] font-black text-emerald-800 flex items-center gap-1.5">
            <Shield size={13} className="text-amber-500" />
            <span>رؤية بوابة المفتي للجمهور</span>
          </h3>
          <p className="text-[9px] text-slate-500 leading-tight">
            تفعيل أو إلغاء ظهور زر "بوابة المفتي" على الواجهة الرئيسية للتطبيق لعامة المستخدمين.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-slate-600 select-none">
            {localStorage.getItem('mufti_portal_visible') !== 'false' ? 'مرئي للعامة' : 'مخفي'}
          </span>
          <button
            id="portal-toggle-switch"
            onClick={() => {
              const current = localStorage.getItem('mufti_portal_visible') !== 'false';
              const newVal = !current;
              localStorage.setItem('mufti_portal_visible', String(newVal));
              window.dispatchEvent(new Event('portal-visibility-changed'));
            }}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              localStorage.getItem('mufti_portal_visible') !== 'false' ? 'bg-emerald-700' : 'bg-slate-300'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                localStorage.getItem('mufti_portal_visible') !== 'false' ? '-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Stats Quick Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-bold">الأسئلة الجديدة</span>
            <p className="text-lg font-black text-amber-800">{pendingCount}</p>
          </div>
          {pendingCount > 0 && (
            <span className="h-2.5 w-2.5 bg-amber-500 rounded-full animate-ping" />
          )}
        </div>
        <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-3 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-bold">تمت الإجابة عليها</span>
            <p className="text-lg font-black text-emerald-800">
              {questions.filter(q => q.status === 'answered').length}
            </p>
          </div>
          <CheckCircle2 size={18} className="text-emerald-600" />
        </div>
      </div>

      {/* Control Filters (Search, Sort, Status Filter) */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm space-y-3">
        {/* Search */}
        <div className="relative">
          <input
            id="mufti-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="البحث باسم السائل أو محتوى السؤال..."
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 outline-none focus:border-emerald-500 transition-all font-semibold"
          />
          <Search size={14} className="absolute right-3 top-2.5 text-slate-400" />
        </div>

        {/* Secondary filters row */}
        <div className="flex items-center justify-between gap-2 pt-1">
          {/* Status Tabs */}
          <div className="flex gap-1.5 text-[10px] font-bold">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                filterStatus === 'all' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              الكل ({questions.length})
            </button>
            <button
              onClick={() => setFilterStatus('pending')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                filterStatus === 'pending' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
              }`}
            >
              الجديدة ({pendingCount})
            </button>
            <button
              onClick={() => setFilterStatus('answered')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                filterStatus === 'answered' ? 'bg-emerald-700 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              المجابة ({questions.filter(q => q.status === 'answered').length})
            </button>
          </div>

          {/* Sort Controller */}
          <button
            onClick={() => {
              if (sortBy === 'date') {
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              } else {
                setSortBy('date');
                setSortOrder('desc');
              }
            }}
            className="flex items-center gap-1 text-[10px] text-slate-500 font-bold bg-slate-50 px-2 py-1 rounded-lg border border-slate-100 hover:bg-slate-100"
            title="تغيير الترتيب"
          >
            <ArrowUpDown size={11} />
            <span>التاريخ {sortBy === 'date' && (sortOrder === 'desc' ? '⬇' : '⬆')}</span>
          </button>
        </div>
      </div>

      {/* Questions list for Mufti */}
      <div className="space-y-3">
        {filteredQuestions.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 text-center border border-slate-100 shadow-sm text-slate-400 text-xs">
            لا توجد أسئلة تطابق معايير البحث والترشيح الحالية.
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const isResponding = activeRespondId === q.id;
            
            return (
              <div
                key={q.id}
                id={`mufti-card-${q.id}`}
                className={`bg-white rounded-3xl p-4 border shadow-sm transition-all overflow-hidden ${
                  isResponding ? 'ring-2 ring-emerald-700 border-transparent shadow-md' : 'border-slate-100 hover:border-emerald-100'
                }`}
              >
                {/* Question Info header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] text-slate-400 block">
                      {q.dayText} • {q.dateText} • {q.timeText}
                    </span>
                    <span className="text-xs font-bold text-slate-900 mt-0.5 flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      السائل: {q.askerName}
                      {q.askerPhone && (
                        <span className="text-[10px] text-slate-400 font-mono font-medium">({q.askerPhone})</span>
                      )}
                    </span>
                  </div>
                  
                  {/* Status badges */}
                  {q.status === 'pending' ? (
                    <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full font-bold">
                      جديد
                    </span>
                  ) : (
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold">
                      تمت الإجابة
                    </span>
                  )}
                </div>

                {/* Question Text */}
                <p className="text-xs text-slate-700 bg-slate-50 rounded-2xl p-3 border border-slate-100 font-semibold mt-3 leading-relaxed">
                  {q.questionText}
                </p>

                {/* Current Answer Panel (If Answered) */}
                {q.status === 'answered' && !isResponding && (
                  <div className="mt-3 bg-emerald-50/30 rounded-2xl p-3 border border-emerald-600/10 space-y-2">
                    <span className="text-[10px] font-bold text-emerald-800 flex items-center gap-1 border-b border-emerald-600/10 pb-1">
                      <span>✓ الجواب الحالي الصادر:</span>
                    </span>
                    {q.replyText && (
                      <p className="text-xs text-slate-600 leading-relaxed font-serif whitespace-pre-line text-justify">
                        {q.replyText}
                      </p>
                    )}
                    {q.replyAudio && (
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold bg-white rounded-xl p-2 border border-emerald-100 w-fit">
                        <Volume2 size={12} className="text-emerald-700" />
                        <span>يتوفر تسجيل صوتي للفتوى ({q.replyAudioDuration} ثانية)</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Response Drawer Trigger buttons */}
                <div className="flex items-center justify-end gap-2 mt-4 border-t border-slate-100 pt-3">
                  {q.status === 'answered' && (
                    <button
                      id={`mufti-delete-answer-${q.id}`}
                      onClick={() => handleDeleteResponse(q.id)}
                      className="text-[10px] text-rose-600 hover:text-white border border-rose-200 hover:bg-rose-600 font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1"
                    >
                      <Trash2 size={11} />
                      <span>حذف الرد</span>
                    </button>
                  )}
                  
                  <button
                    id={`mufti-respond-btn-${q.id}`}
                    onClick={() => handleOpenRespond(q)}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 shadow-sm ${
                      isResponding
                        ? 'bg-slate-800 text-white'
                        : q.status === 'answered'
                          ? 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                          : 'bg-emerald-800 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {isResponding ? (
                      <>
                        <span>إغلاق المحرر</span>
                        <ChevronUp size={12} />
                      </>
                    ) : q.status === 'answered' ? (
                      <>
                        <Edit3 size={11} />
                        <span>تعديل الفتوى</span>
                      </>
                    ) : (
                      <>
                        <Edit3 size={11} />
                        <span>إصدار الفتوى الشرعية</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Respond Editor panel (Visually expands!) */}
                {isResponding && (
                  <div className="mt-4 bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-4 animate-slideDown">
                    <h4 className="text-[11px] font-bold text-slate-600 border-b border-slate-200 pb-1.5">
                      محرر الإفتاء والرد الشرعي:
                    </h4>

                    {/* Text Answer */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500">نص الفتوى المكتوب</label>
                      <textarea
                        id={`response-text-area-${q.id}`}
                        rows={3}
                        value={responseText}
                        onChange={(e) => setResponseText(e.target.value)}
                        placeholder="اكتب الفتوى والجواب الشرعي المستنبط لفضيلة المفتي..."
                        className="w-full text-xs bg-white border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 outline-none transition-all resize-none leading-relaxed"
                      />
                    </div>

                    {/* Voice Recording Simulator */}
                    <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-3">
                      <span className="text-[10px] font-bold text-slate-500 block">تسجيل رد صوتي شرعي (بصوت المفتي)</span>
                      
                      <div className="flex items-center gap-3">
                        {/* Audio Recording Controller */}
                        {!isRecording && !recordedAudio && (
                          <button
                            id="start-recording-btn"
                            type="button"
                            onClick={handleStartRecording}
                            className="bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                          >
                            <Mic size={14} />
                            <span>بدء التسجيل</span>
                          </button>
                        )}

                        {isRecording && (
                          <button
                            id="stop-recording-btn"
                            type="button"
                            onClick={handleStopRecording}
                            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm animate-pulse transition-all"
                          >
                            <Square size={14} />
                            <span>إيقاف وحفظ ({recordingSeconds} ث)</span>
                          </button>
                        )}

                        {recordedAudio && (
                          <div className="flex items-center gap-2 w-full">
                            {/* Playback preview */}
                            <button
                              id="play-recording-preview-btn"
                              type="button"
                              onClick={handlePlayPreview}
                              className={`h-8 w-8 rounded-full flex items-center justify-center text-white shadow transition-all ${
                                isPreviewPlaying ? 'bg-amber-500 hover:bg-amber-600' : 'bg-slate-700 hover:bg-slate-800'
                              }`}
                            >
                              {isPreviewPlaying ? <Pause size={12} /> : <Play size={12} className="mr-0.5" />}
                            </button>

                            <div className="flex-1 bg-slate-50 h-1.5 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${previewProgress}%` }}
                                className="bg-amber-500 h-full transition-all duration-150"
                              />
                            </div>

                            <span className="text-[10px] text-slate-500 font-mono font-medium">
                              {recordedDuration} ثانية
                            </span>

                            {/* Delete recorded audio */}
                            <button
                              id="delete-recording-btn"
                              type="button"
                              onClick={handleDeleteRecording}
                              className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-600 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                              title="حذف التسجيل"
                            >
                              <Trash size={14} />
                            </button>
                          </div>
                        )}
                      </div>

                      {isRecording && (
                        <div className="flex items-center gap-1.5 text-[10px] text-amber-600 font-bold justify-center">
                          <span className="h-2 w-2 rounded-full bg-rose-600 animate-ping" />
                          <span>جاري التقاط الصوت الشرعي بدقة عالية...</span>
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                      <button
                        id={`cancel-respond-btn-${q.id}`}
                        onClick={() => setActiveRespondId(null)}
                        className="text-[10px] text-slate-500 hover:bg-slate-200 font-semibold px-3 py-1.5 rounded-xl transition-all"
                      >
                        إلغاء
                      </button>
                      
                      <button
                        id={`save-response-btn-${q.id}`}
                        onClick={() => handleSendResponse(q.id)}
                        className="bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-[10px] px-4 py-1.5 rounded-xl shadow transition-all flex items-center gap-1"
                      >
                        <Save size={12} />
                        <span>إرسال الفتوى الرسمية للسائل</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
