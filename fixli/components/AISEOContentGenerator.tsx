
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Language, translations } from '../i18n';

interface AISEOContentGeneratorProps {
  lang: Language;
  pageSlug: 'terms' | 'privacy' | 'help' | 'contact';
}

interface SEOData {
  title: string;
  description: string;
  schema: object;
}

export const AISEOContentGenerator: React.FC<AISEOContentGeneratorProps> = ({ lang, pageSlug }) => {
  const [keywords, setKeywords] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SEOData | null>(null);
  const t = translations[lang];
  const pageContent = t.pages[pageSlug];

  const generateSEO = async () => {
    if (!keywords.trim()) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Act as a World-Class SEO Expert and Schema Engineer. 
        Optimize metadata for the '${pageSlug}' page of Fixli, a Moroccan Home Service Platform.
        
        CONTEXT:
        - Current Page: ${pageContent.title}
        - Description Snippet: ${pageContent.content.substring(0, 200)}...
        - User Keywords: ${keywords}
        - Target Language: ${lang === 'ar' ? 'Arabic' : 'French'}
        
        REQUIREMENTS:
        1. Title: Max 60 chars, include "Fixli" and key keywords.
        2. Description: Max 160 chars, compelling call-to-action.
        3. Schema: Valid JSON-LD for ${pageSlug === 'help' ? 'FAQPage' : pageSlug === 'contact' ? 'ContactPage' : 'WebPage'}.
        
        OUTPUT FORMAT: Return ONLY a JSON object:
        {
          "title": "...",
          "description": "...",
          "schema": { ... }
        }
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text || '{}');
      setResult(parsed as SEOData);
    } catch (err) {
      console.error("SEO Gen failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="bg-slate-50/50 rounded-[3rem] p-8 border border-slate-100 shadow-inner">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-fixli-navy rounded-2xl flex items-center justify-center text-xl shadow-lg shadow-fixli-navy/20">
          🔍
        </div>
        <div>
          <h4 className="text-sm font-black text-fixli-navy uppercase tracking-widest">SEO Engine: {pageContent.title}</h4>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Générateur de métadonnées neural</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="relative group">
          <textarea
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="Entrez vos mots-clés stratégiques (ex: plomberie Casablanca, prix, confiance...)"
            className="w-full bg-white border border-slate-200 rounded-[2rem] p-6 text-sm font-bold text-fixli-navy outline-none focus:ring-4 focus:ring-fixli-orange/10 focus:border-fixli-orange transition-all min-h-[120px] resize-none"
          />
          <button
            onClick={generateSEO}
            disabled={loading || !keywords.trim()}
            className="absolute bottom-4 right-4 bg-fixli-navy text-white px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-fixli-orange transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? 'CALCUL EN COURS...' : 'OPTIMISER MAINTENANT'}
          </button>
        </div>

        {result && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">SEO Meta Title</label>
                   <button onClick={() => copyToClipboard(result.title)} className="text-[9px] font-black text-fixli-orange uppercase tracking-widest hover:underline">Copy</button>
                </div>
                <p className="text-sm font-black text-fixli-navy">{result.title}</p>
              </div>
              <div className="h-px bg-slate-50"></div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Meta Description</label>
                   <button onClick={() => copyToClipboard(result.description)} className="text-[9px] font-black text-fixli-orange uppercase tracking-widest hover:underline">Copy</button>
                </div>
                <p className="text-xs font-semibold text-slate-600 leading-relaxed">{result.description}</p>
              </div>
            </div>

            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-indigo-300 relative overflow-hidden group">
               <div className="absolute top-4 right-4 flex items-center gap-4">
                  <span className="text-[9px] font-black uppercase tracking-widest opacity-40">JSON-LD SCHEMA</span>
                  <button onClick={() => copyToClipboard(JSON.stringify(result.schema, null, 2))} className="text-[9px] font-black text-white uppercase tracking-widest hover:text-fixli-orange transition-colors">Copy Markup</button>
               </div>
               <pre className="text-[10px] font-mono whitespace-pre-wrap max-h-[160px] overflow-y-auto custom-scrollbar mt-6 opacity-80 group-hover:opacity-100 transition-opacity">
                 {JSON.stringify(result.schema, null, 2)}
               </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
