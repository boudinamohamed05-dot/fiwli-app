import React, { useState, useEffect } from 'react';
import { Language, translations } from '../i18n';
import { Artisan, ServiceType } from '../types';
import { api } from '../services/api';
import { CITIES } from '../constants';
import { SEO } from './SEO';

interface ServiceListingPageProps {
  lang: Language;
  service: ServiceType;
  onBack: () => void;
  onSelectArtisan: (artisan: Artisan) => void;
}

export const ServiceListingPage: React.FC<ServiceListingPageProps> = ({ lang, service, onBack, onSelectArtisan }) => {
  const t = translations[lang];
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [loading, setLoading] = useState(true);
  const [cityFilter, setCityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchArtisans = async () => {
      setLoading(true);
      const results = await api.getArtisans({ 
        service: service.name.fr,
        city: cityFilter,
        search: searchQuery
      });
      setArtisans(results);
      setLoading(false);
    };
    fetchArtisans();
  }, [service, cityFilter, searchQuery]);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const seoTitle = lang === 'ar' 
    ? `أفضل حرفيي ${service.name.ar} في ${cityFilter || 'المغرب'} - فيكسلي`
    : `Meilleurs artisans ${service.name.fr} à ${cityFilter || 'Maroc'} - Fixli`;

  const seoDesc = lang === 'ar'
    ? `تصفح قائمة الحرفيين المحترفين في مجال ${service.name.ar} بمدينة ${cityFilter || 'المغرب'}. تقييمات موثوقة واتصال مباشر.`
    : `Découvrez notre liste d'artisans experts en ${service.name.fr} à ${cityFilter || 'Maroc'}. Profils vérifiés et contact direct.`;

  return (
    <div className="bg-white min-h-screen animate-in fade-in duration-500" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <SEO 
        title={seoTitle}
        description={seoDesc}
        image={service.imageUrl}
        schema={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          "name": seoTitle,
          "description": seoDesc,
          "itemListElement": artisans.map((artisan, index) => ({
            "@type": "ListItem",
            "position": index + 1,
            "url": `https://fixli.ma/artisan/${artisan.id}`,
            "name": artisan.fullName
          }))
        }}
      />

      <div className="bg-fixli-navy text-white pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <button 
            onClick={onBack}
            className="group flex items-center gap-2 text-white/60 hover:text-fixli-orange transition-colors mb-8 md:mb-12 uppercase tracking-widest text-[10px] md:text-[11px] font-black"
          >
            <svg className={`w-4 h-4 transition-transform ${lang === 'ar' ? 'rotate-180 group-hover:translate-x-1' : 'group-hover:-translate-x-1'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
            <span>{lang === 'ar' ? 'العودة للرئيسية' : 'Retour à l\'accueil'}</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="flex items-center gap-6 md:gap-8">
              <div className="w-16 h-16 md:w-24 md:h-24 bg-fixli-orange rounded-2xl md:rounded-[2rem] p-3 md:p-5 flex items-center justify-center shadow-2xl shadow-fixli-orange/20">
                <img src={service.imageUrl} className="w-full h-full object-contain brightness-0 invert" alt={service.name[lang]} />
              </div>
              <div>
                <span className="text-fixli-orange font-black uppercase tracking-[0.3em] text-[10px] md:text-xs mb-2 block">{lang === 'ar' ? 'نتائج البحث' : 'Résultats pour'}</span>
                <h1 className="text-3xl md:text-5xl font-black tracking-tight">{service.name[lang]}</h1>
              </div>
            </div>
            
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-2 rounded-2xl md:rounded-3xl flex flex-col md:flex-row gap-2 w-full md:w-auto">
              <div className="flex items-center px-4 py-3 md:py-0 gap-3">
                <svg className="w-4 h-4 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input 
                  type="text" 
                  placeholder={lang === 'ar' ? 'بحث باسم الحرفي...' : 'Rechercher par nom...'}
                  className="bg-transparent border-none outline-none text-white text-sm font-bold placeholder:text-white/20 w-full md:w-48"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="h-px md:h-8 w-full md:w-px bg-white/10"></div>
              <select 
                className="bg-transparent border-none outline-none text-white text-sm font-bold px-4 py-3 md:py-0 appearance-none cursor-pointer"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              >
                <option value="" className="text-fixli-navy">{t.allCities}</option>
                {CITIES.map(c => (
                  <option key={c.id} value={c.name.fr} className="text-fixli-navy">{c.name[lang]}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 -mt-8 md:-mt-12 pb-24">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
             <div className="w-12 h-12 border-4 border-fixli-orange border-t-transparent rounded-full animate-spin" aria-hidden="true"></div>
             <p className="text-slate-400 text-xs font-black uppercase tracking-widest">{t.aiThinking}</p>
          </div>
        ) : artisans.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
            {artisans.map(artisan => (
              <div 
                key={artisan.id} 
                className="group bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-fixli-navy/10 hover:-translate-y-2 transition-all duration-500 cursor-pointer"
                onClick={() => onSelectArtisan(artisan)}
              >
                <div className="relative h-64 overflow-hidden rounded-b-[0.5rem] bg-slate-100">
                  <div className="absolute top-6 left-6 z-20 bg-white/90 backdrop-blur-md rounded-xl px-3 py-1.5 flex items-center gap-1.5 shadow-lg border border-white/20">
                    <span className="text-fixli-orange text-[10px]">★</span>
                    <span className="text-fixli-navy text-[11px] font-black">{artisan.avgRating}</span>
                  </div>

                  {artisan.imageUrl ? (
                    <img 
                      src={artisan.imageUrl} 
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                      alt={`Artisan ${artisan.fullName} - ${artisan.serviceType}`} 
                    />
                  ) : (
                    <div className="w-full h-full bg-fixli-orange flex items-center justify-center pt-8">
                      <span className="text-white text-[8rem] font-black leading-none tracking-tight opacity-100 select-none">
                        {getInitials(artisan.fullName)}
                      </span>
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                </div>

                <div className="p-8 pt-8">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs font-black text-fixli-orange uppercase tracking-[0.15em]">{artisan.city}</p>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${artisan.isOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {artisan.isOnline ? (lang === 'ar' ? 'متصل الآن' : 'EN LIGNE') : (lang === 'ar' ? `نشط ${artisan.lastActive}` : artisan.lastActive)}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-2xl font-black text-fixli-navy tracking-tight mb-8 truncate">
                    {artisan.fullName}
                  </h3>

                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      window.location.href = `tel:${artisan.phone}`;
                    }}
                    className="w-full border-2 border-slate-50 rounded-[1.8rem] py-5 flex items-center justify-center gap-3 group/btn hover:border-fixli-orange hover:bg-fixli-orange/5 transition-all shadow-sm active:scale-95"
                    aria-label={`Appeler ${artisan.fullName}`}
                  >
                    <span className="text-slate-400 group-hover/btn:text-fixli-orange text-[11px] font-black uppercase tracking-[0.2em]">
                      {lang === 'ar' ? 'اتصل الآن' : 'APPELER'}
                    </span>
                    <svg className="w-4 h-4 text-slate-300 group-hover/btn:text-fixli-orange transition-transform group-hover/btn:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[3rem] p-20 text-center border border-slate-100 shadow-sm">
             <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             </div>
             <h3 className="text-xl font-black text-fixli-navy mb-2">{t.noResults}</h3>
             <p className="text-slate-400 font-medium">Réessayez avec d'autres filtres ou une autre ville.</p>
          </div>
        )}
      </div>
    </div>
  );
};