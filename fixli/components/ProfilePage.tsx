
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Language, translations } from '../i18n';
import { CITIES, SERVICE_TYPES } from '../constants';
import { api } from '../services/api';
import { Artisan, VerificationStatus } from '../types';

interface ProfilePageProps {
  lang: Language;
  artisan: Artisan;
  onUpdate: (artisan: Artisan) => void;
  onBack: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ lang, artisan, onUpdate, onBack }) => {
  const t = translations[lang];
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [uploading, setUploading] = useState<'profile' | 'cover' | 'portfolio' | 'doc' | null>(null);
  const [formData, setFormData] = useState<Partial<Artisan>>({});
  
  const profileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const portfolioInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const [portfolio, setPortfolio] = useState<string[]>([]);
  const [docs, setDocs] = useState<string[]>([]);
  const [coverUrl, setCoverUrl] = useState("https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1200&auto=format&fit=crop");

  useEffect(() => {
    if (artisan) {
      setFormData({
        fullName: artisan.fullName,
        phone: artisan.phone,
        imageUrl: artisan.imageUrl,
        city: artisan.city,
        serviceType: artisan.serviceType,
        description: { ...artisan.description },
        verificationStatus: artisan.verificationStatus
      });
      setDocs(artisan.verificationDocs || []);
    }
  }, [artisan]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'profile' | 'cover' | 'portfolio' | 'doc') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(type);
    try {
      const publicUrl = await api.uploadImage(file, artisan.id);
      if (type === 'profile') setFormData(prev => ({ ...prev, imageUrl: publicUrl }));
      if (type === 'cover') setCoverUrl(publicUrl);
      if (type === 'portfolio') setPortfolio(prev => [...prev, publicUrl]);
      if (type === 'doc') setDocs(prev => [...prev, publicUrl]);
    } catch (err) {
      console.error("Upload error:", err);
      alert(lang === 'ar' ? 'فشل رفع الصورة' : 'Échec du téléchargement');
    } finally {
      setUploading(null);
    }
  };

  const handleVerificationRequest = async () => {
    if (docs.length === 0) {
      alert(lang === 'ar' ? 'يرجى رفع المستندات أولاً' : 'Veuillez télécharger les documents d\'abord');
      return;
    }
    setLoading(true);
    try {
      const updated = await api.updateArtisan(artisan.id, { 
        verificationStatus: 'pending',
        verificationDocs: docs 
      });
      onUpdate(updated);
      alert(lang === 'ar' ? 'تم إرسال الطلب بنجاح' : 'Demande envoyée avec succès');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAiPolish = async () => {
    setAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `You are a branding expert for home service artisans in Morocco. 
      Given the following notes about ${formData.fullName} (${formData.serviceType} in ${formData.city}), 
      create a professional, trust-focused description in BOTH French and Arabic.
      Notes: ${formData.description?.fr || formData.description?.ar || "Expert artisan"}
      Return a JSON object only: {"fr": "...", "ar": "..."}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text || "{}");
      if (result.fr && result.ar) {
        setFormData(prev => ({
          ...prev,
          description: { fr: result.fr, ar: result.ar }
        }));
      }
    } catch (err) {
      console.error("AI Polish failed:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await api.updateArtisan(artisan.id, formData);
      onUpdate(updated);
      alert(t.successUpdate);
    } catch (err) {
      console.error(err);
      alert('Update failed.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusDetails = (status: VerificationStatus) => {
    switch (status) {
      case 'verified': return { color: 'bg-green-500', icon: '✓', text: t.statusVerified };
      case 'pending': return { color: 'bg-amber-500', icon: '⋯', text: t.statusPending };
      case 'rejected': return { color: 'bg-red-500', icon: '!', text: t.statusRejected };
      default: return { color: 'bg-slate-300', icon: '?', text: t.statusUnverified };
    }
  };

  const status = getStatusDetails(artisan.verificationStatus);

  return (
    <div className="bg-slate-50 min-h-screen relative flex flex-col" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Premium Cover Section */}
      <section className="relative h-64 md:h-96 w-full overflow-hidden">
        <img src={coverUrl} className="w-full h-full object-cover brightness-75" alt="Cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-transparent to-black/20"></div>
        <div className="absolute bottom-8 right-8 z-20">
          <button 
            onClick={() => coverInputRef.current?.click()}
            className="group flex items-center gap-3 bg-white/10 hover:bg-white/90 hover:text-fixli-navy backdrop-blur-md text-white border border-white/20 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95"
          >
            {uploading === 'cover' ? '...' : (lang === 'ar' ? 'تعديل الغلاف' : 'Modifier la couverture')}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
          </button>
          <input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'cover')} />
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 w-full relative z-10 -mt-24 md:-mt-32 pb-32">
        {/* Profile Identity Overlap */}
        <div className="flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-10 mb-16">
          <div className="relative shrink-0">
             <div className="w-44 h-44 md:w-56 md:h-56 rounded-[3.5rem] overflow-hidden shadow-2xl border-[8px] border-white bg-white group cursor-pointer relative">
               <img src={formData.imageUrl} className={`w-full h-full object-cover transition-all duration-500 ${uploading === 'profile' ? 'opacity-30 blur-sm' : 'group-hover:scale-110 group-hover:brightness-75'}`} alt="" />
               <div 
                  onClick={() => profileInputRef.current?.click()}
                  className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10"
                >
                  <div className="bg-white/90 p-4 rounded-2xl shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform">
                    <svg className="w-6 h-6 text-fixli-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
                  </div>
               </div>
               {uploading === 'profile' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-fixli-orange border-t-transparent rounded-full animate-spin"></div>
                  </div>
               )}
             </div>
             <input type="file" ref={profileInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'profile')} />
             <div className={`absolute bottom-3 right-3 w-12 h-12 border-[8px] border-white rounded-full shadow-lg ${status.color} flex items-center justify-center text-white font-black text-xs`}>
                {status.icon}
             </div>
          </div>

          <div className="flex-1 text-center md:text-start pb-4">
             <div className="flex flex-col md:flex-row items-center gap-4 mb-3">
                <h2 className="text-4xl md:text-6xl font-black text-fixli-navy tracking-tighter leading-none">{formData.fullName}</h2>
                <div className={`${status.color} text-white px-5 py-2 rounded-2xl flex items-center gap-2 shadow-lg shadow-black/5`}>
                  <span className="text-[10px] font-black uppercase tracking-widest">{status.text}</span>
                </div>
             </div>
             <p className="text-fixli-orange font-black uppercase tracking-[0.25em] text-xs md:text-sm">{formData.serviceType} • {formData.city}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Content Area (Column Span 8) */}
          <div className="lg:col-span-8 space-y-12">
            
            {/* Trust Center (Verification) */}
            <div className="bg-white rounded-[3rem] p-10 md:p-14 border border-slate-100 shadow-xl shadow-slate-200/40 relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-48 h-48 bg-fixli-orange/5 blur-[100px] -mr-24 -mt-24 rounded-full"></div>
               
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
                  <div className="space-y-3">
                    <h3 className="text-[14px] font-black uppercase tracking-[0.3em] text-fixli-navy">{lang === 'ar' ? 'مركز التوثيق' : 'Centre de Confiance'}</h3>
                    <p className="text-sm font-semibold text-slate-400 max-w-sm leading-relaxed">{t.verificationSub}</p>
                  </div>
                  <div className={`${status.color} bg-opacity-10 text-${status.color.replace('bg-', '')} border border-${status.color.replace('bg-', '')}/20 px-6 py-3 rounded-[1.5rem] flex items-center gap-3`}>
                    <div className={`w-2 h-2 rounded-full ${status.color} animate-pulse`}></div>
                    <span className="text-[11px] font-black uppercase tracking-widest">{status.text}</span>
                  </div>
               </div>

               {artisan.verificationStatus !== 'verified' && (
                  <div className="space-y-10 animate-in fade-in duration-700">
                    <div className="bg-slate-50/50 p-10 rounded-[2.5rem] border-2 border-dashed border-slate-200 text-center group-hover:border-fixli-orange/30 transition-colors">
                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em] mb-8">{t.verificationDocsLabel}</p>
                      <div className="flex flex-wrap justify-center gap-6 mb-8">
                        {docs.map((doc, idx) => (
                          <div key={idx} className="w-24 h-24 bg-white rounded-3xl border border-slate-100 shadow-sm relative group overflow-hidden">
                            <img src={doc} className="w-full h-full object-cover" alt="" />
                            <button 
                              onClick={() => setDocs(docs.filter((_, i) => i !== idx))} 
                              className="absolute inset-0 bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                          </div>
                        ))}
                        <button 
                          onClick={() => docInputRef.current?.click()}
                          className="w-24 h-24 bg-white border-2 border-dashed border-slate-200 rounded-3xl flex items-center justify-center text-slate-300 hover:text-fixli-orange hover:border-fixli-orange transition-all active:scale-95 shadow-sm"
                        >
                          {uploading === 'doc' ? '...' : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>}
                        </button>
                      </div>
                      <input type="file" ref={docInputRef} className="hidden" accept="image/*,application/pdf" onChange={(e) => handleImageUpload(e, 'doc')} />
                    </div>

                    {artisan.verificationStatus === 'pending' ? (
                       <div className="bg-amber-50 p-8 rounded-[2rem] border border-amber-100 flex items-center justify-center gap-4">
                          <span className="text-2xl animate-spin-slow">⏳</span>
                          <p className="text-amber-700 text-[11px] font-black uppercase tracking-widest">{t.waitReview}</p>
                       </div>
                    ) : (
                       <button 
                          onClick={handleVerificationRequest}
                          disabled={loading || docs.length === 0}
                          className="w-full bg-fixli-orange text-white py-6 rounded-[2rem] font-black text-[13px] uppercase tracking-[0.3em] shadow-2xl shadow-fixli-orange/30 active:scale-[0.98] transition-all disabled:opacity-50 group overflow-hidden relative"
                        >
                          <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                          <span className="relative z-10">{t.submitVerification}</span>
                       </button>
                    )}
                  </div>
               )}

               {artisan.verificationStatus === 'verified' && (
                 <div className="bg-emerald-50 p-12 rounded-[3.5rem] border border-emerald-100 text-center flex flex-col items-center gap-6">
                    <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-xl shadow-emerald-500/20">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-emerald-800 font-black text-2xl tracking-tight">{t.statusVerified}</h4>
                      <p className="text-emerald-600/80 text-base font-semibold max-w-md mx-auto">Votre profil est désormais certifié. Vous bénéficiez d'une visibilité prioritaire sur la plateforme.</p>
                    </div>
                 </div>
               )}
            </div>

            {/* General Information Card */}
            <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-10 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
                <h3 className="text-[12px] font-black text-fixli-navy uppercase tracking-[0.25em]">{lang === 'ar' ? 'المعلومات الأساسية' : 'Informations de Profil'}</h3>
                <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
              </div>
              <form onSubmit={handleSubmit} className="p-10 md:p-14 space-y-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">{t.nameLabel}</label>
                    <input 
                      required
                      type="text" 
                      value={formData.fullName}
                      onChange={e => setFormData({...formData, fullName: e.target.value})}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-[1.5rem] p-5 text-base font-bold outline-none focus:ring-2 focus:ring-fixli-orange focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">{t.phoneLabel}</label>
                    <input 
                      required
                      type="tel" 
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-[1.5rem] p-5 text-base font-bold outline-none focus:ring-2 focus:ring-fixli-orange focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">{t.selectCity}</label>
                    <select 
                      value={formData.city}
                      onChange={e => setFormData({...formData, city: e.target.value})}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-[1.5rem] p-5 text-base font-bold outline-none cursor-pointer focus:bg-white transition-all appearance-none"
                    >
                      {CITIES.map(c => <option key={c.id} value={c.name.fr}>{c.name[lang]}</option>)}
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">{t.selectService}</label>
                    <select 
                      value={formData.serviceType}
                      onChange={e => setFormData({...formData, serviceType: e.target.value})}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-[1.5rem] p-5 text-base font-bold outline-none cursor-pointer focus:bg-white transition-all appearance-none"
                    >
                      {SERVICE_TYPES.map(s => <option key={s.id} value={s.name.fr}>{s.name[lang]}</option>)}
                    </select>
                  </div>
                </div>

                <div className="pt-10 border-t border-slate-50">
                  <div className="flex items-center justify-between mb-8">
                    <h4 className="text-[11px] font-black text-fixli-navy uppercase tracking-[0.2em]">{lang === 'ar' ? 'نبذة مهنية' : 'Biographie Professionnelle'}</h4>
                    <button 
                      type="button"
                      onClick={handleAiPolish}
                      disabled={aiLoading}
                      className="bg-indigo-600 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 shadow-xl shadow-indigo-600/20 active:scale-95 hover:bg-fixli-navy group"
                    >
                      {aiLoading ? '...' : (
                        <>
                          <span className="group-hover:rotate-12 transition-transform">✨</span>
                          <span>Polish with AI</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-10">
                    <div className="space-y-3">
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] px-1">Français</label>
                      <textarea 
                        value={formData.description?.fr}
                        onChange={e => setFormData({...formData, description: { ...formData.description!, fr: e.target.value }})}
                        className="w-full bg-slate-50/50 border border-slate-200 rounded-[2rem] p-7 min-h-[160px] text-lg font-semibold outline-none focus:ring-2 focus:ring-fixli-orange focus:bg-white transition-all resize-none italic"
                      ></textarea>
                    </div>
                    <div className="space-y-3">
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] px-1">عربي</label>
                      <textarea 
                        value={formData.description?.ar}
                        onChange={e => setFormData({...formData, description: { ...formData.description!, ar: e.target.value }})}
                        className="w-full bg-slate-50/50 border border-slate-200 rounded-[2rem] p-7 min-h-[160px] text-lg font-semibold outline-none focus:ring-2 focus:ring-fixli-orange focus:bg-white transition-all font-arabic resize-none italic"
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div className="pt-8">
                  <button 
                    disabled={loading || aiLoading}
                    type="submit"
                    className="w-full bg-fixli-navy text-white font-black py-7 rounded-[2rem] shadow-2xl shadow-fixli-navy/20 active:scale-95 transition-all text-sm uppercase tracking-[0.4em] hover:bg-fixli-orange group"
                  >
                    {loading ? '...' : (
                      <span className="flex items-center justify-center gap-4">
                        {t.saveChanges}
                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Portfolio Management */}
            <div className="bg-white rounded-[3rem] p-10 md:p-14 border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-12">
                <div className="space-y-2">
                  <h3 className="text-[14px] font-black uppercase tracking-[0.3em] text-fixli-navy">{lang === 'ar' ? 'معرض الأعمال' : 'Ma Galerie'}</h3>
                  <p className="text-sm font-semibold text-slate-400">Gérez vos plus belles réalisations</p>
                </div>
                <button 
                  onClick={() => portfolioInputRef.current?.click()}
                  className="bg-slate-50 hover:bg-fixli-orange hover:text-white text-slate-400 px-8 py-4 rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 shadow-sm"
                >
                  {uploading === 'portfolio' ? '...' : (lang === 'ar' ? '+ إضافة' : '+ AJOUTER')}
                </button>
                <input type="file" ref={portfolioInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'portfolio')} />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                {portfolio.map((img, i) => (
                  <div key={i} className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden group shadow-xl border border-slate-100">
                    <img src={img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button 
                        onClick={() => setPortfolio(portfolio.filter((_, idx) => idx !== i))}
                        className="w-14 h-14 bg-white/20 backdrop-blur-md text-white rounded-2xl flex items-center justify-center hover:bg-red-500 transition-colors shadow-lg"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </div>
                ))}
                {portfolio.length === 0 && (
                  <div className="col-span-full py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300">
                     <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                     <p className="text-xs font-black uppercase tracking-widest">Aucune image ajoutée</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Area (Column Span 4) */}
          <div className="lg:col-span-4 space-y-12">
            
            {/* Quick Stats Overview */}
            <div className="bg-fixli-navy rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl -mr-16 -mt-16 rounded-full"></div>
               <h3 className="text-xs font-black uppercase tracking-[0.3em] mb-10 opacity-60">Performance Directe</h3>
               <div className="space-y-10">
                  <div className="flex items-center justify-between">
                     <span className="text-[10px] font-black uppercase tracking-widest text-white/50">{lang === 'ar' ? 'التقييم' : 'NOTE'}</span>
                     <span className="text-2xl font-black text-fixli-orange">★ {artisan.avgRating}</span>
                  </div>
                  <div className="flex items-center justify-between">
                     <span className="text-[10px] font-black uppercase tracking-widest text-white/50">{lang === 'ar' ? 'المراجعات' : 'AVIS'}</span>
                     <span className="text-2xl font-black">{artisan.reviewCount}</span>
                  </div>
                  <div className="h-px bg-white/10"></div>
                  <div className="space-y-4">
                     <button onClick={onBack} className="w-full py-5 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.25em] hover:bg-white hover:text-fixli-navy transition-all flex items-center justify-center gap-4 group">
                       <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                       <span>{lang === 'ar' ? 'معاينة الملف العام' : 'Profil Public'}</span>
                     </button>
                     <button className="w-full py-5 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.25em] hover:bg-indigo-500 hover:text-white hover:border-indigo-500 transition-all flex items-center justify-center gap-4 group">
                       <svg className="w-4 h-4 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                       <span>Partager</span>
                     </button>
                     <button onClick={() => api.logout()} className="w-full py-5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-[0.25em] hover:bg-red-500 hover:text-white transition-all">
                       {lang === 'ar' ? 'خروج' : 'DÉCONNEXION'}
                     </button>
                  </div>
               </div>
            </div>

            {/* Recent Feedback Feed */}
            <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-10 px-2">
                <h3 className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400">{lang === 'ar' ? 'آخر التقييمات' : 'Témoignages'}</h3>
                <span className="w-2 h-2 rounded-full bg-fixli-orange animate-pulse"></span>
              </div>
              <div className="space-y-8">
                {[
                  { name: "Sami R.", date: "2j", text: "Travail impeccable, je recommande.", stars: 5 },
                  { name: "Fatima E.", date: "1w", text: "Trés ponctuel et sérieux.", stars: 5 }
                ].map((rev, i) => (
                  <div key={i} className="p-8 bg-slate-50/50 rounded-[2rem] border border-slate-100 group hover:bg-white hover:shadow-lg transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-black text-fixli-navy">{rev.name}</span>
                      <div className="flex gap-0.5">
                        {[...Array(rev.stars)].map((_, j) => <span key={j} className="text-fixli-orange text-[10px]">★</span>)}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 font-bold line-clamp-2 leading-relaxed italic">"{rev.text}"</p>
                    <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
                      <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{rev.date} ago</span>
                      <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Détails</span>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-10 py-5 rounded-2xl border-2 border-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:border-fixli-orange hover:text-fixli-orange transition-all">
                Voir tous les avis
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
