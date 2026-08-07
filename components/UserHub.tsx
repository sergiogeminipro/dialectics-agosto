import React, { useState, useEffect } from 'react';
import { Icon, getAllSubcategories } from '../constants';
import { UserStats } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { saveUserStats, getUserStats, saveGlobalSettings } from '../services/firestoreService';
import Leaderboard from './Leaderboard';
import { PRIVACY_POLICY } from '../data/privacyPolicy';

interface Props {
   onBack: () => void;
}

const UserHub: React.FC<Props> = ({ onBack }) => {
   const { user, logout } = useAuth();
   const [stats, setStats] = useState<UserStats>({
      xp: 0, level: 1, wordsLearned: 0, lessonsCompleted: 0, streak: 1, lastVisit: Date.now(),
      dailyWordsGoal: 10, dailyLessonsGoal: 2, dailyMinutesGoal: 15, history: {}
   });
   const [activeTab, setActiveTab] = useState<'perfil' | 'ranking'>('perfil');

   const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
   const [isEditingTopics, setIsEditingTopics] = useState(false);
   const [showPrivacyModal, setShowPrivacyModal] = useState(false);
   
   const [studySeconds, setStudySeconds] = useState(() => {
      const todayStr = new Date().toISOString().split('T')[0];
      const savedDate = localStorage.getItem('study_timer_date');
      if (savedDate === todayStr) {
         return Number(localStorage.getItem('study_timer_seconds') || '0');
      }
      return 0;
   });

   useEffect(() => {
      const loadStats = async () => {
         if (user) {
            try {
               const cloudStats = await getUserStats(user.uid);
               if (cloudStats) {
                  setStats(cloudStats);
                  localStorage.setItem('global_user_stats', JSON.stringify(cloudStats));
               }
            } catch (e) {
               console.warn('Firestore stats load failed:', e);
            }
         }
         const saved = localStorage.getItem('global_user_stats');
         if (saved) setStats(JSON.parse(saved));
      };
      
      try {
         const userPrefsStr = localStorage.getItem('userNeeds');
         if (userPrefsStr) {
            const prefs = JSON.parse(userPrefsStr);
            setSelectedTopics(prefs.selectedTopics || []);
         }
      } catch(e) {}

      loadStats();
   }, [user]);

   useEffect(() => {
      const handleTick = (e: Event) => {
         const customEvent = e as CustomEvent;
         if (customEvent.detail && typeof customEvent.detail.seconds === 'number') {
            setStudySeconds(customEvent.detail.seconds);
         }
      };
      window.addEventListener('study-time-tick', handleTick);
      return () => window.removeEventListener('study-time-tick', handleTick);
   }, []);

   const updateGoal = (key: 'dailyWordsGoal' | 'dailyLessonsGoal' | 'dailyMinutesGoal', val: number) => {
      const newStats = { ...stats, [key]: Math.max(1, val) };
      setStats(newStats);
      localStorage.setItem('global_user_stats', JSON.stringify(newStats));
      if (user) saveUserStats(user.uid, newStats).catch(console.error);
   };

   const allSubcategories = getAllSubcategories();

   const handleTopicToggle = (topicId: string) => {
      setSelectedTopics(prev => {
         let next;
         if (prev.includes(topicId)) {
            next = prev.filter(t => t !== topicId);
         } else {
            next = [...prev, topicId];
         }
         saveTopics(next);
         return next;
      });
   };

   const saveTopics = (newTopics: string[]) => {
      let prefs = { studiedBefore: 'nunca', selectedTopics: [] as string[] };
      try {
         const userPrefsStr = localStorage.getItem('userNeeds');
         if (userPrefsStr) prefs = JSON.parse(userPrefsStr);
      } catch (e) {}
      prefs.selectedTopics = newTopics;
      localStorage.setItem('userNeeds', JSON.stringify(prefs));
      if (user) {
         saveGlobalSettings(user.uid, { userNeeds: prefs }).catch(console.error);
      }
   };

   const renderCalendar = () => {
      const today = new Date();
      const currentMonth = today.getMonth();
      const currentYear = today.getFullYear();
      
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
      const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
      
      const days = [];
      for (let i = 0; i < firstDayIndex; i++) {
         days.push(<div key={`empty-${i}`} className="aspect-square"></div>);
      }
      
      for (let i = 1; i <= daysInMonth; i++) {
         const d = new Date(currentYear, currentMonth, i);
         const dateStr = d.toISOString().split('T')[0];
         const activity = stats.history[dateStr];
         
         let color = "bg-slate-50 text-slate-400";
         let hasFire = false;
         
         if (activity) {
            const total = activity.words + activity.lessons;
            if (total > 0) color = "bg-indigo-50 text-indigo-700";
            if (activity.words >= stats.dailyWordsGoal && activity.lessons >= stats.dailyLessonsGoal) {
               color = "bg-orange-50 text-orange-600 border border-orange-200 shadow-sm";
               hasFire = true;
            }
         }
         
         const isToday = i === today.getDate();
         if (isToday && !hasFire) {
            color = "bg-slate-800 text-white shadow-md";
         }
         
         days.push(
            <div key={dateStr} className={`aspect-square rounded-xl ${color} flex flex-col items-center justify-center relative transition-all group`} title={`${dateStr}: ${activity?.xp || 0} XP`}>
               <span className={`text-[10px] font-black ${isToday && !hasFire ? 'text-white' : ''}`}>{i}</span>
               {hasFire && <Icon name="fire" className="text-[10px] absolute bottom-0.5 animate-fire" />}
            </div>
         );
      }
      
      return (
         <div className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-slate-100">
            <div className="grid grid-cols-7 gap-2 mb-3 text-center">
               {['D','L','M','X','J','V','S'].map(d => <span key={d} className="text-[9px] font-black text-slate-300 uppercase">{d}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
               {days}
            </div>
         </div>
      );
   };

   const todayStr = new Date().toISOString().split('T')[0];
   const today = stats.history[todayStr] || { words: 0, lessons: 0, xp: 0 };

   return (
      <div className="flex flex-col h-screen bg-slate-50 max-w-md mx-auto animate-in slide-in-from-bottom duration-500 overflow-hidden">
         <div className="p-4 bg-white border-b flex flex-col shrink-0 space-y-4">
            <div className="flex items-center justify-between">
               <button onClick={onBack} className="text-slate-400 p-2 hover:bg-slate-50 rounded-full"><Icon name="arrow-left" /></button>
               <h2 className="text-xs font-black text-slate-800 uppercase tracking-[0.2em]">Comunidad y Progreso</h2>
               <div className="w-10"></div>
            </div>
            <div className="flex bg-slate-50 p-1 rounded-2xl border border-slate-100">
               <button onClick={() => setActiveTab('perfil')} className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'perfil' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Mi Perfil</button>
               <button onClick={() => setActiveTab('ranking')} className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'ranking' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}><Icon name="trophy" className="mr-1"/> Ranking</button>
            </div>
         </div>

         <div className="flex-1 overflow-y-auto p-6 space-y-8 hide-scrollbar">

            {activeTab === 'perfil' ? (
              <>
                {/* USER LEVEL CARD */}
                <div id="tour-xp-card" className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 flex items-center gap-5">
                   <div className="relative shrink-0">
                      <div className="w-20 h-20 bg-indigo-50 border border-indigo-100 rounded-3xl flex flex-col items-center justify-center overflow-hidden shadow-inner select-none relative">
                         <img 
                            src={
                              stats.streak >= 30 ? '/corgi_assets/poses_cuerpo_completo/corgi_logro_trofeo_celebrando_corona_lazo_verde.png' :
                              stats.streak >= 15 ? '/corgi_assets/cabezas_expresiones/corgi_busto_logro_trofeo_confeti.png' :
                              stats.streak >= 7 ? '/corgi_assets/cabezas_expresiones/corgi_busto_animo_thumbsup.png' :
                              stats.streak >= 3 ? '/corgi_assets/cabezas_expresiones/corgi_cabeza_emocionado_estrellas.png' :
                              '/corgi_assets/cabezas_expresiones/corgi_cabeza_sueno_zzz.png'
                            } 
                            alt="Streak Corgi" 
                            className="w-full h-full object-cover text-transparent" 
                         />
                         <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-indigo-600/90 text-white rounded-md text-[8px] font-black uppercase">
                            LVL {stats.level}
                         </div>
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-orange-500 text-white rounded-xl border-4 border-white flex items-center justify-center shadow-lg">
                         <Icon name="fire" className="text-[10px] animate-fire" />
                      </div>
                   </div>
                   <div className="text-left">
                      <h3 id="tour-streak-card" className="text-xl font-black text-slate-800 leading-tight">Racha de {stats.streak} días</h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Nivel {stats.level} • {stats.xp} XP Totales</p>
                      <div className="w-32 h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
                         <div className="h-full ai-gradient" style={{ width: `${(stats.xp % 500) / 5}%` }}></div>
                      </div>
                   </div>
                </div>

                {/* ACTIVITY CALENDAR */}
                <div id="tour-calendar" className="space-y-3">
                   <div className="flex justify-between items-center px-1">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Este Mes</h4>
                      <span className="text-[9px] font-bold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-md flex items-center gap-1"><Icon name="fire" className="animate-fire"/> Fuego si logras meta</span>
                   </div>
                   {renderCalendar()}
                </div>

            {/* GOAL CONFIGURATION */}
            <div id="tour-goals" className="space-y-4">
               <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Metas Diarias</h4>
               <GoalEditor
                  icon="book"
                  label="Palabras nuevas"
                  current={today.words}
                  goal={stats.dailyWordsGoal}
                  color="bg-emerald-500"
                  onUpdate={(v) => updateGoal('dailyWordsGoal', v)}
               />
               <GoalEditor
                  icon="brain"
                  label="Lecciones completas"
                  current={today.lessons}
                  goal={stats.dailyLessonsGoal}
                  color="bg-indigo-600"
                  onUpdate={(v) => updateGoal('dailyLessonsGoal', v)}
               />
               <GoalEditor
                  icon="clock"
                  label="Tiempo de estudio (minutos)"
                  current={Math.floor(studySeconds / 60)}
                  goal={stats.dailyMinutesGoal || 15}
                  color="bg-amber-500"
                  onUpdate={(v) => updateGoal('dailyMinutesGoal', v)}
               />
            </div>

            {/* TOPICS OF INTEREST */}
            <div className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
               <div className="flex justify-between items-center px-1">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mis Temas de Interés</h4>
                  <button 
                     onClick={() => setIsEditingTopics(!isEditingTopics)} 
                     className="text-[9px] font-black text-indigo-600 uppercase tracking-wider hover:underline"
                  >
                     {isEditingTopics ? 'Hecho' : 'Editar'}
                  </button>
               </div>
               
               {isEditingTopics ? (
                  <div>
                    <div className="flex flex-col gap-2 mb-2">
                       <div className="flex justify-between items-center bg-slate-50 p-2 rounded-xl border border-slate-100">
                         <p className="text-[9px] text-amber-600 font-bold mb-0">
                           Seleccionados: {selectedTopics.length} / {allSubcategories.length}
                         </p>
                         <button 
                           onClick={() => {
                             const isAllSelected = selectedTopics.length === allSubcategories.length;
                             const nextTopics = isAllSelected ? [] : allSubcategories.map(t => t.id);
                             setSelectedTopics(nextTopics);
                             saveTopics(nextTopics);
                           }}
                           className="text-[9px] font-black text-indigo-600 uppercase tracking-wider bg-indigo-50/50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors border border-indigo-100/50"
                         >
                           {selectedTopics.length === allSubcategories.length ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
                         </button>
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                     {allSubcategories.map(topic => {
                        const selected = selectedTopics.includes(topic.id);
                        return (
                           <button
                              key={topic.id}
                              onClick={() => handleTopicToggle(topic.id)}
                              className={`p-2.5 rounded-2xl border flex items-center gap-2 text-left transition-all ${
                                 selected 
                                    ? 'border-indigo-500 bg-indigo-50/50 text-indigo-900 shadow-sm' 
                                    : 'border-slate-100 hover:border-slate-200 text-slate-600'
                              }`}
                           >
                              <span className="text-lg">{topic.emoji}</span>
                              <span className="text-[10px] font-bold truncate flex-1">{topic.label}</span>
                           </button>
                        );
                     })}
                  </div>
                  </div>
               ) : (
                  <div className="flex flex-wrap gap-2 px-1">
                     {selectedTopics.map(topicId => {
                        const topic = allSubcategories.find(t => t.id === topicId);
                        if (!topic) return null;
                        return (
                           <div key={topicId} className="px-3 py-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full text-[9px] font-bold flex items-center gap-1.5 animate-in fade-in">
                              <span>{topic.emoji}</span>
                              <span>{topic.label}</span>
                           </div>
                        );
                     })}
                     {selectedTopics.length === 0 && (
                        <p className="text-[10px] text-slate-400 font-bold">Ningún tema seleccionado. Todos se mostrarán.</p>
                     )}
                  </div>
               )}
            </div>

            {/* LIFETIME STATS */}
            <div className="grid grid-cols-2 gap-4">
               <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 text-center relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 overflow-hidden select-none bg-slate-50">
                     <img src="/corgi_assets/poses_cuerpo_completo/corgi_idea_gramatica_sorprendido.png" alt="Proud Corgi" className="w-full h-full object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)] mix-blend-multiply" />
                  </div>
                  <span className="block text-2xl font-black text-slate-800">{stats.wordsLearned}</span>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Palabras Aprendidas</span>
               </div>
               <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 text-center relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 overflow-hidden select-none bg-slate-50">
                     <img src="/corgi_assets/poses_cuerpo_completo/corgi_logro_trofeo_celebrando_corona_lazo_verde.png" alt="Studying Corgi" className="w-full h-full object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)] mix-blend-multiply" />
                  </div>
                  <span className="block text-2xl font-black text-slate-800">{stats.lessonsCompleted}</span>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Lecciones Totales</span>
               </div>
            </div>

            {/* USER ACCOUNT */}
            {user && (
               <div className="space-y-3 pb-8">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Cuenta</h4>
                  <div className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-slate-100">
                     <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center overflow-hidden select-none shrink-0 shadow-inner">
                           <img src="/corgi_assets/cabezas_expresiones/corgi_busto_curioso_mirada_arriba.png" alt="User Avatar" className="w-full h-full object-cover mix-blend-multiply" />
                        </div>
                        <div>
                           <p className="text-xs font-black text-slate-800">{user.displayName || 'Estudiante'}</p>
                           <p className="text-[10px] text-slate-400 font-medium">{user.email}</p>
                        </div>
                     </div>
                     <button
                        onClick={() => setShowPrivacyModal(true)}
                        className="w-full py-3 mb-3 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-[0.98] transition-all border border-slate-100 flex items-center justify-center gap-2"
                     >
                        <span className="material-symbols-outlined text-[14px]">security</span>
                        Ver Política de Privacidad
                     </button>
                     <button
                        onClick={async () => { await logout(); onBack(); }}
                        className="w-full py-3 bg-rose-50 text-rose-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-100 active:scale-[0.98] transition-all border border-rose-100"
                     >
                        <Icon name="right-from-bracket" className="mr-2" />
                        Cerrar Sesión
                     </button>
                  </div>
               </div>
            )}

             {/* VISUAL IA BANNER */}
             <div className="bg-white rounded-[2.5rem] p-5 shadow-sm border border-slate-100 overflow-hidden flex flex-col gap-3">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Guía con IA</h4>
                <div className="w-full h-44 rounded-2xl overflow-hidden relative border border-slate-100 shadow-inner">
                   <img src="/Guía_para_aprender_inglés_con_IA.png" alt="Guía de Fluidez" className="w-full h-full object-cover" />
                </div>
                <p className="text-[11px] font-bold text-slate-600 text-center leading-relaxed px-2">Tu atajo inteligente hacia la fluidez nativa en inglés con IA.</p>
             </div>

            {/* APP VERSION */}
            <div className="text-center pt-4 pb-8">
               <span className="text-[9px] font-black tracking-widest uppercase text-slate-300/60 select-none">
                  Dialectics Idiomas Version 1
               </span>
            </div>
            </>
            ) : (
               <Leaderboard />
            )}

            {/* Privacy Policy Modal Overlay */}
            {showPrivacyModal && (
               <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-300">
                  <div className="bg-white rounded-[2rem] max-w-md w-full max-h-[85vh] flex flex-col p-6 shadow-2xl border border-slate-100 animate-in zoom-in duration-300">
                     <div className="flex items-center justify-between pb-4 border-b border-slate-100 shrink-0">
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Política de Privacidad de Datos</h3>
                        <button 
                           onClick={() => setShowPrivacyModal(false)}
                           className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition-colors"
                        >
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
                        </button>
                     </div>
                     
                     <div className="flex-1 overflow-y-auto py-5 space-y-4 pr-1 text-slate-600 text-[11px] leading-relaxed">
                        {PRIVACY_POLICY.map((section, idx) => (
                           <div key={idx} className="space-y-1.5 text-left">
                              <h4 className="font-extrabold text-slate-800 text-xs">{section.title}</h4>
                              {section.content.map((paragraph, pIdx) => (
                                 <p key={pIdx} className="font-medium text-slate-500">{paragraph}</p>
                              ))}
                           </div>
                        ))}
                     </div>
                     
                     <div className="pt-4 border-t border-slate-100 flex justify-end shrink-0">
                        <button
                           onClick={() => setShowPrivacyModal(false)}
                           className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md transition-all"
                        >
                           Cerrar
                        </button>
                     </div>
                  </div>
               </div>
            )}
         </div>
      </div>
   );
};

const GoalEditor = ({ icon, label, current, goal, color, onUpdate }: any) => {
   const stickerUrl = icon === 'book' 
     ? '/corgi_assets/poses_cuerpo_completo/corgi_profesor_libro_abierto_apuntando.png' 
     : icon === 'clock'
     ? '/corgi_assets/poses_cuerpo_completo/corgi_cargando_laptop_estudiando.png'
     : '/corgi_assets/poses_cuerpo_completo/corgi_profesor_tablet_traje_azul_lazo_rojo.png';

   return (
      <div className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-slate-100">
         <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-slate-50 border border-slate-100 overflow-hidden shadow-inner shrink-0 select-none">
                  <img src={stickerUrl} alt={label} className="w-full h-full object-contain" />
               </div>
               <div className="text-left">
                  <h5 className="text-xs font-black text-slate-800 leading-none">{label}</h5>
                  <p className="text-[10px] text-slate-400 font-bold mt-1.5">{current} / {goal} completadas hoy</p>
               </div>
            </div>
            <div className="flex items-center bg-slate-50 rounded-xl p-1 gap-1 border border-slate-100">
               <button onClick={() => onUpdate(goal - 1)} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"><Icon name="minus" className="text-[10px]" /></button>
               <span className="w-6 text-center text-xs font-black text-slate-700">{goal}</span>
               <button onClick={() => onUpdate(goal + 1)} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"><Icon name="plus" className="text-[10px]" /></button>
            </div>
         </div>
         <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full ${color} transition-all duration-700`} style={{ width: `${Math.min(100, (current / goal) * 100)}%` }}></div>
         </div>
      </div>
   );
};

export default UserHub;
