
import React, { useState, useEffect, useRef } from 'react';
import { Logo } from './components/Logo';
import { ArtisanDetailsPage } from './components/ArtisanDetailsPage';
import { RegistrationModal } from './components/RegistrationModal';
import { LoginModal } from './components/LoginModal';
import { ProfilePage } from './components/ProfilePage';
import { AdminDashboard } from './components/AdminDashboard';
import { ServiceListingPage } from './components/ServiceListingPage';
import { StaticContentPage } from './components/StaticContentPage';
import { SEO } from './components/SEO';
import { Language, translations } from './i18n';
import { CITIES, SERVICE_TYPES } from './constants';
import { Artisan, ServiceType, StaticPageSlug } from './types';
import { api } from './services/api';

type View = 'home' | 'profile' | 'listing' | 'details' | 'static' | 'admin';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('fr');
  const [currentView, setCurrentView] = useState<View>('home');
  const [staticSlug, setStaticSlug] = useState<StaticPageSlug>('terms');
  const [isRegOpen, setIsRegOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  
  const [currentArtisan, setCurrentArtisan] = useState<Artisan | null>(null);
  const [selectedArtisan, setSelectedArtisan] = useState<Artisan | undefined>();
  const [activeService, setActiveService] = useState<ServiceType | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  
  const [isServiceDropdownOpen, setIsServiceDropdownOpen] = useState(false);
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);

  const serviceRef = useRef<HTMLDivElement>(null);
  const cityRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const session = api.getCurrentSession();
    if (session) {
      setCurrentArtisan(session);
      if (session.role === 'admin') {
          setCurrentView('admin');
      } else {
          setCurrentView('profile');
      }
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (serviceRef.current && !serviceRef.current.contains(event.target as Node)) {
        setIsServiceDropdownOpen(false);
      }
      if (cityRef.current && !cityRef.current.contains(event.target as Node)) {
        setIsCityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    api.logout();
    setCurrentArtisan(null);
    setCurrentView('home');
  };

  const handleLoginSuccess = (artisan: Artisan) => {
    setCurrentArtisan(artisan);
    if (artisan.role === 'admin') {
        setCurrentView('admin');
    } else {
        setCurrentView('profile');
    }
    setIsRegOpen(false);
    setIsLoginOpen(false);
  };

  const navigateToServiceListing = (service: ServiceType) => {
    setActiveService(service);
    setCurrentView('listing');
  };

  const handleArtisanSelect = (artisan: Artisan) => {
    setSelectedArtisan(artisan);
    setCurrentView('details');
    window.scrollTo(0, 0);
  };

  const navigateToStatic = (slug: StaticPageSlug) => {
    setStaticSlug(slug);
    setCurrentView('static');
    window.scrollTo(0, 0);
  };

  const t = translations[lang];
  const selectedServiceObj = SERVICE_TYPES.find(s => s.name.fr === serviceFilter);

  return (
    <div className={`min-h-screen flex flex-col bg-white transition-all duration-300 ${lang === 'ar' ? 'font-arabic' : ''}`}>
      {currentView === 'home' && (
        <SEO 
          title={lang === 'ar' ? 'فيكسلي - ابحث عن حرفي محترف في المغرب' : 'Fixli - Trouvez un artisan professionnel au Maroc'}
          description={lang === 'ar' ? 'منصة فيكسلي تربطك بأفضل الحرفيين في مدينتك. سباكة، كهرباء، صباغة وأكثر مع تقييمات حقيقية.' : 'Fixli connecte les particuliers avec les meilleurs artisans au Maroc. Plomberie, électricité, et plus encore.'}
          schema={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "Fixli",
            "url": "https://fixli.ma",
            "potentialAction": {
              "@type": "SearchAction",
              "target": "https://fixli.ma/search?q={search_term_string}",
              "query-input": "required name=search_term_string"
            }
          }}
        />
      )}

      {currentView !== 'details' && currentView !== 'admin' && (
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-100 h-16 md:h-20" dir="ltr">
          <div className="max-w-7xl mx-auto px-4 md:px-6 h-full flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setCurrentView('home')} className="hover:opacity-80 transition-opacity">
                <Logo size="sm" />
              </button>
            </div>
            
            <div className="flex items-center gap-4 md:gap-6">
               {currentArtisan ? (
                 <div className="flex items-center gap-4">
                    <button 
                      onClick={() => currentArtisan.role === 'admin' ? setCurrentView('admin') : setCurrentView('profile')}
                      className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl border transition-all ${['profile', 'admin'].includes(currentView) ? 'border-fixli-orange bg-fixli-orange/5' : 'border-slate-200 hover:border-fixli-orange'}`}
                    >
                      <img src={currentArtisan.imageUrl} className="w-7 h-7 md:w-8 md:h-8 rounded-lg object-cover" alt={currentArtisan.fullName} />
                      <span className="hidden sm:block text-[11px] md:text-[13px] font-black text-slate-700">{currentArtisan.fullName}</span>
                    </button>
                    <button onClick={handleLogout} className="text-[11px] md:text-[11px] font-black text-red-500 uppercase tracking-widest hover:text-red-600 transition-colors">
                      {t.navLogout}
                    </button>
                 </div>
               ) : (
                 <div className="flex items-center gap-4 md:gap-6">
                  <button 
                    onClick={() => setIsLoginOpen(true)}
                    className="text-[13px] md:text-[13px] font-bold text-slate-800 hover:text-fixli-orange transition-colors whitespace-nowrap"
                  >
                      {t.navLogin}
                  </button>
                  <button 
                      onClick={() => setIsRegOpen(true)}
                      className="bg-fixli-orange text-white px-4 md:px-5 py-2.5 md:py-2.5 rounded-xl text-xs md:text-xs font-bold flex items-center gap-2 hover:bg-orange-600 transition-all shadow-sm active:scale-95"
                    >
                      <svg className="hidden sm:block w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
                      <span className="whitespace-nowrap font-black uppercase tracking-widest text-[11px] md:text-[10px]">{lang === 'ar' ? 'انضم' : 'Rejoindre'}</span>
                  </button>
                 </div>
               )}
                
                <div className="h-6 w-px bg-slate-200 mx-0.5 md:mx-1"></div>
                <button 
                  onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
                  className="w-9 h-9 md:w-10 md:h-10 rounded-xl border border-slate-200 flex items-center justify-center text-[10px] md:text-[11px] font-bold text-slate-600 hover:border-fixli-orange hover:text-fixli-orange transition-all active:scale-95 bg-white shrink-0"
                >
                  {lang === 'ar' ? 'FR' : 'عربي'}
                </button>
            </div>
          </div>
        </header>
      )}

      <main className="flex-grow">
        {currentView === 'home' ? (
          <>
            <section className="hero-bg pt-10 md:pt-16 pb-16 md:pb-24 border-b border-slate-100">
              <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="text-center mb-8 md:mb-12">
                  <h1 className="text-3xl md:text-6xl font-black text-fixli-navy mb-4 tracking-tighter leading-[1.1]">
                    {lang === 'ar' ? 'اعثر على الحرفي المناسب في مدينتك بسهولة وأمان' : "Trouvez l'artisan idéal dans votre ville en toute simplicité et sécurité"}
                  </h1>
                  <p className="text-slate-500 text-sm md:text-xl font-medium max-w-2xl mx-auto px-4">
                    {lang === 'ar' ? 'منصة تجمع بين الزبائن والحرفيين المحليين بخطوات بسيطة واتصال مباشر' : 'Une plateforme qui connecte clients et artisans locaux en quelques étapes simples avec un contact direct.'}
                  </p>
                </div>

                <div className="max-w-6xl mx-auto mb-12 md:mb-20">
                  <div className="bg-white rounded-2xl md:rounded-3xl search-bar-container border border-slate-200/80 p-1.5 md:p-2 flex flex-col md:flex-row gap-1">
                    <div className="flex-grow flex items-center px-4 md:px-5 gap-3 bg-slate-50/50 rounded-xl">
                      <svg className="w-4 h-4 md:w-5 md:h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                      <input 
                        type="text" 
                        placeholder={t.searchPlaceholder}
                        className="w-full py-4 md:py-5 outline-none text-sm md:text-[15px] font-semibold text-slate-700 bg-transparent placeholder:text-slate-400"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>

                    <div className="relative w-full md:w-64" ref={serviceRef}>
                      <div 
                        onClick={() => setIsServiceDropdownOpen(!isServiceDropdownOpen)}
                        className="h-full flex items-center px-4 md:px-5 py-4 md:py-0 gap-3 bg-slate-50/50 rounded-xl border-t md:border-t-0 border-slate-100/50 cursor-pointer hover:bg-slate-100 transition-all"
                      >
                        {selectedServiceObj ? (
                          <img src={selectedServiceObj.imageUrl} className="w-5 h-5 md:w-6 md:h-6 rounded-md object-contain p-1" alt={selectedServiceObj.name[lang]} />
                        ) : (
                          <svg className="w-4 h-4 md:w-5 md:h-5 text-fixli-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16m-7 6h7" /></svg>
                        )}
                        <span className={`text-sm md:text-[14px] font-bold ${serviceFilter ? 'text-slate-800' : 'text-slate-400'}`}>
                          {selectedServiceObj ? selectedServiceObj.name[lang] : t.selectService}
                        </span>
                        <svg className={`w-3 h-3 md:w-4 md:h-4 text-slate-400 ml-auto transition-transform ${isServiceDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                      {isServiceDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 max-h-[60vh] overflow-y-auto">
                          <div onClick={() => { setServiceFilter(''); setIsServiceDropdownOpen(false); }} className="px-5 py-3 text-[12px] font-bold text-slate-400 hover:bg-slate-50 cursor-pointer border-b border-slate-50">{t.allServices}</div>
                          {SERVICE_TYPES.map((s) => (
                            <div key={s.id} onClick={() => { setServiceFilter(s.name.fr); setIsServiceDropdownOpen(false); }} className="px-5 py-3 flex items-center gap-3 hover:bg-slate-50 cursor-pointer transition-colors">
                              <img src={s.imageUrl} className="w-8 h-8 rounded-lg object-contain bg-slate-50" alt={s.name[lang]} />
                              <span className="text-sm font-bold text-slate-700">{s.name[lang]}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="relative w-full md:w-56" ref={cityRef}>
                      <div 
                        onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                        className="h-full flex items-center px-4 md:px-5 py-4 md:py-0 gap-3 bg-slate-50/50 rounded-xl border-t md:border-t-0 border-slate-100/50 cursor-pointer hover:bg-slate-100 transition-all"
                      >
                        <svg className="w-4 h-4 md:w-5 md:h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
                        <span className={`text-sm md:text-[14px] font-bold ${cityFilter ? 'text-slate-800' : 'text-slate-400'}`}>{cityFilter || t.selectCity}</span>
                        <svg className={`w-3 h-3 md:w-4 md:h-4 text-slate-400 ml-auto transition-transform ${isCityDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                      {isCityDropdownOpen && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-h-[60vh] overflow-y-auto">
                          <div onClick={() => { setCityFilter(''); setIsCityDropdownOpen(false); }} className="px-5 py-3 text-[12px] font-bold text-slate-400 hover:bg-slate-50 cursor-pointer border-b border-slate-50">{t.allCities}</div>
                          {CITIES.map((c) => (
                            <div key={c.id} onClick={() => { setCityFilter(c.name.fr); setIsCityDropdownOpen(false); }} className="px-5 py-3 flex items-center gap-3 hover:bg-slate-50 cursor-pointer transition-colors">
                              <span className="text-sm font-bold text-slate-700">{c.name[lang]}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button 
                      onClick={() => {
                        const s = SERVICE_TYPES.find(sv => sv.name.fr === serviceFilter);
                        if (s) navigateToServiceListing(s);
                      }}
                      className="bg-fixli-orange hover:bg-orange-600 text-white font-black px-8 md:px-12 py-5 rounded-xl md:rounded-2xl transition-all flex items-center justify-center gap-3 group active:scale-[0.98] kinetic-shadow"
                    >
                      <svg className="w-4 h-4 md:w-5 md:h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                      <span className="uppercase tracking-widest text-[11px] md:text-[13px]">{t.searchBtn}</span>
                    </button>
                  </div>
                </div>

                <div className="max-w-6xl mx-auto">
                  <div className="text-center mb-12 md:mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fixli-orange/10 border border-fixli-orange/20 mb-4">
                      <span className="w-1.5 h-1.5 rounded-full bg-fixli-orange animate-pulse"></span>
                      <span className="text-[10px] font-black text-fixli-orange uppercase tracking-widest">{lang === 'ar' ? 'الخدمات' : 'Catégories'}</span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-black text-fixli-navy tracking-tighter leading-tight mb-6">{t.commonServicesTitle}</h2>
                    <p className="text-slate-500 text-sm md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">{t.commonServicesSub}</p>
                  </div>
                  
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-3 md:gap-6">
                    {SERVICE_TYPES.map((service) => (
                        <button
                          key={service.id}
                          onClick={() => navigateToServiceListing(service)}
                          className={`category-card group rounded-2xl md:rounded-3xl border p-3 md:p-6 flex flex-col items-center gap-2 md:gap-5 transition-all ${serviceFilter === service.name.fr ? 'bg-fixli-navy border-fixli-navy text-white shadow-xl shadow-fixli-navy/20' : 'bg-white border-slate-100 text-slate-800 hover:border-fixli-orange/30'}`}
                        >
                          <div className={`w-14 h-14 md:w-28 md:h-28 rounded-xl md:rounded-2xl overflow-hidden shrink-0 transition-all duration-500 shadow-md group-hover:shadow-fixli-orange/20 ${serviceFilter === service.name.fr ? 'bg-white/10' : 'bg-slate-50'}`}>
                            <img src={service.imageUrl} alt={service.name[lang]} className="w-full h-full object-contain p-2 md:p-4 transition-transform group-hover:scale-110" />
                          </div>
                          <div className="text-center">
                            <span className="block font-black text-[10px] md:text-[13px] uppercase tracking-wider md:tracking-[0.15em] leading-tight">{service.name[lang]}</span>
                          </div>
                        </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section id="how-it-works" className="py-12 md:py-24 bg-white border-b border-slate-50 overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="text-center mb-16 md:mb-24">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fixli-orange/10 border border-fixli-orange/20 mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-fixli-orange animate-pulse"></span>
                    <span className="text-[10px] font-black text-fixli-orange uppercase tracking-widest">{lang === 'ar' ? 'كيف يعمل' : 'Processus'}</span>
                  </div>
                  <h2 className="text-3xl md:text-5xl font-black text-fixli-navy tracking-tighter leading-tight mb-6">{t.howItWorksTitle}</h2>
                  <p className="text-slate-500 text-sm md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">{t.howItWorksSub}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-16 relative">
                  <div className="hidden md:block absolute top-1/4 left-1/4 right-1/4 h-0.5 bg-slate-100 -z-10"></div>
                  {[
                    { step: '01', title: t.step1Title, desc: t.step1Desc, color: 'bg-blue-600', icon: <svg className="w-8 h-8 md:w-10 md:h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg> },
                    { step: '02', title: t.step2Title, desc: t.step2Desc, color: 'bg-fixli-orange', icon: <svg className="w-8 h-8 md:w-10 md:h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 002 2h2a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg> },
                    { step: '03', title: t.step3Title, desc: t.step3Desc, color: 'bg-emerald-600', icon: <svg className="w-8 h-8 md:w-10 md:h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg> }
                  ].map((item, idx) => (
                    <div key={idx} className="group relative">
                      <div className="flex flex-col items-center text-center">
                        <div className="relative mb-8">
                          <div className={`w-20 h-20 md:w-28 md:h-28 rounded-3xl md:rounded-[2.5rem] ${item.color} flex items-center justify-center shadow-2xl group-hover:scale-105 transition-transform duration-500 shadow-${item.color.split('-')[1]}-600/20`}>{item.icon}</div>
                          <div className={`absolute -top-3 -right-3 w-8 h-8 md:w-10 md:h-10 rounded-2xl ${item.color} text-white text-xs md:text-sm font-black flex items-center justify-center border-4 border-white shadow-lg`}>{item.step}</div>
                        </div>
                        <h3 className="text-xl md:text-2xl font-black text-fixli-navy mb-3 md:mb-4 uppercase tracking-tight">{item.title}</h3>
                        <p className="text-slate-500 text-sm md:text-base leading-relaxed font-medium px-4">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {!currentArtisan && (
              <section id="join-us" className="py-12 md:py-20 bg-white border-b border-slate-50">
                <div className="max-w-7xl mx-auto px-4 md:px-6">
                  <div className="group relative rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-2xl shadow-fixli-navy/20 min-h-[350px] md:min-h-[480px] flex items-center">
                    <div className="absolute inset-0 z-0">
                      <img src="https://images.unsplash.com/photo-1621905251918-48416bd8575a?q=80&w=1400&auto=format&fit=crop" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt="Handyman working" />
                      <div className={`absolute inset-0 bg-gradient-to-r ${lang === 'ar' ? 'from-transparent via-fixli-navy/90 to-fixli-navy/95' : 'from-fixli-navy/95 via-fixli-navy/90 to-transparent'}`}></div>
                    </div>
                    <div className={`relative z-10 w-full p-8 md:p-20 flex flex-col md:flex-row items-center justify-between gap-12`}>
                      <div className={`text-center ${lang === 'ar' ? 'md:text-start' : 'md:text-start'} max-w-2xl`}>
                        <span className="text-fixli-orange font-black uppercase tracking-[0.4em] text-[10px] md:text-[12px] mb-4 block drop-shadow-sm">{lang === 'ar' ? 'مساحة الحرفيين' : 'Espace Artisans'}</span>
                        <h2 className="text-3xl md:text-6xl font-black text-white tracking-tight mb-5 md:mb-8 leading-[1.05]">{t.joinUsTitle}</h2>
                        <p className="text-white/80 text-base md:text-2xl font-medium leading-relaxed max-w-xl">{t.joinUsSub}</p>
                      </div>
                      <div className="shrink-0">
                        <button onClick={() => setIsRegOpen(true)} className="bg-fixli-orange hover:bg-white text-white hover:text-fixli-navy font-black px-12 md:px-16 py-4 md:py-6 rounded-2xl md:rounded-[2rem] transition-all shadow-2xl active:scale-95 text-[12px] md:text-sm uppercase tracking-[0.3em] flex items-center gap-4 border-2 border-transparent hover:border-white group-btn">
                          <span>{t.joinUsCTA}</span>
                          <svg className={`w-5 h-5 transition-transform duration-300 ${lang === 'ar' ? 'rotate-180 group-hover:translate-x-[-8px]' : 'group-hover:translate-x-2'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </>
        ) : currentView === 'admin' ? (
          <AdminDashboard lang={lang} onBack={() => setCurrentView('home')} />
        ) : currentView === 'profile' ? (
          currentArtisan && (
            <ProfilePage 
              lang={lang} 
              artisan={currentArtisan} 
              onUpdate={setCurrentArtisan} 
              onBack={() => setCurrentView('home')} 
            />
          )
        ) : currentView === 'listing' ? (
          activeService && (
            <ServiceListingPage 
              lang={lang}
              service={activeService}
              onBack={() => setCurrentView('home')}
              onSelectArtisan={handleArtisanSelect}
            />
          )
        ) : currentView === 'static' ? (
          <StaticContentPage 
            lang={lang}
            slug={staticSlug}
            onBack={() => setCurrentView('home')}
          />
        ) : (
          selectedArtisan && (
            <ArtisanDetailsPage 
              artisan={selectedArtisan} 
              lang={lang} 
              onBack={() => setCurrentView('listing')} 
            />
          )
        )}
      </main>

      {currentView !== 'details' && currentView !== 'admin' && (
        <footer className="bg-fixli-navy text-white py-8 md:py-10" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 md:gap-10">
              <div className="flex flex-col items-center md:items-start gap-3">
                <Logo theme="light" size="sm" />
                <div className="flex items-center gap-4">
                  <p className="text-white/40 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-center md:text-start">
                    {t.footerCopyright}
                  </p>
                  <div className="hidden md:flex items-center gap-2 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-[8px] font-black text-emerald-500/80 uppercase tracking-widest leading-none">{t.footerStatus.split(' ')[0]}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-x-6 md:gap-x-8 gap-y-3 text-[10px] md:text-[11px] font-black uppercase tracking-[0.15em] text-white/40">
                <button onClick={() => navigateToStatic('about')} className="hover:text-fixli-orange transition-colors">{t.footerAbout}</button>
                <button onClick={() => navigateToStatic('terms')} className="hover:text-fixli-orange transition-colors">{t.footerTerms}</button>
                <button onClick={() => navigateToStatic('privacy')} className="hover:text-fixli-orange transition-colors">{t.footerPrivacy}</button>
                <button onClick={() => navigateToStatic('help')} className="hover:text-fixli-orange transition-colors">{t.footerHelp}</button>
                <button onClick={() => navigateToStatic('contact')} className="hover:text-fixli-orange transition-colors">{t.footerContact}</button>
              </div>

              <div className="flex items-center gap-2.5 md:gap-3">
                {[
                  { id: 'fb', d: "M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" },
                  { id: 'ig', d: "M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5z M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z M17.5 6.5h.01" },
                  { id: 'x', d: "M4 4l11.733 16h4.267l-11.733-16z M4 20l6.768-6.768 M20 4l-6.768 6.768" },
                  { id: 'li', d: "M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z M4 2a2 2 0 110 4 2 2 0 010-4z" },
                  { id: 'tt', d: "M9 12a4 4 0 104 4V4h4a4 4 0 00-4 4" }
                ].map(social => (
                  <a key={social.id} href="#" className="w-8 h-8 md:w-9 md:h-9 rounded-lg md:rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-white/30 hover:bg-fixli-orange hover:text-white hover:border-fixli-orange hover:-translate-y-1 transition-all duration-300 backdrop-blur-sm" aria-label={`Follow us on ${social.id}`}>
                    <svg className="w-3.5 h-3.5 md:w-4 md:h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={social.d} /></svg>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </footer>
      )}

      <RegistrationModal isOpen={isRegOpen} onClose={() => setIsRegOpen(false)} lang={lang} onRegisterSuccess={handleLoginSuccess} />
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} lang={lang} onLoginSuccess={handleLoginSuccess} />
    </div>
  );
};

export default App;
