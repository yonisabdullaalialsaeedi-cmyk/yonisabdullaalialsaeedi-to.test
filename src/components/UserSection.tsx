/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Send, CheckCircle2, AlertCircle, Play, Pause, Volume2, Search, HelpCircle, Phone, User, Clock, Bell, Mail } from 'lucide-react';
import { api, getArabicDateTime } from '../lib/firebase';
import { Question } from '../types';
import { playIslamicTone } from '../utils/audioHelper';

export const UserSection: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [myQuestionIds, setMyQuestionIds] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string } | null>(null);
  
  // Form inputs
  const [askerName, setAskerName] = useState('');
  const [askerEmail, setAskerEmail] = useState('');
  const [questionText, setQuestionText] = useState('');
  
  // UI states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Audio player state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState<{ [id: string]: number }>({});
  const audioStopRef = useRef<Record<string, () => void>>({});
  const audioIntervalRef = useRef<Record<string, any>>({});

  // Fetch all questions and filter user-submitted ones
  useEffect(() => {
    // Read user's own question IDs from localStorage
    const savedIds = localStorage.getItem('mufti_my_question_ids');
    const myIds = savedIds ? JSON.parse(savedIds) : [];
    setMyQuestionIds(myIds);

    // Read current logged-in user
    const storedUser = localStorage.getItem('mufti_current_user');
    if (storedUser) {
      const u = JSON.parse(storedUser);
      setCurrentUser(u);
      setAskerName(u.name);
      setAskerEmail(u.email || '');
    }

    const unsubscribe = api.subscribeQuestions((allQuestions) => {
      setQuestions(allQuestions);
    });

    return () => {
      unsubscribe();
      // Clean up playing audio on unmount
      (Object.values(audioStopRef.current) as Array<() => void>).forEach(stop => {
        if (typeof stop === 'function') stop();
      });
      (Object.values(audioIntervalRef.current) as Array<any>).forEach(interval => {
        if (interval) clearInterval(interval);
      });
    };
  }, []);

  // Filter questions that the user has asked or can search
  const myQuestions = questions.filter(q => {
    const isSavedLocal = myQuestionIds.includes(q.id);
    const matchesEmail = currentUser && q.askerEmail === currentUser.email;
    return isSavedLocal || matchesEmail;
  });

  // Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    setIsSubmitting(true);
    setSubmitSuccess(false);

    try {
      const nameValue = askerName.trim() || 'سائل فاعل خير';
      const newQuestion = await api.submitQuestion(nameValue, '', questionText, askerEmail);
      
      // Save this new question ID to user's question list in localStorage
      const updatedIds = [newQuestion.id, ...myQuestionIds];
      setMyQuestionIds(updatedIds);
      localStorage.setItem('mufti_my_question_ids', JSON.stringify(updatedIds));

      setQuestionText('');
      setSubmitSuccess(true);
      
      // Auto dismiss success screen after 4 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 4000);
    } catch (error) {
      console.error("Error submitting question:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // AUDIO PLAYER SIMULATOR
  const handlePlayAudio = (q: Question) => {
    const qId = q.id;
    const duration = q.replyAudioDuration || 10;

    // If already playing this, pause it
    if (playingAudioId === qId) {
      if (audioStopRef.current[qId]) {
        audioStopRef.current[qId]();
        delete audioStopRef.current[qId];
      }
      if (audioIntervalRef.current[qId]) {
        clearInterval(audioIntervalRef.current[qId]);
        delete audioIntervalRef.current[qId];
      }
      setPlayingAudioId(null);
      return;
    }

    // Stop currently playing audio if any other is playing
    if (playingAudioId) {
      if (audioStopRef.current[playingAudioId]) {
        audioStopRef.current[playingAudioId]();
      }
      if (audioIntervalRef.current[playingAudioId]) {
        clearInterval(audioIntervalRef.current[playingAudioId]);
      }
    }

    setPlayingAudioId(qId);
    setAudioProgress(prev => ({ ...prev, [qId]: 0 }));

    // Play actual synthesis sound!
    const stopSynthesizer = playIslamicTone(duration);
    audioStopRef.current[qId] = stopSynthesizer;

    // Progress counter
    let currentProg = 0;
    const interval = setInterval(() => {
      currentProg += 1;
      setAudioProgress(prev => ({
        ...prev,
        [qId]: (currentProg / duration) * 100
      }));

      if (currentProg >= duration) {
        clearInterval(interval);
        if (audioStopRef.current[qId]) audioStopRef.current[qId]();
        setPlayingAudioId(null);
        setAudioProgress(prev => ({ ...prev, [qId]: 100 }));
      }
    }, 1000);

    audioIntervalRef.current[qId] = interval;
  };

  return (
    <div className="flex flex-col p-4 space-y-5">
      
      {/* Submit Question Card */}
      <div className="bg-white rounded-3xl p-5 border border-emerald-100 shadow-sm relative overflow-hidden">
        {/* Decorative Golden Top Arc */}
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-600 to-amber-400" />
        
        <h2 className="text-sm font-bold text-emerald-800 mb-3 flex items-center gap-2">
          <HelpCircle size={18} className="text-amber-500" />
          <span>طرح سؤال شرعي جديد</span>
        </h2>

        {submitSuccess && (
          <div className="mb-4 bg-emerald-50 text-emerald-800 p-3 rounded-2xl border border-emerald-200 text-xs flex items-start gap-2.5 animate-fadeIn">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">تم إرسال سؤالك بنجاح!</p>
              <p className="text-[10px] text-emerald-700/80 mt-0.5">لقد تم تسجيل سؤالك، وهو الآن قيد المراجعة والتدقيق من قبل فضيلة المفتي. ستتلقى إشعاراً فور صدور الفتوى.</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Asker Name */}
          <div className="space-y-1 opacity-85">
            <label className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
              <User size={12} className="text-emerald-700" />
              <span>اسم السائل (مستورد تلقائياً من حسابك)</span>
            </label>
            <input
              id="asker-name-input"
              type="text"
              disabled
              value={askerName}
              className="w-full text-xs bg-slate-100 border border-slate-200 text-slate-500 rounded-xl px-3.5 py-2.5 outline-none transition-all font-semibold cursor-not-allowed"
            />
          </div>

          {/* Asker Email */}
          <div className="space-y-1 opacity-85">
            <label className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
              <Mail size={12} className="text-emerald-700" />
              <span>البريد الإلكتروني (مستورد تلقائياً من حسابك)</span>
            </label>
            <input
              id="asker-email-input"
              type="email"
              disabled
              value={askerEmail}
              className="w-full text-xs bg-slate-100 border border-slate-200 text-slate-500 rounded-xl px-3.5 py-2.5 outline-none transition-all font-mono font-semibold text-left cursor-not-allowed"
              dir="ltr"
            />
          </div>

          {/* Question Text */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
              <HelpCircle size={12} className="text-emerald-700" />
              <span>نص السؤال الشرعي *</span>
            </label>
            <textarea
              id="question-text-input"
              required
              rows={4}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="اكتب سؤالك هنا بوضوح وتفصيل ليتمكن فضيلة المفتي من إعطائك الفتوى المناسبة..."
              className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl px-3.5 py-2.5 outline-none transition-all font-medium resize-none leading-relaxed"
            />
          </div>

          {/* Submit Button */}
          <button
            id="submit-question-button"
            type="submit"
            disabled={isSubmitting || !questionText.trim()}
            className="w-full bg-gradient-to-l from-emerald-800 to-emerald-700 hover:from-emerald-700 hover:to-emerald-600 text-white font-bold py-3 px-4 rounded-xl shadow-md hover:shadow-lg text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Send size={14} className="rotate-180" />
                <span>إرسال السؤال الشرعي لفضيلة المفتي</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* User's Previous Questions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Clock size={15} className="text-emerald-700" />
            <span>أسئلتي وطلبات الفتوى السابقة</span>
          </h3>
          <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-bold">
            {myQuestions.length} سؤال
          </span>
        </div>

        {myQuestions.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 text-center border border-slate-100 shadow-sm space-y-2">
            <div className="h-10 w-10 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto border border-dashed border-slate-200">
              ؟
            </div>
            <p className="text-xs font-semibold text-slate-500">لا توجد لديك أسئلة شرعية سابقة.</p>
            <p className="text-[10px] text-slate-400 max-w-xs mx-auto">عندما تقوم بطرح سؤال شرعي، سيظهر هنا مباشرة لتتمكن من متابعة حالة الفتوى والاستماع للرد.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {myQuestions.map((q) => (
              <div
                key={q.id}
                id={`my-question-${q.id}`}
                className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4 relative overflow-hidden transition-all hover:border-emerald-100 hover:shadow-md"
              >
                {/* Header info */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-medium">
                    {q.dayText} • {q.dateText} • {q.timeText}
                  </span>
                  
                  {/* Status Badges */}
                  {q.status === 'pending' ? (
                    <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                      <span className="h-1.5 w-1.5 bg-amber-500 rounded-full animate-ping" />
                      قيد المراجعة
                    </span>
                  ) : (
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                      <CheckCircle2 size={10} className="text-emerald-600" />
                      تمت الإجابة
                    </span>
                  )}
                </div>

                {/* Question */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    السؤال الشرعي المطروح:
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed font-semibold pr-2 border-r-2 border-emerald-600/30">
                    {q.questionText}
                  </p>
                </div>

                {/* Reply section */}
                {q.status === 'answered' && (
                  <div className="bg-gradient-to-br from-emerald-50/40 to-slate-50 rounded-2xl p-4 border border-emerald-600/10 space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between border-b border-emerald-600/10 pb-2">
                      <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1.5">
                        <span className="text-amber-500 font-serif">﷽</span>
                        الفتوى وجواب فضيلة المفتي:
                      </span>
                      
                      {/* Speaker Icon indicating official voice */}
                      {q.replyAudio && (
                        <div className="flex items-center gap-1 text-[10px] font-bold text-amber-600">
                          <Volume2 size={12} className="animate-pulse" />
                          <span>يتوفر رد صوتي</span>
                        </div>
                      )}
                    </div>

                    {/* Text Reply */}
                    {q.replyText ? (
                      <p className="text-xs text-slate-700 leading-relaxed text-justify font-serif whitespace-pre-line">
                        {q.replyText}
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-400 italic">انظر التسجيل الصوتي المرفق لجواب فضيلة المفتي أدناه.</p>
                    )}

                    {/* Audio Player if Mufti answered via audio */}
                    {q.replyAudio && (
                      <div className="bg-white rounded-xl p-3 border border-emerald-100 flex items-center gap-3 shadow-inner">
                        <button
                          id={`play-audio-btn-${q.id}`}
                          onClick={() => handlePlayAudio(q)}
                          className={`h-9 w-9 rounded-full flex items-center justify-center text-white transition-all shadow-md shrink-0 ${
                            playingAudioId === q.id
                              ? 'bg-amber-500 hover:bg-amber-600'
                              : 'bg-emerald-700 hover:bg-emerald-800'
                          }`}
                        >
                          {playingAudioId === q.id ? <Pause size={14} /> : <Play size={14} className="mr-0.5" />}
                        </button>
                        
                        <div className="flex-1 space-y-1.5">
                          {/* Audio Waveform simulation */}
                          <div className="h-6 flex items-end gap-1 px-1">
                            {Array.from({ length: 24 }).map((_, i) => {
                              // Dynamic height based on whether playing
                              const isPlaying = playingAudioId === q.id;
                              const randH = isPlaying 
                                ? Math.max(10, Math.sin((i + Date.now()/1000) * 1.5) * 10 + 14)
                                : [6, 12, 18, 8, 14, 22, 10, 6, 14, 20, 8, 16, 24, 12, 8, 18, 14, 6, 10, 16, 22, 10, 6, 8][i % 24];
                              return (
                                <div
                                  key={i}
                                  style={{ height: `${randH}px` }}
                                  className={`flex-1 rounded-full transition-all duration-150 ${
                                    isPlaying 
                                      ? (audioProgress[q.id] || 0) > (i / 24) * 100 
                                        ? 'bg-amber-500' 
                                        : 'bg-emerald-200'
                                      : 'bg-slate-200'
                                  }`}
                                />
                              );
                            })}
                          </div>
                          
                          {/* Timeline/Seconds text */}
                          <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono font-medium">
                            <span>
                              {playingAudioId === q.id 
                                ? `${Math.round(((audioProgress[q.id] || 0) / 100) * (q.replyAudioDuration || 10))} ث`
                                : '0 ث'}
                            </span>
                            <span className="font-bold text-slate-500">
                              المدة: {q.replyAudioDuration || 10} ثانية
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
