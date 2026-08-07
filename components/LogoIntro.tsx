import React, { useRef, useState, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';

interface Props {
  onFinish: () => void;
}

/**
 * LogoIntro — Se muestra CADA VEZ que el usuario inicia sesión.
 * Reproduce Logo_transformation_for_app_delpmaspu_.mp4 (animación del logo).
 * Se puede saltar en cualquier momento.
 */
const LogoIntro: React.FC<Props> = ({ onFinish }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showPlayFallback, setShowPlayFallback] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [mounted, setMounted] = useState(false);

  const finishWithTransition = useCallback(() => {
    setFadeOut(true);
    setTimeout(() => onFinish(), 500);
  }, [onFinish]);

  useEffect(() => {
    setMounted(true);
    const playVideo = async () => {
      if (videoRef.current) {
        try {
          await videoRef.current.play();
        } catch (err) {
          console.log('Logo autoplay blocked, showing fallback.', err);
          setShowPlayFallback(true);
        }
      }
    };
    // Pequeña pausa para la animación de montaje
    const t = setTimeout(playVideo, 100);
    return () => clearTimeout(t);
  }, []);

  const handleFallbackClick = () => {
    if (videoRef.current) {
      videoRef.current.play().then(() => {
        setShowPlayFallback(false);
      }).catch(() => {
        // Si falla igualmente, saltamos el intro del logo
        finishWithTransition();
      });
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[998] bg-slate-950 flex items-center justify-center overflow-hidden transition-opacity duration-500 ${
        fadeOut ? 'opacity-0' : mounted ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Video del Logo — llena toda la pantalla */}
      <video
        ref={videoRef}
        src="/Logo_transformation_for_app_delpmaspu_.mp4"
        className="absolute inset-0 w-full h-full object-contain z-[1000] bg-slate-950"
        playsInline
        onEnded={finishWithTransition}
      />

      {/* Botón Saltar — siempre visible */}
      <button
        onClick={finishWithTransition}
        className="absolute top-6 right-6 z-[1002] bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white/70 hover:text-white border border-white/10 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 backdrop-blur-md"
      >
        Saltar <X size={11} />
      </button>

      {/* Fallback si autoplay está bloqueado */}
      {showPlayFallback && (
        <div
          onClick={handleFallbackClick}
          className="absolute inset-0 z-[1001] bg-slate-950/95 flex flex-col items-center justify-center gap-6 cursor-pointer select-none"
        >
          {/* Halo de fondo */}
          <div className="absolute w-72 h-72 rounded-full bg-indigo-500/10 blur-[70px] animate-pulse" />

          <div className="relative z-10 flex flex-col items-center gap-4">
            <img
              src="/corgi_assets/cabezas_expresiones/corgi_cabeza_sonrisa_amigable.png"
              alt="Dialectics Avatar"
              className="w-20 h-20 object-contain filter drop-shadow-[0_0_15px_rgba(99,102,241,0.5)] animate-float text-transparent"
            />
            <p className="text-white/50 text-xs font-bold uppercase tracking-widest">
              Toca para continuar
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LogoIntro;
