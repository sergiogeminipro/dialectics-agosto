import React, { useRef, useState, useEffect } from 'react';
import { X, Play } from 'lucide-react';

interface Props {
  onFinish: () => void;
}

const VideoIntro: React.FC<Props> = ({ onFinish }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlayOverlay, setShowPlayOverlay] = useState(true);

  useEffect(() => {
    // Intentar reproducir automáticamente
    const playVideo = async () => {
      if (videoRef.current) {
        try {
          await videoRef.current.play();
          setIsPlaying(true);
          setShowPlayOverlay(false);
        } catch (err) {
          console.log("Autoplay blocked by browser policy, showing play overlay.", err);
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
      }).catch(err => console.error("Play failed:", err));
    }
  };

  const handleSkip = () => {
    localStorage.setItem('hasSeenVideoIntro', 'true');
    onFinish();
  };

  return (
    <div className="fixed inset-0 z-[999] bg-black flex items-center justify-center overflow-hidden">
      {/* Botón de saltar */}
      <button 
        onClick={handleSkip}
        className="absolute top-6 right-6 z-[1002] bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white border border-white/20 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 backdrop-blur-md shadow-lg"
      >
        Saltar <X size={14} />
      </button>

      {/* Video Player */}
      <video
        ref={videoRef}
        src="/intro.mp4"
        className="w-full h-full object-cover relative z-[1000]"
        playsInline
        onEnded={handleSkip}
      />

      {/* Play Overlay (para cumplir con políticas de autoplay del navegador) */}
      {showPlayOverlay && (
        <div 
          onClick={handlePlayClick}
          className="absolute inset-0 z-[1001] bg-black/85 flex flex-col items-center justify-center gap-6 cursor-pointer select-none"
        >
          {/* Anillos de luz dinámica */}
          <div className="absolute w-56 h-56 rounded-full bg-indigo-600/20 blur-2xl animate-pulse"></div>
          
          <button 
            className="w-20 h-20 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(92,78,242,0.5)] border border-indigo-400/40 hover:scale-105 active:scale-95 transition-transform relative z-10 animate-bounce"
          >
            <Play size={32} className="ml-1 fill-white" />
          </button>
          
          <div className="text-center relative z-10 space-y-2">
            <h2 className="text-xl font-black text-white tracking-wide">Dialectics Idioms</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Toca para reproducir la introducción</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoIntro;
