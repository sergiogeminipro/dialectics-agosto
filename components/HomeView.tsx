
import React, { useState } from 'react';
import { Icon } from '../constants';
import { ViewState, Word, SRSItem } from '../types';

interface Props {
  onNavigate: (view: ViewState) => void;
  hardCount: number;
  listeningCount: number;
  wordCount: number;
  words: Word[];
  srsData: Record<string, SRSItem>;
  selectedGroupId: number | null;
  onSelectGroup: (id: number | null) => void;
}

const HomeView: React.FC<Props> = ({ 
  onNavigate, 
  hardCount, 
  listeningCount,
  wordCount, 
  words, 
  srsData, 
  selectedGroupId, 
  onSelectGroup 
}) => {
  const [specialModal, setSpecialModal] = useState<{ type: 'player' | 'review', groupId?: number } | null>(null);

  const groupsCount = Math.ceil(words.length / 25);
  const groups = Array.from({ length: groupsCount }, (_, i) => {
    const groupWords = words.slice(i * 25, (i + 1) * 25);
    const completed = groupWords.filter(w => {
      const diff = srsData[w.id]?.difficulty;
      return diff === 'easy' || diff === 'medium';
    }).length;
    return {
      id: i,
      title: `Objetivo ${i + 1}`,
      progress: Math.round((completed / groupWords.length) * 100),
      range: `${i * 25 + 1} - ${Math.min((i + 1) * 25, words.length)}`
    };
  });

  const getHardCountInGroup = (groupId: number) => {
    const groupWords = words.slice(groupId * 25, (groupId + 1) * 25);
    return groupWords.filter(w => srsData[w.id]?.difficulty === 'hard').length;
  };

  const getListeningCountInGroup = (groupId: number) => {
    const groupWords = words.slice(groupId * 25, (groupId + 1) * 25);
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
                <p className="text-[9px] font-bold text-rose-600 uppercase tracking-widest">{currentHard} en la lista</p>
              </div>
            </button>
            <button 
              onClick={() => handleStartSpecial('listening')}
              disabled={currentListen === 0}
              className={`w-full p-6 rounded-[2rem] border-2 transition-all flex items-center gap-5 group ${currentListen > 0 ? 'border-indigo-100 hover:border-indigo-500 bg-indigo-50/30' : 'opacity-40 grayscale'}`}
            >
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-lg shadow-lg">
                <Icon name="ear-listen" />
              </div>
              <div className="text-left">
                <h4 className="font-black text-slate-800 text-sm">Pronunciación</h4>
                <p className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest">{currentListen} marcadas</p>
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
    
    return (
      <div className="p-6 space-y-6 animate-in slide-in-from-right duration-300 pb-24">
        {renderSpecialModal()}
        <div className="flex items-center justify-between mb-2">
           <h3 className="text-xl font-black text-slate-800">Estudiando Objetivo {selectedGroupId + 1}</h3>
           <button onClick={() => onSelectGroup(null)} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full active:scale-95 transition-transform">Ver todos</button>
        </div>
        <div className="space-y-3">
          <MenuButton 
            icon="refresh" title="Repaso del Grupo" desc="Tarjetas de este objetivo" 
            onClick={() => onNavigate('flashcards')} 
            bgColor="bg-[#F3F0FF]" borderColor="border-indigo-100/50" textColor="text-indigo-900" subTextColor="text-indigo-600/80" iconBgColor="bg-white" iconColor="text-indigo-600" arrowColor="text-indigo-400"
            glowClass="glow-purple-neon"
          />
          <MenuButton 
            icon="auto_awesome" title="Repaso Especial" desc={`${groupHardCount} difíciles • ${groupListenCount} escucha`} 
            onClick={() => setSpecialModal({ type: 'review', groupId: selectedGroupId })} 
            bgColor="bg-rose-50/50" borderColor="border-rose-100/50" textColor="text-rose-950" subTextColor="text-rose-600/80" iconBgColor="bg-white" iconColor="text-rose-500" arrowColor="text-rose-400"
            badge={totalSpecial > 0 ? totalSpecial : undefined} disabled={totalSpecial === 0}
            glowClass="glow-purple-neon"
          />
          <MenuButton 
            icon="headphones" title="Reproductor del Grupo" desc="Audio Drill de este objetivo" 
            onClick={() => onNavigate('player')} 
            bgColor="bg-[#e0f7fa]/60" borderColor="border-[#b2ebf2]/50" textColor="text-cyan-900" subTextColor="text-cyan-600/80" iconBgColor="bg-white" iconColor="text-cyan-600" arrowColor="text-cyan-400"
            glowClass="glow-blue-neon"
          />
          <MenuButton 
            icon="ear_hearing" title="Reproductor Especial" desc="Audio Drill de listas" 
            onClick={() => setSpecialModal({ type: 'player', groupId: selectedGroupId })} 
            bgColor="bg-orange-50/50" borderColor="border-orange-100/50" textColor="text-orange-950" subTextColor="text-orange-600/80" iconBgColor="bg-white" iconColor="text-orange-500" arrowColor="text-orange-400"
            disabled={totalSpecial === 0}
            glowClass="glow-gold-neon"
          />
          <MenuButton 
            icon="edit" title="Escritura" desc="Traducción y dictado" 
            onClick={() => onNavigate('exercises')} 
            bgColor="bg-emerald-50/50" borderColor="border-emerald-100/50" textColor="text-emerald-950" subTextColor="text-emerald-600/80" iconBgColor="bg-white" iconColor="text-emerald-500" arrowColor="text-emerald-400"
            glowClass="glow-blue-neon"
          />
        </div>
      </div>
    );
  }

  const totalGlobalSpecial = hardCount + listeningCount;

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-500 pb-24">
      {renderSpecialModal()}
      
      {/* Header matching Dialectics Learning Path style */}
      <header className="pt-8 pb-2 text-center">
        <div className="mb-4 inline-flex items-center justify-center size-20 bg-white shadow-lg shadow-slate-200/40 rounded-full overflow-hidden border border-slate-50">
          <img src="/corgi_head_avatar.png" alt="Dialectics Logo" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-slate-800 mb-1">Ruta de Aprendizaje</h1>
        <div className="flex items-center justify-center gap-1.5 mt-2">
          <span className="material-symbols-outlined text-indigo-500 text-sm font-variation-fill">auto_awesome</span>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">{wordCount} Palabras en total</p>
        </div>
      </header>

      {/* Banner de Ruta Inteligente */}
      <div className="bg-white rounded-[2.5rem] p-5 shadow-sm border border-slate-100 overflow-hidden flex flex-col gap-3">
         <div className="w-full h-40 rounded-2xl overflow-hidden relative border border-slate-100 shadow-inner">
            <img src="/Ruta_Inteligente_a_la_Fluidez.png" alt="Ruta Inteligente" className="w-full h-full object-cover" />
         </div>
         <p className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest text-center leading-relaxed">Tu Plan de Vocabulario Diario Personalizado</p>
      </div>

      <div id="tour-objectives-grid" className="space-y-3">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Objetivos de Módulo</h3>
        <div className="grid grid-cols-2 gap-3">
           {groups.map(g => {
              const objectiveGlow = g.id % 3 === 0 ? 'glow-blue-neon' : g.id % 3 === 1 ? 'glow-gold-neon' : 'glow-purple-neon';
              return (
                <button 
                  key={g.id} 
                  onClick={() => onSelectGroup(g.id)} 
                  className={`glass-card p-5 rounded-3xl border border-white text-left group relative overflow-hidden flex flex-col justify-between min-h-[120px] scale-up-reactive transition-all ${objectiveGlow}`}
                >
                  <div className="relative z-10 w-full">
                    <h4 className="font-extrabold text-slate-800 text-sm tracking-tight">{g.title}</h4>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wide mt-0.5 mb-4">Palabras {g.range}</p>
                  </div>
                  <div className="relative z-10 w-full">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-black text-indigo-600">{g.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${g.progress}%` }}></div>
                    </div>
                  </div>
                  <div className="absolute -bottom-2 -right-2 text-indigo-50 opacity-20 group-hover:opacity-40 transition-opacity">
                     <span className="material-symbols-outlined text-5xl">check_circle</span>
                  </div>
                </button>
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
            bgColor="bg-[#F3F0FF]" borderColor="border-indigo-100/50" textColor="text-indigo-900" subTextColor="text-indigo-600/80" iconBgColor="bg-white" iconColor="text-indigo-600" arrowColor="text-indigo-400"
            glowClass="glow-purple-neon"
          />
          <MenuButton 
            domId="tour-especial-btn"
            icon="auto_awesome" title="Repaso Especial" desc={`${hardCount} difíciles • ${listeningCount} escucha`} 
            onClick={() => setSpecialModal({ type: 'review' })} 
            bgColor="bg-rose-50/50" borderColor="border-rose-100/50" textColor="text-rose-950" subTextColor="text-rose-600/80" iconBgColor="bg-white" iconColor="text-rose-500" arrowColor="text-rose-400"
            badge={totalGlobalSpecial > 0 ? totalGlobalSpecial : undefined} disabled={totalGlobalSpecial === 0}
            glowClass="glow-purple-neon"
          />
          <MenuButton 
            icon="headphones" title="Reproductor General" desc="Escucha todo el módulo" 
            onClick={() => onNavigate('player_all')} 
            bgColor="bg-[#e0f7fa]/60" borderColor="border-[#b2ebf2]/50" textColor="text-cyan-900" subTextColor="text-cyan-600/80" iconBgColor="bg-white" iconColor="text-cyan-600" arrowColor="text-cyan-400"
            glowClass="glow-blue-neon"
          />
          <MenuButton 
            icon="ear_hearing" title="Reproductor Especial" desc="Elige: Difíciles o Pronunciación" 
            onClick={() => setSpecialModal({ type: 'player' })} 
            bgColor="bg-orange-50/50" borderColor="border-orange-100/50" textColor="text-orange-950" subTextColor="text-orange-600/80" iconBgColor="bg-white" iconColor="text-orange-500" arrowColor="text-orange-400"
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
