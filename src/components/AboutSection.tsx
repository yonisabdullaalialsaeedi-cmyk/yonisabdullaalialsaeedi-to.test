/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Award, Target, Phone, Mail, BookOpen, ShieldCheck } from 'lucide-react';
import muftiLogo from '../assets/images/mufti_logo_green_gold_17830111_1783008800245.jpg';

export const AboutSection: React.FC = () => {
  return (
    <div className="flex flex-col p-5 space-y-6">
      
      {/* Mufti Card Header */}
      <div className="flex flex-col items-center bg-white rounded-3xl p-6 border border-emerald-100 shadow-sm relative overflow-hidden">
        {/* Subtle decorative dome background */}
        <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-amber-400 via-emerald-600 to-amber-400" />
        
        <div className="relative w-40 h-40 rounded-3xl border-4 border-amber-400/60 shadow-md overflow-hidden mb-4 bg-slate-950">
          <img
            src={muftiLogo}
            alt="السيد العلامة شمس الدين شرف الدين"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <h2 className="text-lg font-bold text-slate-950 text-center leading-tight">
          السيد العلامة شمس الدين شرف الدين
        </h2>
        <p className="text-xs font-semibold text-emerald-700 mt-1">
          مفتي الديار اليمنية ورئيس رابطة علماء اليمن
        </p>
      </div>

      {/* Biography */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2 text-emerald-800">
          <BookOpen size={16} className="text-amber-500" />
          <span>عن فضيلة المفتي</span>
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed text-justify font-serif">
          هو السيد العلامة المجتهد شمس الدين بن محمد بن شرف الدين، مفتي الديار اليمنية، رئيس رابطة علماء اليمن. ولد ونشأ في بيئة علمية يمنية محافظة على الهوية الإيمانية، ودرس على يد كبار علماء اليمن والديار الإسلامية الشريعة والعلوم الدينية واللغوية حتى بلغ رتبة الاجتهاد والتفقه الشرعي.
        </p>
        <p className="text-xs text-slate-600 leading-relaxed text-justify font-serif">
          يُعرف فضيلته بجهوده العلمية والدعوية المستمرة في الحفاظ على وحدة الصف الإسلامي، وإرساء قيم العدل والأخلاق ونشر الفقه الشرعي المعتدل المستند إلى كتاب الله وسنة رسوله وأئمة الهدى.
        </p>
      </div>

      {/* App Objectives */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2 text-emerald-800">
          <Target size={16} className="text-amber-500" />
          <span>أهداف التطبيق</span>
        </h3>
        <ul className="space-y-2.5">
          <li className="flex gap-2 text-xs text-slate-600 leading-relaxed">
            <span className="text-amber-500 mt-0.5">✦</span>
            <span>تسهيل وصول أسئلة المواطنين الشرعية مباشرة وبسرية تامة لفضيلة المفتي.</span>
          </li>
          <li className="flex gap-2 text-xs text-slate-600 leading-relaxed">
            <span className="text-amber-500 mt-0.5">✦</span>
            <span>سرعة الإجابة وتوفير الفتاوى الشرعية بصيغة نصية أو صوتية رسمية موثقة.</span>
          </li>
          <li className="flex gap-2 text-xs text-slate-600 leading-relaxed">
            <span className="text-amber-500 mt-0.5">✦</span>
            <span>نشر التوعية الدينية والإفتاء الشرعي المنضبط ومكافحة الأفكار المغلوطة.</span>
          </li>
        </ul>
      </div>

      {/* App Safety & Technology */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2 text-emerald-800">
          <ShieldCheck size={16} className="text-amber-500" />
          <span>الأمان والخصوصية</span>
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          تم تصميم هذا التطبيق بأعلى معايير الأمان لحماية بيانات السائلين وأسئلتهم الشرعية. يتم تخزين وتشفير كافة الأسئلة عبر خوادم آمنة ومدعومة بقواعد حماية صارمة لمنع الوصول غير المصرح به.
        </p>
      </div>

      {/* Contact & Footer Info */}
      <div className="bg-gradient-to-br from-slate-50 to-emerald-50/20 rounded-3xl p-5 border border-emerald-500/10 space-y-3">
        <h3 className="text-xs font-bold text-slate-800">معلومات التواصل والمساعدة</h3>
        <div className="space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2.5">
            <Phone size={14} className="text-emerald-700" />
            <span>دار الإفتاء اليمنية - صنعاء</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Mail size={14} className="text-emerald-700" />
            <span>info@dar-alifta.ye</span>
          </div>
        </div>
        
        <div className="pt-3 border-t border-slate-200/50 text-center text-[10px] text-slate-400 font-sans">
          جميع الحقوق محفوظة © دار الإفتاء اليمنية ١٤٤٧هـ - ٢٠٢٦م
        </div>
      </div>

    </div>
  );
};
