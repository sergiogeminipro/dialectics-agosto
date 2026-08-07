
import React, { useState } from 'react';
import { Icon, getAllSubcategories } from '../constants';
import { ViewState, Word, SRSItem } from '../types';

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
  onNavigate: (view: ViewState) => void;
  hardCount: number;
  listeningCount: number;
  words: Word[];
  srsData: Record<string, SRSItem>;
  moduleId: string;
  selectedGroupId: string | number | null;
  onSelectGroup: (id: string | number | null) => void;
}

const HomeView: React.FC<Props> = ({ 
  onNavigate, 
  hardCount, 
  listeningCount,
  words, 
  srsData, 
  moduleId,
  selectedGroupId, 
  onSelectGroup 
}) => {
  const [specialModal, setSpecialModal] = useState<{ type: 'player' | 'review', groupId?: string | number } | null>(null);
  
  // Objective editor state
  const overrideKey = `objective_overrides_${moduleId}`;
  const [objectiveOverrides, setObjectiveOverrides] = useState<Record<string, { title?: string; image?: string }>>(() => {
    try { return JSON.parse(localStorage.getItem(overrideKey) || '{}'); } catch { return {}; }
  });
  const [editingObjective, setEditingObjective] = useState<{ id: string | number; title: string; image: string; color?: string } | null>(null);
  const [showBannerCarousel, setShowBannerCarousel] = useState(false);
  const [bannerSlide, setBannerSlide] = useState(0);

  const saveObjectiveEdit = () => {
    if (!editingObjective) return;
    const key = String(editingObjective.id);
    const updated = {
      ...objectiveOverrides,
      [key]: {
        title: editingObjective.title,
        // Store undefined if no image chosen so the card stays clean
        ...(editingObjective.image ? { image: editingObjective.image } : {}),
          ...(editingObjective.color ? { color: editingObjective.color } : {})
      }
    };
    setObjectiveOverrides(updated);
    localStorage.setItem(overrideKey, JSON.stringify(updated));
    setEditingObjective(null);
  };

  const allSubcategories = getAllSubcategories();
  
  // Get topics from user preferences if they exist, otherwise show all that have words
  const userNeedsStr = localStorage.getItem('userNeeds');
  const userNeeds = userNeedsStr ? JSON.parse(userNeedsStr) : null;
  const userSelectedTopics: string[] = userNeeds?.selectedTopics || [];

  // Group by categoryId present in the words list
  const wordsByCategory: Record<string, Word[]> = {};
  words.forEach(w => {
    const cid = w.categoryId || 'uncategorized';
    if (!wordsByCategory[cid]) wordsByCategory[cid] = [];
    wordsByCategory[cid].push(w);
  });

  const activeCategoryIds = Object.keys(wordsByCategory);
  
  // Create groups based on user selected topics (or all active categories if none selected)
  const isPersonalizedThematic = moduleId === 'mod_tematico';
  const displayCategoryIds = (isPersonalizedThematic && userSelectedTopics.length > 0)
    ? userSelectedTopics.filter(id => activeCategoryIds.includes(id)) 
    : activeCategoryIds.filter(id => id !== 'uncategorized');
    
  if (wordsByCategory['uncategorized']?.length > 0 && !displayCategoryIds.includes('uncategorized')) {
     displayCategoryIds.push('uncategorized');
  }

  const isThematic = moduleId === 'mod_tematico' || moduleId === 'mod_tematico_completo';

  const groups = isThematic ? displayCategoryIds.map((catId, index) => {
    const groupWords = wordsByCategory[catId] || [];
    const completed = groupWords.filter(w => {
      const diff = srsData[w.id]?.difficulty;
      return diff === 'easy' || diff === 'medium';
    }).length;
    
    const catInfo = allSubcategories.find((c: any) => c.id === catId);
    
    const formatCatId = (id: string) => {
      if (!id.startsWith('g_')) return id;
      return id.substring(2).split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    };
    
    return {
      id: catId,
      title: catInfo ? catInfo.label : formatCatId(catId),
      emoji: catInfo ? catInfo.emoji : '✨',
      color: catInfo ? catInfo.groupColor : 'bg-sky-500',
      progress: groupWords.length > 0 ? Math.round((completed / groupWords.length) * 100) : 0,
      count: groupWords.length,
      originalIndex: index
    };
  }) : Array.from({ length: Math.ceil(words.length / 25) }, (_, i) => {
    const groupWords = words.slice(i * 25, (i + 1) * 25);
    const completed = groupWords.filter(w => {
      const diff = srsData[w.id]?.difficulty;
      return diff === 'easy' || diff === 'medium';
    }).length;
    return {
      id: i,
      title: `Objetivo ${i + 1}`,
      progress: groupWords.length > 0 ? Math.round((completed / groupWords.length) * 100) : 0,
      count: groupWords.length,
      range: `${i * 25 + 1} - ${Math.min((i + 1) * 25, words.length)}`
    };
  });

  const getHardCountInGroup = (groupId: string | number) => {
    let groupWords = [];
    if (typeof groupId === 'string') {
      groupWords = wordsByCategory[groupId] || [];
    } else {
      groupWords = words.slice(groupId * 25, (groupId + 1) * 25);
    }
    return groupWords.filter(w => srsData[w.id]?.difficulty === 'hard').length;
  };

  const getListeningCountInGroup = (groupId: string | number) => {
    let groupWords = [];
    if (typeof groupId === 'string') {
      groupWords = wordsByCategory[groupId] || [];
    } else {
      groupWords = words.slice(groupId * 25, (groupId + 1) * 25);
    }
    return groupWords.filter(w => srsData[w.id]?.listeningFocus).length;
  };

  const handleStartSpecial = (target: 'hard' | 'listening') => {
    if (!specialModal) return;
    const { type } = specialModal;
    setSpecialModal(null);

    if (type === 'player') {
      if (target === 'hard') {
        onNavigate(selectedGroupId !== null ? 'player_hard_group' : 'player_hard');
      } else {
        onNavigate('player_listening');
      }
    } else {
      if (target === 'hard') {
        onNavigate(selectedGroupId !== null ? 'flashcards_hard_group' : 'flashcards_hard');
      } else {
        onNavigate('flashcards_listening');
      }
    }
  };

  const renderSpecialModal = () => {
    if (!specialModal) return null;
    const isGlobal = selectedGroupId === null;
    const currentHard = isGlobal ? hardCount : getHardCountInGroup(selectedGroupId!);
    const currentListen = isGlobal ? listeningCount : getListeningCountInGroup(selectedGroupId!);

    return (
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
        <div className="bg-white w-full max-w-sm rounded-[3rem] shadow-2xl p-8 animate-in zoom-in duration-300 border border-slate-100">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center text-2xl mx-auto mb-4">
              <Icon name={specialModal.type === 'player' ? "play" : "layer-group"} />
            </div>
            <h3 className="text-xl font-black text-slate-800">
              {specialModal.type === 'player' ? 'Modo Reproductor' : 'Modo Repaso'}
            </h3>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">¿Qué lista deseas utilizar?</p>
          </div>
          <div className="space-y-4">
            <button 
              onClick={() => handleStartSpecial('hard')}
              disabled={currentHard === 0}
              className={`w-full p-6 rounded-[2rem] border-2 transition-all flex items-center gap-5 group ${currentHard > 0 ? 'border-rose-100 hover:border-rose-500 bg-rose-50/30' : 'opacity-40 grayscale'}`}
            >
              <div className="w-12 h-12 bg-rose-500 text-white rounded-2xl flex items-center justify-center text-lg shadow-lg">
                <Icon name="circle-exclamation" />
              </div>
              <div className="text-left">
                <h4 className="font-black text-slate-800 text-sm">Palabras Difíciles</h4>
                <p className="text-[10px] font-extrabold text-rose-900 uppercase tracking-widest">{currentHard} en la lista</p>
              </div>
            </button>
            <button 
              onClick={() => handleStartSpecial('listening')}
              disabled={currentListen === 0}
              className={`w-full p-6 rounded-[2rem] border-2 transition-all flex items-center gap-5 group ${currentListen > 0 ? 'border-indigo-200 hover:border-indigo-600 bg-indigo-100/50' : 'opacity-40 grayscale'}`}
            >
              <div className="w-12 h-12 bg-indigo-700 text-white rounded-2xl flex items-center justify-center text-lg shadow-lg">
                <Icon name="ear-listen" />
              </div>
              <div className="text-left">
                <h4 className="font-black text-slate-800 text-sm">Pronunciación</h4>
                <p className="text-[10px] font-extrabold text-indigo-900 uppercase tracking-widest">{currentListen} marcadas</p>
              </div>
            </button>
          </div>
          <button onClick={() => setSpecialModal(null)} className="w-full mt-8 py-4 text-slate-400 font-black text-xs uppercase tracking-[0.2em] hover:text-slate-600 transition-colors">
            Cancelar
          </button>
        </div>
      </div>
    );
  };

  if (selectedGroupId !== null) {
    const groupHardCount = getHardCountInGroup(selectedGroupId);
    const groupListenCount = getListeningCountInGroup(selectedGroupId);
    const totalSpecial = groupHardCount + groupListenCount;
    
    let title = '';
    if (typeof selectedGroupId === 'string') {
      const catInfo = allSubcategories.find((c: any) => c.id === selectedGroupId);
      
      const formatCatIdStr = (id: string) => {
        if (!id.startsWith('g_')) return id;
        return id.substring(2).split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      };
      
      title = catInfo ? catInfo.label : formatCatIdStr(selectedGroupId);
    } else {
      title = `Objetivo ${selectedGroupId + 1}`;
    }
    
    return (
      <div className="p-6 space-y-6 animate-in slide-in-from-right duration-300 pb-24">
        {renderSpecialModal()}
        <div className="flex items-center justify-between mb-2">
           <h3 className="text-xl font-black text-slate-800">{isThematic ? 'Objetivo:' : 'Estudiando'} {title}</h3>
           <button onClick={() => onSelectGroup(null)} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full active:scale-95 transition-transform">Ver todos</button>
        </div>
        <div className="space-y-3">
          <MenuButton 
            icon="refresh" title="Repaso del Grupo" desc="Tarjetas de este objetivo" 
            onClick={() => onNavigate('flashcards')} 
            bgColor="bg-[#F3F0FF]" borderColor="border-indigo-100/50" textColor="text-indigo-900" subTextColor="text-indigo-800" iconBgColor="bg-white" iconColor="text-indigo-600" arrowColor="text-indigo-400"
            glowClass="glow-purple-neon"
          />
          <MenuButton 
            icon="auto_awesome" title="Repaso Especial" desc={`${groupHardCount} difíciles • ${groupListenCount} escucha`} 
            onClick={() => setSpecialModal({ type: 'review', groupId: selectedGroupId })} 
            bgColor="bg-rose-50/50" borderColor="border-rose-100/50" textColor="text-rose-950" subTextColor="text-rose-800" iconBgColor="bg-white" iconColor="text-rose-500" arrowColor="text-rose-400"
            badge={totalSpecial > 0 ? totalSpecial : undefined} disabled={totalSpecial === 0}
            glowClass="glow-purple-neon"
          />
          <MenuButton 
            icon="headphones" title="Reproductor del Grupo" desc="Audio Drill de este objetivo" 
            onClick={() => onNavigate('player')} 
            bgColor="bg-[#e0f7fa]/60" borderColor="border-[#b2ebf2]/50" textColor="text-cyan-900" subTextColor="text-cyan-800" iconBgColor="bg-white" iconColor="text-cyan-600" arrowColor="text-cyan-400"
            glowClass="glow-blue-neon"
          />
          <MenuButton 
            icon="hearing" title="Reproductor Especial" desc="Audio Drill de listas" 
            onClick={() => setSpecialModal({ type: 'player', groupId: selectedGroupId })} 
            bgColor="bg-orange-50/50" borderColor="border-orange-100/50" textColor="text-orange-950" subTextColor="text-orange-800" iconBgColor="bg-white" iconColor="text-orange-500" arrowColor="text-orange-400"
            disabled={totalSpecial === 0}
            glowClass="glow-gold-neon"
          />
          <MenuButton 
            icon="edit" title="Escritura" desc="Traducción y dictado" 
            onClick={() => onNavigate('exercises')} 
            bgColor="bg-emerald-50/50" borderColor="border-emerald-100/50" textColor="text-emerald-950" subTextColor="text-emerald-800" iconBgColor="bg-white" iconColor="text-emerald-500" arrowColor="text-emerald-400"
            glowClass="glow-blue-neon"
          />
        </div>
      </div>
    );
  }

  const totalGlobalSpecial = hardCount + listeningCount;

  return (
    <>
    <div className="p-6 space-y-6 animate-in fade-in duration-500 pb-24">
      {renderSpecialModal()}
      
      {/* Header matching Dialectics Learning Path style */}
      <header className="pt-8 pb-2 text-center">
        <div className="mb-4 inline-flex items-center justify-center size-20 bg-white shadow-lg shadow-slate-200/40 rounded-full overflow-hidden border border-slate-50">
          <img src="/corgi_assets/cabezas_expresiones/corgi_busto_animo_thumbsup.png" alt="Dialectics Logo" className="w-full h-full object-cover mix-blend-multiply" />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-slate-800 mb-1">Ruta de Aprendizaje</h1>
        <div className="flex items-center justify-center gap-1.5 mt-2">
          <span className="material-symbols-outlined text-indigo-500 text-sm font-variation-fill">auto_awesome</span>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">{words.length} Palabras en total</p>
        </div>
        {/* Botones de gestión rápida debajo de las palabras en total */}
        <div className="flex justify-center gap-2 mt-4 px-2 select-none">
          <button 
            id="tour-progress-btn"
            onClick={() => onNavigate('progress')}
            className="flex-1 py-2 px-1 bg-white hover:bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-base text-indigo-500 font-semibold">analytics</span>
            <span className="text-[9px] font-black text-slate-600 uppercase tracking-wider">Mi Progreso</span>
          </button>
          <button 
            id="tour-settings-btn"
            onClick={() => onNavigate('settings')}
            className="flex-1 py-2 px-1 bg-white hover:bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-base text-indigo-500 font-semibold">settings</span>
            <span className="text-[9px] font-black text-slate-600 uppercase tracking-wider">Preferencias</span>
          </button>
          <button 
            id="tour-editor-btn"
            onClick={() => onNavigate('editor')}
            className="flex-1 py-2 px-1 bg-white hover:bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-base text-indigo-500 font-semibold">edit</span>
            <span className="text-[9px] font-black text-slate-600 uppercase tracking-wider">Editor</span>
          </button>
        </div>
      </header>

      {/* Banner de Ruta Inteligente */}
        <div 
          onClick={() => setShowBannerCarousel(true)}
          className="bg-white rounded-[2.5rem] p-5 shadow-sm border border-slate-100 overflow-hidden flex flex-col gap-3 cursor-pointer hover:shadow-md transition-all active:scale-95 group"
        >
         <div className="w-full h-40 rounded-2xl overflow-hidden relative border border-slate-100 shadow-inner">
            <img src="/Ruta_Inteligente_a_la_Fluidez.png" alt="Ruta Inteligente" className="w-full h-full object-cover" />
         </div>
         <p className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest text-center leading-relaxed">Tu Plan de Vocabulario Diario Personalizado</p>
      </div>

      <div id="tour-objectives-grid" className="space-y-3">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Objetivos de Módulo</h3>
        <div className="grid grid-cols-2 gap-3">
           {groups.map((g: any) => {
              const objectiveGlow = g.originalIndex !== undefined ? (g.originalIndex % 3 === 0 ? 'glow-blue-neon' : g.originalIndex % 3 === 1 ? 'glow-gold-neon' : 'glow-purple-neon') : (g.id % 3 === 0 ? 'glow-blue-neon' : g.id % 3 === 1 ? 'glow-gold-neon' : 'glow-purple-neon');
              const ov = objectiveOverrides[String(g.id)] || {};
              const displayTitle = ov.title || g.title;
              const displayImage = ov.image || null;
                const displayColor = ov.color || '';
              return (
                <div key={g.id} className="relative group">
                  <button 
                    onClick={() => onSelectGroup(g.id)} 
                    className={`glass-card h-[100px] p-4 rounded-3xl border border-white text-left relative overflow-hidden flex flex-col justify-between scale-up-reactive transition-all w-full ${displayColor} ${objectiveGlow}`}
                  >
                    
                    {(() => {
                          if (!displayImage && !isThematic) return null;
                          let corgiImg = displayImage;
                          if (!displayImage && isThematic) {
                              corgiImg = "/corgi_assets/poses_cuerpo_completo/corgi_escucha_headset_sentado.png";
                              if (g.title.toLowerCase().includes('familia')) corgiImg = "/corgi_assets/tematicos/familia.png";
                              else if (g.title.toLowerCase().includes('animal')) corgiImg = "/corgi_assets/tematicos/animales.png";
                              else if (g.title.toLowerCase().includes('viaje') || g.title.toLowerCase().includes('turismo')) corgiImg = "/corgi_assets/tematicos/viajes.png";
                              else if (g.title.toLowerCase().includes('comida') || g.title.toLowerCase().includes('bebida')) corgiImg = "/corgi_assets/tematicos/comidas.png";
                              else if (g.title.toLowerCase().includes('deporte')) corgiImg = "/corgi_assets/tematicos/deportes.png";
                          }
                          if (!corgiImg || corgiImg === 'none') return null;
                          return (
                            <img
                              src={corgiImg}
                              alt="Mascot"
                              className="w-[85px] h-[85px] absolute -right-2 top-1/2 -translate-y-1/2 opacity-25 select-none pointer-events-none object-contain"
                            />
                          );
                    })()}

                    <div className="relative z-10 w-full flex justify-between items-start">
                      <div className="flex-1 max-w-[75%]">
                        <h4 className="font-extrabold text-slate-800 text-[13px] leading-tight tracking-tight mb-1">{displayTitle}</h4>
                        {isThematic ? (
                          <>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wide mt-1">{g.count} palabras</p>
                          </>
                        ) : (
                          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wide mt-1">{g.count !== undefined ? g.count : '25'} palabras</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="relative z-10 w-full mt-auto">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-black text-indigo-600">{g.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${g.progress}%` }}></div>
                      </div>
                    </div>
                  </button>
                  {/* Edit button - visible on hover */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const ov = objectiveOverrides[String(g.id)] || {};
                      setEditingObjective({
                        id: g.id,
                          title: ov.title || g.title,
                          image: ov.image || '',
                          color: ov.color || ''
                      });
                    }}
                    className="absolute top-2 right-2 z-20 w-7 h-7 bg-white/90 backdrop-blur-sm text-slate-500 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-sm border border-slate-200 hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <span className="material-symbols-outlined text-sm">edit</span>
                  </button>
                </div>
              );
           })}
        </div>
      </div>

      <div className="space-y-3 pt-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Modos Globales</h3>
        <div className="space-y-3">
          <MenuButton 
            domId="tour-repaso-btn"
            icon="refresh" title="Repaso General" desc="Todas las palabras del módulo" 
            onClick={() => { onSelectGroup(null); onNavigate('flashcards'); }} 
            bgColor="bg-[#F3F0FF]" borderColor="border-indigo-200" textColor="text-indigo-950" subTextColor="text-indigo-900" iconBgColor="bg-white" iconColor="text-indigo-600" arrowColor="text-indigo-400"
            glowClass="glow-purple-neon"
            disabled={words.length === 0}
          />
          <MenuButton 
            domId="tour-especial-btn"
            icon="auto_awesome" title="Repaso Especial" desc={`${hardCount} difíciles • ${listeningCount} escucha`} 
            onClick={() => setSpecialModal({ type: 'review' })} 
            bgColor="bg-rose-50/50" borderColor="border-rose-100/50" textColor="text-rose-950" subTextColor="text-rose-800" iconBgColor="bg-white" iconColor="text-rose-500" arrowColor="text-rose-400"
            badge={totalGlobalSpecial > 0 ? totalGlobalSpecial : undefined} disabled={totalGlobalSpecial === 0}
            glowClass="glow-purple-neon"
          />
          <MenuButton 
            icon="headphones" title="Reproductor General" desc="Escucha todo el módulo" 
            onClick={() => onNavigate('player')} 
            bgColor="bg-[#e0f7fa]/60" borderColor="border-[#b2ebf2]/50" textColor="text-cyan-900" subTextColor="text-cyan-800" iconBgColor="bg-white" iconColor="text-cyan-600" arrowColor="text-cyan-400"
            glowClass="glow-blue-neon"
            disabled={words.length === 0}
          />
          <MenuButton 
            icon="hearing" title="Reproductor Especial" desc="Elige: Difíciles o Pronunciación" 
            onClick={() => setSpecialModal({ type: 'player' })} 
            bgColor="bg-orange-50/50" borderColor="border-orange-100/50" textColor="text-orange-950" subTextColor="text-orange-800" iconBgColor="bg-white" iconColor="text-orange-500" arrowColor="text-orange-400"
            disabled={totalGlobalSpecial === 0}
            glowClass="glow-gold-neon"
          />
          <MenuButton 
            domId="tour-stories-btn"
            icon="menu_book" title="Historias" desc="Lectura inmersiva con contexto" 
            onClick={() => onNavigate('stories')} 
            bgColor="bg-amber-50/50" borderColor="border-amber-100/50" textColor="text-amber-950" subTextColor="text-amber-600/80" iconBgColor="bg-white" iconColor="text-amber-500" arrowColor="text-amber-400"
            glowClass="glow-gold-neon"
          />
        </div>
      </div>
    </div>

      {/* MODAL EDITOR DE OBJETIVO */}
      
      {/* MODAL CAROUSEL DE RUTAS */}
      {showBannerCarousel && (
        <div className="fixed inset-0 z-[200] bg-slate-900/90 backdrop-blur-md flex flex-col animate-in fade-in duration-300">
          <div className="flex justify-between items-center p-6 text-white absolute top-0 left-0 right-0 z-10">
             <span className="text-xs font-black tracking-widest uppercase opacity-70">
               {bannerSlide + 1} / 5
             </span>
             <button onClick={() => { setShowBannerCarousel(false); setBannerSlide(0); }} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 active:scale-90 transition-all">
               <span className="material-symbols-outlined">close</span>
             </button>
          </div>
          
          <div className="flex-1 flex items-center justify-center relative w-full h-full p-4 overflow-hidden"
               onTouchStart={(e) => {
                 const touchDown = e.touches[0].clientX;
                 e.currentTarget.setAttribute('data-touch', touchDown.toString());
               }}
               onTouchEnd={(e) => {
                 const touchDown = parseFloat(e.currentTarget.getAttribute('data-touch') || '0');
                 if (!touchDown) return;
                 const touchUp = e.changedTouches[0].clientX;
                 const diff = touchDown - touchUp;
                 if (diff > 50) {
                   setBannerSlide(s => Math.min(4, s + 1));
                 } else if (diff < -50) {
                   setBannerSlide(s => Math.max(0, s - 1));
                 }
                 e.currentTarget.removeAttribute('data-touch');
               }}
          >
            {/* Navigation Buttons for Desktop */}
            <button 
              disabled={bannerSlide === 0}
              onClick={() => setBannerSlide(s => Math.max(0, s - 1))}
              className="absolute left-2 z-10 w-12 h-12 bg-white/10 text-white rounded-full flex items-center justify-center hover:bg-white/20 active:scale-90 transition-all disabled:opacity-0 disabled:pointer-events-none"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            
            <button 
              disabled={bannerSlide === 4}
              onClick={() => setBannerSlide(s => Math.min(4, s + 1))}
              className="absolute right-2 z-10 w-12 h-12 bg-white/10 text-white rounded-full flex items-center justify-center hover:bg-white/20 active:scale-90 transition-all disabled:opacity-0 disabled:pointer-events-none"
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>

            <div className="w-full max-w-lg aspect-[4/3] sm:aspect-video md:aspect-[21/9] relative rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 ease-out flex items-center justify-center bg-slate-800">
               <img 
                 src={[
                   "/Ruta_Inteligente_a_la_Fluidez.png",
                   "/Guía_para_aprender_inglés_con_IA.png",
                   "/Ecosistema_inteligente_para_aprender_inglés.png",
                   "/Guía_para_fluidez_en_inglés.png",
                   "/Atajo_Inteligente_hacia_la_Fluidez.png"
                 ][bannerSlide]} 
                 alt="Carousel slide" 
                 className="w-full h-full object-contain animate-in fade-in slide-in-from-right-4 duration-300"
                 key={bannerSlide} 
               />
            </div>
          </div>
          
          <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <button 
                key={i} 
                onClick={() => setBannerSlide(i)}
                className={`transition-all duration-300 ${bannerSlide === i ? 'w-8 h-2 bg-white rounded-full' : 'w-2 h-2 bg-white/30 rounded-full hover:bg-white/50'}`}
              />
            ))}
          </div>
        </div>
      )}

      {editingObjective && (
        <div className="fixed inset-0 z-[120] bg-slate-900/70 backdrop-blur-sm flex items-end justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-[2rem] w-full max-w-sm shadow-2xl border border-slate-100 animate-in slide-in-from-bottom-4 duration-300">
            
            {/* Preview del personaje seleccionado */}
            <div className="flex items-center justify-center pt-6 pb-2">
              {editingObjective.image ? (
                <img
                  src={editingObjective.image}
                  alt="Personaje"
                  className="w-28 h-28 object-contain drop-shadow-lg"
                />
              ) : (
                <div className="w-28 h-28 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 bg-slate-50">
                  <span className="material-symbols-outlined text-3xl text-slate-300">hide_image</span>
                  <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Sin personaje</span>
                </div>
              )}
            </div>

            <div className="px-6 pb-6 space-y-5">
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Nombre del objetivo</label>
                <input
                  autoFocus
                  className="w-full bg-slate-50 border-2 border-slate-100 focus:border-indigo-400 rounded-2xl px-4 py-3 text-slate-800 font-black text-sm outline-none transition-colors"
                  value={editingObjective.title}
                  onChange={(e) => setEditingObjective({ ...editingObjective, title: e.target.value })}
                  placeholder="Nombre del objetivo..."
                />
              </div>

              
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Color de fondo</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
                    {['bg-sky-100', 'bg-indigo-100', 'bg-emerald-100', 'bg-amber-100', 'bg-rose-100', 'bg-purple-100', 'bg-fuchsia-100', 'bg-cyan-100'].map(color => (
                      <button
                        key={color}
                        onClick={() => setEditingObjective({ ...editingObjective, color })}
                        className={`w-10 h-10 rounded-2xl shrink-0 border-2 transition-all ${color} ${
                          editingObjective.color === color ? 'border-slate-800 scale-110 shadow-md' : 'border-white/50 hover:scale-105 shadow-sm'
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
                    onClick={() => setEditingObjective({ ...editingObjective, image: '' })}
                    className={`relative p-1 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 h-[86px] transition-all ${
                      editingObjective.image === ''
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
                      onClick={() => setEditingObjective({ ...editingObjective, image: char.src })}
                      className={`relative p-1 rounded-2xl border-2 flex flex-col items-center gap-1 transition-all ${
                        editingObjective.image === char.src
                          ? 'border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-200'
                          : 'border-slate-100 hover:border-indigo-200 bg-slate-50'
                      }`}
                    >
                      <img src={char.src} alt={char.label} className="w-14 h-14 object-contain" />
                      <span className="text-[8px] font-bold text-slate-500 text-center leading-tight w-full truncate">{char.label}</span>
                      {editingObjective.image === char.src && (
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
                  onClick={() => setEditingObjective(null)}
                  className="flex-1 py-3.5 text-slate-400 font-black text-xs uppercase tracking-widest hover:bg-slate-50 rounded-2xl transition-colors border border-slate-100"
                >
                  Cancelar
                </button>
                <button
                  onClick={saveObjectiveEdit}
                  className="flex-[2] py-3.5 bg-indigo-600 text-white rounded-2xl font-black text-xs shadow-lg uppercase active:scale-95 transition-transform tracking-widest"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const MenuButton = ({ 
  icon, 
  title, 
  desc, 
  onClick, 
  bgColor = 'bg-white', 
  borderColor = 'border-slate-100', 
  textColor = 'text-slate-800', 
  subTextColor = 'text-slate-400', 
  iconColor = 'text-indigo-600', 
  iconBgColor = 'bg-indigo-50', 
  arrowColor = 'text-slate-300', 
  badge, 
  disabled,
  glowClass = '',
  domId = ''
}: any) => (
  <button 
    id={domId}
    onClick={disabled ? undefined : onClick}
    disabled={disabled}
    className={`flex items-center gap-4 p-5 rounded-3xl w-full text-left transition-all relative overflow-hidden border ${
      disabled 
        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-50 shadow-none' 
        : `${bgColor} ${borderColor} ${glowClass} scale-up-reactive shadow-sm`
    }`}
  >
    <div className={`size-12 rounded-full flex items-center justify-center shrink-0 shadow-sm ${disabled ? 'bg-slate-200 text-slate-400' : `${iconBgColor} ${iconColor}`}`}>
      <span className="material-symbols-outlined font-semibold text-xl">{icon}</span>
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <h4 className={`font-black text-sm tracking-tight ${disabled ? 'text-slate-400' : textColor}`}>{title}</h4>
        {badge && (
          <span className="bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-md animate-pulse">
            {badge}
          </span>
        )}
      </div>
      <p className={`text-[9px] font-bold uppercase tracking-wider mt-0.5 ${disabled ? 'text-slate-400/70' : subTextColor}`}>{desc}</p>
    </div>
    {!disabled && (
      <span className={`material-symbols-outlined text-xl ${arrowColor}`}>
        chevron_right
      </span>
    )}
  </button>
);

export default HomeView;
