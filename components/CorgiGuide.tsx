import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Icon } from '../constants';
import { GlobalViewState } from '../types';

interface Props {
  currentView: GlobalViewState;
  subView?: string | null;
  moduleId?: string | null;
  onNavigate?: (view: GlobalViewState) => void;
}

const CORGI_SPRITES = {
  posePointing:    "/corgi_assets/cabezas_expresiones/corgi_busto_profesor_serio_varita.png",
  poseExplaining:  "/corgi_assets/cabezas_expresiones/corgi_busto_gramatica_profesor_libro.png",
  poseThinking:    "/corgi_assets/cabezas_expresiones/corgi_cabeza_pensando_mano_menton.png",
  poseCelebrating: "/corgi_assets/cabezas_expresiones/corgi_busto_logro_trofeo_confeti.png",
  poseGreeting:    "/corgi_assets/cabezas_expresiones/corgi_cabeza_sonrisa_amigable.png",
};

interface TourStep {
  targetId: string;
  text: string;
  sprite: string;
}

const TOUR_STEPS: Record<string, TourStep[]> = {
  selector: [
    { targetId: "tour-tutor-btn",    text: "¡Hello there! Soy Corgi 🎓, tu tutor personal de Cambridge. He diseñado este Tutor Maestro IA para que puedas charlar conmigo en inglés en tiempo real. ¡No tengas pena, estoy aquí para guiarte paso a paso! 🇬🇧", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-tutor-btn",    text: "🐾 ¿Cómo completar lecciones? Cada ejercicio completado suma a tu meta diaria y te otorga XP. Para completar una lección debes: terminar un Grill gramatical sin errores, responder el 100% de un Listening Quiz, completar una sesión completa de conversación en Voz, terminar un set de Escritura IA, o completar el dictado completo de una Historia.", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-tutor-btn",    text: "💡 ¿Premium vs Básico? Los usuarios Premium (con IA) tienen acceso completo al Laboratorio IA (Chat, Voz en vivo, Listening y Escritura IA). Los usuarios Básicos estudian mediante el método tradicional usando Tarjetas de vocabulario (Flashcards), Escritura estática letra a letra, y Dictado de Historias pre-generadas. ¡Ambas opciones te otorgan XP y suman lecciones!", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-modules-list", text: "¡Mira por aquí! 🐾 Estos son tus Diccionarios Base. Están organizados con mucho cariño de principiante a experto. Te sugiero que iniciemos en el Módulo 1 para calentar motores.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-custom-list",  text: "¿Tienes tu propio vocabulario? ¡Fabuloso! En esta sección puedes crear tus Listas Personalizadas e incluso importar palabras automáticamente desde cualquier texto, URL o Excel. ¡Es tu espacio!", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-backup-card",  text: "¡Un consejo de amigo! 💾 Usa el Snapshot Backup para descargar una copia de seguridad de tu racha y progreso. Así nunca perderás tus logros si estudias desde otro dispositivo.", sprite: CORGI_SPRITES.poseCelebrating }
  ],
  module: [
    { targetId: "tour-objectives-grid", text: "¡Excelente elección! 🎯 He dividido este módulo en cómodos Objetivos de 25 palabras. Así podrás avanzar sin presiones ni estrés, disfrutando el camino todos los días.", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-repaso-btn",      text: "¡Esta es la clave de todo! ⚡ El Repaso General usa un sistema inteligente de repetición espaciada. Te mostraré las palabras justo antes de que las vayas a olvidar para fijarlas en tu memoria.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-especial-btn",    text: "¿Alguna palabra se te resiste? ¡No te preocupes! El Repaso Especial está diseñado para enfocarnos únicamente en tus palabras difíciles o las que necesitas practicar al oído.", sprite: CORGI_SPRITES.poseThinking },
    { targetId: "tour-stories-btn",     text: "¡La parte más divertida! 📖 Aquí generaremos Historias Cortas con IA que usan exactamente las palabras que estás aprendiendo hoy. ¡Léelas e imita mi pronunciación!", sprite: CORGI_SPRITES.poseCelebrating },
    { targetId: "tour-objectives-grid", text: "Los módulos 1 al 5 empiezan con las palabras más frecuentes del inglés. Al inicio verás más de 200 palabras parecidas al español: eso te da confianza rápida, y tu tarea principal será reconocerlas al oído y pronunciarlas mejor.", sprite: CORGI_SPRITES.poseExplaining }
  ],
  global_tutor: [
    { targetId: "tour-dialog-btn",  text: "¡Es hora de hablar! 🗣️ Pulsa Iniciar Diálogo para que charlemos por voz. Analizaré tu pronunciación de forma amigable y te ayudaré a sonar súper natural.", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-dialog-btn",  text: "🔬 Funcionamiento del Laboratorio IA: Todo el contenido de voz y diálogos se genera dinámicamente utilizando el vocabulario del módulo que tengas seleccionado. Así, practicas exactamente las palabras que estás aprendiendo hoy. ¡Las palabras clave del módulo aparecerán resaltadas en los diálogos!", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-suggestions", text: "¿Te quedaste sin palabras? ¡Tranquilo! 💡 He preparado estas Sugerencias Rápidas con temas divertidos o dudas de gramática para romper el hielo en cualquier momento.", sprite: CORGI_SPRITES.poseThinking }
  ],
  user_hub: [
    { targetId: "tour-xp-card",     text: "¡Tu esfuerzo da frutos! 📈 Aquí puedes ver tu Nivel Actual y la experiencia (XP) que has acumulado estudiando. ¡Cada lección te hace más fuerte!", sprite: CORGI_SPRITES.poseCelebrating },
    { targetId: "tour-streak-card", text: "¡Mantén encendido ese fuego! 🔥 Tu Racha de Estudio muestra cuántos días seguidos has practicado. Solo necesitas repasar un poco al día para mantenerla.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-calendar",    text: "¡Tu constancia es hermosa! 📅 Este Calendario de Actividad registra tus días de práctica de las últimas semanas. ¡Verlo lleno de color te motivará un montón!", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-goals",       text: "¡Tú marcas el ritmo! ⚙️ Modifica tus Metas Diarias de palabras nuevas o lecciones para adaptar el aprendizaje a tu rutina y horario de la forma más cómoda.", sprite: CORGI_SPRITES.poseThinking }
  ],
  progress: [
    { targetId: "tour-progress-chart", text: "¡Aquí puedes ver tu progreso! 📊 Te muestro la distribución de palabras en tus niveles de aprendizaje: Difíciles (Rojo), Regular/Medio (Naranja), Fácil (Verde) y Nuevas. Esto te ayuda a saber qué palabras necesitan más atención hoy. ¡Sigue así! 🐾", sprite: CORGI_SPRITES.poseCelebrating }
  ],
  settings: [
    { targetId: "tour-settings-container", text: "¡Configura tu experiencia de estudio! ⚙️ Aquí puedes cambiar la dirección de las tarjetas (de inglés a español o viceversa), activar o desactivar la reproducción automática del audio y ajustar los intervalos de repetición espaciada. ¡Personalízalo a tu gusto! 🐶", sprite: CORGI_SPRITES.poseThinking }
  ],
  editor: [
    { targetId: "tour-editor-tabs",      text: "¡Bienvenido al Editor! 🎨 Tienes dos pestañas: 'Vocabulario' para gestionar tus palabras, e 'Historias' para ver y editar los relatos que hemos creado juntos. ¡Explóralos a tu ritmo!", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-editor-word-list",  text: "📋 Aquí ves todas tus palabras. Pulsa el lápiz ✏️ para editar cualquiera, o el botón '+ Nueva Palabra' para añadir vocabulario nuevo con su traducción, pronunciación y hasta un emoji o imagen. ¡Tú lo personalizas todo!", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-editor-ai-gen",     text: "🤖 ¡Magia con IA! Pulsa 'Generar con IA' para que yo extraiga automáticamente el vocabulario perfecto de un tema, archivo Excel, PDF o URL de internet. ¡Ahorra horas de trabajo!", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-editor-import",     text: "📥 ¿Tienes una lista en texto? ¡Pégala en el Importador! Acepto formatos simples como 'palabra - traducción' línea a línea. Analizaré el formato y te mostraré una vista previa antes de guardar. ¡Rapidísimo!", sprite: CORGI_SPRITES.poseThinking },
    { targetId: "tour-editor-stories",    text: "📖 En la pestaña Historias puedes ver, editar y eliminar los relatos generados por IA. ¡Personalizalos como quieras! También puedes añadir historias propias o importarlas. ¡Este es tu espacio creativo! 🐾", sprite: CORGI_SPRITES.poseCelebrating }
  ],
  stories: [
    { targetId: "tour-stories-container", text: "¡Historias mágicas creadas para ti! 📖 Esta sección te permite leer y escuchar relatos breves generados por IA que integran las palabras de tu módulo. Es la mejor manera de practicar la lectura y la comprensión en contexto. ¡Disfrútalas! 🐾", sprite: CORGI_SPRITES.poseCelebrating }
  ],
  flashcards: [
    { targetId: "tour-flashcards-session", text: "Este es el Repaso General. Aquí estudias una palabra a la vez: primero intentas reconocerla, luego destapas la respuesta y decides cómo te fue.", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-flashcard-show-answer", text: "Pulsa Mostrar Respuesta cuando ya hayas intentado recordar la palabra. Si prefieres, también puedes tocar la tarjeta para voltearla.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-flashcard-listening-focus", text: "Este botón de oído marca palabras que no identificas bien al escuchar. Luego podrás repasarlas en Escucha o en el Reproductor Especial.", sprite: CORGI_SPRITES.poseThinking },
    { targetId: "tour-flashcard-audio-buttons", text: "Estos botones reproducen la palabra en diferentes velocidades. Úsalos para oír la pronunciación lenta, media y normal antes de calificarte.", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-flashcard-rating", text: "Al final eliges Difícil, Medio o Fácil. También puedes deslizar la tarjeta. Esa calificación organiza tus repasos futuros y te ayuda a ganar progreso cuando completas la sesión.", sprite: CORGI_SPRITES.poseCelebrating }
  ],
  player: [
    { targetId: "tour-player-session", text: "Este es el Reproductor. Está pensado para estudiar vocabulario cuando no puedes mirar la pantalla: trabajando, en el transporte, caminando o incluso antes de dormir.", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-player-controls", text: "Usa play, pausa, anterior y siguiente como un reproductor normal. La app dice la palabra, repite la pronunciación y luego muestra la traducción.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-player-markers", text: "Desde aquí puedes marcar una palabra como difícil o como foco de escucha. Así preparas repasos especiales sin interrumpir tu rutina.", sprite: CORGI_SPRITES.poseThinking },
    { targetId: "tour-player-word", text: "Cada vuelta por el reproductor refuerza memoria auditiva. Es perfecto para quien no encuentra un espacio formal para estudiar vocabulario.", sprite: CORGI_SPRITES.poseExplaining }
  ],
  exercises: [
    { targetId: "tour-writing-menu", text: "Esta es la práctica de escritura. Aquí pasas de reconocer palabras a producirlas tú mismo, que es un paso clave para usarlas en conversación.", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-writing-filter", text: "Puedes practicar todo el vocabulario o enfocarte solo en palabras difíciles. Si vas corto de tiempo, el modo Difíciles es el más directo.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-writing-types", text: "Hay tres formas: traducir a español, traducir a inglés y dictado. El dictado es ideal para unir oído, memoria y escritura.", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-writing-points", text: "Aquí ves tus puntos de la sesión. Cada respuesta correcta suma, y completar una ronda de escritura también aporta XP a tu progreso diario.", sprite: CORGI_SPRITES.poseCelebrating }
  ],
  multiplayer: [
    { targetId: "tour-classes-intro", text: "Clases es el modo para estudiar con otras personas. Es una función premium pensada para profesor y estudiante, o para grupos pequeños.", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-classes-create", text: "Crear Sala te convierte en anfitrión. Tu pantalla guía la clase y los demás siguen el recorrido que tú controles.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-classes-join", text: "Entrar como Estudiante sirve para unirte con un código. En ese modo puedes escuchar y seguir la sesión compartida.", sprite: CORGI_SPRITES.poseExplaining }
  ],
  selection: [
    { targetId: "tour-ai-module-selection", text: "Antes de entrar al Tutor IA eliges uno o varios módulos estudiados. El laboratorio usará esas palabras para saber qué vocabulario conoces.", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-ai-module-list", text: "Puedes combinar módulos. Por ejemplo, si eliges Módulo 1 y Módulo 2, el Drill, la Voz y el Listening intentarán usar vocabulario de esos módulos.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-ai-module-next", text: "Cuando termines de elegir módulos, pulsa Siguiente. Así pasas a escoger la estructura gramatical que quieres entrenar.", sprite: CORGI_SPRITES.poseExplaining }
  ],
  grammar_selection: [
    { targetId: "tour-ai-grammar-list", text: "Estas son las clases de gramática. Cada clase enseña una estructura: afirmativa, negativa, pregunta, respuesta corta y respuesta larga.", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-ai-start-class", text: "Empezar Clase prepara el laboratorio. Allí podrás hacer Drill, practicar con Voz y crear ejercicios de Listening con preguntas.", sprite: CORGI_SPRITES.posePointing }
  ],
  ai_lab: [
    { targetId: "tour-lab-chat",       text: "🔬 ¡Bienvenido al Laboratorio IA! Aquí la Inteligencia Artificial genera dinámicamente todo el contenido utilizando las palabras de tu módulo activo para que las aprendas en contexto real.", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-lab-chat",       text: "🌟 Lecciones Premium vs Básicas: Las lecciones Premium con IA (como Chat, Voz en vivo, Listening y Escritura) analizan tus respuestas interactivamente usando modelos de IA avanzados y consumen créditos. Las lecciones Básicas (como tarjetas, escritura manual, dictados) no usan créditos de IA. Ambas te otorgan XP y suman lecciones.", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-lab-chat",       text: "🤖 ¡El Chat IA es tu conversación libre conmigo! Puedes preguntarme dudas de gramática, pedirme que corrija frases, o simplemente charlar en inglés. ¡No hay preguntas tontas, solo aprendizaje!", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-lab-live",       text: "🎙️ ¡El modo Voz en Vivo es para practicar tu pronunciación en tiempo real! Habla conmigo y analizaré tu fluidez, entonación y precisión. ¡Es como tener una clase de conversación privada en tu bolsillo!", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-lab-listening",  text: "🎧 Comprensión Auditiva: aquí generamos diálogos, cuentos o discursos en inglés adaptados a tu nivel. Escucha, responde preguntas y entrena tu oído. ¡La inmersión es la clave para la fluidez!", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-lab-writing",    text: "✍️ Escritura IA: practica redactando en inglés y yo evaluaré tu gramática, vocabulario y coherencia. ¡Recibirás feedback personalizado en segundos! El secreto de los expertos: escribir todos los días.", sprite: CORGI_SPRITES.poseThinking },
    { targetId: "tour-lab-pronunciation", text: "🗣️ Análisis de Pronunciación: di palabras o frases en voz alta y recibirás una puntuación fonética detallada. ¡Así localizarás exactamente qué sonidos mejorar para sonar como un nativo! 🎓", sprite: CORGI_SPRITES.poseCelebrating },
    { targetId: "tour-drill-formula", text: "En Drill primero ves la estructura maestra. La fórmula te muestra cómo se arma la frase para que no memorices a ciegas.", sprite: CORGI_SPRITES.poseExplaining },
    { targetId: "tour-drill-exercise", text: "Luego transformas la oración en afirmativa, negativa, pregunta y respuestas. Si completas el Drill correctamente, ganas XP y se cuenta como clase.", sprite: CORGI_SPRITES.posePointing },
    { targetId: "tour-dialog-btn", text: "En Voz puedes pedir guía mientras hablas. El tutor usa la clase y tus módulos elegidos para hacer una práctica más personalizada.", sprite: CORGI_SPRITES.poseGreeting },
    { targetId: "tour-listening-builder", text: "En Listening puedes crear diálogo, cuento o discurso. Después escuchas el audio, puedes mostrar el texto si lo necesitas y respondes preguntas de comprensión para ganar XP.", sprite: CORGI_SPRITES.poseCelebrating },
    { targetId: "tour-suggestions", text: "Las sugerencias rápidas sirven para pedir explicaciones, más ejemplos de estructura o ayuda cuando te quedas bloqueado.", sprite: CORGI_SPRITES.poseThinking }
  ]
};

const playBark = () => {
  const audio = new Audio('/corgi_bark.mp3');
  audio.volume = 0.35;
  audio.play().catch(() => {});
};

const getTourAudioId = (viewKey: string, stepIndex: number) => `${viewKey}-${stepIndex + 1}`;
const getTourAudioUrl = (viewKey: string, stepIndex: number) => `/audio/cogui/${getTourAudioId(viewKey, stepIndex)}.mp3`;

const normalizeTourKey = (key?: string | null) => {
  const base = key?.split(':')[0] || '';
  if (base.startsWith('flashcards')) return 'flashcards';
  if (base.startsWith('player')) return 'player';
  if (base === 'ai_lab') return 'ai_lab';
  return base;
};

type CompanionMode = 'mini' | 'bubble' | 'tour';

const CorgiGuide: React.FC<Props> = ({ currentView, subView, moduleId, onNavigate }) => {
  const [mode, setMode]               = useState<CompanionMode>('mini');
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [tourCoords, setTourCoords]   = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [tourPos, setTourPos]         = useState<{ top: number; left: number } | null>(null);

  // Custom celebration / explanation texts & sprites
  const [bubbleText, setBubbleText]   = useState<string | null>(null);
  const [bubbleSprite, setBubbleSprite] = useState<string | null>(null);
  const celebrationTimeoutRef         = useRef<any>(null);
  const hideTimeoutRef                = useRef<any>(null);
  const guideAudioRef                 = useRef<HTMLAudioElement | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Posición arrastrable del compañero (esquina inferior derecha por defecto)
  const [position, setPosition] = useState({ x: 16, y: 140 }); // x=left from right edge, y=bottom
  const [isDragging, setIsDragging]   = useState(false);
  const dragStart = useRef<{ mx: number; my: number; px: number; py: number } | null>(null);
  const companionRef = useRef<HTMLDivElement>(null);

  const normalizedSubView = normalizeTourKey(subView);
  const activeViewKey = (normalizedSubView && TOUR_STEPS[normalizedSubView]) ? normalizedSubView : currentView;
  const steps = TOUR_STEPS[activeViewKey] || [];
  const activeStep = steps[currentStepIdx];

  const stopGuideAudio = useCallback(() => {
    if (guideAudioRef.current) {
      guideAudioRef.current.pause();
      guideAudioRef.current.currentTime = 0;
      guideAudioRef.current = null;
    }

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    setPlayingAudioId(null);
  }, []);

  const speakWithBrowserVoice = useCallback((text: string, audioId: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setPlayingAudioId(null);
      return;
    }

    const synth = window.speechSynthesis;
    const voices = synth.getVoices();
    const voice =
      voices.find(v => v.lang?.toLowerCase().startsWith('es-co')) ||
      voices.find(v => v.lang?.toLowerCase().startsWith('es')) ||
      voices.find(v => v.name?.toLowerCase().includes('spanish')) ||
      null;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang || 'es-CO';
    utterance.voice = voice;
    utterance.rate = 0.95;
    utterance.pitch = 1.12;
    utterance.onend = () => setPlayingAudioId(null);
    utterance.onerror = () => setPlayingAudioId(null);

    setPlayingAudioId(audioId);
    synth.speak(utterance);
  }, []);

  const playGuideAudio = useCallback((text: string, audioId: string, audioUrl?: string) => {
    if (!text) return;

    if (playingAudioId === audioId) {
      stopGuideAudio();
      return;
    }

    stopGuideAudio();

    if (!audioUrl) {
      speakWithBrowserVoice(text, audioId);
      return;
    }

    const audio = new Audio(audioUrl);
    audio.volume = 0.95;
    audio.onended = () => setPlayingAudioId(null);
    audio.onerror = () => {
      guideAudioRef.current = null;
      speakWithBrowserVoice(text, audioId);
    };
    guideAudioRef.current = audio;
    setPlayingAudioId(audioId);
    audio.play().catch(() => {
      guideAudioRef.current = null;
      speakWithBrowserVoice(text, audioId);
    });
  }, [playingAudioId, speakWithBrowserVoice, stopGuideAudio]);

  // Listener for custom celebration events
  useEffect(() => {
    const handleCelebration = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string; xp?: number; levelUp?: boolean }>;
      const message = customEvent.detail?.message || "¡Felicidades por completar esta lección! ¡Sigue así! 🐾";
      
      if (celebrationTimeoutRef.current) clearTimeout(celebrationTimeoutRef.current);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);

      setBubbleText(message);
      setBubbleSprite(CORGI_SPRITES.poseCelebrating);
      setMode('bubble');
      playBark();

      celebrationTimeoutRef.current = setTimeout(() => {
        setMode('mini');
        hideTimeoutRef.current = setTimeout(() => {
          setBubbleText(null);
          setBubbleSprite(null);
        }, 300);
      }, 8000);
    };

    window.addEventListener('corgi-celebration', handleCelebration);
    return () => {
      window.removeEventListener('corgi-celebration', handleCelebration);
      if (celebrationTimeoutRef.current) clearTimeout(celebrationTimeoutRef.current);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    return () => stopGuideAudio();
  }, [stopGuideAudio]);

  // Auto-iniciar tour la primera vez en cada vista/subvista
  useEffect(() => {
    const normalizedKey = normalizeTourKey(subView);
    const activeKey = (normalizedKey && TOUR_STEPS[normalizedKey]) ? normalizedKey : currentView;
    stopGuideAudio();
    const hasCompleted = localStorage.getItem(`hasCompletedTour_${activeKey}`);
    setCurrentStepIdx(0);
    const currentSteps = TOUR_STEPS[activeKey] || [];
    if (!hasCompleted && currentSteps.length > 0) {
      setMode('tour');
      playBark();
    } else {
      setMode('mini');
    }
  }, [currentView, subView, moduleId, stopGuideAudio]);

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
        
        // Determinar posición ideal (arriba o abajo del elemento)
        const containerHeight = 285; // Altura estimada del contenedor del tour (burbuja + corgi + espaciado)
        const spaceAbove = rect.top - 16;
        const spaceBelow = window.innerHeight - rect.bottom - 16;
        
        let idealViewportTop = 0;
        
        // Si hay espacio suficiente abajo y (preferimos abajo o no hay espacio arriba)
        if (spaceBelow >= containerHeight) {
          if (rect.top < window.innerHeight / 2 || spaceAbove < containerHeight) {
            idealViewportTop = rect.bottom + 16;
          } else {
            idealViewportTop = rect.top - containerHeight - 16;
          }
        } else if (spaceAbove >= containerHeight) {
          idealViewportTop = rect.top - containerHeight - 16;
        } else {
          // Si no cabe en ningún lado, ponerlo en el lado que tenga más espacio libre
          if (spaceBelow > spaceAbove) {
            idealViewportTop = rect.bottom + 16;
          } else {
            idealViewportTop = rect.top - containerHeight - 16;
          }
        }
        
        // Limitar la posición del viewport vertical para asegurar que siempre esté en pantalla
        const clampedViewportTop = Math.max(16, Math.min(window.innerHeight - containerHeight - 16, idealViewportTop));
        
        setTourPos({
          top:  clampedViewportTop + sTop,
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
  }, [mode, currentStepIdx, activeStep, currentView, subView]);

  const handleNext = () => {
    stopGuideAudio();
    if (currentStepIdx < steps.length - 1) {
      setCurrentStepIdx(i => i + 1);
      playBark();
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    stopGuideAudio();
    if (currentStepIdx > 0) {
      setCurrentStepIdx(i => i - 1);
    }
  };

  const handleComplete = () => {
    stopGuideAudio();
    localStorage.setItem(`hasCompletedTour_${activeViewKey}`, 'true');
    setMode('mini');
  };

  const handleStartTour = () => {
    stopGuideAudio();
    setCurrentStepIdx(0);
    setMode('tour');
    playBark();
  };

  const renderAudioControls = (text: string, audioId: string, audioUrl?: string) => (
    <div className="flex items-center gap-2 pt-1">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          playGuideAudio(text, audioId, audioUrl);
        }}
        className="flex-1 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-100 rounded-xl text-[9px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1 active:scale-95"
        aria-label={playingAudioId === audioId ? 'Pausar voz de Cogui' : 'Escuchar voz de Cogui'}
      >
        <span className="material-symbols-outlined text-[14px]">
          {playingAudioId === audioId ? 'stop_circle' : 'volume_up'}
        </span>
        {playingAudioId === audioId ? 'Pausar' : 'Escuchar'}
      </button>

      {audioUrl && (
        <a
          href={audioUrl}
          download={`${audioId}.mp3`}
          onClick={(e) => e.stopPropagation()}
          className="w-10 h-9 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl flex items-center justify-center active:scale-95 transition-transform"
          aria-label="Descargar audio de Cogui"
          title="Descargar audio"
        >
          <span className="material-symbols-outlined text-[16px]">download</span>
        </a>
      )}
    </div>
  );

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
    if (mode === 'mini') {
      setMode('bubble');
    } else if (mode === 'bubble') {
      stopGuideAudio();
      setMode('mini');
      if (celebrationTimeoutRef.current) clearTimeout(celebrationTimeoutRef.current);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
      setBubbleText(null);
      setBubbleSprite(null);
    }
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
            {renderAudioControls(
              activeStep.text,
              getTourAudioId(activeViewKey, currentStepIdx),
              getTourAudioUrl(activeViewKey, currentStepIdx)
            )}

            {currentStepIdx === steps.length - 1 && (
              <div className="mt-2 p-3 bg-indigo-50/80 border border-indigo-100 rounded-2xl flex flex-col gap-1.5 text-center animate-in fade-in slide-in-from-bottom-2 duration-300">
                <p className="text-[10px] font-extrabold text-indigo-950">
                  ¿Quieres seguir hablando conmigo por chat? 🐶
                </p>
                <p className="text-[9px] text-indigo-700 font-bold leading-normal">
                  ¡Podemos charlar con Inteligencia Artificial sobre lo que quieras!
                </p>
                <button
                  onClick={() => {
                    handleComplete();
                    if (onNavigate) {
                      onNavigate('global_tutor');
                    }
                  }}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[9px] font-black uppercase tracking-wider shadow-md flex items-center justify-center gap-1 active:scale-95 transition-transform"
                >
                  <span className="material-symbols-outlined text-[12px] font-bold">smart_toy</span>
                  Charlar con Tutor IA
                </button>
              </div>
            )}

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
              className="w-36 h-36 object-contain drop-shadow-[0_6px_18px_rgba(245,158,11,0.5)] text-transparent" />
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

  const defaultBubbleText = "¿Deseas que te muestre cómo funciona esta pantalla?";
  const currentBubbleText = bubbleText || defaultBubbleText;
  const currentBubbleAudioId = bubbleText ? `bubble-${activeViewKey}` : 'bubble-help';

  return (
    <div className="fixed inset-x-0 bottom-0 top-0 max-w-md mx-auto pointer-events-none z-[200]">
      <div className="relative w-full h-full">
        <div ref={companionRef} style={fixedStyle} className="pointer-events-auto">

          {/* Bubble dialog (only in bubble mode) */}
          {mode === 'bubble' && (
            <div className={bubbleClasses} style={{ animation: 'slideUpIn 0.25s ease-out' }}>

              {/* Close button */}
              <button onClick={() => {
                stopGuideAudio();
                setMode('mini');
                if (celebrationTimeoutRef.current) clearTimeout(celebrationTimeoutRef.current);
                if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
                setBubbleText(null);
                setBubbleSprite(null);
              }}
                className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 active:scale-90 transition-transform">
                <span className="material-symbols-outlined text-sm">close</span>
              </button>

              <p className="text-[10px] font-black uppercase text-indigo-500 tracking-wider flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">school</span> Tutor Corgi
              </p>

              <p className="text-[11px] font-semibold text-slate-600 leading-relaxed select-none pr-4">
                {currentBubbleText}
              </p>

              {renderAudioControls(currentBubbleText, currentBubbleAudioId)}

              {!bubbleText && steps.length > 0 && (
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
              src={bubbleSprite || CORGI_SPRITES.poseGreeting}
              alt="Corgi Companion"
              className={`object-contain drop-shadow-[0_6px_16px_rgba(245,158,11,0.5)] text-transparent transition-all duration-300 ${
                mode === 'mini'
                  ? 'w-20 h-20 hover:scale-110'
                  : 'w-24 h-24 scale-105'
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
