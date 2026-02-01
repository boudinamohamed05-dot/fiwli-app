
import React, { useState } from 'react';
import { Language, translations } from '../i18n';
import { StaticPageSlug } from '../types';

interface StaticContentPageProps {
  lang: Language;
  slug: StaticPageSlug;
  onBack: () => void;
}

export const StaticContentPage: React.FC<StaticContentPageProps> = ({ lang, slug, onBack }) => {
  const t = translations[lang];
  const page = t.pages[slug];
  
  const [formState, setFormState] = useState<'idle' | 'loading' | 'success'>('idle');
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormState('loading');
    // Simulate API call
    setTimeout(() => {
      setFormState('success');
      setFormData({ name: '', email: '', message: '' });
    }, 1500);
  };

  const isContact = slug === 'contact';

  return (
    <div className="bg-slate-50 min-h-screen animate-in fade-in duration-500" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="bg-fixli-navy text-white pt-20 pb-32 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-fixli-orange/10 blur-[120px] rounded-full"></div>
        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <button 
            onClick={onBack}
            className="group flex items-center gap-3 text-white/50 hover:text-fixli-orange transition-all mb-12 uppercase tracking-[0.3em] text-[10px] font-black"
          >
            <svg className={`w-4 h-4 transition-transform ${lang === 'ar' ? 'rotate-180 group-hover:translate-x-1' : 'group-hover:-translate-x-1'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
            <span>{lang === 'ar' ? 'العودة' : 'Retour'}</span>
          </button>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4">{page.title}</h1>
          <div className="h-1.5 w-20 bg-fixli-orange rounded-full"></div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 -mt-16 pb-24 relative z-20">
        <div className="bg-white rounded-[3rem] p-10 md:p-20 shadow-xl shadow-slate-200/50 border border-slate-100">
          <div className="prose prose-slate max-w-none">
            {page.content.split('\n').map((line, i) => (
              <p key={i} className="text-slate-600 font-medium leading-relaxed mb-6 text-lg">
                {line.trim()}
              </p>
            ))}
          </div>
          
          {isContact && (
            <div className="mt-16 pt-16 border-t border-slate-100">
              {formState === 'success' ? (
                <div className="bg-emerald-50 border border-emerald-100 p-12 rounded-[2.5rem] text-center animate-in zoom-in duration-500">
                  <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-emerald-500/20">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <h3 className="text-2xl font-black text-emerald-900 mb-2">{lang === 'ar' ? 'تم الإرسال بنجاح' : 'Message Envoyé'}</h3>
                  <p className="text-emerald-700 font-bold mb-8">{lang === 'ar' ? 'سنقوم بالرد عليك في أقرب وقت ممكن.' : 'Nous vous répondrons dans les plus brefs délais.'}</p>
                  <button 
                    onClick={() => setFormState('idle')}
                    className="text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-800 transition-colors"
                  >
                    {lang === 'ar' ? 'إرسال رسالة أخرى' : 'Envoyer un autre message'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-2">{lang === 'ar' ? 'الاسم' : 'Votre Nom'}</label>
                      <input 
                        required
                        type="text" 
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 text-base font-bold text-fixli-navy outline-none focus:ring-4 focus:ring-fixli-orange/5 focus:border-fixli-orange transition-all"
                        placeholder="Ex: Ahmed Alaoui"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-2">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</label>
                      <input 
                        required
                        type="email" 
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 text-base font-bold text-fixli-navy outline-none focus:ring-4 focus:ring-fixli-orange/5 focus:border-fixli-orange transition-all"
                        placeholder="ahmed@example.com"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-2">{lang === 'ar' ? 'الرسالة' : 'Message'}</label>
                    <textarea 
                      required
                      className="w-full bg-slate-50 border border-slate-100 rounded-[2rem] p-6 text-base font-bold text-fixli-navy outline-none focus:ring-4 focus:ring-fixli-orange/5 focus:border-fixli-orange transition-all min-h-[180px] resize-none"
                      placeholder={lang === 'ar' ? 'كيف يمكننا مساعدتك؟' : 'Comment pouvons-nous vous aider ?'}
                      value={formData.message}
                      onChange={e => setFormData({...formData, message: e.target.value})}
                    ></textarea>
                  </div>
                  <button 
                    disabled={formState === 'loading'}
                    className="w-full bg-fixli-navy text-white py-6 rounded-2xl font-black text-sm uppercase tracking-[0.3em] shadow-xl hover:bg-fixli-orange transition-all active:scale-[0.98] disabled:opacity-50"
                  >
                    {formState === 'loading' ? '...' : (lang === 'ar' ? 'إرسال الرسالة' : 'Envoyer le Message')}
                  </button>
                </form>
              )}
            </div>
          )}
          
          {!isContact && (
            <div className="mt-20 pt-10 border-t border-slate-50 flex flex-col items-center gap-6">
              <p className="text-slate-400 text-sm font-black uppercase tracking-widest">{lang === 'ar' ? 'هل لا تزال لديك أسئلة؟' : 'Encore des questions ?'}</p>
              <button 
                onClick={() => {
                   window.location.href = "mailto:support@fixli.ma";
                }}
                className="bg-fixli-orange text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-fixli-orange/20 active:scale-95 transition-all"
              >
                {lang === 'ar' ? 'راسلنا الآن' : 'Nous Contacter'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
