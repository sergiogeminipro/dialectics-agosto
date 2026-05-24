import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { GlobalViewState } from './types';
import ModuleSelector from './components/ModuleSelector';
import ModuleApp from './components/ModuleApp';
import AITutor from './components/AITutor';
import UserHub from './components/UserHub';
import AuthScreen from './components/AuthScreen';
import PricingScreen from './components/PricingScreen';
import AIStatusIndicator from './components/AIStatusIndicator';
import ErrorBoundary from './components/ErrorBoundary';
import IntroSplash from './components/IntroSplash';
import CorgiGuide from './components/CorgiGuide';
import VideoIntro from './components/VideoIntro';
import LogoIntro from './components/LogoIntro';

const AppContent: React.FC = () => {
  const { user, loading, subscription } = useAuth();
  const [showVideoIntro, setShowVideoIntro] = useState(() => {
    return !localStorage.getItem('hasSeenVideoIntro');
  });
  const [showLogoIntro, setShowLogoIntro] = useState(true);
  const [showIntro, setShowIntro] = useState(true);
  const [view, setView] = useState<GlobalViewState>('selector');
  const [currentModuleId, setCurrentModuleId] = useState<string | null>(null);

  const onSelectModule = (id: string) => {
    setCurrentModuleId(id);
    setView('module');
  };

  const onExit = () => {
    setCurrentModuleId(null);
    setView('selector');
  };

  // 1. Primera vez: Video del Proyecto Corgi (solo primera visita)
  if (showVideoIntro) {
    return <VideoIntro onFinish={() => setShowVideoIntro(false)} />;
  }

  // 2. Cada sesión: Video del Logo (siempre que inicia)
  if (showLogoIntro) {
    return <LogoIntro onFinish={() => setShowLogoIntro(false)} />;
  }

  // 3. Splash animado del Corgi
  if (showIntro) {
    return <IntroSplash onFinish={() => setShowIntro(false)} />;
  }

  // Loading spinner while Firebase checks auth
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center animate-pulse">
          <div className="w-24 h-24 rounded-[1.8rem] overflow-hidden mx-auto mb-4 shadow-xl border border-indigo-500/20 bg-indigo-50/50 flex items-center justify-center select-none shadow-inner">
            <img src="/corgi_head_avatar.png" alt="Dialectics Logo" className="w-full h-full object-cover" />
          </div>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Cargando...</p>
        </div>
      </div>
    );
  }

  // Not authenticated → show auth screen
  if (!user) {
    return <AuthScreen />;
  }

  // Authenticated but no active subscription → show pricing
  const isSubscriber = subscription && (subscription.status === 'active' || subscription.status === 'trialing' || subscription.tier !== 'none');
  
  if (!isSubscriber && user.uid !== 'guest-dev-user') {
    return <PricingScreen />;
  }

  // Authenticated & Paid → show main app
  const showNav = view === 'selector' || view === 'global_tutor' || view === 'user_hub';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className={showNav ? "pb-32" : ""}>
        {view === 'selector' && (
          <ModuleSelector
            onSelect={onSelectModule}
            onOpenTutor={() => setView('global_tutor')}
            onOpenUserHub={() => setView('user_hub')}
          />
        )}

        {view === 'module' && currentModuleId && (
          <ModuleApp moduleId={currentModuleId} onExit={onExit} />
        )}

        {view === 'global_tutor' && (
          <AITutor onBack={onExit} />
        )}

        {view === 'user_hub' && (
          <UserHub onBack={onExit} />
        )}
      </div>

      {showNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 px-6 pb-8 pt-4 bg-gradient-to-t from-slate-50 via-slate-50/95 to-transparent max-w-md mx-auto">
          <div className="bg-white/90 backdrop-blur-2xl border border-slate-100 rounded-full px-6 py-3 flex justify-between items-center shadow-2xl shadow-indigo-200/30">
            <button
              onClick={() => setView('selector')}
              className={`flex flex-col items-center gap-1 transition-colors ${
                view === 'selector' ? 'text-indigo-600' : 'text-slate-400'
              }`}
            >
              <span 
                className="material-symbols-outlined text-2xl" 
                style={{ fontVariationSettings: view === 'selector' ? "'FILL' 1" : "'FILL' 0" }}
              >
                home
              </span>
              <span className="text-[9px] font-bold uppercase tracking-tight">Inicio</span>
            </button>

            <button
              onClick={() => setView('global_tutor')}
              className={`flex flex-col items-center gap-1 transition-colors ${
                view === 'global_tutor' ? 'text-indigo-600' : 'text-slate-400'
              }`}
            >
              <span 
                className="material-symbols-outlined text-2xl" 
                style={{ fontVariationSettings: view === 'global_tutor' ? "'FILL' 1" : "'FILL' 0" }}
              >
                smart_toy
              </span>
              <span className="text-[9px] font-bold uppercase tracking-tight">Tutor</span>
            </button>

            <div className="relative -top-8">
              <button 
                onClick={() => {
                  if (currentModuleId) setView('module');
                  else setView('selector');
                }}
                className="size-16 bg-indigo-600 rounded-full flex items-center justify-center shadow-xl shadow-indigo-300 border-4 border-white text-white active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-3xl">school</span>
              </button>
            </div>

            <button
              onClick={() => {
                alert("El Ranking estará disponible en la próxima actualización de versión.");
              }}
              className="flex flex-col items-center gap-1 text-slate-400"
            >
              <span className="material-symbols-outlined text-2xl">leaderboard</span>
              <span className="text-[9px] font-bold uppercase tracking-tight">Ranking</span>
            </button>

            <button
              onClick={() => setView('user_hub')}
              className={`flex flex-col items-center gap-1 transition-colors ${
                view === 'user_hub' ? 'text-indigo-600' : 'text-slate-400'
              }`}
            >
              <span 
                className="material-symbols-outlined text-2xl" 
                style={{ fontVariationSettings: view === 'user_hub' ? "'FILL' 1" : "'FILL' 0" }}
              >
                person
              </span>
              <span className="text-[9px] font-bold uppercase tracking-tight">Perfil</span>
            </button>
          </div>
        </nav>
      )}

      {/* Floating Corgi Mascot Companion */}
      <CorgiGuide currentView={view} moduleId={currentModuleId} />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AIStatusIndicator />
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
