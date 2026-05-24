import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Icon } from '../constants';
import { GlobalViewState } from '../types';

interface Props {
  currentView: GlobalViewState;
  moduleId?: string | null;
}

const CORGI_SPRITES = {
  posePointing:    "/webp_320/profesor_explicando.webp",
  poseExplaining:  "/webp_320/profesor_explicando.webp",
  poseThinking:    "/webp_320/pensando.webp",
  poseCelebrating: "/webp_320/objetivo_alcanzado.webp",
  poseGreeting:    "/webp_320/saludo_tutor.webp",
};

interface TourStep {
  targetId: string;
  text: string;
  sprite: string;
}

const TOUR_STEPS: Record<GlobalViewState, TourStep[]> = {
  selector: [
    { targetId: "tour-tutor-btn",    text: "¡Hello there! Soy Corgi 🎓, tu tutor personal de Cambridge. He diseñado este Tutor Maestro IA para que puedas charlar conmigo en inglés en tiempo real. ¡No tengas pena, estoy aquí para guiarte paso a paso! 🇬🇧", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-modules-list", text: "¡Mira por aquí! 🐾 Estos son tus Diccionarios Base. Están organizados con mucho cariño de principiante a experto. Te sugiero que iniciemos en el Módulo 1 para calentar motores.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-custom-list",  text: "¿Tienes tu propio vocabulario? ¡Fabuloso! En esta sección puedes crear tus Listas Personalizadas e incluso importar palabras automáticamente desde cualquier texto, URL o Excel. ¡Es tu espacio!", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-backup-card",  text: "¡Un consejo de amigo! 💾 Usa el Snapshot Backup para descargar una copia de seguridad de tu racha y progreso. Así nunca perderás tus logros si estudias desde otro dispositivo.", sprite: CORGI_SPRITES.poseCelebrating }
  ],
  module: [
    { targetId: "tour-objectives-grid", text: "¡Excelente elección! 🎯 He dividido este módulo en cómodos Objetivos de 25 palabras. Así podrás avanzar sin presiones ni estrés, disfrutando el camino todos los días.", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-repaso-btn",      text: "¡Esta es la clave de todo! ⚡ El Repaso General usa un sistema inteligente de repetición espaciada. Te mostraré las palabras justo antes de que las vayas a olvidar para fijarlas en tu memoria.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-especial-btn",    text: "¿Alguna palabra se te resiste? ¡No te preocupes! El Repaso Especial está diseñado para enfocarnos únicamente en tus palabras difíciles o las que necesitas practicar al oído.", sprite: CORGI_SPRITES.poseThinking },
    { targetId: "tour-stories-btn",     text: "¡La parte más divertida! 📖 Aquí generaremos Historias Cortas con IA que usan exactamente las palabras que estás aprendiendo hoy. ¡Léelas e imita mi pronunciación!", sprite: CORGI_SPRITES.poseCelebrating }
  ],
  global_tutor: [
    { targetId: "tour-dialog-btn",  text: "¡Es hora de hablar! 🗣️ Pulsa Iniciar Diálogo para que charlemos por voz. Analizaré tu pronunciación de forma amigable y te ayudaré a sonar súper natural.", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-suggestions", text: "¿Te quedaste sin palabras? ¡Tranquilo! 💡 He preparado estas Sugerencias Rápidas con temas divertidos o dudas de gramática para romper el hielo en cualquier momento.", sprite: CORGI_SPRITES.poseThinking }
  ],
  user_hub: [
    { targetId: "tour-xp-card",     text: "¡Tu esfuerzo da frutos! 📈 Aquí puedes ver tu Nivel Actual y la experiencia (XP) que has acumulado estudiando. ¡Cada lección te hace más fuerte!", sprite: CORGI_SPRITES.poseCelebrating },
    { targetId: "tour-streak-card", text: "¡Mantén encendido ese fuego! 🔥 Tu Racha de Estudio muestra cuántos días seguidos has practicado. Solo necesitas repasar un poco al día para mantenerla.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-calendar",    text: "¡Tu constancia es hermosa! 📅 Este Calendario de Actividad registra tus días de práctica de las últimas semanas. ¡Verlo lleno de color te motivará un montón!", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-goals",       text: "¡Tú marcas el ritmo! ⚙️ Modifica tus Metas Diarias de palabras nuevas o lecciones para adaptar el aprendizaje a tu rutina y horario de la forma más cómoda.", sprite: CORGI_SPRITES.poseThinking }
  ]
};

const playBark = () => {
  const audio = new Audio('/corgi_bark.mp3');
  audio.volume = 0.35;
  audio.play().catch(() => {});
};

type CompanionMode = 'mini' | 'bubble' | 'tour';

const CorgiGuide: React.FC<Props> = ({ currentView, moduleId }) => {
  const [mode, setMode]               = useState<CompanionMode>('mini');
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [tourCoords, setTourCoords]   = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [tourPos, setTourPos]         = useState<{ top: number; left: number } | null>(null);

  // Posición arrastrable del compañero (esquina inferior derecha por defecto)
  const [position, setPosition] = useState({ x: 16, y: 140 }); // x=left from right edge, y=bottom
  const [isDragging, setIsDragging]   = useState(false);
  const dragStart = useRef<{ mx: number; my: number; px: number; py: number } | null>(null);
  const companionRef = useRef<HTMLDivElement>(null);

  const steps = TOUR_STEPS[currentView] || [];
  const activeStep = steps[currentStepIdx];

  // Auto-iniciar tour la primera vez en cada vista
  useEffect(() => {
    const hasCompleted = localStorage.getItem(`hasCompletedTour_${currentView}`);
    setCurrentStepIdx(0);
    if (!hasCompleted && steps.length > 0) {
      setMode('tour');
      playBark();
    } else {
      setMode('mini');
    }
  }, [currentView, moduleId]);

  // Recalcular posición del tour
  useEffect(() => {
    if (mode !== 'tour' || !activeStep) {
      setTourCoords(null);
      setTourPos(null);
      return;
    }

    const updatePosition = () => {
      const el = document.getElementById(activeStep.targetId);
      if (el) {
        const rect = el.getBoundingClientRect();
        const sTop  = window.scrollY;
        const sLeft = window.scrollX;
        setTourCoords({ top: rect.top + sTop, left: rect.left + sLeft, width: rect.width, height: rect.height });
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const below = rect.top < window.innerHeight / 2;
        setTourPos({
          top:  below ? rect.top + sTop + rect.height + 16 : rect.top + sTop - 210,
          left: Math.max(16, Math.min(window.innerWidth - 296, rect.left + sLeft + (rect.width - 280) / 2))
        });
      } else {
        setTourCoords(null);
        setTourPos({ top: window.innerHeight - 260 + window.scrollY, left: 16 });
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [mode, currentStepIdx, activeStep, currentView]);

  const handleNext = () => {
    if (currentStepIdx < steps.length - 1) {
      setCurrentStepIdx(i => i + 1);
      playBark();
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStepIdx > 0) {
      setCurrentStepIdx(i => i - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem(`hasCompletedTour_${currentView}`, 'true');
    setMode('mini');
  };

  const handleStartTour = () => {
    setCurrentStepIdx(0);
    setMode('tour');
    playBark();
  };

  // ─── Drag logic & Resize containment ───────────────────────────
  // Keep Corgi within bounds on window resize or mode changes
  useEffect(() => {
    const handleResize = () => {
      const corgiWidth = mode === 'mini' ? 64 : 80;
      const corgiHeight = mode === 'mini' ? 64 : 80;
      const containerWidth = Math.min(448, window.innerWidth);
      const containerHeight = window.innerHeight;

      const maxLimitX = containerWidth - corgiWidth - 8;
      const maxLimitY = containerHeight - corgiHeight - 16;

      setPosition(prev => {
        const clampedX = Math.max(8, Math.min(maxLimitX, prev.x));
        const clampedY = Math.max(16, Math.min(maxLimitY, prev.y));
        if (clampedX !== prev.x || clampedY !== prev.y) {
          return { x: clampedX, y: clampedY };
        }
        return prev;
      });
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Run initial positioning bounds check
    return () => window.removeEventListener('resize', handleResize);
  }, [mode]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = { mx: e.clientX, my: e.clientY, px: position.x, py: position.y };
    setIsDragging(false);
  }, [position]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const dx = dragStart.current.mx - e.clientX; // inverted because x is right-offset
    const dy = dragStart.current.my - e.clientY; // inverted because y is bottom-offset
    const moved = Math.abs(e.clientX - dragStart.current.mx) + Math.abs(e.clientY - dragStart.current.my);
    if (moved > 4) setIsDragging(true);

    const containerWidth = Math.min(448, window.innerWidth);
    const corgiWidth = mode === 'mini' ? 64 : 80;
    const corgiHeight = mode === 'mini' ? 64 : 80;

    const maxLimitX = containerWidth - corgiWidth - 8;
    const maxLimitY = window.innerHeight - corgiHeight - 16;

    const newX = Math.max(8, Math.min(maxLimitX, dragStart.current.px + dx));
    const newY = Math.max(16, Math.min(maxLimitY, dragStart.current.py + dy));
    setPosition({ x: newX, y: newY });
  }, [mode]);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    dragStart.current = null;
  }, []);

  const handleCompanionClick = () => {
    if (isDragging) { setIsDragging(false); return; }
    if (mode === 'mini')   setMode('bubble');
    else if (mode === 'bubble') setMode('mini');
  };

  // ─── TOUR MODE ────────────────────────────────────────────────
  if (mode === 'tour' && activeStep && tourPos) {
    return (
      <>
        {/* Overlay */}
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px] z-[190]" onClick={handleComplete} />

        {/* Neon focus ring */}
        {tourCoords && (
          <div
            className="absolute rounded-[2rem] border-4 border-amber-400 pointer-events-none z-[195] transition-all duration-500"
            style={{ top: tourCoords.top - 6, left: tourCoords.left - 6, width: tourCoords.width + 12, height: tourCoords.height + 12,
              boxShadow: '0 0 18px 4px rgba(251,191,36,0.55), 0 0 40px 8px rgba(251,191,36,0.18)' }}
          />
        )}

        {/* Tour bubble + Corgi figure */}
        <div
          className="absolute z-[200] flex flex-col items-center gap-2 w-[280px] pointer-events-auto transition-all duration-500"
          style={{ top: tourPos.top, left: tourPos.left }}
        >
          {/* Bubble */}
          <div className="w-full bg-white rounded-[1.6rem] p-4 shadow-2xl border border-amber-100 flex flex-col gap-2 relative">
            <div className="flex justify-between items-center text-[9px] font-black text-slate-400 uppercase tracking-widest">
              <span>Paso {currentStepIdx + 1}/{steps.length}</span>
              <button onClick={handleComplete} className="text-[8px] text-indigo-500 font-black hover:text-indigo-700">
                Saltar
              </button>
            </div>
            <p className="text-[11px] font-semibold text-slate-600 leading-relaxed select-none">{activeStep.text}</p>
            <div className="flex justify-between items-center mt-1 pt-2 border-t border-slate-100 gap-2">
              <button onClick={handlePrev} disabled={currentStepIdx === 0}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg text-[9px] font-black uppercase tracking-wider disabled:opacity-30">
                Atrás
              </button>
              <button onClick={handleNext}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[9px] font-black uppercase tracking-wider shadow shadow-indigo-200">
                {currentStepIdx === steps.length - 1 ? '¡Entendido!' : 'Siguiente →'}
              </button>
            </div>
          </div>

          {/* Corgi figure */}
          <div className="relative animate-float shrink-0 select-none">
            <div className="absolute inset-0 bg-amber-300/30 blur-xl rounded-full z-[-1]" />
            <img src={activeStep.sprite} alt="Corgi Tutor"
              className="w-28 h-28 object-contain drop-shadow-[0_6px_18px_rgba(245,158,11,0.5)]" />
          </div>
        </div>
      </>
    );
  }

  // ─── MINI / BUBBLE MODE (draggable inside max-w-md container) ──
  const fixedStyle: React.CSSProperties = {
    position: 'absolute',
    right:  position.x,
    bottom: position.y,
    zIndex: 200,
    touchAction: 'none',
    userSelect: 'none',
    cursor: isDragging ? 'grabbing' : 'grab',
  };

  const isLeft = position.x > (Math.min(448, window.innerWidth) / 2);
  const isTop = position.y > (window.innerHeight - 250);

  const bubbleClasses = `absolute w-64 bg-white/95 backdrop-blur-md rounded-[1.6rem] p-4 shadow-2xl border border-indigo-100 flex flex-col gap-3 ${
    isTop ? 'top-full mt-3' : 'bottom-full mb-3'
  } ${
    isLeft ? 'left-0' : 'right-0'
  }`;

  const tailClasses = `absolute w-4 h-4 bg-white rotate-45 border-indigo-100 ${
    isTop ? '-top-2 border-t border-l' : '-bottom-2 border-r border-b'
  } ${
    isLeft ? 'left-8' : 'right-8'
  }`;

  return (
    <div className="fixed inset-x-0 bottom-0 top-0 max-w-md mx-auto pointer-events-none z-[200]">
      <div className="relative w-full h-full">
        <div ref={companionRef} style={fixedStyle} className="pointer-events-auto">

          {/* Bubble dialog (only in bubble mode) */}
          {mode === 'bubble' && (
            <div className={bubbleClasses} style={{ animation: 'slideUpIn 0.25s ease-out' }}>

              {/* Close button */}
              <button onClick={() => setMode('mini')}
                className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 active:scale-90 transition-transform">
                <span className="material-symbols-outlined text-sm">close</span>
              </button>

              <p className="text-[10px] font-black uppercase text-indigo-500 tracking-wider flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">school</span> Tutor Corgi
              </p>

              <p className="text-[11px] font-semibold text-slate-600 leading-relaxed select-none pr-4">
                ¿Deseas que te muestre cómo funciona esta pantalla?
              </p>

              {steps.length > 0 && (
                <button onClick={handleStartTour}
                  className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-100 rounded-xl text-[9px] font-black uppercase tracking-wider transition-colors">
                  🎓 Iniciar Guía
                </button>
              )}

              {/* Tail */}
              <div className={tailClasses} />
            </div>
          )}

          {/* ─── Draggable Corgi Head ─── */}
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onClick={handleCompanionClick}
            className="relative select-none"
            style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
          >
            {/* Pulsing halo — always on, no circle container */}
            <div className={`absolute inset-1 rounded-full blur-lg z-[-1] transition-all duration-300 ${
              mode === 'bubble'
                ? 'bg-indigo-400/50 scale-125'
                : 'bg-amber-400/40 animate-pulse'
            }`} />

            <img
              src="/corgi_head_avatar.png"
              alt="Corgi Companion"
              className={`object-contain drop-shadow-[0_6px_16px_rgba(245,158,11,0.5)] transition-all duration-300 ${
                mode === 'mini'
                  ? 'w-16 h-16 hover:scale-110'
                  : 'w-20 h-20 scale-105'
              }`}
              draggable={false}
            />

            {/* Small pulse dot indicator */}
            {mode === 'mini' && (
              <span className="absolute top-1 right-1 w-3 h-3 bg-indigo-500 rounded-full border-2 border-white animate-ping opacity-75" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CorgiGuide;
