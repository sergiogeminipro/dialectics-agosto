import React, { useState, useEffect, useRef } from 'react';
import { Word, SRSItem } from '../types';
import { Icon } from '../constants';
import { RoomState, updateRoomState } from '../services/roomService';
import { useAuth } from '../contexts/AuthContext';
import { addLessonCompleted } from '../services/firestoreService';

interface Props {
  words: Word[];
  srsData: Record<string, SRSItem>;
  onUpdateSRS: (wordId: string, difficulty: SRSItem['difficulty']) => void;
  onBack: () => void;
  roomState?: RoomState | null;
  isHost?: boolean;
}

type ExType = 'en_to_es' | 'es_to_en' | 'dictation';

const WritingExercises: React.FC<Props> = ({ words, srsData, onUpdateSRS, onBack, roomState, isHost }) => {
  const { user } = useAuth();
  const [mode, setMode] = useState<'all' | 'hard'>('all');
  const [type, setType] = useState<ExType | null>(null);
  const [queue, setQueue] = useState<Word[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [stats, setStats] = useState({ correct: 0, total: 0 });

  const inputRef = useRef<HTMLInputElement>(null);

  const getFemaleVoice = () => {
    const voices = window.speechSynthesis.getVoices();
    return voices.find(v => 
      (v.name.includes('Female') || v.name.includes('Google US English') || v.name.includes('Samantha') || v.name.includes('Zira')) && 
      v.lang.startsWith('en')
    ) || voices.find(v => v.lang.startsWith('en'));
  };

  const startSession = (selectedType: ExType) => {
    let list = mode === 'hard' 
      ? words.filter(w => srsData[w.id]?.difficulty === 'hard') 
      : [...words];
    
    if (list.length === 0) {
      alert("No hay palabras en esta categoría.");
      return;
    }

    setQueue(list.sort(() => Math.random() - 0.5));
    setType(selectedType);
    setCurrentIdx(0);
    setStats({ correct: 0, total: 0 });
    setFeedback(null);
    setInput('');
  };

  const playWord = () => {
    if (!queue[currentIdx]) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(queue[currentIdx].en);
    u.lang = "en-US";
    u.voice = getFemaleVoice();
    window.speechSynthesis.speak(u);
  };

  // 1. Host sync effect
  // 1. Host sync effect (input removed from dependencies to avoid lag on every keystroke)
  useEffect(() => {
    if (isHost && roomState) {
      updateRoomState(roomState.id, {
        stateSync: {
          ...roomState.stateSync,
          writingMode: mode,
          writingType: type,
          writingIdx: currentIdx,
          writingInput: input,
          writingFeedback: feedback,
          writingStats: stats,
          writingQueueIds: queue.map(w => w.id)
        }
      });
    }
  }, [mode, type, currentIdx, feedback, stats, queue, isHost, roomState?.id]);

  // 2. Guest sync effect
  useEffect(() => {
    if (!isHost && roomState?.stateSync) {
      const sync = roomState.stateSync;
      if (sync.writingMode !== undefined && sync.writingMode !== mode) setMode(sync.writingMode);
      if (sync.writingType !== undefined && sync.writingType !== type) setType(sync.writingType);
      if (sync.writingIdx !== undefined && sync.writingIdx !== currentIdx) setCurrentIdx(sync.writingIdx);
      if (sync.writingInput !== undefined && sync.writingInput !== input) setInput(sync.writingInput);
      if (sync.writingFeedback !== undefined && sync.writingFeedback !== feedback) setFeedback(sync.writingFeedback);
      if (sync.writingStats !== undefined && (sync.writingStats.correct !== stats.correct || sync.writingStats.total !== stats.total)) {
        setStats(sync.writingStats);
      }
      if (sync.writingQueueIds !== undefined) {
        const currentIds = queue.map(w => w.id);
        const syncIds = sync.writingQueueIds as string[];
        if (JSON.stringify(currentIds) !== JSON.stringify(syncIds)) {
          const matchedQueue = syncIds.map(id => words.find(w => w.id === id)).filter(Boolean) as Word[];
          setQueue(matchedQueue);
        }
      }
    }
  }, [isHost, roomState?.stateSync, queue, words]);

  // 3. Audio dictation play trigger/sync
  const lastPlayedDictationRef = useRef<number>(0);
  useEffect(() => {
    if (!isHost && roomState?.stateSync?.writingAudioPlay) {
      const { wordId, timestamp } = roomState.stateSync.writingAudioPlay;
      if (timestamp > lastPlayedDictationRef.current) {
        lastPlayedDictationRef.current = timestamp;
        playWord();
      }
    }
  }, [isHost, roomState?.stateSync?.writingAudioPlay]);

  const handlePlayWord = () => {
    playWord();
    if (isHost && roomState && queue[currentIdx]) {
      updateRoomState(roomState.id, {
        stateSync: {
          ...roomState.stateSync,
          writingAudioPlay: {
            wordId: queue[currentIdx].id,
            timestamp: Date.now()
          }
        }
      });
    }
  };

  // 4. Guest SRS action listener
  const lastSrsActionRef = useRef<number>(0);
  useEffect(() => {
    if (!isHost && roomState?.lastSrsAction) {
      const { wordId, difficulty, timestamp } = roomState.lastSrsAction;
      if (timestamp > lastSrsActionRef.current) {
        lastSrsActionRef.current = timestamp;
        onUpdateSRS(wordId, difficulty);
      }
    }
  }, [isHost, roomState?.lastSrsAction, onUpdateSRS]);

  useEffect(() => {
    if (type === 'dictation' && queue[currentIdx] && !feedback) {
      if (roomState) {
        if (isHost) {
          handlePlayWord();
        }
      } else {
        playWord();
      }
    }
    if (type && inputRef.current && !(roomState && !isHost)) inputRef.current.focus();
  }, [type, currentIdx, feedback, isHost, roomState]);

  const checkAnswer = () => {
    const word = queue[currentIdx];
    const target = type === 'en_to_es' ? word.es : word.en;
    const isCorrect = input.trim().toLowerCase() === target.toLowerCase();
    
    const newFeedback = isCorrect ? 'correct' : 'incorrect';
    const newStats = {
      total: stats.total + 1,
      correct: stats.correct + (isCorrect ? 1 : 0)
    };
    
    setFeedback(newFeedback);
    setStats(newStats);
    
    onUpdateSRS(word.id, isCorrect ? 'easy' : 'hard');

    if (isHost && roomState) {
      updateRoomState(roomState.id, {
        lastSrsAction: {
          wordId: word.id,
          difficulty: isCorrect ? 'easy' : 'hard',
          timestamp: Date.now()
        },
        stateSync: {
          ...roomState.stateSync,
          writingInput: input,
          writingFeedback: newFeedback,
          writingStats: newStats
        }
      });
    }
  };

  const nextWord = () => {
    if (currentIdx < queue.length - 1) {
      const newIdx = currentIdx + 1;
      setCurrentIdx(newIdx);
      setInput('');
      setFeedback(null);
      
      if (isHost && roomState) {
        updateRoomState(roomState.id, {
          stateSync: {
            ...roomState.stateSync,
            writingIdx: newIdx,
            writingInput: '',
            writingFeedback: null
          }
        });
      }
    } else {
      setType(null);
      addLessonCompleted(user ? user.uid : null, 20);
      if (isHost && roomState) {
        updateRoomState(roomState.id, {
          stateSync: {
            ...roomState.stateSync,
            writingType: null
          }
        });
      }
    }
  };

  if (!type) {
    return (
      <div id="tour-writing-menu" className="p-6 space-y-6 animate-in fade-in">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={onBack} className="text-slate-500"><Icon name="arrow-left" /></button>
          <h2 className="text-2xl font-black text-slate-800">Ejercicios de Escritura</h2>
        </div>
        <div id="tour-writing-filter" className={`bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex gap-2 ${roomState && !isHost ? 'pointer-events-none opacity-50' : ''}`}>
          <button onClick={() => setMode('all')} className={`flex-1 py-3 rounded-2xl text-sm font-black transition-all ${mode === 'all' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-50 text-slate-600'}`}>Todo</button>
          <button onClick={() => setMode('hard')} className={`flex-1 py-3 rounded-2xl text-sm font-black transition-all ${mode === 'hard' ? 'bg-rose-600 text-white shadow-lg' : 'bg-slate-50 text-slate-600'}`}>Difíciles</button>
        </div>
        <div id="tour-writing-types" className={`space-y-4 ${roomState && !isHost ? 'pointer-events-none opacity-50' : ''}`}>
          <ExerciseCard title="Traducir a Español" desc="Ver Inglés → Escribir Español" color="bg-blue-600" icon="language" onClick={() => startSession('en_to_es')} />
          <ExerciseCard title="Traducir a Inglés" desc="Ver Español → Escribir Inglés" color="bg-emerald-600" icon="pen-to-square" onClick={() => startSession('es_to_en')} />
          <ExerciseCard title="Dictado" desc="Escuchar → Escribir Inglés" color="bg-purple-600" icon="headphones" onClick={() => startSession('dictation')} />
        </div>
      </div>
    );
  }

  const current = queue[currentIdx];

  return (
    <div id="tour-writing-session" className="flex flex-col h-full bg-slate-50">
      <div className="p-4 bg-white border-b flex items-center justify-between">
        {roomState && !isHost ? <div className="w-8" /> : (
          <button onClick={() => setType(null)} className="text-slate-600"><Icon name="xmark" /></button>
        )}
        <span className="font-black text-xs text-slate-600 uppercase tracking-widest">{currentIdx + 1} / {queue.length}</span>
        <div id="tour-writing-points" className="text-indigo-600 font-black text-sm">{stats.correct} pts</div>
      </div>
      <div className="flex-1 p-8 flex flex-col items-center justify-center max-w-sm mx-auto w-full">
        <div className="text-center mb-12">
          {type === 'dictation' ? (
            <button onClick={handlePlayWord} disabled={roomState && !isHost} className={`w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg ${roomState && !isHost ? 'pointer-events-none opacity-50' : ''}`}><Icon name="volume-high" className="text-4xl" /></button>
          ) : (
            <>
              <div className="text-6xl mb-4">{current.img.includes('http') || current.img.includes('data:') ? <img src={current.img} className="w-24 h-24 mx-auto object-contain" /> : current.img}</div>
              <h3 className="text-4xl font-black text-slate-800">{type === 'en_to_es' ? current.en : current.es}</h3>
              {type === 'en_to_es' && <p className="text-slate-600 font-mono mt-2 italic">/{current.pron}/</p>}
            </>
          )}
        </div>
        <div id="tour-writing-answer" className="w-full space-y-4">
          <input ref={inputRef} type="text" value={input} onChange={e => setInput(e.target.value)} disabled={feedback !== null || (roomState && !isHost)} onKeyDown={e => e.key === 'Enter' && !(roomState && !isHost) && (feedback ? nextWord() : checkAnswer())} placeholder={type === 'en_to_es' ? "Traducción..." : "Escribe en inglés..."} className={`w-full p-5 text-center text-xl font-bold rounded-3xl border-2 transition-all outline-none ${feedback === 'correct' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : feedback === 'incorrect' ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-100 bg-white focus:border-indigo-400'} ${roomState && !isHost ? 'pointer-events-none opacity-80' : ''}`} />
          {feedback && (
            <div className={`p-4 rounded-2xl text-center animate-in zoom-in ${feedback === 'correct' ? 'text-emerald-600' : 'text-rose-600'} flex flex-col items-center gap-3`}>
              <div className="w-20 h-20 overflow-hidden rounded-2xl border border-slate-100 shadow-sm bg-white p-1 select-none">
                <img 
                  src={feedback === 'correct' ? "/corgi_assets/poses_cuerpo_completo/corgi_logro_trofeo_celebrando_corona_lazo_verde.png" : "/corgi_assets/poses_cuerpo_completo/corgi_pensando_pregunta_corona_gafas_lazo_verde.png"} 
                  alt="Feedback Corgi" className="w-full h-full object-contain" 
                />
              </div>
              <div>
                <p className="font-black text-sm uppercase tracking-widest mb-1">{feedback === 'correct' ? '¡Excelente!' : 'Respuesta Correcta:'}</p>
                <p className="text-2xl font-black">{type === 'en_to_es' ? current.es : current.en}</p>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="p-6 pb-12">
        <button 
          onClick={feedback ? nextWord : checkAnswer} 
          disabled={roomState && !isHost} 
          className={`w-full py-5 rounded-[2rem] font-black shadow-xl transition-all active:scale-95 ${feedback === 'correct' ? 'bg-emerald-600 text-white' : feedback === 'incorrect' ? 'bg-slate-800 text-white' : 'bg-indigo-600 text-white'} ${roomState && !isHost ? 'pointer-events-none opacity-50' : ''}`}
        >
          {feedback ? 'Siguiente' : 'Comprobar'}
        </button>
      </div>
    </div>
  );
};

const ExerciseCard = ({ title, desc, color, icon, onClick }: any) => {
  const isBlue = color.includes('blue');
  const isEmerald = color.includes('emerald');
  const bgColor = isBlue ? 'bg-blue-50' : isEmerald ? 'bg-emerald-50' : 'bg-purple-50';
  const textColor = isBlue ? 'text-blue-950' : isEmerald ? 'text-emerald-950' : 'text-purple-950';
  const iconBg = isBlue ? 'bg-blue-100 text-blue-700' : isEmerald ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700';
  const descColor = isBlue ? 'text-blue-800' : isEmerald ? 'text-emerald-800' : 'text-purple-800';

  return (
    <button onClick={onClick} className={`${bgColor} w-full p-5 rounded-3xl flex items-center gap-5 shadow-sm border ${isBlue ? 'border-blue-100' : isEmerald ? 'border-emerald-100' : 'border-purple-100'} hover:translate-y-[-2px] transition-all group overflow-hidden relative active:scale-95`}>
      <div className={`p-4 ${iconBg} rounded-2xl`}><Icon name={icon} className="text-2xl" /></div>
      <div className="text-left flex-1">
        <h4 className={`font-black text-lg leading-none mb-1.5 ${textColor}`}>{title}</h4>
        <p className={`text-[11px] font-extrabold uppercase tracking-wider ${descColor}`}>{desc}</p>
      </div>
      <div className="opacity-40"><Icon name="chevron-right" className={`text-xl ${descColor}`} /></div>
    </button>
  );
};

export default WritingExercises;
