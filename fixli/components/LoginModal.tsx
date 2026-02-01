
import React, { useState } from 'react';
import { Language, translations } from '../i18n';
import { api } from '../services/api';
import { Artisan } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onLoginSuccess: (artisan: Artisan) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, lang, onLoginSuccess }) => {
  const t = translations[lang];
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    try {
      const artisan = await api.login(phone, password);
      if (artisan) {
        onLoginSuccess(artisan);
        onClose();
      } else {
        setError(true);
      }
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[70] flex items-center justify-center bg-fixli-navy/80 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8 bg-fixli-navy text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-2xl rounded-full pointer-events-none"></div>
          <div className="relative z-10">
            <h2 className="text-2xl font-black mb-2">{t.loginTitle}</h2>
            <p className="text-white/60 text-xs font-medium">{t.loginSub}</p>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="absolute top-6 right-6 z-30 p-2 hover:bg-white/10 rounded-xl transition-all active:scale-90"
            aria-label="Close"
          >
            <svg className="w-5 h-5 text-white/50 hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <label className="block text-[10px] font-black text-fixli-navy uppercase tracking-widest mb-2">{t.loginPhoneLabel}</label>
            <input 
              required
              type="text" 
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className={`w-full bg-slate-50 border ${error ? 'border-red-500' : 'border-slate-200'} rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-fixli-orange transition-all`}
              placeholder={lang === 'ar' ? 'رقم الهاتف' : 'Numéro de téléphone'}
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-fixli-navy uppercase tracking-widest mb-2">{t.passwordLabel}</label>
            <input 
              required
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className={`w-full bg-slate-50 border ${error ? 'border-red-500' : 'border-slate-200'} rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-fixli-orange transition-all`}
              placeholder="********"
            />
            {error && <p className="text-red-500 text-[10px] font-bold mt-2 uppercase tracking-wide">Identifiants incorrects</p>}
          </div>
          <div className="flex flex-col gap-3">
            <button 
              disabled={loading}
              className="w-full bg-fixli-orange text-white font-black py-4 rounded-2xl shadow-xl active:scale-95 transition-all text-xs uppercase tracking-widest"
            >
              {loading ? '...' : t.loginBtn}
            </button>
            <button type="button" onClick={onClose} className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] hover:text-fixli-navy transition-colors">
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
