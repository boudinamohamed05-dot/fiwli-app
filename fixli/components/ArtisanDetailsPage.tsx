import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Language, translations } from '../i18n';
import { Artisan } from '../types';
import { SEO } from './SEO';

interface ArtisanDetailsPageProps {
  artisan: Artisan;
  lang: Language;
  onBack: () => void;
}

export const ArtisanDetailsPage: React.FC<ArtisanDetailsPageProps> = ({ artisan, lang, onBack }) => {
  const [loading, setLoading] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const t = translations[lang];

  const coverImage = "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1200&auto=format&fit=crop";

  const portfolioItems = [
    "https://images.unsplash.com/photo-1621905251918-48416bd8575a?q=80&w=400&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1504148455328-c376907d081c?q=80&w=400&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?q=80&w=400&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1605117815706-608478b84676?q=80&w=400&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=400&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1503387762-592dea58ef23?q=80&w=400&auto=format&fit=crop"
  ];

  const getAiHelp = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = lang === 'ar' 
        ? `قدم نصيحة سريعة ومحترفة للتواصل مع حرفي ${artisan.serviceType} في المغرب. ركز على الجودة والثقة.`
        : `Donnez un conseil professionnel et rapide pour contacter un artisan en ${artisan.serviceType} au Maroc. Focus sur la qualité et la confiance.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiAdvice(response.text || "...");
    } catch (error) {
      console.error(error);
      setAiAdvice(null);
    } finally {
      setLoading(false);
    }
  };

  const seoTitle = `${artisan.fullName} - ${artisan.serviceType} à ${artisan.city} | Fixli`;
  const seoDesc = `${artisan.fullName} est un artisan expert en ${artisan.serviceType} basé à ${artisan.city}. ${artisan.reviewCount} avis clients. Contactez-le directement sur Fixli.`;

  return (
    <div className="bg-white min-h-screen relative flex flex-col" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <SEO 
        title={seoTitle}
        description={seoDesc}
        image={artisan.imageUrl}
        type="profile"
        schema={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          "name": artisan.fullName,
          "image": artisan.imageUrl,
          "address": {
            "@type": "PostalAddress",
            "addressLocality": artisan.city,
            "addressCountry": "MA"
          },
          "telephone": artisan.phone,
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": artisan.avgRating,
            "reviewCount": artisan.reviewCount
          },
          "description": artisan.description[lang]
        }}
      />

      <div className="fixed top-0 inset-x-0 z-[60] h-20 flex items-center justify-between px-6 pointer-events-none">
        <button 
          onClick={onBack}
          className="pointer-events-auto p-3.5 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl shadow-black/5 text-fixli-navy hover:bg-fixli-orange hover:text-white transition-all active:scale-90 border border-slate-100"
          aria-label="Back to listings"
        >
          <svg className={`w-5 h-5 transition-transform ${lang === 'ar' ? 'rotate-180 group-hover:translate-x-1' : 'group-hover:-translate-x-1'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
        </button>
      </div>

      <section className="relative">
        <div className="h-64 md:h-[400px] w-full overflow-hidden">
          <img src={coverImage} className="w-full h-full object-cover" alt={`${artisan.serviceType} work background`} />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent"></div>
        </div>

        <div className="max-w-4xl mx-auto px-6 -mt-24 md:-mt-32 relative z-10">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-10">
            <div className="relative shrink-0">
               <div className="w-44 h-44 md:w-56 md:h-56 rounded-[3.5rem] overflow-hidden shadow-2xl border-[8px] border-white bg-white">
                 <img src={artisan.imageUrl} className="w-full h-full object-cover" alt={artisan.fullName} />
               </div>
               {artisan.verificationStatus === 'verified' && (
                 <div className="absolute bottom-3 right-3 w-12 h-12 bg-green-500 border-[8px] border-white rounded-full shadow-lg" aria-label="Verified artisan"></div>
               )}
            </div>

            <div className="flex-1 text-center md:text-start pb-4">
               <div className="flex flex-col md:flex-row items-center gap-4 mb-4">
                  <h1 className="text-4xl md:text-6xl font-black text-fixli-navy tracking-tighter leading-none">
                    {artisan.fullName}
                  </h1>
                  {artisan.verificationStatus === 'verified' && (
                    <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-2xl flex items-center gap-2 border border-blue-100/50 shadow-sm">
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M23 12l-2.44-2.78.34-3.68-3.61-.82-1.89-3.18L12 3 8.6 1.54 6.71 4.72l-3.61.81.34 3.68L1 12l2.44 2.78-.34 3.69 3.61.82 1.89 3.18L12 21l3.4 1.46 1.89-3.18 3.61-.82-.34-3.68L23 12zm-10 5l-4-4 1.41-1.41L13 14.17l4.59-4.59L19 11l-6 6z"/></svg>
                      <span className="text-[10px] font-black uppercase tracking-widest">{lang === 'ar' ? 'موثوق' : 'Certifié Pro'}</span>
                    </div>
                  )}
               </div>
               <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                 <span className="text-fixli-orange font-black uppercase tracking-[0.2em] text-xs md:text-sm">{artisan.serviceType}</span>
                 <span className="text-slate-300">•</span>
                 <span className="text-slate-400 font-black uppercase tracking-[0.2em] text-xs md:text-sm">{artisan.city}</span>
                 <span className="text-slate-300">•</span>
                 <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${artisan.isOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {artisan.isOnline ? (lang === 'ar' ? 'متصل الآن' : 'EN LIGNE') : (lang === 'ar' ? `نشط ${artisan.lastActive}` : artisan.lastActive)}
                    </span>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 py-12 w-full space-y-16">
        <div className="grid grid-cols-3 gap-3 md:gap-8 bg-slate-50 p-8 md:p-12 rounded-[3rem] border border-slate-100 shadow-sm">
          <div className="flex flex-col items-center">
            <span className="text-3xl md:text-5xl font-black text-fixli-navy tracking-tight">+10</span>
            <span className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4 text-center">.{lang === 'ar' ? 'سنوات الخبرة' : 'EXPÉRIENCE'}</span>
          </div>
          <div className="flex flex-col items-center border-x border-slate-200">
            <span className="text-3xl md:text-5xl font-black text-fixli-navy tracking-tight">{artisan.reviewCount}</span>
            <span className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4 text-center">.{lang === 'ar' ? 'تعليق' : 'AVIS CLIENTS'}</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-3xl md:text-5xl font-black text-fixli-navy tracking-tight">{artisan.avgRating}</span>
            <span className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4 text-center">.{lang === 'ar' ? 'تقييم' : 'NOTE MOYENNE'}</span>
          </div>
        </div>

        <div className="flex justify-center md:justify-start">
          <button className="bg-fixli-navy text-white px-10 py-5 rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.3em] flex items-center gap-4 shadow-2xl shadow-fixli-navy/20 active:scale-95 transition-all hover:bg-fixli-orange hover:shadow-fixli-orange/30">
            <span>{lang === 'ar' ? 'اترك تقييمك' : 'DONNER MON AVIS'}</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
        </div>

        <section>
          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-slate-100"></div>
            <h3 className="text-[12px] font-black uppercase tracking-[0.3em] text-slate-300">{lang === 'ar' ? 'عن الحرفي' : 'À Propos'}</h3>
            <div className="h-px flex-1 bg-slate-100"></div>
          </div>
          <div className="bg-white rounded-[3rem] p-10 md:p-14 border border-slate-100 shadow-xl shadow-slate-200/40 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-fixli-orange/5 blur-3xl -mr-16 -mt-16 rounded-full group-hover:bg-fixli-orange/10 transition-colors"></div>
            <p className="text-slate-700 font-bold leading-relaxed text-lg md:text-2xl italic relative z-10 text-center md:text-start">
              "{artisan.description[lang]}"
            </p>
          </div>
        </section>

        <section>
           {!aiAdvice ? (
              <button 
                onClick={getAiHelp}
                disabled={loading}
                className="w-full py-8 px-10 rounded-[2.5rem] bg-slate-50 text-slate-400 text-[11px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-6 hover:bg-indigo-600 hover:text-white transition-all shadow-sm active:scale-95 group"
              >
                <span className="text-2xl group-hover:rotate-12 transition-transform">✨</span>
                {loading ? t.aiThinking : lang === 'ar' ? 'نصيحة الخبير الذكي' : 'Conseil de l\'IA Fixli'}
              </button>
            ) : (
              <div className="bg-gradient-to-br from-indigo-600 to-indigo-900 p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden animate-in zoom-in duration-700">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[100px] rounded-full -mr-32 -mt-32"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-5 mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xl border border-white/20 shadow-lg">
                      <span className="text-2xl">✨</span>
                    </div>
                    <span className="text-[11px] font-black uppercase tracking-[0.4em] text-white/70">{t.aiGuideLabel}</span>
                  </div>
                  <p className="text-xl md:text-3xl font-black italic leading-tight text-white">
                    "{aiAdvice}"
                  </p>
                </div>
              </div>
            )}
        </section>

        <section>
          <div className="flex items-center justify-between mb-10 px-2">
            <h3 className="text-[12px] font-black uppercase tracking-[0.3em] text-fixli-navy">{lang === 'ar' ? 'معرض الأعمال' : 'Réalisations'}</h3>
            <button className="text-[10px] font-black text-fixli-orange uppercase tracking-[0.2em] hover:opacity-70 flex items-center gap-2 transition-opacity">
              {lang === 'ar' ? 'مشاهدة الكل' : 'Voir Plus'}
              <svg className={`w-3 h-3 ${lang === 'ar' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {portfolioItems.map((img, i) => (
              <div key={i} className="aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-lg group cursor-pointer border border-slate-100 hover:shadow-2xl transition-all relative">
                <img src={img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt={`${artisan.fullName} portfolio work ${i + 1}`} />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest text-fixli-navy">Agrandir</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="pb-40">
          <h3 className="text-[12px] font-black uppercase tracking-[0.3em] text-slate-300 mb-10 px-2 text-center md:text-start">{lang === 'ar' ? 'آراء الزبائن' : 'Témoignages Clients'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {[
               { name: "Sami R.", date: "2 jours", text: "Excellent travail ! Ponctuel, propre et très courtois. Je recommande vivement pour vos travaux sanitaires.", stars: 5 },
               { name: "Leila B.", date: "1 semaine", text: "Professionnel incroyable. Il a pris le temps d'expliquer le problème avant de commencer les réparations.", stars: 5 }
             ].map((rev, i) => (
               <div key={i} className="bg-slate-50 border border-slate-100 p-10 rounded-[3rem] shadow-sm hover:shadow-xl hover:bg-white transition-all duration-500">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-sm font-black text-fixli-orange border border-slate-100 shadow-sm uppercase">
                        {rev.name[0]}
                      </div>
                      <div>
                        <p className="text-base font-black text-fixli-navy">{rev.name}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{rev.date}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[...Array(rev.stars)].map((_, j) => <span key={j} className="text-fixli-orange text-sm">★</span>)}
                    </div>
                  </div>
                  <p className="text-lg text-slate-600 font-bold leading-relaxed italic">"{rev.text}"</p>
               </div>
             ))}
          </div>
        </section>
      </div>

      <div className="fixed bottom-0 inset-x-0 p-6 md:p-10 z-[70] pointer-events-none">
        <div className="max-w-4xl mx-auto flex items-center justify-center">
          <a 
            href={`tel:${artisan.phone}`}
            className="pointer-events-auto w-full md:w-[60%] bg-fixli-orange text-white py-6 md:py-8 rounded-[2.5rem] font-black text-[13px] md:text-base uppercase tracking-[0.4em] shadow-[0_25px_50px_-12px_rgba(255,92,0,0.45)] hover:shadow-[0_30px_60px_-15px_rgba(255,92,0,0.6)] active:scale-[0.97] transition-all flex items-center justify-center gap-6 relative group overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
            
            <span className="relative z-10">{lang === 'ar' ? 'اتصل الآن' : 'APPELER MAINTENANT'}</span>
            <div className="relative z-10 w-8 h-8 md:w-10 md:h-10 bg-white/20 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform">
              <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};