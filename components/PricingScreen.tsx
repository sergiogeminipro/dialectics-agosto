import React from 'react';
import { Check, Sparkles, Brain, BookOpen, Globe, Zap, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { createCheckoutSession, PRICE_IDS } from '../services/StripeService';

const PricingScreen: React.FC = () => {
  const { user, logout } = useAuth();

  const handleSubscribe = (tier: 'basic' | 'premium') => {
    if (!user) return;
    const priceId = tier === 'basic' ? PRICE_IDS.BASIC : PRICE_IDS.PREMIUM;
    createCheckoutSession(priceId, user.uid);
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

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          
          {/* Plan Estándar */}
          <div className="group relative bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-[2.5rem] p-8 transition-all duration-500 hover:border-slate-700 hover:translate-y-[-8px]">
            <div className="space-y-6">
              <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 transition-colors group-hover:text-white group-hover:bg-indigo-600/20">
                <BookOpen size={28} />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-1">Plan Estándar</h3>
                <p className="text-slate-400 text-sm">Perfecto para empezar con bases sólidas.</p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black">4.90€</span>
                <span className="text-slate-500 font-medium">/mes</span>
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
          <div className="group relative bg-indigo-600/5 backdrop-blur-xl border-2 border-indigo-500/50 rounded-[2.5rem] p-8 transition-all duration-500 hover:border-indigo-500 hover:translate-y-[-8px] shadow-2xl shadow-indigo-500/10">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full shadow-lg">
              Recomendado
            </div>
            
            <div className="space-y-6">
              <div className="w-14 h-14 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                <Brain size={28} />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-1">Plan Premium AI</h3>
                <p className="text-indigo-300/70 text-sm">La experiencia definitiva con inteligencia artificial.</p>
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black">9.90€</span>
                  <span className="text-slate-500 font-medium">/mes</span>
                </div>
                <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-1">
                  7 días de prueba gratuita
                </p>
              </div>
              
              <div className="space-y-4 py-4 border-t border-white/5">
                <FeatureItem text="Todo lo del Plan Estándar" />
                <FeatureItem text="Acceso ilimitado al Tutor IA" highlight />
                <FeatureItem text="Generación de historias personalizadas" highlight />
                <FeatureItem text="Corrección gramatical en tiempo real" highlight />
                <FeatureItem text="Práctica de escucha adaptativa" highlight />
              </div>

              <button 
                onClick={() => handleSubscribe('premium')}
                className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold text-lg transition-all hover:bg-indigo-500 shadow-xl shadow-indigo-600/20 active:scale-[0.98] flex flex-col items-center justify-center leading-tight"
              >
                <span className="flex items-center gap-2">Empezar Prueba Gratis <ArrowRight size={18} /></span>
                <span className="text-[10px] opacity-70 font-medium mt-1">7 días gratis, luego 9.90€/mes</span>
              </button>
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
