import React, { useState } from 'react';
import { Check, Sparkles, Brain, BookOpen, Globe, Zap, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { createCheckoutSession, PRICE_IDS } from '../services/StripeService';

const PricingScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    if (promoCode.trim().toUpperCase() === 'CORGUI26') {
      setPromoApplied(true);
    } else {
      setPromoError('Código inválido. Intenta de nuevo.');
      setPromoApplied(false);
    }
  };

  const handleSubscribe = (tier: 'basic' | 'premium') => {
    if (!user) return;
    const priceId = tier === 'basic' ? PRICE_IDS.BASIC : PRICE_IDS.PREMIUM;
    // Pass promoApplied as trial flag for premium subscription
    createCheckoutSession(priceId, user.uid, user.email || undefined, tier === 'premium' ? promoApplied : false);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white selection:bg-indigo-500/30">
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] -right-[10%] w-[30%] h-[30%] bg-purple-600/10 blur-[100px] rounded-full" />
        <div className="absolute -bottom-[10%] left-[20%] w-[50%] h-[40%] bg-blue-600/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20">
        {/* Corgi Waving Header Decoration */}
        <div className="flex justify-center mb-6 select-none pointer-events-none relative">
          <div className="absolute inset-0 bg-indigo-500/15 blur-2xl rounded-full w-24 h-24 mx-auto" />
          <img 
            src="/corgi_assets/poses_cuerpo_completo/corgi_tutor_bienvenida_varita_corona_gafas_lazo_verde.png" 
            alt="Waving Corgi" 
            className="w-24 h-24 object-contain drop-shadow-[0_4px_12px_rgba(245,158,11,0.3)] animate-float relative z-10" 
          />
        </div>

        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest animate-fade-in">
            <Sparkles size={14} />
            Evoluciona tu aprendizaje
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-tight">
            Desbloquea el poder de <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              Dialectics Idiomas
            </span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto font-medium">
            Elige el plan que mejor se adapte a tu ritmo y domina cualquier idioma con la tecnología más avanzada.
          </p>
        </div>

        {/* Promo Code Input */}
        <div className="max-w-md mx-auto mb-12 bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 text-center animate-in fade-in duration-300">
          <h3 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-3">¿Tienes un código de promoción o acceso?</h3>
          <form onSubmit={handleApplyPromo} className="flex gap-2">
            <input
              type="text"
              placeholder="Ej: CORGUI26"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-2xl px-4 py-3 text-sm text-white font-bold placeholder:text-slate-600 outline-none uppercase transition-colors"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold text-sm rounded-2xl transition-all"
            >
              Aplicar
            </button>
          </form>
          {promoApplied && (
            <div className="mt-3 text-emerald-400 text-xs font-bold flex items-center justify-center gap-1.5 animate-bounce">
              <span>🎉</span> ¡Código promocional CORGUI26 activado! 7 días de prueba gratis desbloqueados.
            </div>
          )}
          {promoError && (
            <div className="mt-3 text-rose-400 text-xs font-bold">
              ⚠️ {promoError}
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          
          {/* Plan Estándar */}
          <div className="group relative bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-[2.5rem] p-8 transition-all duration-500 hover:border-slate-700 hover:translate-y-[-8px] overflow-hidden">
            {/* Watermark Corgi */}
            <img 
              src="/corgi_assets/poses_cuerpo_completo/corgi_pensando_pregunta_corona_gafas_lazo_verde.png" 
              alt="" 
              className="w-32 h-32 absolute -right-4 -bottom-4 opacity-10 select-none pointer-events-none transition-all duration-500 group-hover:scale-110 group-hover:opacity-20 z-0" 
            />

            <div className="space-y-6 relative z-10">
              <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 transition-colors group-hover:text-white group-hover:bg-indigo-600/20">
                <BookOpen size={28} />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-1">Plan Estándar</h3>
                <p className="text-slate-400 text-sm">Perfecto para empezar con bases sólidas.</p>
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white">5.10€</span>
                  <span className="text-slate-500 line-through text-lg font-bold">6.90€</span>
                  <span className="text-slate-500 font-medium text-sm">/mes</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-black uppercase tracking-wider mt-1">
                  ¡Suscripción Promocional!
                </span>
              </div>
              
              <div className="space-y-4 py-4 border-t border-slate-800">
                <FeatureItem text="Módulos de aprendizaje ilimitados" />
                <FeatureItem text="Sistema de Repetición Espaciada (SRS)" />
                <FeatureItem text="Lector de historias nativo" />
                <FeatureItem text="Sincronización en la nube" />
                <FeatureItem text="Sin IA Tutor ni funciones generativas" disabled />
              </div>

              <button 
                onClick={() => handleSubscribe('basic')}
                className="w-full py-4 rounded-2xl bg-white text-black font-bold text-lg transition-all hover:bg-slate-200 active:scale-[0.98]"
              >
                Comenzar ahora
              </button>
            </div>
          </div>

          {/* Plan Premium */}
          <div className="group relative bg-indigo-600/5 backdrop-blur-xl border-2 border-indigo-500/50 rounded-[2.5rem] p-8 transition-all duration-500 hover:border-indigo-500 hover:translate-y-[-8px] shadow-2xl shadow-indigo-500/10 overflow-hidden">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full shadow-lg z-10">
              Recomendado
            </div>
            {/* Watermark Corgi */}
            <img 
              src="/corgi_assets/poses_cuerpo_completo/corgi_logro_trofeo_celebrando_corona_lazo_verde.png" 
              alt="" 
              className="w-36 h-36 absolute -right-6 -bottom-6 opacity-10 select-none pointer-events-none transition-all duration-500 group-hover:scale-110 group-hover:opacity-25 z-0" 
            />
            
            <div className="space-y-6 relative z-10">
              <div className="w-14 h-14 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                <Brain size={28} />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-1">Plan Premium AI</h3>
                <p className="text-indigo-300/70 text-sm">La experiencia definitiva con inteligencia artificial.</p>
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white">9.90€</span>
                  <span className="text-indigo-300/40 line-through text-lg font-bold">11.90€</span>
                  <span className="text-slate-500 font-medium text-sm">/mes</span>
                </div>
                <div className="flex gap-2 items-center mt-1">
                  {promoApplied ? (
                    <>
                      <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider animate-pulse">
                        7 días de prueba gratuita activada
                      </span>
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                        ¡PROMO!
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">
                        Acceso Premium IA inmediato
                      </span>
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                        ¡Promo!
                      </span>
                    </>
                  )}
                </div>
              </div>
              
              <div className="space-y-4 py-4 border-t border-white/5">
                <FeatureItem text="Todo lo del Plan Estándar" />
                <FeatureItem text="Acceso ilimitado al Tutor IA" highlight />
                <FeatureItem text="Generación de historias personalizadas" highlight />
                <FeatureItem text="Corrección gramatical en tiempo real" highlight />
                <FeatureItem text="Práctica de escucha adaptativa" highlight />
              </div>

              {promoApplied ? (
                <button 
                  onClick={() => handleSubscribe('premium')}
                  className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold text-lg transition-all hover:bg-indigo-500 shadow-xl shadow-indigo-600/20 active:scale-[0.98] flex flex-col items-center justify-center leading-tight animate-in zoom-in"
                >
                  <span className="flex items-center gap-2">Empezar Prueba Gratis <ArrowRight size={18} /></span>
                  <span className="text-[10px] opacity-70 font-medium mt-1">7 días gratis, luego 9.90€/mes</span>
                </button>
              ) : (
                <button 
                  onClick={() => handleSubscribe('premium')}
                  className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold text-lg transition-all hover:bg-indigo-500 shadow-xl shadow-indigo-600/20 active:scale-[0.98] flex flex-col items-center justify-center leading-tight"
                >
                  <span className="flex items-center gap-2">Suscribirse ahora <ArrowRight size={18} /></span>
                  <span className="text-[10px] opacity-70 font-medium mt-1">Acceso inmediato por solo 9.90€/mes</span>
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Footer info */}
        <div className="mt-16 text-center space-y-6">
          <p className="text-slate-500 text-sm font-medium">
            ¿Tienes dudas? <a href="#" className="text-indigo-400 hover:underline">Habla con soporte</a>
          </p>
          <button 
            onClick={logout}
            className="text-slate-600 hover:text-slate-400 text-xs font-bold uppercase tracking-widest transition-colors"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
};

const FeatureItem: React.FC<{ text: string; disabled?: boolean; highlight?: boolean }> = ({ text, disabled, highlight }) => (
  <div className={`flex items-start gap-3 ${disabled ? 'opacity-30' : 'opacity-100'}`}>
    <div className={`mt-0.5 rounded-full p-0.5 ${highlight ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
      <Check size={14} strokeWidth={3} />
    </div>
    <span className={`text-sm font-medium ${highlight ? 'text-indigo-200' : 'text-slate-300'}`}>
      {text}
    </span>
  </div>
);

export default PricingScreen;
