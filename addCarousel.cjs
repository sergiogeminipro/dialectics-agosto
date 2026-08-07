const fs = require('fs');
const path = 'components/HomeView.tsx';
let code = fs.readFileSync(path, 'utf8');

// Fix MA3dulo typo
code = code.replace(/MA3dulo/g, 'Módulo');

// Add State for Carousel
const stateToInject = `const [showBannerCarousel, setShowBannerCarousel] = useState(false);
    const [bannerSlide, setBannerSlide] = useState(0);`;

code = code.replace(/const \[editingObjective, setEditingObjective\] = useState.*?;\n/m, (match) => {
    return match + "    " + stateToInject + "\n";
});

// Update the Banner HTML
const bannerRegex = /\{\/\* Banner de Ruta Inteligente \*\/\}\s*<div className="bg-white rounded-\[2\.5rem\] p-5 shadow-sm border border-slate-100 overflow-hidden flex flex-col gap-3">/;
const newBanner = `{/* Banner de Ruta Inteligente */}
        <div 
          onClick={() => setShowBannerCarousel(true)}
          className="bg-white rounded-[2.5rem] p-5 shadow-sm border border-slate-100 overflow-hidden flex flex-col gap-3 cursor-pointer hover:shadow-md transition-all active:scale-95 group"
        >`;
code = code.replace(bannerRegex, newBanner);

// Array of slides to use
const carouselCode = `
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
                className={\`transition-all duration-300 \${bannerSlide === i ? 'w-8 h-2 bg-white rounded-full' : 'w-2 h-2 bg-white/30 rounded-full hover:bg-white/50'}\`}
              />
            ))}
          </div>
        </div>
      )}
`;

// Insert the carousel code just before the final </div> of the component (or right before {editingObjective && ...)
const insertTarget = /\{editingObjective && \(/;
code = code.replace(insertTarget, carouselCode + '\n      {editingObjective && (');

fs.writeFileSync(path, code, 'utf8');
console.log("Carousel injected!");
