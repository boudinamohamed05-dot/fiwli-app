
import React, { useState, useMemo } from 'react';
import { Language, translations } from '../i18n';
import { api } from '../services/api';
import { Artisan } from '../types';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onRegisterSuccess: (artisan: Artisan) => void;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  password?: string;
  otp?: string;
  general?: string;
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({ isOpen, onClose, lang, onRegisterSuccess }) => {
  const t = translations[lang];
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'info' | 'verify'>('info');
  const [errors, setErrors] = useState<FormErrors>({});
  const [otp, setOtp] = useState(['', '', '', '']);
  const [showDemoOtp, setShowDemoOtp] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    password: ''
  });

  const passwordStrength = useMemo(() => {
    const pwd = formData.password;
    if (!pwd) return { score: 0, label: '', color: 'bg-slate-200' };
    
    let score = 0;
    if (pwd.length > 6) score++;
    if (pwd.length > 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { score: 1, label: lang === 'ar' ? 'ضعيف' : 'Faible', color: 'bg-red-500' };
    if (score <= 3) return { score: 2, label: lang === 'ar' ? 'متوسط' : 'Moyen', color: 'bg-fixli-orange' };
    return { score: 3, label: lang === 'ar' ? 'قوي' : 'Fort', color: 'bg-emerald-500' };
  }, [formData.password, lang]);

  const validateInfo = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (formData.fullName.trim().length < 3) {
      newErrors.fullName = lang === 'ar' ? 'الاسم قصير جداً (أقل من 3 أحرف)' : 'Nom trop court (min. 3 caractères)';
    }
    
    if (!/^\+?[0-9\s-]{8,20}$/.test(formData.phone)) {
      newErrors.phone = lang === 'ar' ? 'رقم هاتف غير صحيح' : 'Numéro de téléphone invalide';
    }

    if (formData.password.length < 6) {
      newErrors.password = lang === 'ar' ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Le mot de passe doit faire au moins 6 caractères';
    } else if (passwordStrength.score < 2) {
      newErrors.password = lang === 'ar' ? 'كلمة المرور ضعيفة جداً' : 'Mot de passe trop faible';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (!validateInfo()) return;
    
    setLoading(true);
    // Simulate checking if phone exists and sending SMS
    setTimeout(() => {
      setLoading(false);
      setStep('verify');
      setShowDemoOtp(true);
    }, 1200);
  };

  const handleOtpChange = (value: string, index: number) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const fullCode = otp.join('');
    
    if (fullCode !== '1234') {
      setErrors({ otp: t.wrongCode });
      return;
    }

    setLoading(true);
    try {
      const artisan = await api.registerArtisan({
        fullName: formData.fullName,
        phone: formData.phone,
        password: formData.password,
        city: 'Casablanca',
        serviceType: 'Plomberie',
        description: { ar: '', fr: '' }
      });
      onRegisterSuccess(artisan);
      onClose();
    } catch (err: any) {
      console.error("Registration error:", err);
      const msg = err.message || "";
      if (msg.includes('unique') || msg.includes('already exists') || msg.includes('23505')) {
        setStep('info');
        setErrors({ phone: lang === 'ar' ? 'رقم الهاتف هذا مسجل بالفعل' : 'Ce numéro de téléphone est déjà enregistré' });
      } else {
        setErrors({ general: lang === 'ar' ? 'فشل التسجيل. يرجى المحاولة لاحقاً' : 'Échec de l\'inscription. Veuillez réessayer plus tard' });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[60] flex items-center justify-center bg-fixli-navy/80 backdrop-blur-md p-4" 
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8 bg-fixli-orange text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl -mr-16 -mt-16 rounded-full pointer-events-none"></div>
          <div className="relative z-10">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/70 mb-2 block">Fixli Security</span>
            <h2 className="text-2xl font-black tracking-tight">{step === 'info' ? t.navBookNow : t.verifyTitle}</h2>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="absolute top-6 right-6 z-30 p-2 hover:bg-black/10 rounded-xl transition-all active:scale-90"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-8">
          {step === 'info' ? (
            <form onSubmit={handleInfoSubmit} className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
              {errors.general && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl animate-in shake duration-500">
                  <p className="text-red-600 text-[11px] font-black uppercase tracking-widest text-center">{errors.general}</p>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black text-fixli-navy uppercase tracking-widest mb-2.5">{t.nameLabel}</label>
                <input 
                  required
                  type="text" 
                  value={formData.fullName}
                  onChange={e => setFormData({...formData, fullName: e.target.value})}
                  className={`w-full bg-slate-50 border ${errors.fullName ? 'border-red-400 bg-red-50/30' : 'border-slate-200'} rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-fixli-orange transition-all`} 
                  placeholder="Ex: Ahmed Alaoui" 
                />
                {errors.fullName && <p className="mt-2 text-red-500 text-[10px] font-black uppercase tracking-wider">{errors.fullName}</p>}
              </div>
              
              <div>
                <label className="block text-[10px] font-black text-fixli-navy uppercase tracking-widest mb-2.5">{t.phoneLabel}</label>
                <input 
                  required
                  type="tel" 
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className={`w-full bg-slate-50 border ${errors.phone ? 'border-red-400 bg-red-50/30' : 'border-slate-200'} rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-fixli-orange transition-all`} 
                  placeholder="+212 ..." 
                />
                {errors.phone && <p className="mt-2 text-red-500 text-[10px] font-black uppercase tracking-wider">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-black text-fixli-navy uppercase tracking-widest mb-2.5">{t.passwordLabel}</label>
                <input 
                  required
                  type="password" 
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  className={`w-full bg-slate-50 border ${errors.password ? 'border-red-400 bg-red-50/30' : 'border-slate-200'} rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-fixli-orange transition-all`} 
                  placeholder="********" 
                />
                {errors.password && <p className="mt-2 text-red-500 text-[10px] font-black uppercase tracking-wider">{errors.password}</p>}
                
                <div className="mt-3 px-1">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{lang === 'ar' ? 'قوة الأمان' : 'Sécurité'}</span>
                    <span className={`text-[9px] font-black uppercase tracking-widest ${passwordStrength.label ? 'opacity-100' : 'opacity-0'}`} style={{ color: passwordStrength.color.replace('bg-', '') }}>{passwordStrength.label}</span>
                  </div>
                  <div className="flex gap-1.5 h-1.5">
                    {[1, 2, 3].map(i => (
                      <div key={i} className={`flex-1 rounded-full transition-all duration-500 ${passwordStrength.score >= i ? passwordStrength.color : 'bg-slate-100'}`}></div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button 
                  disabled={loading}
                  type="submit" 
                  className="w-full bg-fixli-navy text-white font-black py-5 rounded-2xl shadow-xl hover:bg-fixli-orange transition-all text-xs uppercase tracking-[0.2em] active:scale-95 disabled:opacity-50"
                >
                  {loading ? '...' : (lang === 'ar' ? 'متابعة' : 'Continuer')}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifySubmit} className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="text-center">
                <p className="text-slate-500 text-sm font-medium leading-relaxed">{t.verifySub}</p>
                <p className="text-fixli-navy font-black mt-1">{formData.phone}</p>
              </div>

              {showDemoOtp && (
                <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center gap-3 animate-bounce">
                  <span className="text-lg">📩</span>
                  <p className="text-indigo-600 text-[10px] font-black uppercase tracking-widest">
                    {lang === 'ar' ? 'رمز التفعيل: 1234' : 'Code Démo: 1234'}
                  </p>
                </div>
              )}

              <div className="flex justify-center gap-4" dir="ltr">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(e.target.value, i)}
                    className={`w-14 h-16 text-center text-2xl font-black bg-slate-50 border-2 ${errors.otp ? 'border-red-400 bg-red-50/20' : 'border-slate-100 focus:border-fixli-orange'} rounded-2xl outline-none transition-all`}
                  />
                ))}
              </div>
              
              {errors.otp && <p className="text-center text-red-500 text-[10px] font-black uppercase tracking-wider">{errors.otp}</p>}

              <div className="pt-4 space-y-4">
                <button 
                  disabled={loading}
                  type="submit" 
                  className="w-full bg-fixli-navy text-white font-black py-5 rounded-2xl shadow-xl hover:bg-fixli-orange transition-all text-xs uppercase tracking-[0.2em] active:scale-95 disabled:opacity-50"
                >
                  {loading ? '...' : t.verifyBtn}
                </button>
                <button 
                  type="button"
                  disabled={loading}
                  onClick={() => { setStep('info'); setOtp(['','','','']); setShowDemoOtp(false); setErrors({}); }}
                  className="w-full text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-fixli-navy transition-colors disabled:opacity-50"
                >
                  {lang === 'ar' ? 'تعديل الرقم' : 'Modifier le numéro'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
