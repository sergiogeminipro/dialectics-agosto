import React, { useEffect, useState } from 'react';

interface Props {
  onFinish: () => void;
}

const IntroSplash: React.FC<Props> = ({ onFinish }) => {
  const [mounted, setMounted] = useState(false);
  const [fadeExit, setFadeExit] = useState(false);

  useEffect(() => {
    // Dispara las animaciones de entrada de inmediato
    setMounted(true);

    // Inicia el desvanecimiento de salida después de 2.5 segundos
    const exitTimer = setTimeout(() => {
      setFadeExit(true);
    }, 2800);

    // Llama a onFinish al completarse la transición (3.2 segundos en total)
    const finishTimer = setTimeout(() => {
      onFinish();
    }, 3300);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div 
      onClick={onFinish}
      className={`fixed inset-0 z-[999] flex flex-col items-center justify-center overflow-hidden bg-slate-950 cursor-pointer select-none transition-opacity duration-500 ${
        fadeExit ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Círculos de halo brillante flotando de fondo */}
      <div className="absolute top-[25%] left-[20%] w-72 h-72 rounded-full bg-indigo-500/10 blur-[80px] animate-pulse duration-[6000ms]"></div>
      <div className="absolute bottom-[30%] right-[15%] w-80 h-80 rounded-full bg-amber-500/10 blur-[90px] animate-pulse duration-[8000ms]"></div>
      <div className="absolute top-[50%] left-[60%] w-64 h-64 rounded-full bg-cyan-500/10 blur-[70px] animate-pulse duration-[4000ms]"></div>

      {/* Grid de partículas del fondo para textura */}
      <div 
        className="absolute inset-0 opacity-10 bg-radial-[circle_at_center,rgba(255,255,255,0.05)_1px,transparent_1px]" 
        style={{ bgSize: '24px 24px' }}
      ></div>

      <div className="text-center relative z-10 flex flex-col items-center">
        {/* Contenedor del Logo con Doble Halo Neón */}
        <div 
          className={`relative w-28 h-28 rounded-[2.2rem] bg-white p-1 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.25)] border border-indigo-500/20 transition-all duration-[1000ms] ease-out-back ${
            mounted ? 'scale-100 rotate-0 opacity-100' : 'scale-50 rotate-[-12deg] opacity-0'
          }`}
        >
          {/* Anillos de luz dinámicos detrás */}
          <div className="absolute -inset-1.5 rounded-[2.3rem] bg-gradient-to-tr from-indigo-500 via-amber-400 to-cyan-400 opacity-60 blur-md animate-spin-slow"></div>
          <div className="absolute inset-0 rounded-[2.1rem] bg-white z-0"></div>
          
          <div className="w-full h-full rounded-[1.8rem] overflow-hidden relative z-10">
            <img src="/logo.jpg" alt="Dialectics Corgi" className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Tipografía en Movimiento Flotante y Brillo */}
        <div className="mt-8 space-y-2">
          <h1 
            className={`text-3xl font-black tracking-tight bg-gradient-to-r from-white via-indigo-100 to-white bg-clip-text text-transparent transition-all duration-[1200ms] delay-300 ${
              mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            Dialectics <span className="bg-gradient-to-r from-amber-400 to-amber-200 bg-clip-text text-transparent">Idioms</span>
          </h1>
          
          <p 
            className={`text-[9px] font-black uppercase tracking-[0.3em] text-cyan-400/80 transition-all duration-[1000ms] delay-500 ${
              mounted ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            }`}
          >
            Tu atajo inteligente hacia el inglés
          </p>
        </div>

        {/* Pequeña barra de carga de entrada fluida */}
        <div 
          className={`w-32 h-1 bg-slate-800 rounded-full mt-10 overflow-hidden transition-all duration-[1000ms] delay-700 ${
            mounted ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="h-full bg-gradient-to-r from-indigo-500 via-amber-400 to-cyan-400 animate-loading-bar"></div>
        </div>
      </div>
    </div>
  );
};

export default IntroSplash;
