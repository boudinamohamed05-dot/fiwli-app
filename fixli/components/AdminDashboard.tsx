
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Artisan, VerificationStatus, Review, PlatformAnalytics, SubscriptionPlan, ModerationLog, ReviewStatus } from '../types';
import { api } from '../services/api';
import { Language, translations } from '../i18n';
import { Logo } from './Logo';

interface AdminDashboardProps {
  lang: Language;
  onBack: () => void;
}

type AdminTab = 'overview' | 'artisans' | 'monetization' | 'moderation' | 'media' | 'analytics';
type SortField = 'fullName' | 'createdAt' | 'avgRating';
type SortOrder = 'asc' | 'desc';

interface ChatMessage {
  role: 'user' | 'bot';
  text: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ lang, onBack }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mediaSeoTitle, setMediaSeoTitle] = useState('Fixli Platform Hub - Command Center');
  
  // Intelligence State
  const [isGeneratingAudit, setIsGeneratingAudit] = useState(false);
  const [platformAudit, setPlatformAudit] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | 'all'>('all');
  const [planFilter, setPlanFilter] = useState<SubscriptionPlan | 'all'>('all');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [artData, revData, anaData] = await Promise.all([
        api.adminGetAllArtisans(),
        api.adminGetAllReviews(),
        api.getPlatformAnalytics()
      ]);
      setArtisans(artData);
      setReviews(revData);
      setAnalytics(anaData);
      
      if (activeTab === 'overview' && !aiInsight) {
        getAiBrief(anaData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getAiBrief = async (data: PlatformAnalytics) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Act as the Fixli Platform Strategist. 
      Analyze: Revenue ${data.monetization.monthlyRevenue} DH, Conv: ${data.monetization.conversionRate}%. 
      Provide a 1-sentence executive summary of the platform health in ${lang === 'ar' ? 'Arabic' : 'French'}.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setAiInsight(response.text);
    } catch (e) {
      setAiInsight("Croissance stable. Focus sur la conversion Elite.");
    }
  };

  const generateNeuralAudit = async () => {
    setIsGeneratingAudit(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Conduct a deep neural audit of the Fixli Platform.
      Metrics: ${JSON.stringify(analytics)}
      Artisan Count: ${artisans.length}
      Review Count: ${reviews.length}
      Target: Strategic SWOT analysis and 3 immediate growth actions.
      Language: ${lang === 'ar' ? 'Arabic' : 'French'}.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt
      });
      setPlatformAudit(response.text);
    } catch (e) {
      setPlatformAudit("Failed to generate neural audit. Core systems busy.");
    } finally {
      setIsGeneratingAudit(false);
    }
  };

  const handleUpdateReviewStatus = async (id: string, status: ReviewStatus) => {
    await api.adminUpdateReviewStatus(id, status);
    loadData();
  };

  const handleSetPlan = async (id: string, plan: SubscriptionPlan) => {
    await api.adminSetPlan(id, plan);
    loadData();
  };

  const getStatusBadge = (status: VerificationStatus) => {
    const styles = {
      verified: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      rejected: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
      unverified: 'bg-slate-500/10 text-slate-500 border-slate-500/20'
    };
    return <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${styles[status]}`}>{status}</span>;
  };

  const getPlanBadge = (plan: SubscriptionPlan) => {
    const styles = {
      elite: 'bg-fixli-orange text-white',
      pro: 'bg-fixli-navy border border-fixli-orange/30 text-white',
      free: 'bg-slate-100 text-slate-400'
    };
    return <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${styles[plan]}`}>{plan}</span>;
  };

  const filteredArtisans = artisans.filter(a => {
    const matchesSearch = a.fullName.toLowerCase().includes(search.toLowerCase()) || a.phone.includes(search);
    const matchesStatus = statusFilter === 'all' || a.verificationStatus === statusFilter;
    const matchesPlan = planFilter === 'all' || a.subscriptionPlan === planFilter;
    return matchesSearch && matchesStatus && matchesPlan;
  });

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex font-sans text-fixli-navy" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Sidebar Command Center */}
      <aside className={`bg-fixli-navy text-white transition-all duration-500 flex flex-col z-[100] ${sidebarCollapsed ? 'w-24' : 'w-72'} shrink-0 shadow-2xl overflow-hidden`}>
        <div className="p-8 flex items-center justify-between">
           {!sidebarCollapsed && <Logo theme="light" size="sm" />}
           <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
              {sidebarCollapsed ? '➡️' : '⬅️'}
           </button>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {[
            { id: 'overview', label: 'Command', icon: '📡' },
            { id: 'artisans', label: 'Engineers', icon: '🔧' },
            { id: 'monetization', label: 'Treasury', icon: '💎' },
            { id: 'moderation', label: 'Security', icon: '🛡️' },
            { id: 'analytics', label: 'Intelligence', icon: '🧠' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === tab.id ? 'bg-fixli-orange text-white shadow-lg' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            >
              <span className="text-xl">{tab.icon}</span>
              {!sidebarCollapsed && <span className="text-[11px] font-black uppercase tracking-widest">{tab.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5">
           <button onClick={onBack} className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-rose-400 hover:bg-rose-500/10 transition-all">
             <span className="text-xl">🏠</span>
             {!sidebarCollapsed && <span className="text-[11px] font-black uppercase tracking-widest">Exit Console</span>}
           </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Hub */}
        <header className="h-24 bg-white border-b border-slate-100 flex items-center justify-between px-10 shrink-0">
          <div>
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-3">
              <span className="text-fixli-orange">FIXLI</span> 
              <span className="text-slate-300">/</span>
              <span className="capitalize">{activeTab}</span>
            </h1>
          </div>
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-3 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Sync Active</span>
             </div>
          </div>
        </header>

        {/* Dashboard Scroll Area */}
        <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
          
          {activeTab === 'overview' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
               {/* Summary Cards */}
               <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {[
                    { label: 'Revenue Pool', val: `${analytics?.monetization.monthlyRevenue || 0} DH`, sub: '+12.4% vs L.M', icon: '💰' },
                    { label: 'Nodes Active', val: artisans.length, sub: 'Artisans Global', icon: '🌎' },
                    { label: 'Trust Velocity', val: `${analytics?.monetization.conversionRate}%`, sub: 'Market Efficiency', icon: '📈' },
                    { label: 'Critical Ops', val: artisans.filter(a => a.verificationStatus === 'pending').length, sub: 'Pending Verif', icon: '⚡' }
                  ].map((s, i) => (
                    <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                       <div className="flex justify-between items-start mb-6">
                          <span className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-lg">{s.icon}</span>
                          <span className="text-[9px] font-black text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg">{s.sub}</span>
                       </div>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{s.label}</p>
                       <p className="text-3xl font-black tracking-tighter text-fixli-navy group-hover:text-fixli-orange transition-colors">{s.val}</p>
                    </div>
                  ))}
               </div>

               {/* Neural Insight Bar */}
               <div className="bg-fixli-navy p-10 rounded-[3rem] text-white relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-fixli-orange/10 blur-[80px] rounded-full"></div>
                  <div className="relative z-10 flex items-center gap-8">
                     <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-3xl animate-pulse">🧠</div>
                     <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-fixli-orange mb-2">Neural Strategy Brief</p>
                        <p className="text-xl font-medium italic opacity-90">{aiInsight || 'Aggregating platform intelligence...'}</p>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {activeTab === 'artisans' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-4">
               {/* Advanced Filters */}
               <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 flex flex-wrap gap-4 items-center">
                  <div className="flex-1 min-w-[300px] bg-slate-50 border border-slate-100 px-6 py-4 rounded-2xl flex items-center gap-4">
                     <span className="text-slate-400">🔍</span>
                     <input 
                      type="text" 
                      placeholder="Search ID, Name or Phone..."
                      className="bg-transparent border-none outline-none flex-1 text-sm font-bold text-fixli-navy"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                     />
                  </div>
                  <select 
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as any)}
                    className="bg-slate-50 border border-slate-100 px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest outline-none cursor-pointer"
                  >
                     <option value="all">All Status</option>
                     <option value="verified">Verified</option>
                     <option value="pending">Pending</option>
                     <option value="rejected">Rejected</option>
                  </select>
               </div>

               {/* Artisan Matrix */}
               <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100">
                      <tr>
                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Node / Provider</th>
                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Subscription</th>
                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Trust State</th>
                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Performance</th>
                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Overrides</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {filteredArtisans.map(a => (
                        <tr key={a.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                               <img src={a.imageUrl} className="w-12 h-12 rounded-xl object-cover border border-slate-100" />
                               <div>
                                  <p className="font-black text-sm">{a.fullName}</p>
                                  <p className="text-[10px] font-bold text-slate-400">{a.phone}</p>
                               </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                             <div className="flex flex-col gap-2">
                                {getPlanBadge(a.subscriptionPlan || 'free')}
                                <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">Since {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : 'Legacy'}</p>
                             </div>
                          </td>
                          <td className="px-8 py-6">{getStatusBadge(a.verificationStatus)}</td>
                          <td className="px-8 py-6">
                             <div className="flex items-center gap-2">
                                <span className="text-fixli-orange font-black">★ {a.avgRating}</span>
                                <span className="text-slate-300">/</span>
                                <span className="text-[10px] font-bold text-slate-400">{a.reviewCount} reviews</span>
                             </div>
                          </td>
                          <td className="px-8 py-6 text-right">
                             <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleSetPlan(a.id, 'elite')} className="p-2 bg-fixli-orange/10 text-fixli-orange rounded-lg hover:bg-fixli-orange hover:text-white transition-colors">💎</button>
                                <button className="p-2 bg-slate-100 text-slate-400 rounded-lg hover:bg-fixli-navy hover:text-white transition-colors">✏️</button>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </div>
          )}

          {activeTab === 'monetization' && analytics && (
             <div className="space-y-10 animate-in slide-in-from-bottom-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   {[
                     { label: 'Elite Tier', count: analytics.monetization.planDistribution.elite, rev: analytics.monetization.revenuePerPlan.elite, color: 'border-fixli-orange' },
                     { label: 'Pro Tier', count: analytics.monetization.planDistribution.pro, rev: analytics.monetization.revenuePerPlan.pro, color: 'border-indigo-500' },
                     { label: 'Free Tier', count: analytics.monetization.planDistribution.free, rev: 0, color: 'border-slate-200' }
                   ].map((p, i) => (
                     <div key={i} className={`bg-white p-10 rounded-[3rem] border-l-8 ${p.color} shadow-sm space-y-4`}>
                        <h4 className="text-[12px] font-black uppercase tracking-widest text-slate-400">{p.label}</h4>
                        <div className="flex items-baseline gap-2">
                           <span className="text-4xl font-black tracking-tight text-fixli-navy">{p.count}</span>
                           <span className="text-xs font-bold text-slate-300">Active Licenses</span>
                        </div>
                        <p className="text-2xl font-black text-fixli-orange">{p.rev} DH <span className="text-[10px] font-black uppercase tracking-widest opacity-40">M.R.R</span></p>
                     </div>
                   ))}
                </div>

                <div className="bg-white p-10 rounded-[4rem] border border-slate-100">
                   <h3 className="text-lg font-black mb-10 flex items-center gap-3">
                      <span className="w-2 h-8 bg-fixli-orange rounded-full"></span>
                      Revenue Yield by Region
                   </h3>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                      {analytics.regions.map((r, i) => (
                        <div key={i} className="space-y-2">
                           <div className="flex justify-between items-center">
                              <span className="text-sm font-black text-slate-600">{r.cityName}</span>
                              <span className="text-[10px] font-black px-2 py-0.5 bg-slate-100 rounded text-slate-400 uppercase tracking-widest">{r.demandLevel}</span>
                           </div>
                           <div className="h-3 bg-slate-50 rounded-full overflow-hidden">
                              <div className="h-full bg-fixli-navy rounded-full" style={{ width: `${(r.artisanCount / 400) * 100}%` }}></div>
                           </div>
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{r.artisanCount} Providers</p>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          )}

          {activeTab === 'moderation' && (
             <div className="space-y-10 animate-in slide-in-from-bottom-4">
                <div className="bg-white rounded-[3.5rem] border border-slate-100 overflow-hidden">
                   <div className="p-10 border-b border-slate-50 flex items-center justify-between">
                      <h3 className="text-xl font-black tracking-tight">Trust & Review Queue</h3>
                      <span className="bg-rose-50 text-rose-500 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">
                         {reviews.filter(r => r.status === 'flagged').length} Critical Flags
                      </span>
                   </div>
                   <div className="divide-y divide-slate-50">
                      {reviews.slice(0, 10).map((r, i) => (
                        <div key={i} className="p-8 hover:bg-slate-50 transition-colors flex flex-col md:flex-row gap-8 items-start">
                           <div className="flex-1 space-y-3">
                              <div className="flex items-center gap-3">
                                 <span className="font-black text-sm">{r.authorName}</span>
                                 <span className="text-slate-300">→</span>
                                 <span className="font-bold text-xs text-indigo-600">to {r.artisanName}</span>
                              </div>
                              <p className="text-sm font-medium text-slate-600 leading-relaxed italic">"{r.comment}"</p>
                              <div className="flex items-center gap-4">
                                 <div className="flex text-fixli-orange text-[10px]">{'★'.repeat(r.rating)}</div>
                                 <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{r.createdAt}</span>
                                 {r.status === 'flagged' && <span className="bg-rose-500 text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest">Flagged by System</span>}
                              </div>
                           </div>
                           <div className="flex gap-2 shrink-0">
                              <button onClick={() => handleUpdateReviewStatus(r.id, 'published')} className="px-6 py-3 bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 active:scale-95">Approve</button>
                              <button onClick={() => handleUpdateReviewStatus(r.id, 'hidden')} className="px-6 py-3 bg-slate-100 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all active:scale-95">Hide</button>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          )}

          {activeTab === 'analytics' && (
             <div className="space-y-12 animate-in slide-in-from-bottom-4">
                <div className="bg-fixli-navy p-14 rounded-[4rem] text-white shadow-3xl overflow-hidden relative">
                   <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-fixli-orange/10 blur-[120px] rounded-full -mr-64 -mt-64"></div>
                   <div className="relative z-10 space-y-12">
                      <div className="flex items-center justify-between">
                         <div className="space-y-2">
                            <h2 className="text-3xl font-black tracking-tighter">Neural Platform Auditor</h2>
                            <p className="text-fixli-orange text-xs font-black uppercase tracking-[0.4em]">Proprietary Data Synthesis</p>
                         </div>
                         <button 
                            onClick={generateNeuralAudit}
                            disabled={isGeneratingAudit}
                            className="bg-white text-fixli-navy px-10 py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-fixli-orange hover:text-white transition-all disabled:opacity-50 active:scale-95"
                         >
                            {isGeneratingAudit ? 'Calculating System Nodes...' : 'Generate Strategic Audit'}
                         </button>
                      </div>

                      {platformAudit ? (
                         <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] text-lg font-medium leading-relaxed italic text-white/90 prose-invert whitespace-pre-wrap animate-in fade-in duration-1000">
                            {platformAudit}
                         </div>
                      ) : (
                         <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-[3rem]">
                            <span className="text-4xl mb-4">🚀</span>
                            <p className="text-white/30 font-black uppercase tracking-[0.3em] text-[10px]">Initiate Neural Sequence for Strategic Insights</p>
                         </div>
                      )}
                   </div>
                </div>
             </div>
          )}

        </div>
      </main>
    </div>
  );
};
