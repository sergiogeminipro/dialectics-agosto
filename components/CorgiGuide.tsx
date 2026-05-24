import React, { useState, useEffect } from 'react';
import { Icon } from '../constants';
import { GlobalViewState } from '../types';

interface Props {
  currentView: GlobalViewState;
  moduleId?: string | null;
}

// Mapa de Emojis de Corgi a sus imágenes JPG copiadas en public/
const CORGI_SPRITES = {
  wink: "/IMG-20260120-WA0013.jpg",
  happy: "/IMG-20260120-WA0015.jpg",
  surprised: "/IMG-20260120-WA0020.jpg",
  sad: "/IMG-20260120-WA0023.jpg",
  smart: "/IMG-20260120-WA0027.jpg",
  thinking: "/IMG-20260120-WA0030.jpg",
  inLove: "/IMG-20260120-WA0040.jpg",
  sleepy: "/IMG-20260120-WA0045.jpg",
  studying: "/IMG-20260120-WA0050.jpg",
  proud: "/IMG-20260120-WA0056.jpg",
  logo: "/logo.jpg"
};

// Consejos contextuales según la vista activa
const GET_CONTEXTUAL_GUIDANCE = (view: GlobalViewState) => {
  switch (view) {
    case 'selector':
      return {
        sprite: CORGI_SPRITES.wink,
        text: "¡Hola! Soy Corgi 🐶. Selecciona un Módulo de aprendizaje abajo o inicia una conversación interactiva con mi Tutor IA arriba. ¡Hagamos brillar tu inglés!"
      };
    case 'global_tutor':
      return {
        sprite: CORGI_SPRITES.smart,
        text: "¡Estás con mi Tutor IA! Pulsa 'Iniciar Diálogo' para hablar con voz real y natural en inglés. También puedes escribirle tus dudas."
      };
    case 'user_hub':
      return {
        sprite: CORGI_SPRITES.proud,
        text: "¡Mira tus estadísticas de estudio! Configura tus metas diarias de palabras y lecciones a la derecha para mantener tu racha al máximo. 🔥"
      };
    case 'module':
      return {
        sprite: CORGI_SPRITES.studying,
        text: "¡Este es tu plan de estudio! Te recomiendo hacer un 'Repaso General' con flashcards o escuchar el 'Reproductor General' para entrenar tu oído."
      };
    default:
      return {
        sprite: CORGI_SPRITES.happy,
        text: "¡Hola! Estoy aquí para acompañarte en tu ruta. Si tienes dudas, pulsa sobre mí para obtener consejos prácticos en esta sección."
      };
  }
};

const CorgiGuide: React.FC<Props> = ({ currentView, moduleId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasNewTip, setHasNewTip] = useState(false);
  const [animateBounce, setAnimateBounce] = useState(false);

  const guidance = GET_CONTEXTUAL_GUIDANCE(currentView);

  // Cada vez que cambia de vista, rebota el Corgi e ilumina un aviso de nuevo tip
  useEffect(() => {
    setAnimateBounce(true);
    setHasNewTip(true);
    setIsOpen(true); // Abre el globo al cambiar de vista para guiar al usuario

    const timer = setTimeout(() => {
      setAnimateBounce(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, [currentView, moduleId]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (hasNewTip) setHasNewTip(false);
  };

  return (
    <div className="fixed left-6 bottom-28 z-[200] max-w-[280px] pointer-events-none">
      <div className="relative flex items-end gap-3 pointer-events-auto">
        
        {/* Globo de diálogo (Speech Bubble) */}
        {isOpen && (
          <div className="bg-white/95 backdrop-blur-md rounded-[2rem] p-4 shadow-2xl border border-indigo-100 flex flex-col gap-2 relative bottom-2 animate-in slide-in-from-left duration-300">
            {/* Esquina inferior izquierda del bocadillo */}
            <div className="absolute left-[-8px] bottom-6 w-4 h-4 bg-white border-l border-b border-indigo-100 rotate-45 z-[-1]"></div>
            
            {/* Botón de cerrar bocadillo */}
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 p-1 flex items-center justify-center rounded-full active:scale-95 transition-transform"
            >
              <Icon name="xmark" className="text-[10px]" />
            </button>
            
            <p className="text-[10px] font-black uppercase text-indigo-500 tracking-wider flex items-center gap-1.5 leading-none mt-1">
              <span className="material-symbols-outlined text-xs">auto_awesome</span> Corgi Guía
            </p>
            
            <p className="text-[11px] font-bold text-slate-600 leading-relaxed pr-3 select-none">
              {guidance.text}
            </p>
          </div>
        )}

        {/* Corgi Mascot Button con Halo Dorado Pulsante Constante */}
        <button
          onClick={handleToggle}
          className={`relative size-16 shrink-0 rounded-full bg-white p-1 border-2 border-white cursor-pointer active:scale-90 transition-transform ${
            animateBounce ? 'animate-bounce' : ''
          } shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)]`}
        >
          {/* Halo Neón Dorado Detrás */}
          <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-500 opacity-70 blur-xs animate-pulse-glow-gold z-[-1]"></div>

          <div className="w-full h-full rounded-full overflow-hidden bg-slate-50 border border-amber-100 shadow-inner flex items-center justify-center">
            <img src={guidance.sprite} alt="Corgi Companion" className="w-full h-full object-cover scale-[1.08] origin-center" />
          </div>

          {/* Notificación roja de tip nuevo */}
          {hasNewTip && !isOpen && (
            <span className="absolute top-0 right-0 size-3 bg-rose-500 border-2 border-white rounded-full animate-ping"></span>
          )}
        </button>

      </div>
    </div>
  );
};

export default CorgiGuide;
