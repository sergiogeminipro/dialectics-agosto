import React from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Brain,
  CheckCircle2,
  Clock3,
  Dumbbell,
  Ear,
  Flame,
  Footprints,
  Headphones,
  Moon,
  Play,
  Repeat2,
  Route,
  ShieldCheck,
  Target,
  Train,
  TrendingUp,
  Volume2,
  XCircle
} from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

const heroStats = [
  { value: '1000', label: 'palabras clave' },
  { value: '25', label: 'palabras por objetivo' },
  { value: '3x', label: 'audio lento, medio y normal' }
];

const painPoints = [
  {
    icon: <XCircle size={22} />,
    title: 'Estudias, pero se te olvida',
    text: 'Lees una lista hoy y mañana parece nueva. El problema no es tu memoria: es que no tienes repeticiones programadas.'
  },
  {
    icon: <Ear size={22} />,
    title: 'La palabra escrita sí la sabes, pero al oírla se pierde',
    text: 'Muchas palabras se parecen al español, pero la pronunciación engaña. Necesitas entrenar el oído, no solo mirar traducciones.'
  },
  {
    icon: <Clock3 size={22} />,
    title: 'No encuentras una hora perfecta para estudiar',
    text: 'Entre trabajo, transporte y cansancio, estudiar queda para “después”. Dialectics convierte esos ratos pequeños en rutina.'
  }
];

const routines = [
  { icon: <Train size={22} />, title: 'En el transporte', text: 'Activa el reproductor y escucha el módulo mientras viajas.' },
  { icon: <Footprints size={22} />, title: 'Caminando', text: 'Repasa sin mirar la pantalla y marca las palabras difíciles luego.' },
  { icon: <Headphones size={22} />, title: 'Trabajando relajado', text: 'Deja sonar vocabulario útil en segundo plano.' },
  { icon: <Moon size={22} />, title: 'Antes de dormir', text: 'Una sesión suave de escucha ayuda a cerrar el día con contacto real.' }
];

const methodSteps = [
  {
    number: '01',
    icon: <Target size={24} />,
    title: 'Entrena las palabras que más aparecen',
    text: 'Los módulos 1 al 5 empiezan con las palabras más usadas del inglés. Al principio hay más de 200 parecidas al español para que sientas avance desde el primer día.'
  },
  {
    number: '02',
    icon: <Repeat2 size={24} />,
    title: 'Repetición espaciada, no fuerza bruta',
    text: 'Cada palabra vuelve cuando toca: difícil aparece más pronto, fácil descansa más. Así el repaso se vuelve inteligente.'
  },
  {
    number: '03',
    icon: <Volume2 size={24} />,
    title: 'Audio para reconocer, no solo leer',
    text: 'Escucha en distintas velocidades, identifica lo que no entendiste y manda esas palabras a foco de escucha.'
  },
  {
    number: '04',
    icon: <Flame size={24} />,
    title: 'Ataca tus palabras difíciles',
    text: 'El sistema separa lo que ya dominas de lo que te frena. Tu tiempo se invierte donde más mejora produce.'
  }
];

const comparisons = [
  {
    other: 'Listas de vocabulario',
    dialectics: 'Rutinas con repetición espaciada y calificación difícil, medio o fácil.'
  },
  {
    other: 'Cursos largos que exigen sentarte una hora',
    dialectics: 'Sesiones cortas y reproductor para estudiar en movimiento.'
  },
  {
    other: 'Apps que premian tocar botones',
    dialectics: 'Entrenamiento real: reconocer, escuchar, escribir y hablar.'
  },
  {
    other: 'Gramática sin palabras activas',
    dialectics: 'Tutor IA que usa los módulos que ya estudiaste como base.'
  }
];

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 font-sans selection:bg-emerald-200 selection:text-slate-950">
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-slate-200 bg-white/92 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#inicio" className="flex items-center gap-3">
            <img
              src="/corgi_assets/iconos_512/corgi_cabeza_escuchando_audifonos_512.png"
              alt="Dialectics"
              className="h-10 w-10 rounded-lg border border-slate-200 bg-white object-cover"
            />
            <div className="leading-tight">
              <p className="text-sm font-black tracking-tight">Dialectics</p>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-500">English Gym</p>
            </div>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-bold text-slate-600 md:flex">
            <a href="#dolor" className="hover:text-slate-950">Problema</a>
            <a href="#metodo" className="hover:text-slate-950">Método</a>
            <a href="#reproductor" className="hover:text-slate-950">Reproductor</a>
            <a href="#ventajas" className="hover:text-slate-950">Ventajas</a>
          </nav>

          <button
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-[#065f46] active:scale-95"
          >
            Entrenar ahora
            <ArrowRight size={16} />
          </button>
        </div>
      </header>

      <main>
        <section id="inicio" className="relative min-h-[92svh] overflow-hidden border-b border-slate-200 bg-[#eef7f5] pt-16">
          <img
            src="/corgi_assets/poses_cuerpo_completo/corgi_escucha_headset_sentado.png"
            alt="Estudiante escuchando vocabulario con audífonos"
            className="absolute bottom-0 right-[-70px] z-0 h-[46svh] max-h-[520px] min-h-[300px] object-contain opacity-95 sm:right-[-20px] lg:right-[8%] lg:h-[76svh]"
          />
          <div className="absolute inset-0 z-0 bg-[linear-gradient(90deg,rgba(238,247,245,1)_0%,rgba(238,247,245,0.94)_42%,rgba(238,247,245,0.55)_72%,rgba(238,247,245,0.18)_100%)]" />

          <div className="relative z-10 mx-auto flex min-h-[calc(92svh-4rem)] max-w-7xl flex-col justify-center px-4 py-14 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white/80 px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-emerald-800 shadow-sm">
                <Dumbbell size={16} />
                Gimnasio de vocabulario en inglés
              </div>

              <h1 className="max-w-4xl text-5xl font-black leading-[1.02] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
                No necesitas más teoría. Necesitas repeticiones.
              </h1>

              <p className="mt-6 max-w-2xl text-lg font-semibold leading-8 text-slate-700 sm:text-xl">
                Entrena las mil palabras más usadas del inglés con repetición espaciada, audio guiado y enfoque en las palabras que realmente se te resisten.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={onStart}
                  className="inline-flex items-center justify-center gap-3 rounded-lg bg-[#047857] px-6 py-4 text-base font-black text-white shadow-lg shadow-emerald-900/10 transition hover:bg-[#065f46] active:scale-95"
                >
                  Empezar mi entrenamiento
                  <ArrowRight size={20} />
                </button>
                <a
                  href="#reproductor"
                  className="inline-flex items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white/88 px-6 py-4 text-base font-black text-slate-800 transition hover:border-slate-500 hover:bg-white active:scale-95"
                >
                  <Play size={20} />
                  Ver cómo estudias sin sentarte
                </a>
              </div>

              <div className="mt-10 grid max-w-2xl grid-cols-3 gap-3">
                {heroStats.map((stat) => (
                  <div key={stat.label} className="border-l-4 border-emerald-500 bg-white/78 px-4 py-3 shadow-sm">
                    <p className="text-2xl font-black text-slate-950">{stat.value}</p>
                    <p className="mt-1 text-[11px] font-extrabold uppercase tracking-wide text-slate-600">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="dolor" className="bg-white py-18 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-rose-600">El punto de dolor</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                El problema no es que no puedas aprender inglés. Es que lo estudias en el momento equivocado y lo repasas tarde.
              </h2>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {painPoints.map((item) => (
                <article key={item.title} className="rounded-lg border border-slate-200 bg-slate-50 p-6">
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-white text-rose-600 shadow-sm">
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-black text-slate-950">{item.title}</h3>
                  <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="metodo" className="border-y border-slate-200 bg-slate-950 py-18 text-white sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
            <div className="flex items-center justify-center">
              <img
                src="/corgi_assets/poses_cuerpo_completo/corgi_flashcards_ingles_espanol_guino.png"
                alt="Tarjetas de vocabulario inglés español"
                className="max-h-[520px] w-full max-w-md object-contain"
              />
            </div>

            <div className="flex flex-col justify-center">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-300">El método</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
                Como un gimnasio: pocas palabras, muchas repeticiones, mejor técnica.
              </h2>
              <p className="mt-5 text-lg font-semibold leading-8 text-slate-300">
                Cada palabra se entrena como una serie: la ves, la escuchas, la recuerdas, la calificas y vuelve cuando tu memoria la necesita.
              </p>

              <div className="mt-9 grid gap-3 sm:grid-cols-2">
                {methodSteps.map((step) => (
                  <article key={step.number} className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-xs font-black text-slate-500">{step.number}</span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-400 text-slate-950">
                        {step.icon}
                      </div>
                    </div>
                    <h3 className="text-base font-black">{step.title}</h3>
                    <p className="mt-2 text-sm font-semibold leading-6 text-slate-300">{step.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="reproductor" className="bg-[#f5fbff] py-18 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Aprende en movimiento</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                  Tu vocabulario puede entrenar mientras tú haces otra cosa.
                </h2>
                <p className="mt-5 max-w-2xl text-lg font-semibold leading-8 text-slate-700">
                  El reproductor convierte módulos completos en audio de estudio. Ideal para quien no encuentra “el momento perfecto” para sentarse con un cuaderno.
                </p>

                <div className="mt-9 grid gap-3 sm:grid-cols-2">
                  {routines.map((routine) => (
                    <article key={routine.title} className="rounded-lg border border-cyan-100 bg-white p-5 shadow-sm">
                      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700">
                        {routine.icon}
                      </div>
                      <h3 className="font-black text-slate-950">{routine.title}</h3>
                      <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">{routine.text}</p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="relative">
                <div className="rounded-lg border border-slate-200 bg-slate-950 p-6 text-white shadow-2xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-300">Reproductor general</p>
                      <h3 className="mt-1 text-2xl font-black">Módulo 1: base real</h3>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-400 text-slate-950">
                      <Headphones size={26} />
                    </div>
                  </div>

                  <div className="mt-8 flex items-center justify-center">
                    <img
                      src="/corgi_assets/cabezas_expresiones/corgi_cabeza_escuchando_audifonos.png"
                      alt="Audio de vocabulario"
                      className="h-40 w-40 rounded-lg bg-white object-cover"
                    />
                  </div>

                  <div className="mt-8 space-y-4">
                    <div>
                      <div className="mb-2 flex items-center justify-between text-xs font-black uppercase tracking-wide text-slate-400">
                        <span>Pronunciación</span>
                        <span>normal</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full w-2/3 rounded-full bg-cyan-400" />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-center">
                      <button className="rounded-lg bg-white/10 py-3 text-xs font-black text-slate-300" type="button">Lento</button>
                      <button className="rounded-lg bg-cyan-400 py-3 text-xs font-black text-slate-950" type="button">Play</button>
                      <button className="rounded-lg bg-white/10 py-3 text-xs font-black text-slate-300" type="button">Normal</button>
                    </div>

                    <div className="rounded-lg bg-white/6 p-4">
                      <p className="text-sm font-black">Marca lo que cuesta</p>
                      <p className="mt-1 text-sm font-semibold text-slate-400">Oído: no la identifiqué. Difícil: debo verla pronto.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-18 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <img
                  src="/corgi_assets/poses_cuerpo_completo/corgi_descanso_estudio_cansado_taza_libros.png"
                  alt="Estudiante cansado con libros"
                  className="mx-auto max-h-[470px] w-full max-w-sm object-contain"
                />
              </div>
              <div>
                <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-700">Ejemplos reales</p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                  ¿Por qué usarías esta app?
                </h2>
                <div className="mt-8 space-y-4">
                  <Reason text="Porque tienes 20 minutos de bus y quieres convertirlos en vocabulario útil." />
                  <Reason text="Porque sabes leer palabras parecidas al español, pero no las reconoces cuando alguien las dice." />
                  <Reason text="Porque siempre repasas lo que ya sabes y evitas las palabras que te incomodan." />
                  <Reason text="Porque necesitas que la app recuerde por ti qué palabra volver a mostrarte y cuándo." />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="ventajas" className="border-y border-slate-200 bg-slate-50 py-18 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-700">Ventajas sobre otros métodos</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Menos inspiración. Más sistema.
              </h2>
            </div>

            <div className="mt-10 overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-950 text-white">
                <div className="p-4 text-sm font-black uppercase tracking-wide">Método común</div>
                <div className="p-4 text-sm font-black uppercase tracking-wide text-emerald-300">Dialectics</div>
              </div>
              {comparisons.map((row) => (
                <div key={row.other} className="grid grid-cols-2 border-b border-slate-200 last:border-b-0">
                  <div className="flex gap-3 p-4 text-sm font-bold leading-6 text-slate-500">
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                    {row.other}
                  </div>
                  <div className="flex gap-3 bg-emerald-50/60 p-4 text-sm font-bold leading-6 text-slate-800">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]" />
                    {row.dialectics}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-18 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:px-8">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-lg bg-amber-100 px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-amber-900">
                <ShieldCheck size={16} />
                De básico a premium cuando lo necesites
              </div>
              <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Empieza entrenando vocabulario. Sube a IA cuando quieras hablar, escuchar diálogos y practicar clases.
              </h2>
              <p className="mt-5 max-w-2xl text-lg font-semibold leading-8 text-slate-700">
                El valor principal empieza con las palabras frecuentes, el reproductor y la repetición. El modo premium añade Tutor IA, Drill, Voz y Listening usando los módulos que ya estudiaste.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={onStart}
                  className="inline-flex items-center justify-center gap-3 rounded-lg bg-slate-950 px-6 py-4 text-base font-black text-white shadow-lg transition hover:bg-[#065f46] active:scale-95"
                >
                  Crear mi cuenta
                  <ArrowRight size={20} />
                </button>
                <a
                  href="#metodo"
                  className="inline-flex items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-6 py-4 text-base font-black text-slate-800 transition hover:border-slate-500 active:scale-95"
                >
                  <Route size={20} />
                  Revisar el método
                </a>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
              <img
                src="/corgi_assets/poses_cuerpo_completo/corgi_logro_trofeo_celebrando_corona_lazo_verde.png"
                alt="Progreso de entrenamiento"
                className="mx-auto h-48 w-48 object-contain"
              />
              <div className="mt-6 space-y-3">
                <Metric icon={<TrendingUp size={18} />} label="Racha diaria" value="Rutina visible" />
                <Metric icon={<BadgeCheck size={18} />} label="Palabras difíciles" value="Enfoque claro" />
                <Metric icon={<Brain size={18} />} label="Tutor IA" value="Usa lo que ya estudiaste" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-950 px-4 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/corgi_assets/iconos_512/corgi_cabeza_sonrisa_amigable_512.png"
              alt="Dialectics"
              className="h-10 w-10 rounded-lg bg-white object-cover"
            />
            <div>
              <p className="font-black">Dialectics English Gym</p>
              <p className="text-xs font-semibold text-slate-400">Repetición, escucha y palabras frecuentes.</p>
            </div>
          </div>
          <button
            onClick={onStart}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-emerald-100 active:scale-95"
          >
            Entrenar ahora
            <ArrowRight size={16} />
          </button>
        </div>
      </footer>
    </div>
  );
};

const Reason: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
      <Flame size={18} />
    </div>
    <p className="text-base font-bold leading-7 text-slate-700">{text}</p>
  </div>
);

const Metric: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
    <div className="flex items-center gap-3 text-slate-700">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">{icon}</span>
      <span className="text-sm font-black">{label}</span>
    </div>
    <span className="text-sm font-extrabold text-slate-500">{value}</span>
  </div>
);

export default LandingPage;
