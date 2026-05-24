import React, { useState, useEffect, useRef } from 'react';
import { Icon } from '../constants';
import { GlobalViewState } from '../types';

interface Props {
  currentView: GlobalViewState;
  moduleId?: string | null;
}
const CORGI_SPRITES = {
  wink: "/corgi_pose_greeting.png",
  happy: "/corgi_pose_celebrating.png",
  surprised: "/corgi_pose_thinking.png",
  sad: "/corgi_pose_thinking.png",
  smart: "/corgi_pose_explaining.png",
  thinking: "/corgi_pose_thinking.png",
  inLove: "/corgi_pose_greeting.png",
  sleepy: "/corgi_pose_thinking.png",
  studying: "/corgi_pose_pointing.png",
  proud: "/corgi_pose_celebrating.png",
  logo: "/corgi_head_avatar.png",
  posePointing: "/corgi_pose_pointing.png",
  poseExplaining: "/corgi_pose_explaining.png",
  poseThinking: "/corgi_pose_thinking.png",
  poseCelebrating: "/corgi_pose_celebrating.png",
  poseGreeting: "/corgi_pose_greeting.png"
};

interface TourStep {
  targetId: string;
  text: string;
  sprite: string;
}

const TOUR_STEPS: Record<GlobalViewState, TourStep[]> = {
  selector: [
    {
      targetId: "tour-tutor-btn",
      text: "¡Hello there! Soy Corgi 🎓, tu tutor personal de Cambridge. He diseñado este Tutor Maestro IA para que puedas charlar conmigo en inglés en tiempo real. ¡No tengas pena, estoy aquí para guiarte paso a paso! 🇬🇧",
      sprite: CORGI_SPRITES.poseGreeting
    },
    {
      targetId: "tour-modules-list",
      text: "¡Mira por aquí! 🐾 Estos son tus Diccionarios Base. Están organizados con mucho cariño de principiante a experto. Te sugiero que iniciemos en el Módulo 1 para calentar motores.",
      sprite: CORGI_SPRITES.posePointing
    },
    {
      targetId: "tour-custom-list",
      text: "¿Tienes tu propio vocabulario? ¡Fabuloso! En esta sección puedes crear tus Listas Personalizadas e incluso importar palabras automáticamente desde cualquier texto, URL o Excel. ¡Es tu espacio!",
      sprite: CORGI_SPRITES.poseExplaining
    },
    {
      targetId: "tour-backup-card",
      text: "¡Un consejo de amigo! 💾 Usa el Snapshot Backup para descargar una copia de seguridad de tu racha y progreso. Así nunca perderás tus logros si estudias desde otro dispositivo.",
      sprite: CORGI_SPRITES.poseCelebrating
    }
  ],
  module: [
    {
      targetId: "tour-objectives-grid",
      text: "¡Excelente elección! 🎯 He dividido este módulo en cómodos Objetivos de 25 palabras. Así podrás avanzar sin presiones ni estrés, disfrutando el camino todos los días.",
      sprite: CORGI_SPRITES.poseExplaining
    },
    {
      targetId: "tour-repaso-btn",
      text: "¡Esta es la clave de todo! ⚡ El Repaso General usa un sistema inteligente de repetición espaciada. Te mostraré las palabras justo antes de que las vayas a olvidar para fijarlas en tu memoria.",
      sprite: CORGI_SPRITES.posePointing
    },
    {
      targetId: "tour-especial-btn",
      text: "¿Alguna palabra se te resiste? ¡No te preocupes! El Repaso Especial está diseñado para enfocarnos únicamente en tus palabras difíciles o las que necesitas practicar al oído.",
      sprite: CORGI_SPRITES.poseThinking
    },
    {
      targetId: "tour-stories-btn",
      text: "¡La parte más divertida! 📖 Aquí generaremos Historias Cortas con IA que usan exactamente las palabras que estás aprendiendo hoy. ¡Léelas e imita mi pronunciación!",
      sprite: CORGI_SPRITES.poseCelebrating
    }
  ],
  global_tutor: [
    {
      targetId: "tour-dialog-btn",
      text: "¡Es hora de hablar! 🗣️ Pulsa Iniciar Diálogo para que charlemos por voz. Analizaré tu pronunciación de forma amigable y te ayudaré a sonar súper natural.",
      sprite: CORGI_SPRITES.poseGreeting
    },
    {
      targetId: "tour-suggestions",
      text: "¿Te quedaste sin palabras? ¡Tranquilo! 💡 He preparado estas Sugerencias Rápidas con temas divertidos o dudas de gramática para romper el hielo en cualquier momento.",
      sprite: CORGI_SPRITES.poseThinking
    }
  ],
  user_hub: [
    {
      targetId: "tour-xp-card",
      text: "¡Tu esfuerzo da frutos! 📈 Aquí puedes ver tu Nivel Actual y la experiencia (XP) que has acumulado estudiando. ¡Cada lección te hace más fuerte!",
      sprite: CORGI_SPRITES.poseCelebrating
    },
    {
      targetId: "tour-streak-card",
      text: "¡Mantén encendido ese fuego! 🔥 Tu Racha de Estudio muestra cuántos días seguidos has practicado. Solo necesitas repasar un poco al día para mantenerla.",
      sprite: CORGI_SPRITES.posePointing
    },
    {
      targetId: "tour-calendar",
      text: "¡Tu constancia es hermosa! 📅 Este Calendario de Actividad registra tus días de práctica de las últimas semanas. ¡Verlo lleno de color te motivará un montón!",
      sprite: CORGI_SPRITES.poseExplaining
    },
    {
      targetId: "tour-goals",
      text: "¡Tú marcas el ritmo! ⚙️ Modifica tus Metas Diarias de palabras nuevas o lecciones para adaptar el aprendizaje a tu rutina y horario de la forma más cómoda.",
      sprite: CORGI_SPRITES.poseThinking
    }
  ]
};

const playBark = () => {
  const audio = new Audio('/corgi_bark.mp3');
  audio.volume = 0.35;
  audio.play().catch(e => console.log("Audio autoplay blocked by browser:", e));
};

const CorgiGuide: React.FC<Props> = ({ currentView, moduleId }) => {
  const [tourActive, setTourActive] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [corgiPos, setCorgiPos] = useState<{ top: number; left: number } | null>(null);

  const steps = TOUR_STEPS[currentView] || [];
  const activeStep = steps[currentStepIdx];

  // Comprueba si el usuario ya vio la guía para esta pantalla
  useEffect(() => {
    const hasCompleted = localStorage.getItem(`hasCompletedTour_${currentView}`);
    if (!hasCompleted && steps.length > 0) {
      // Inicia automáticamente la guía la primera vez
      setTourActive(true);
      setCurrentStepIdx(0);
      setIsOpen(true);
    } else {
      setTourActive(false);
      setIsOpen(false);
    }
  }, [currentView, moduleId]);

  // Reproducir ladrido al cambiar de paso o al activar el tour
  useEffect(() => {
    if (tourActive && activeStep) {
      playBark();
    }
  }, [currentStepIdx, tourActive]);

  useEffect(() => {
    if (isOpen) {
      playBark();
    }
  }, [isOpen]);

  // Recalcula coordenadas del elemento objetivo para mover al Corgi suavemente
  useEffect(() => {
    if (!tourActive || !activeStep) {
      setCoords(null);
      setCorgiPos(null);
      return;
    }

    const updatePosition = () => {
      const el = document.getElementById(activeStep.targetId);
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollLeft = window.scrollX || document.documentElement.scrollLeft;

        const currentCoords = {
          top: rect.top + scrollTop,
          left: rect.left + scrollLeft,
          width: rect.width,
          height: rect.height
        };
        setCoords(currentCoords);

        // Hace scroll suave para centrar el elemento si es necesario
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Posiciona al Corgi flotante
        const showBelow = rect.top < window.innerHeight / 2;
        if (showBelow) {
          setCorgiPos({
            top: rect.top + scrollTop + rect.height + 16,
            left: Math.max(16, Math.min(window.innerWidth - 300, rect.left + scrollLeft + (rect.width - 280) / 2))
          });
        } else {
          setCorgiPos({
            top: rect.top + scrollTop - 190,
            left: Math.max(16, Math.min(window.innerWidth - 300, rect.left + scrollLeft + (rect.width - 280) / 2))
          });
        }
      } else {
        // Fallback si no encuentra el elemento en el DOM
        setCoords(null);
        setCorgiPos({
          top: window.innerHeight - 240 + window.scrollY,
          left: 16 + window.scrollX
        });
      }
    };

    updatePosition();
    // Re-posicionar si cambia el tamaño
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [tourActive, currentStepIdx, activeStep, currentView]);

  const handleNext = () => {
    if (currentStepIdx < steps.length - 1) {
      setCurrentStepIdx(currentStepIdx + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStepIdx > 0) {
      setCurrentStepIdx(currentStepIdx - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem(`hasCompletedTour_${currentView}`, "true");
    setTourActive(false);
    setIsOpen(false);
  };

  const handleStartTourManual = () => {
    setTourActive(true);
    setCurrentStepIdx(0);
    setIsOpen(true);
  };

  // Render para el Tour Activo
  if (tourActive && activeStep && corgiPos) {
    return (
      <>
        {/* Overlay de fondo semitransparente */}
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-[190] pointer-events-auto" onClick={handleComplete} />

        {/* Borde brillante del botón enfocado (Foco Neón) */}
        {coords && (
          <div 
            className="absolute rounded-[2rem] border-4 border-amber-400 glow-gold-neon pointer-events-none z-[195] transition-all duration-500 ease-out-back"
            style={{
              top: coords.top - 6,
              left: coords.left - 6,
              width: coords.width + 12,
              height: coords.height + 12
            }}
          />
        )}

        {/* Contenedor del Corgi de Cambridge Translación Suave */}
        <div 
          className="absolute z-[200] flex flex-col items-center gap-3 w-[280px] pointer-events-auto transition-all duration-500 ease-out-back"
          style={{
            top: corgiPos.top,
            left: corgiPos.left
          }}
        >
          {/* Globo de diálogo contextual */}
          <div className="w-full bg-white rounded-[2rem] p-4 shadow-2xl border border-amber-100 flex flex-col gap-2 relative">
            {/* Indicador de pasos */}
            <div className="flex justify-between items-center text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mt-1">
              <span>Instrucción {currentStepIdx + 1}/{steps.length}</span>
              <button onClick={handleComplete} className="text-[8px] text-indigo-500 hover:text-indigo-700 tracking-tight font-black">Saltar</button>
            </div>

            <p className="text-[11px] font-bold text-slate-600 leading-relaxed select-none">
              {activeStep.text}
            </p>

            {/* Controles de Navegación del Tour */}
            <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-50 gap-2">
              <button 
                onClick={handlePrev} 
                disabled={currentStepIdx === 0}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg text-[9px] font-black uppercase tracking-wider disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Atrás
              </button>
              
              <button 
                onClick={handleNext}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[9px] font-black uppercase tracking-wider shadow-md shadow-indigo-100"
              >
                {currentStepIdx === steps.length - 1 ? 'Entendido' : 'Siguiente'}
              </button>
            </div>
          </div>

          {/* Figura del Corgi interactiva (Profesor de Cambridge) */}
          <div className="relative animate-float pointer-events-auto select-none mt-2 shrink-0">
            <div className="absolute inset-2 bg-gradient-to-tr from-amber-400 to-yellow-300 opacity-40 blur-md rounded-full z-[-1]"></div>
            <img 
              src={activeStep.sprite} 
              alt="Cambridge Corgi" 
              className="w-28 h-28 object-contain filter drop-shadow-[0_8px_20px_rgba(245,158,11,0.55)] transition-transform hover:scale-110" 
            />
          </div>
        </div>
      </>
    );
  }

  // Render de la mascota minimizada flotante (cuando la guía está cerrada)
  return (
    <div className="fixed left-6 bottom-28 z-[200] max-w-[280px] pointer-events-none">
      <div className="relative flex items-end gap-3 pointer-events-auto">
        
        {/* Globo de diálogo cuando se expande de forma manual */}
        {isOpen && (
          <div className="bg-white/95 backdrop-blur-md rounded-[2rem] p-4 shadow-2xl border border-indigo-100 flex flex-col gap-2 relative bottom-2 animate-in slide-in-from-left duration-300">
            <div className="absolute left-[-8px] bottom-6 w-4 h-4 bg-white border-l border-b border-indigo-100 rotate-45 z-[-1]"></div>
            
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 p-1 flex items-center justify-center rounded-full active:scale-95 transition-transform"
            >
              <Icon name="xmark" className="text-[10px]" />
            </button>
            
            <p className="text-[10px] font-black uppercase text-indigo-500 tracking-wider flex items-center gap-1.5 leading-none mt-1">
              <span className="material-symbols-outlined text-xs">auto_awesome</span> Asistente Corgi
            </p>
            
            <p className="text-[11px] font-bold text-slate-600 leading-relaxed pr-3 select-none">
              ¿Deseas que te muestre los detalles de esta pantalla nuevamente?
            </p>

            {steps.length > 0 && (
              <button 
                onClick={handleStartTourManual}
                className="w-full mt-1 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-100 rounded-xl text-[9px] font-black uppercase tracking-wider text-center"
              >
                Iniciar Guía
              </button>
            )}
          </div>
        )}

        {/* Corgi Button con Halo Dorado Pulsante Constante sin círculo (Cabeza flotante animada) */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="relative pointer-events-auto cursor-pointer active:scale-95 transition-transform animate-float select-none focus:outline-none shrink-0"
        >
          {/* Halo de luz suave detrás de la cabeza del perro */}
          <div className="absolute inset-2 bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-400 opacity-50 blur-md rounded-full z-[-1]"></div>
          
          <img 
            src="/corgi_head_avatar.png" 
            alt="Corgi Companion" 
            className="w-24 h-24 object-contain filter drop-shadow-[0_8px_16px_rgba(245,158,11,0.45)] transition-transform hover:scale-110" 
          />
        </button>

      </div>
    </div>
  );
};

export default CorgiGuide;
