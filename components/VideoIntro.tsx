import React, { useRef, useState, useEffect, useCallback } from 'react';
import { X, Play } from 'lucide-react';

interface Props {
  onFinish: () => void;
}

/**
 * VideoIntro — Se muestra SOLO la primera vez que el usuario abre la app.
 * Reproduce Video_Project_Dialectics_Corgi.mp4 (video del proyecto).
 * Se puede saltar en cualquier momento.
 * Guarda en localStorage para no mostrarse de nuevo.
 */
const VideoIntro: React.FC<Props> = ({ onFinish }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlayOverlay, setShowPlayOverlay] = useState(true);
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);
  const [mounted, setMounted] = useState(false);

  const finishWithTransition = useCallback(() => {
    localStorage.setItem('hasSeenVideoIntro', 'true');
    setFadeOut(true);
    setTimeout(() => onFinish(), 600);
  }, [onFinish]);

  useEffect(() => {
    setMounted(true);
    const playVideo = async () => {
      if (videoRef.current) {
        try {
          await videoRef.current.play();
          setIsPlaying(true);
          setShowPlayOverlay(false);
        } catch (err) {
          console.log('Autoplay blocked by browser, showing play overlay.', err);
        }
      }
    };
    playVideo();
  }, []);

  const handlePlayClick = () => {
    if (videoRef.current) {
      videoRef.current.play().then(() => {
        setIsPlaying(true);
        setShowPlayOverlay(false);
      }).catch(err => console.error('Play failed:', err));
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const { currentTime, duration } = videoRef.current;
      if (duration > 0) setProgress((currentTime / duration) * 100);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[999] bg-black flex items-center justify-center overflow-hidden transition-opacity duration-500 ${
        fadeOut ? 'opacity-0' : mounted ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Video Player — Video del Proyecto Corgi */}
      <video
        ref={videoRef}
        src="/Video_Project_Dialectics_Corgi.mp4"
        className="absolute inset-0 w-full h-full object-contain z-[1000] bg-black"
        playsInline
        onEnded={finishWithTransition}
        onTimeUpdate={handleTimeUpdate}
      />

      {/* Gradient overlays para look premium */}
      {isPlaying && (
        <>
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/60 to-transparent z-[1001] pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/80 to-transparent z-[1001] pointer-events-none" />

          {/* Logo superpuesto arriba */}
          <div className="absolute top-6 left-6 z-[1002] flex items-center gap-2 select-none">
            <img
              src="/corgi_head_avatar.webp"
              alt="Dialectics"
              className="w-9 h-9 object-contain filter drop-shadow-[0_0_8px_rgba(99,102,241,0.8)] text-transparent"
            />
            <span className="text-white font-black text-sm tracking-wide drop-shadow-lg">
              Dialectics <span className="text-amber-400">Idioms</span>
            </span>
          </div>

          {/* Botón Saltar */}
          <button
            onClick={finishWithTransition}
            className="absolute top-6 right-6 z-[1002] bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white border border-white/20 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 backdrop-blur-md shadow-lg"
          >
            Saltar <X size={12} />
          </button>

          {/* Barra de progreso */}
          <div className="absolute bottom-8 left-6 right-6 z-[1002]">
            <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
              <div
                className="h-full bg-gradient-to-r from-indigo-400 via-amber-400 to-cyan-400 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </>
      )}

      {/* Play Overlay — solo cuando el autoplay está bloqueado */}
      {showPlayOverlay && (
        <div
          onClick={handlePlayClick}
          className="absolute inset-0 z-[1002] flex flex-col items-center justify-center gap-8 cursor-pointer select-none"
        >
          <div className="absolute inset-0 bg-black/90" />

          {/* Halos de luz de fondo */}
          <div className="absolute w-80 h-80 rounded-full bg-indigo-600/15 blur-[80px] animate-pulse" />
          <div className="absolute w-64 h-64 rounded-full bg-amber-500/10 blur-[60px] animate-pulse" style={{ animationDelay: '1s' }} />

          {/* Logo grande */}
          <div className="relative z-10 flex flex-col items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500 via-amber-400 to-cyan-400 opacity-50 blur-sm animate-spin" style={{ animationDuration: '4s' }} />
              <img 
                src="/corgi_assets/cabezas_expresiones/corgi_cabeza_sonrisa_amigable.png" 
                alt="Dialectics Avatar" 
                className="w-24 h-24 object-contain relative z-10 filter drop-shadow-[0_0_20px_rgba(99,102,241,0.6)] text-transparent"
              />
            </div>
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-black text-white tracking-wide">
                Dialectics <span className="text-amber-400">Idioms</span>
              </h1>
              <p className="text-xs text-slate-400 font-semibold tracking-widest uppercase">
                Tu atajo inteligente hacia el inglés
              </p>
            </div>
          </div>

          {/* Botón de play animado */}
          <div className="relative z-10 flex flex-col items-center gap-3">
            <button
              className="w-20 h-20 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(92,78,242,0.6)] border-2 border-indigo-400/60 hover:scale-105 active:scale-95 transition-transform animate-bounce"
              style={{ animationDuration: '2s' }}
            >
              <Play size={34} className="ml-2 fill-white" />
            </button>
            <p className="text-white/60 text-[11px] font-bold uppercase tracking-widest">
              Toca para ver la introducción
            </p>
          </div>

          {/* Botón de saltar (modo overlay) */}
          <button
            onClick={(e) => { e.stopPropagation(); finishWithTransition(); }}
            className="absolute top-6 right-6 bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white border border-white/20 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 backdrop-blur-md"
          >
            Saltar <X size={12} />
          </button>
        </div>
      )}
    </div>
  );
};

export default VideoIntro;
