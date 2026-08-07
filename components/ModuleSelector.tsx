import React, { useState, useEffect, useRef } from 'react';
import {
  Flame,
  BarChart3,
  Wand2,
  ChevronRight,
  Pencil,
  Trash2,
  Plus,
  Download,
  Upload,
  FileCheck,
  AlertTriangle,
  CheckCircle2,
  RefreshCcw,
  X,
  RotateCcw,
  Lock
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { saveUserStats, getUserStats, saveGlobalSettings, getGlobalSettings, saveCustomModules, getCustomModules, deleteModuleData } from '../services/firestoreService';
import { DICTIONARY } from '../data/dictionary';
import { getAllSubcategories } from '../constants';

/**
 * INTERFACES DE DATOS LOCALES
 * Definidas aquí para que el archivo sea independiente y no dependa de rutas externas.
 */
interface UserStats {
  xp: number;
  level: number;
  wordsLearned: number;
  lessonsCompleted: number;
  streak: number;
  lastVisit: number;
  dailyWordsGoal: number;
  dailyLessonsGoal: number;
  dailyMinutesGoal?: number;
  history: Record<string, { words: number; lessons: number; xp: number }>;
}

interface CustomModule {
  id: string;
  title: string;
  color: string;
  level: string;
  image?: string;
}

const CORGI_CHARACTERS = [
  { id: 'pronunciacion', label: 'Micrófono 🎤', src: '/corgi_assets/poses_cuerpo_completo/corgi_pronunciacion_microfono_corona_lazo_verde.png' },
  { id: 'flashcards',   label: 'Flashcards 🃏', src: '/corgi_assets/poses_cuerpo_completo/corgi_flashcards_ingles_espanol_guino.png' },
  { id: 'profesor',     label: 'Profesor 📖',   src: '/corgi_assets/poses_cuerpo_completo/corgi_profesor_libro_abierto_apuntando.png' },
  { id: 'tablet',       label: 'Tablet 💼',     src: '/corgi_assets/poses_cuerpo_completo/corgi_profesor_tablet_traje_azul_lazo_rojo.png' },
  { id: 'trofeo',       label: 'Trofeo 🏆',     src: '/corgi_assets/poses_cuerpo_completo/corgi_logro_trofeo_celebrando_corona_lazo_verde.png' },
  { id: 'escucha',      label: 'Headset 🎧',    src: '/corgi_assets/poses_cuerpo_completo/corgi_escucha_headset_sentado.png' },
  { id: 'idea',         label: 'Idea 💡',        src: '/corgi_assets/poses_cuerpo_completo/corgi_idea_gramatica_sorprendido.png' },
  { id: 'thumbsup',     label: 'Motivación 👍', src: '/corgi_assets/poses_cuerpo_completo/corgi_motivacion_thumbsup_traje_azul.png' },
  { id: 'pensando',     label: 'Pensando 🤔',   src: '/corgi_assets/poses_cuerpo_completo/corgi_pensando_pregunta_corona_gafas_lazo_verde.png' },
  { id: 'varita',       label: 'Tutor ✨',       src: '/corgi_assets/poses_cuerpo_completo/corgi_tutor_bienvenida_varita_corona_gafas_lazo_verde.png' },
  { id: 'laptop',       label: 'Laptop 💻',      src: '/corgi_assets/poses_cuerpo_completo/corgi_cargando_laptop_estudiando.png' },
  { id: 'descanso',     label: 'Descanso ☕',   src: '/corgi_assets/poses_cuerpo_completo/corgi_descanso_estudio_cansado_taza_libros.png' },
];

interface Props {
  onSelect: (id: string) => void;
  onOpenTutor: () => void;
  onOpenUserHub: () => void;
}

const MODULES_INFO = [
  { id: 'mod1', title: 'Módulo 1: Principiante', color: 'bg-blue-600', words: 197, level: 'Beginner' },
  { id: 'mod2', title: 'Módulo 2: Intermedio', color: 'bg-emerald-600', words: 243, level: 'Intermediate' },
  { id: 'mod3', title: 'Módulo 3: Avanzado', color: 'bg-purple-600', words: 235, level: 'Advanced' },
  { id: 'mod4', title: 'Módulo 4: Avanzado Superior', color: 'bg-orange-600', words: 244, level: 'Upper Advanced' },
  { id: 'mod5', title: 'Módulo 5: Experto', color: 'bg-rose-600', words: 256, level: 'Expert' },
];

const COLORS = [
  'bg-indigo-400', 'bg-teal-400', 'bg-violet-400', 'bg-pink-400',
  'bg-slate-500', 'bg-cyan-500', 'bg-rose-400', 'bg-amber-400'
];

const ModuleSelector: React.FC<Props> = ({ onSelect, onOpenTutor, onOpenUserHub }) => {
  const { user, subscription } = useAuth();
  
  const isPremium = subscription?.tier === 'premium' || user?.uid === 'guest-dev-user';
  // Clave única para forzar el re-montaje de componentes tras la importación
  const [appKey, setAppKey] = useState(0);

  const [course2Name, setCourse2Name] = useState('Curso Personalizado');
  const [isEditingCourse, setIsEditingCourse] = useState(false);
  const [customModules, setCustomModules] = useState<CustomModule[]>([]);
  const [inputKey, setInputKey] = useState(Date.now());
  const [isSuccess, setIsSuccess] = useState(false);

  // Editor modal state — shared for both custom and thematic modules
  const [editingModule, setEditingModule] = useState<{ id: string; title: string; image: string; color?: string; isThematic?: boolean } | null>(null);
  
  // Thematic module overrides stored in localStorage
  const [thematicOverrides, setThematicOverrides] = useState<Record<string, { title?: string; image?: string }>>(() => {
    try { return JSON.parse(localStorage.getItem('thematic_overrides') || '{}'); } catch { return {}; }
  });

  const [stats, setStats] = useState<UserStats>({
    xp: 0, level: 1, wordsLearned: 0, lessonsCompleted: 0, streak: 1, lastVisit: Date.now(),
    dailyWordsGoal: 10, dailyLessonsGoal: 2, dailyMinutesGoal: 15, history: {}
  });

  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [studySeconds, setStudySeconds] = useState(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const savedDate = localStorage.getItem('study_timer_date');
    if (savedDate === todayStr) {
      return Number(localStorage.getItem('study_timer_seconds') || '0');
    }
    return 0;
  });

  useEffect(() => {
    try {
      const userPrefsStr = localStorage.getItem('userNeeds');
      if (userPrefsStr) {
        const prefs = JSON.parse(userPrefsStr);
        setSelectedTopics(prefs.selectedTopics || []);
      }
    } catch(e) {}
  }, [appKey]);

  useEffect(() => {
    const handleTick = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && typeof customEvent.detail.seconds === 'number') {
        setStudySeconds(customEvent.detail.seconds);
      }
    };
    const handleStatsUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<UserStats>;
      if (customEvent.detail) {
        setStats(customEvent.detail);
      }
    };
    window.addEventListener('study-time-tick', handleTick);
    window.addEventListener('stats-updated', handleStatsUpdated as EventListener);
    return () => {
      window.removeEventListener('study-time-tick', handleTick);
      window.removeEventListener('stats-updated', handleStatsUpdated as EventListener);
    };
  }, []);

  const dailyMinutesGoal = stats.dailyMinutesGoal || 15;
  const remainingSeconds = Math.max(0, dailyMinutesGoal * 60 - studySeconds);
  const isGoalReached = remainingSeconds === 0;

  const formatTimer = () => {
    if (isGoalReached) return '✅ Meta!';
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const selectedThematicModules = selectedTopics.map((topicId) => {
    const topicInfo = getAllSubcategories().find(t => t.id === topicId);
    const title = topicInfo ? `Tema: ${topicInfo.label}` : 'Tema Personalizado';
    const emoji = topicInfo ? topicInfo.emoji : '💡';
    const color = topicInfo ? topicInfo.groupColor : 'bg-indigo-600';
    
    const fullTematico = DICTIONARY['mod_tematico'] || { words: [], stories: [] };
    const count = fullTematico.words.filter(w => w.categoryId === topicId).length;

    return {
      id: topicId,
      title: `${emoji} ${title}`,
      color: color,
      words: count,
      level: 'Especializado'
    };
  }).filter(mod => mod.words > 0);

  const [pendingImport, setPendingImport] = useState<{
    data: any;
    stats: {
      level: number;
      modules: number;
      hardCount: number;
      listeningCount: number;
      customWords: number;
      totalReviewed: number;
    };
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Carga de datos que se dispara inicialmente y cada vez que appKey cambia (Soft Reset)
  useEffect(() => {
    const loadInitialData = async () => {
      // Try Firestore first
      if (user) {
        try {
          const cloudStats = await getUserStats(user.uid);
          if (cloudStats) {
            setStats(cloudStats);
            localStorage.setItem('global_user_stats', JSON.stringify(cloudStats));
          }
          const cloudSettings = await getGlobalSettings(user.uid);
          if (cloudSettings?.course2Name) {
            setCourse2Name(cloudSettings.course2Name);
            localStorage.setItem('course2_name', cloudSettings.course2Name);
          }
          const cloudMods = await getCustomModules(user.uid);
          if (cloudMods) {
            setCustomModules(cloudMods);
            localStorage.setItem('custom_modules_list', JSON.stringify(cloudMods));
          }
        } catch (e) {
          console.warn('Firestore load failed, using localStorage:', e);
        }
      }

      // Fallback to localStorage
      const savedStats = localStorage.getItem('global_user_stats');
      if (savedStats && !stats.xp) setStats(JSON.parse(savedStats));

      const savedName = localStorage.getItem('course2_name');
      if (savedName && course2Name === 'Curso Personalizado') setCourse2Name(savedName);

      const savedMods = localStorage.getItem('custom_modules_list');
      if (savedMods && !customModules.length) {
        setCustomModules(JSON.parse(savedMods));
      } else if (!customModules.length) {
        const initialMod = [{ id: 'custom_1', title: 'Mi Primer Módulo', color: 'bg-indigo-400', level: 'Personalizado' }];
        setCustomModules(initialMod);
        localStorage.setItem('custom_modules_list', JSON.stringify(initialMod));
        if (user) saveCustomModules(user.uid, initialMod).catch(console.error);
      }
    };
    loadInitialData();
  }, [appKey, user]);

  const saveCourseName = (newName: string) => {
    setCourse2Name(newName);
    localStorage.setItem('course2_name', newName);
    if (user) saveGlobalSettings(user.uid, { course2Name: newName }).catch(console.error);
  };

  const addModule = () => {
    const newId = `custom_${Date.now()}`;
    const nextColor = COLORS[customModules.length % COLORS.length];
    const newMod: CustomModule = { id: newId, title: `Nuevo Módulo ${customModules.length + 1}`, color: nextColor, level: `Personalizado`, image: CORGI_CHARACTERS[6].src };
    const updated = [...customModules, newMod];
    setCustomModules(updated);
    localStorage.setItem('custom_modules_list', JSON.stringify(updated));
    if (user) saveCustomModules(user.uid, updated).catch(console.error);
  };

  const saveModuleEdit = () => {
    if (!editingModule) return;
    if (editingModule.isThematic) {
      const updated = {
        ...thematicOverrides,
        [editingModule.id]: {
          title: editingModule.title,
          ...(editingModule.image ? { image: editingModule.image } : {}),
            ...(editingModule.color ? { color: editingModule.color } : {})
        }
      };
      setThematicOverrides(updated);
      localStorage.setItem('thematic_overrides', JSON.stringify(updated));
    } else {
      const updated = customModules.map(m => m.id === editingModule.id
        ? { ...m, title: editingModule.title, ...(editingModule.image ? { image: editingModule.image } : { image: undefined }), ...(editingModule.color ? { color: editingModule.color } : {}) }
        : m
      );
      setCustomModules(updated);
      localStorage.setItem('custom_modules_list', JSON.stringify(updated));
      if (user) saveCustomModules(user.uid, updated).catch(console.error);
    }
    setEditingModule(null);
  };

  const deleteModule = (id: string, title: string) => {
    if (window.confirm(`¿Seguro que quieres borrar "${title}"?`)) {
      const updated = customModules.filter(m => m.id !== id);
      setCustomModules(updated);
      localStorage.setItem('custom_modules_list', JSON.stringify(updated));
      localStorage.removeItem(`words_${id}`);
      localStorage.removeItem(`stories_${id}`);
      localStorage.removeItem(`srs_${id}`);
      localStorage.removeItem(`settings_${id}`);
      if (user) {
        saveCustomModules(user.uid, updated).catch(console.error);
        deleteModuleData(user.uid, id).catch(console.error);
      }
    }
  };

  /**
   * EXPORTACIÓN ESPEJO (Snapshot Total)
   * Captura el 100% de las llaves del localStorage para un respaldo completo.
   */
  const handleExportBackup = () => {
    try {
      const backupData: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        // Evitamos llaves internas del entorno de ejecución si empiezan por '_'
        if (key && !key.startsWith('_')) {
          backupData[key] = localStorage.getItem(key) || "";
        }
      }
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const timestamp = new Date().toISOString().split('T')[0];
      link.download = `snapshot_ingles_completo_${timestamp}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (e) {
      console.error("Error al exportar sesión:", e);
    }
  };

  /**
   * PROCESAMIENTO DE ARCHIVO
   * Lee el JSON y genera el reporte para el modal antes de confirmar.
   */
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        if (typeof data !== 'object' || data === null) throw new Error();

        const userStats = data['global_user_stats'] ? JSON.parse(data['global_user_stats']) : {};
        const modules = data['custom_modules_list'] ? JSON.parse(data['custom_modules_list']) : [];

        let hardCount = 0, listeningCount = 0, customWords = 0, totalReviewed = 0;

        Object.keys(data).forEach(key => {
          if (key.startsWith('srs_')) {
            try {
              const srs = JSON.parse(data[key]);
              Object.values(srs).forEach((item: any) => {
                totalReviewed++;
                if (item.difficulty === 'hard') hardCount++;
                if (item.listeningFocus) listeningCount++;
              });
            } catch (err) { }
          }
          if (key.startsWith('words_')) {
            try {
              const w = JSON.parse(data[key]);
              if (Array.isArray(w)) customWords += w.length;
            } catch (err) { }
          }
        });

        setPendingImport({
          data,
          stats: {
            level: userStats.level || 1,
            modules: modules.length,
            hardCount,
            listeningCount,
            customWords,
            totalReviewed
          }
        });
      } catch (err) {
        alert("El archivo no es un respaldo válido.");
      }
      setInputKey(Date.now());
    };
    reader.readAsText(file);
  };

  /**
   * RESTAURACIÓN ATÓMICA
   * Limpia llaves específicas y restaura el estado. Usa appKey para refrescar React.
   */
  const confirmRestore = () => {
    if (!pendingImport) return;
    try {
      // Limpieza selectiva de llaves de la aplicación únicamente
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (
          key.startsWith('srs_') ||
          key.startsWith('words_') ||
          key.startsWith('stories_') ||
          key.startsWith('settings_') ||
          key.startsWith('deleted_ids_') ||
          ['global_user_stats', 'course2_name', 'custom_modules_list'].includes(key)
        )) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));

      // Inyección masiva de los datos del snapshot
      Object.entries(pendingImport.data).forEach(([key, value]) => {
        localStorage.setItem(key, value as string);
      });

      setPendingImport(null);
      setIsSuccess(true);

      // CAMBIO CLAVE: Refrescamos el estado de la App sin recargar la página del navegador
      setAppKey(prev => prev + 1);

    } catch (e) {
      alert("Error al restaurar los datos.");
    }
  };

  const progressToNext = (stats.xp / (stats.level * 500)) * 100;

  return (
    <div key={appKey} className="flex flex-col min-h-screen bg-slate-50 max-w-md mx-auto pb-32 relative font-sans">

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-slate-100/80 px-6 pt-5 pb-4 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onOpenUserHub} className="flex items-center gap-3 text-left active:scale-95 transition-transform">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20 text-white font-black text-lg">
              {stats.level}
            </div>
            <div>
              <h1 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Nivel Actual</h1>
              <p className="text-sm font-extrabold text-slate-800">Estudiante Dialéctico</p>
            </div>
          </button>
          
          <div className="flex items-center gap-2">
            <button onClick={onOpenUserHub} className={`flex items-center gap-1.5 px-3 py-2 rounded-full border shadow-sm active:scale-95 transition-all ${isGoalReached ? 'bg-emerald-50 border-emerald-200 text-emerald-600 animate-bounce' : 'bg-white border-slate-100 text-slate-700'}`}>
              <span className="text-xs">{isGoalReached ? '👑' : '⏱️'}</span>
              <span className="font-extrabold text-xs tracking-wider">{formatTimer()}</span>
            </button>
            
            <button onClick={onOpenUserHub} className="flex items-center gap-1.5 bg-white px-4 py-2 rounded-full border border-slate-100 shadow-sm active:scale-95 transition-transform">
              <Flame size={16} className="text-orange-500" fill="currentColor" />
              <span className="font-extrabold text-slate-700 text-sm">{stats.streak}</span>
            </button>
          </div>
        </div>
        
        <div className="relative w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="absolute inset-y-0 left-0 bg-indigo-600 rounded-full shadow-[0_0_12px_rgba(92,78,242,0.3)] transition-all duration-1000"
            style={{ width: `${Math.min(100, progressToNext)}%` }}
          ></div>
        </div>
        <div className="flex justify-between mt-2 px-1">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{stats.xp} XP</span>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{stats.level * 500} XP</span>
        </div>
      </header>

      <div className="p-6 space-y-10 animate-in fade-in duration-500">
        
        <button 
          id="tour-tutor-btn"
          onClick={isPremium ? onOpenTutor : undefined} 
          className={`w-full ultra-rounded p-6 text-left shadow-xl group relative overflow-hidden border border-white/30 scale-up-reactive transition-all ${
            isPremium 
              ? 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white glow-purple-neon' 
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          {isPremium && (
            <div className="absolute -right-4 -top-4 size-32 bg-white/20 rounded-full blur-3xl group-hover:bg-white/30 transition-all"></div>
          )}
          <div className="flex items-center gap-5 relative z-10">
            <div className={`size-16 rounded-3xl backdrop-blur-md flex items-center justify-center border shadow-sm ${
              isPremium ? 'bg-white/25 border-white/40' : 'bg-slate-300 border-slate-400/20'
            }`}>
              {isPremium ? <Wand2 size={28} className="text-white" /> : <Lock size={24} className="text-slate-400" />}
            </div>
            <div>
              <h2 className={`text-xl font-extrabold tracking-tight ${isPremium ? 'text-white' : 'text-slate-500'}`}>Tutor Maestro IA</h2>
              <p className={`font-medium text-xs ${isPremium ? 'text-white/90' : 'text-slate-400'} mt-0.5`}>
                {isPremium ? 'Práctica de conversación real' : 'Disponible en Plan Premium'}
              </p>
            </div>
            {!isPremium && (
              <div className="ml-auto px-3 py-1 bg-white text-slate-400 text-[8px] font-black uppercase rounded-lg border border-slate-300">Bloqueado</div>
            )}
          </div>
        </button>

        <div id="tour-modules-list" className="space-y-4">
          <h2 className="text-lg font-black text-slate-800 px-1">Diccionarios Base</h2>
          <div className="space-y-3">
            {MODULES_INFO.map(mod => (
              <ModuleButton key={mod.id} mod={mod} onSelect={onSelect} />
            ))}
          </div>
        </div>

        {/* TEMAS DE INTERÉS */}
        {selectedThematicModules.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h2 className="text-lg font-black text-slate-800 px-1">Mis Temas de Interés</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Módulos generados de acuerdo a tu perfil</p>
            <div className="space-y-3">
              {selectedThematicModules.map(mod => {
                const override = thematicOverrides[mod.id] || {};
                const displayMod = { ...mod, title: override.title || mod.title, image: override.image, color: override.color || mod.color };
                return (
                  <div key={mod.id} className="relative group">
                    <ModuleButton mod={displayMod} onSelect={onSelect} />
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingModule({ id: mod.id, title: displayMod.title, image: displayMod.image || '', isThematic: true }); }}
                      className="absolute top-1/2 -translate-y-1/2 right-4 w-8 h-8 bg-white/80 backdrop-blur-sm text-slate-500 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-sm border border-slate-200 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Pencil size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div id="tour-custom-list" className="pt-4 space-y-4">
          <div className="px-1 flex justify-between items-center">
            <h2 className="text-lg font-black text-slate-800">{course2Name}</h2>
            <button onClick={() => setIsEditingCourse(!isEditingCourse)} className="p-2 bg-white text-slate-400 rounded-lg shadow-sm border border-slate-100 hover:text-slate-600 transition-colors">
              <Pencil size={12} />
            </button>
          </div>
          {isEditingCourse && (
            <input 
              autoFocus 
              className="text-lg font-black text-indigo-600 w-full bg-white border-2 border-indigo-100 rounded-2xl px-4 py-3 outline-none shadow-inner" 
              value={course2Name} 
              onChange={(e) => saveCourseName(e.target.value)} 
              onBlur={() => setIsEditingCourse(false)} 
            />
          )}
          <div className="grid grid-cols-1 gap-3">
            {customModules.map((mod) => (
              <div key={mod.id} className="relative group">
                <ModuleButton mod={{ ...mod, color: 'bg-indigo-50 border-indigo-100 text-indigo-900', words: 0 }} onSelect={onSelect} />
                <div className="absolute top-1/2 -translate-y-1/2 right-4 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditingModule({ id: mod.id, title: mod.title, image: mod.image || '', color: mod.color }); }}
                    className="w-8 h-8 bg-white/80 backdrop-blur-sm text-slate-500 rounded-xl flex items-center justify-center shadow-sm border border-slate-200 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                  >
                    <Pencil size={13} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteModule(mod.id, mod.title); }} 
                    className="w-8 h-8 bg-rose-500 text-white rounded-xl flex items-center justify-center hover:bg-rose-600 transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
            <button onClick={addModule} className="w-full h-16 bg-slate-100 border-2 border-dashed border-slate-300 rounded-[1.5rem] text-slate-400 font-black text-[10px] uppercase flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors">
              <Plus size={14} /> Añadir Lista
            </button>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200">
          <div id="tour-backup-card" className="glass-card rounded-[2rem] p-5 flex items-center justify-between shadow-sm border border-slate-100">
            <div className="flex items-center gap-4">
              <div className="size-11 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                <span className="material-symbols-outlined text-indigo-600 text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>cloud_done</span>
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Snapshot Backup</p>
                <p className="text-xs font-bold text-slate-700">Progreso Resguardado</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleExportBackup} 
                className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors active:scale-95"
                title="Grabar Copia"
              >
                <Download size={16} />
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()} 
                className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors active:scale-95"
                title="Restaurar Copia"
              >
                <Upload size={16} />
              </button>
            </div>
            <input key={inputKey} type="file" ref={fileInputRef} onChange={handleFileSelect} accept=".json" className="hidden" />
          </div>
          <p className="text-[8px] text-slate-400 text-center mt-3 font-medium px-4">Esto resguarda todo tu progreso, palabras difíciles y listas de escucha localmente.</p>
        </div>
      </div>

      {pendingImport && (
        <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl space-y-6 animate-in zoom-in border border-slate-200">
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-sm"><FileCheck size={32} /></div>
              <h3 className="text-xl font-black text-slate-800">Snapshot Encontrado</h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase mt-1">¿Deseas restaurar esta sesión?</p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 grid grid-cols-2 gap-4 border border-slate-100 shadow-inner">
              <div className="text-center">
                <div className="text-xl font-black text-slate-700">{pendingImport.stats.level}</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Nivel</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-black text-slate-700">{pendingImport.stats.totalReviewed}</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Repasadas</div>
              </div>
              <div className="text-center border-t border-slate-200 pt-3">
                <div className="text-lg font-black text-rose-500">{pendingImport.stats.hardCount}</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Difíciles</div>
              </div>
              <div className="text-center border-t border-slate-200 pt-3">
                <div className="text-lg font-black text-indigo-500">{pendingImport.stats.listeningCount}</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Escucha</div>
              </div>
            </div>
            <div className="bg-rose-50 p-4 rounded-xl flex gap-3 items-start border border-rose-100 shadow-sm">
              <AlertTriangle size={16} className="text-rose-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-rose-700 font-bold leading-tight">Aviso: El progreso actual se sobrescribirá por completo en este dispositivo.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setPendingImport(null)} className="flex-1 py-4 text-slate-400 font-black text-xs uppercase tracking-widest hover:bg-slate-50 rounded-2xl transition-colors">Cancelar</button>
              <button onClick={confirmRestore} className="flex-[1.5] py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs shadow-lg uppercase active:scale-95 transition-transform tracking-widest">Confirmar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITOR DE NOMBRE Y PERSONAJE */}
      {editingModule && (
        <div className="fixed inset-0 z-[120] bg-slate-900/70 backdrop-blur-sm flex items-end justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[2rem] w-full max-w-sm shadow-2xl border border-slate-100 animate-in slide-in-from-bottom-4 duration-300">
            
            {/* Preview del personaje seleccionado */}
            <div className="flex items-center justify-center pt-6 pb-2">
              {editingModule.image ? (
                <div className="relative">
                  <img
                    src={editingModule.image}
                    alt="Personaje"
                    className="w-28 h-28 object-contain drop-shadow-lg"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white/40 to-transparent rounded-2xl" />
                </div>
              ) : (
                <div className="w-28 h-28 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 bg-slate-50">
                  <span className="material-symbols-outlined text-3xl text-slate-300">hide_image</span>
                  <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Sin personaje</span>
                </div>
              )}
            </div>

            <div className="px-6 pb-6 space-y-5">
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Nombre del módulo</label>
                <input
                  autoFocus
                  className="w-full bg-slate-50 border-2 border-slate-100 focus:border-indigo-400 rounded-2xl px-4 py-3 text-slate-800 font-black text-sm outline-none transition-colors"
                  value={editingModule.title}
                  onChange={(e) => setEditingModule({ ...editingModule, title: e.target.value })}
                  placeholder="Nombre del módulo..."
                />
              </div>

              
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Color de fondo</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
                    {['bg-sky-100', 'bg-indigo-100', 'bg-emerald-100', 'bg-amber-100', 'bg-rose-100', 'bg-purple-100', 'bg-fuchsia-100', 'bg-cyan-100'].map(color => (
                      <button
                        key={color}
                        onClick={() => setEditingModule({ ...editingModule, color })}
                        className={`w-10 h-10 rounded-2xl shrink-0 border-2 transition-all ${color} ${
                          editingModule.color === color ? 'border-slate-800 scale-110 shadow-md' : 'border-white/50 hover:scale-105 shadow-sm'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Elige un personaje <span className="normal-case font-medium text-slate-300">(opcional)</span></label>
                <div className="grid grid-cols-4 gap-2">
                  {/* Opción para quitar el personaje */}
                  <button
                    onClick={() => setEditingModule({ ...editingModule, image: '' })}
                    className={`relative p-1 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 h-[86px] transition-all ${
                      editingModule.image === ''
                        ? 'border-rose-400 bg-rose-50 shadow-md shadow-rose-100'
                        : 'border-slate-100 hover:border-slate-200 bg-slate-50'
                    }`}
                  >
                    <span className="material-symbols-outlined text-2xl text-slate-300">block</span>
                    <span className="text-[8px] font-bold text-slate-400 text-center leading-tight">Ninguno</span>
                  </button>
                  {CORGI_CHARACTERS.map((char) => (
                    <button
                      key={char.id}
                      onClick={() => setEditingModule({ ...editingModule, image: char.src })}
                      className={`relative p-1 rounded-2xl border-2 flex flex-col items-center gap-1 transition-all ${
                        editingModule.image === char.src
                          ? 'border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-200'
                          : 'border-slate-100 hover:border-indigo-200 bg-slate-50'
                      }`}
                    >
                      <img src={char.src} alt={char.label} className="w-14 h-14 object-contain" />
                      <span className="text-[8px] font-bold text-slate-500 text-center leading-tight truncate w-full text-center">{char.label}</span>
                      {editingModule.image === char.src && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-[8px] font-black">✓</span>
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setEditingModule(null)}
                  className="flex-1 py-3.5 text-slate-400 font-black text-xs uppercase tracking-widest hover:bg-slate-50 rounded-2xl transition-colors border border-slate-100"
                >
                  Cancelar
                </button>
                <button
                  onClick={saveModuleEdit}
                  className="flex-[2] py-3.5 bg-indigo-600 text-white rounded-2xl font-black text-xs shadow-lg uppercase active:scale-95 transition-transform tracking-widest"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isSuccess && (
        <div className="fixed inset-0 z-[110] bg-indigo-600 text-white flex flex-col items-center justify-center p-8 text-center animate-in fade-in">
          <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-6 shadow-xl animate-bounce">
            <CheckCircle2 size={64} className="text-white" />
          </div>
          <h2 className="text-3xl font-black mb-4 leading-tight">¡Snapshot Aplicado!</h2>
          <p className="font-bold mb-8 opacity-90 text-sm leading-relaxed max-w-xs mx-auto">
            Tu racha, nivel y clasificación de tarjetas han sido actualizados con éxito.
          </p>
          <button onClick={() => setIsSuccess(false)} className="bg-white text-indigo-600 w-full max-w-xs py-5 rounded-[2rem] font-black shadow-2xl uppercase active:scale-95 transition-transform flex items-center justify-center gap-3 tracking-widest">
            <RotateCcw size={20} />
            Continuar Estudiando
          </button>
        </div>
      )}
    </div>
  );
};

const MODULE_IMAGES: Record<string, string> = {
  mod1: '/corgi_assets/poses_cuerpo_completo/corgi_pronunciacion_microfono_corona_lazo_verde.png',
  mod2: '/corgi_assets/poses_cuerpo_completo/corgi_flashcards_ingles_espanol_guino.png',
  mod3: '/corgi_assets/poses_cuerpo_completo/corgi_profesor_libro_abierto_apuntando.png',
  mod4: '/corgi_assets/poses_cuerpo_completo/corgi_profesor_tablet_traje_azul_lazo_rojo.png',
  mod5: '/corgi_assets/poses_cuerpo_completo/corgi_logro_trofeo_celebrando_corona_lazo_verde.png'
};

const ModuleButton = ({ mod, onSelect }: any) => {
  const isCustom = mod.id.includes('custom');
  // For custom modules: only show image if explicitly set (no fallback to default)
  // For standard modules: use MODULE_IMAGES as fallback
  const imgUrl = isCustom
    ? (mod.image || null)
    : (mod.image || MODULE_IMAGES[mod.id] || "/corgi_assets/poses_cuerpo_completo/corgi_escucha_headset_sentado.png");
  
  let textColor = "text-white";
  let numColor = "text-white bg-black/10";
  let subColor = "text-white/60";
  let iconName = "school";
  
  if (mod.id === 'mod1') {
    textColor = "text-blue-900";
    numColor = "text-blue-800 bg-blue-900/10";
    subColor = "text-blue-600/80";
    iconName = "school";
  } else if (mod.id === 'mod2') {
    textColor = "text-emerald-900";
    numColor = "text-emerald-800 bg-emerald-900/10";
    subColor = "text-emerald-600/80";
    iconName = "forum";
  } else if (mod.id === 'mod3') {
    textColor = "text-purple-900";
    numColor = "text-purple-800 bg-purple-900/10";
    subColor = "text-purple-600/80";
    iconName = "work";
  } else if (mod.id === 'mod4') {
    textColor = "text-orange-900";
    numColor = "text-orange-800 bg-orange-900/10";
    subColor = "text-orange-600/80";
    iconName = "auto_awesome";
  } else if (mod.id === 'mod5') {
    textColor = "text-rose-900";
    numColor = "text-rose-800 bg-rose-900/10";
    subColor = "text-rose-600/80";
    iconName = "star";
  } else if (mod.id === 'mod_tematico_completo') {
    textColor = "text-sky-900";
    numColor = "text-sky-800 bg-sky-900/10";
    subColor = "text-sky-600/80";
    iconName = "language";
  } else if (isCustom) {
    textColor = "text-indigo-900";
    numColor = "text-indigo-800 bg-indigo-900/10";
    subColor = "text-indigo-600/80";
    iconName = "bookmark";
  } else if (mod.id.startsWith('g_')) {
    textColor = "text-indigo-900";
    numColor = "text-indigo-850 bg-indigo-900/10";
    subColor = "text-indigo-600/80";
    iconName = "extension";
  }

  let glowClass = "glow-blue-neon";
  if (mod.id === 'mod1') glowClass = "glow-blue-neon";
  else if (mod.id === 'mod2') glowClass = "glow-gold-neon";
  else if (mod.id === 'mod3') glowClass = "glow-purple-neon";
  else if (mod.id === 'mod4') glowClass = "glow-gold-neon";
  else if (mod.id === 'mod5') glowClass = "glow-purple-neon";
  else if (isCustom) glowClass = "glow-purple-neon";
  else if (mod.id.startsWith('g_')) glowClass = "glow-purple-neon";

  return (
    <button 
      onClick={() => onSelect(mod.id)} 
      className={`w-full h-20 ${mod.color} ${glowClass} p-4 rounded-[1.8rem] border border-white shadow-soft-indigo flex items-center justify-between group relative overflow-hidden text-left scale-up-reactive transition-all`}
    >
      {/* Icono de fondo grande y sutil de la cara del Corgi */}
      <img 
        src={imgUrl} 
        alt="" 
        className="w-24 h-24 absolute -right-3 -bottom-3 opacity-20 select-none pointer-events-none object-contain" 
      />

      <div className="flex items-center gap-4 relative z-10">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center overflow-hidden bg-white/30 border border-white/20 shadow-inner select-none shrink-0">
          <img src={imgUrl} alt="Corgi Level Icon" className="w-full h-full object-contain" />
        </div>
        <div>
          <h3 className={`font-extrabold text-sm leading-tight ${textColor}`}>{mod.title}</h3>
          <p className={`${subColor} text-[8px] font-black uppercase mt-0.5`}>
            {isCustom ? 'Personalizado' : mod.id.startsWith('g_') ? 'Tema de Interés' : `Módulo ${mod.id.slice(-1)}`}
          </p>
        </div>
      </div>
      <span className={`material-symbols-outlined ${textColor} opacity-40 group-hover:translate-x-1 transition-transform relative z-10`}>
        chevron_right
      </span>
    </button>
  );
};

export default ModuleSelector;