import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { GlobalViewState } from './types';
import ModuleSelector from './components/ModuleSelector';
import ModuleApp from './components/ModuleApp';
import AITutor from './components/AITutor';
import UserHub from './components/UserHub';
import AuthScreen from './components/AuthScreen';
import LandingPage from './components/LandingPage';
import PricingScreen from './components/PricingScreen';
import ErrorBoundary from './components/ErrorBoundary';
import IntroSplash from './components/IntroSplash';
import CorgiGuide from './components/CorgiGuide';
import VideoIntro from './components/VideoIntro';
import LogoIntro from './components/LogoIntro';
import MultiplayerLobby from './components/MultiplayerLobby';
import VoiceChat from './components/VoiceChat';
import OnboardingFlow from './components/OnboardingFlow';
import { listenToRoom, RoomState, updateRoomState } from './services/roomService';
import { Peer } from 'peerjs';
import { saveUserStats, saveGlobalSettings } from './services/firestoreService';

const AppContent: React.FC = () => {
  const { user, loading, subscription } = useAuth();
  const isPremium = subscription?.tier === 'premium' || user?.uid === 'guest-dev-user';
  const [showVideoIntro, setShowVideoIntro] = useState(() => {
    return !localStorage.getItem('hasSeenVideoIntro');
  });
  const [showLogoIntro, setShowLogoIntro] = useState(true);
  const [showIntro, setShowIntro] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return !localStorage.getItem('onboardingComplete');
  });
  const [view, setView] = useState<GlobalViewState | 'multiplayer'>('selector');
  const [currentModuleId, setCurrentModuleId] = useState<string | null>(null);
  const [subView, setSubView] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [showAuthScreen, setShowAuthScreen] = useState(false);

  // Study Timer state
  const [studySeconds, setStudySeconds] = useState(0);

  React.useEffect(() => {
    if (!user) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const savedDate = localStorage.getItem('study_timer_date');
    let secs = 0;

    if (savedDate === todayStr) {
      secs = Number(localStorage.getItem('study_timer_seconds') || '0');
    } else {
      localStorage.setItem('study_timer_date', todayStr);
      localStorage.setItem('study_timer_seconds', '0');
    }
    setStudySeconds(secs);

    const interval = setInterval(() => {
      const todayStr = new Date().toISOString().split('T')[0];
      const savedDate = localStorage.getItem('study_timer_date');
      let currentSeconds = 0;
      if (savedDate === todayStr) {
        currentSeconds = Number(localStorage.getItem('study_timer_seconds') || '0');
      } else {
        localStorage.setItem('study_timer_date', todayStr);
      }
      
      const next = currentSeconds + 1;
      localStorage.setItem('study_timer_seconds', String(next));
      setStudySeconds(next);
      window.dispatchEvent(new CustomEvent('study-time-tick', { detail: { seconds: next } }));
    }, 1000);

    return () => clearInterval(interval);
  }, [user]);

  // Multiplayer State
  const [room, setRoom] = useState<RoomState | null>(null);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [peer, setPeer] = useState<Peer | null>(null);
  const [hostMicStream, setHostMicStream] = useState<MediaStream | null>(null);

  // Manage Firebase Room Subscription
  React.useEffect(() => {
    if (activeRoomId) {
      const unsub = listenToRoom(activeRoomId, (state) => {
        if (state) {
          setRoom(state);
        } else {
          // Room was closed/deleted
          setRoom(null);
          setActiveRoomId(null);
          if (!isHost) setView('selector');
        }
      });
      return () => unsub(); // Clean up listener on unmount or room change
    }
  }, [activeRoomId, isHost]);

  React.useEffect(() => {
    const handleStatusUpdate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.status) {
        setAiStatus(customEvent.detail.status);
      }
    };
    window.addEventListener('ai-status', handleStatusUpdate);
    return () => window.removeEventListener('ai-status', handleStatusUpdate);
  }, []);

  const onSelectModule = (id: string) => {
    setCurrentModuleId(id);
    handleNavigation('module');
  };

  const onExit = () => {
    setCurrentModuleId(null);
    setSubView(null);
    handleNavigation('selector');
  };

  const handleNavigation = (newView: GlobalViewState | 'multiplayer') => {
      // Set the local view immediately
      setView(newView);
  };

  // 1. Sync changes TO Firebase (only if Host)
  React.useEffect(() => {
      if (isHost && room) {
          updateRoomState(room.id, {
              currentView: view,
              currentModuleId: currentModuleId || null,
              subView: subView || null
          });
      }
  }, [view, currentModuleId, subView, isHost]);

  // 2. Sync changes FROM Firebase (only if Guest)
  React.useEffect(() => {
      if (!isHost && room) {
          if (room.currentView && room.currentView !== view) {
              setView(room.currentView as GlobalViewState | 'multiplayer');
          }
          if (room.currentModuleId !== undefined && room.currentModuleId !== currentModuleId) {
              setCurrentModuleId(room.currentModuleId);
          }
          if (room.subView !== undefined && room.subView !== subView) {
              setSubView(room.subView);
          }
      }
  }, [room, isHost]);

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
        <div className="text-center">
          <div className="w-28 h-28 rounded-[2rem] overflow-hidden mx-auto mb-4 shadow-xl border border-indigo-100 bg-white flex items-center justify-center select-none">
            <img src="/corgi_assets/poses_cuerpo_completo/corgi_cargando_laptop_estudiando.png" alt="Loading Dialectics" className="w-full h-full object-cover mix-blend-multiply" />
          </div>
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest animate-pulse">Cargando...</p>
        </div>
      </div>
    );
  }

  // Not authenticated → show auth screen or landing page
  if (!user) {
    if (showAuthScreen) {
      return <AuthScreen />;
    }
    return <LandingPage onStart={() => setShowAuthScreen(true)} />;
  }

  // Authenticated but no active subscription → show pricing
  const isSubscriber = subscription && (subscription.status === 'active' || subscription.status === 'trialing' || subscription.tier !== 'none');
  
  if (!isSubscriber && user.uid !== 'guest-dev-user') {
    return <PricingScreen />;
  }

  // Authenticated & Paid → show main app

  // 4. Onboarding (First time only)
  if (showOnboarding) {
    return (
      <OnboardingFlow 
        onComplete={(prefs) => {
          localStorage.setItem('onboardingComplete', 'true');
          const userNeeds = {
            studiedBefore: prefs.studiedBefore,
            selectedTopics: prefs.selectedTopics
          };
          localStorage.setItem('userNeeds', JSON.stringify(userNeeds));
          
          const defaultStats = {
            xp: 0,
            level: 1,
            wordsLearned: 0,
            lessonsCompleted: 0,
            streak: 1,
            lastVisit: Date.now(),
            dailyWordsGoal: prefs.dailyWordsGoal,
            dailyLessonsGoal: prefs.dailyLessonsGoal,
            dailyMinutesGoal: prefs.dailyMinutesGoal,
            history: {}
          };
          localStorage.setItem('global_user_stats', JSON.stringify(defaultStats));
          
          if (user) {
            saveUserStats(user.uid, defaultStats).catch(console.error);
            saveGlobalSettings(user.uid, { userNeeds }).catch(console.error);
          }
          setShowOnboarding(false);
        }} 
      />
    );
  }

  const showNav = view === 'selector' || view === 'global_tutor' || view === 'user_hub';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Spectator banner */}
      {room && !isHost && (
        <div className="bg-indigo-600 text-white text-[11px] font-black uppercase tracking-widest text-center py-2.5 px-4 shadow-md shrink-0 flex items-center justify-center gap-2 animate-in slide-in-from-top duration-300">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span>Clase de {room.hostName} • Modo Espectador (Solo Lectura)</span>
        </div>
      )}

      <div className={`flex-1 ${showNav && !(!isHost && room) ? "pb-32" : ""}`}>
        <>
          {view === 'selector' && (
            <ModuleSelector
              onSelect={onSelectModule}
              onOpenTutor={() => setView('global_tutor')}
              onOpenUserHub={() => setView('user_hub')}
            />
          )}

          {view === 'module' && currentModuleId && (
            <ModuleApp 
              moduleId={currentModuleId} 
              onExit={onExit} 
              onSubViewChange={setSubView} 
              externalSubView={subView}
              roomState={room}
              isHost={isHost}
            />
          )}

          {view === 'global_tutor' && (
            isPremium ? (
              <AITutor 
                onBack={onExit} 
                onSubViewChange={setSubView} 
                externalSubView={subView}
                roomState={room}
                isHost={isHost}
              />
            ) : (
              <div className="h-screen flex items-center justify-center p-8 text-center bg-slate-50 animate-in fade-in">
                <div className="space-y-6 max-w-sm">
                  <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-[2rem] flex items-center justify-center text-3xl mx-auto shadow-inner">
                    <span className="material-symbols-outlined text-4xl">lock</span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-800">IA Tutor Maestro</h2>
                    <p className="text-slate-500 font-bold mt-2 text-sm">Esta función requiere el Plan Premium (IA).</p>
                  </div>
                  <button onClick={onExit} className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg">Volver</button>
                </div>
              </div>
            )
          )}

          {view === 'user_hub' && (
            <UserHub onBack={onExit} />
          )}
          
          {view === 'multiplayer' && (
            <MultiplayerLobby 
                onBack={onExit}
                onRoomJoined={(roomId, hostMode, peerInstance, micS) => {
                    setActiveRoomId(roomId);
                    setIsHost(hostMode);
                    setPeer(peerInstance);
                    if (micS) setHostMicStream(micS);
                    setView('selector');
                }}
            />
          )}
        </>
      </div>

      {room && peer && (
          <VoiceChat 
              room={room} 
              isHost={isHost} 
              peer={peer} 
              hostMicStream={hostMicStream!}
              onLeave={() => {
                  peer.destroy();
                  setPeer(null);
                  setRoom(null);
                  setActiveRoomId(null);
                  setIsHost(false);
                  setHostMicStream(null);
              }} 
          />
      )}

      {showNav && (isHost || !room) && (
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
              className={`flex flex-col items-center gap-1 transition-colors relative ${
                view === 'global_tutor' ? 'text-indigo-600' : 'text-slate-400'
              }`}
            >
              <div className="relative">
                <span 
                  className="material-symbols-outlined text-2xl" 
                  style={{ fontVariationSettings: view === 'global_tutor' ? "'FILL' 1" : "'FILL' 0" }}
                >
                  smart_toy
                </span>
                {/* Indicador de IA Lista / Titilando cuando funciona */}
                <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                  {aiStatus === 'loading' && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  )}
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${
                    aiStatus === 'loading' ? 'bg-amber-500' : 
                    aiStatus === 'error' ? 'bg-rose-500' : 
                    'bg-emerald-500 animate-pulse'
                  }`}></span>
                </span>
              </div>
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
              onClick={() => handleNavigation('multiplayer')}
              className={`flex flex-col items-center gap-1 transition-colors ${
                view === 'multiplayer' || room ? 'text-indigo-600' : 'text-slate-400'
              }`}
            >
              <span className="material-symbols-outlined text-2xl">group</span>
              <span className="text-[9px] font-bold uppercase tracking-tight">Clases</span>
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
      <CorgiGuide 
        currentView={view} 
        subView={subView} 
        moduleId={currentModuleId} 
        onNavigate={setView} 
      />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
