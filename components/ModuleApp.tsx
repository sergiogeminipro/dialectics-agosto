
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Word, Story, SRSItem, AppSettings, ViewState, UserStats, DailyActivity } from '../types';
import { GeminiService } from '../services/geminiService';
import { Icon, CARD_INTERVALS } from '../constants';
import { DICTIONARY } from '../data/dictionary';
import { useAuth } from '../contexts/AuthContext';
import { saveModuleData, getModuleData } from '../services/firestoreService';

function getModuleDict(modId: string) {
  if (modId === 'mod_tematico_completo' || modId === 'mod_tematico') {
    return DICTIONARY['mod_tematico'] || { words: [], stories: [] };
  }
  if (modId.startsWith('g_')) {
    const fullTematico = DICTIONARY['mod_tematico'] || { words: [], stories: [] };
    return {
      words: fullTematico.words.filter(w => w.categoryId === modId),
      stories: fullTematico.stories.filter(s => s.categoryId === modId)
    };
  }
  return DICTIONARY[modId as keyof typeof DICTIONARY] || { words: [], stories: [] };
}
import { RoomState, updateRoomState } from '../services/roomService';
import { filterWordsByCategory, getAllSubcategories } from '../constants';
import HomeView from './HomeView';
import FlashcardSession from './FlashcardSession';
import AITutor from './AITutor';
import WritingExercises from './WritingExercises';
import EditorView from './EditorView';
import StoryView from './StoryView';
import ProgressView from './ProgressView';
import SettingsView from './SettingsView';
import PlayerSession from './PlayerSession';

interface Props {
  moduleId: string;
  onExit: () => void;
  onSubViewChange?: (view: string) => void;
  externalSubView?: string | null;
  roomState?: RoomState | null;
  isHost?: boolean;
}

const ModuleApp: React.FC<Props> = ({ moduleId, onExit, onSubViewChange, externalSubView, roomState, isHost }) => {
  const { user, subscription } = useAuth();
  const isPremium = subscription?.tier === 'premium' || user?.uid === 'guest-dev-user';
  
  const [studySeconds, setStudySeconds] = useState(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const savedDate = localStorage.getItem('study_timer_date');
    if (savedDate === todayStr) {
      return Number(localStorage.getItem('study_timer_seconds') || '0');
    }
    return 0;
  });

  useEffect(() => {
    const handleTick = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && typeof customEvent.detail.seconds === 'number') {
        setStudySeconds(customEvent.detail.seconds);
      }
    };
    window.addEventListener('study-time-tick', handleTick);
    return () => window.removeEventListener('study-time-tick', handleTick);
  }, []);

  const getTimerLabel = () => {
    let dailyMinutesGoal = 15;
    try {
      const savedStats = localStorage.getItem('global_user_stats');
      if (savedStats) {
        const stats = JSON.parse(savedStats);
        dailyMinutesGoal = stats.dailyMinutesGoal || 15;
      }
    } catch(e) {}
    
    const remainingSeconds = Math.max(0, dailyMinutesGoal * 60 - studySeconds);
    if (remainingSeconds === 0) return '👑 Meta!';
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getModuleTitle = () => {
    if (selectedGroupId !== null) {
      return typeof selectedGroupId === 'number' ? `Objetivo ${selectedGroupId + 1}` : 'Categoría seleccionada';
    }
    if (moduleId.startsWith('g_')) {
      const topicInfo = getAllSubcategories().find(t => t.id === moduleId);
      return topicInfo ? `Tema: ${topicInfo.label}` : 'Tema de Interés';
    }
    return `Módulo ${moduleId.slice(-1) === 'o' ? 'Temático' : moduleId.slice(-1)}`;
  };

  const [view, setView] = useState<ViewState>('home');
  const [selectedGroupId, setSelectedGroupId] = useState<string | number | null>(null);
  const [words, setWords] = useState<Word[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [srsData, setSrsData] = useState<Record<string, SRSItem>>({});
  const [loading, setLoading] = useState(true);

  const [settings, setSettings] = useState<AppSettings>({
    cardMode: 'en_to_es',
    autoPlayAudio: true,
    intervals: CARD_INTERVALS
  });

  const gemini = useRef(new GeminiService());
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced Firestore sync
  const syncToFirestore = useCallback((data: Record<string, any>) => {
    if (!user) return;
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      saveModuleData(user.uid, moduleId, data).catch(console.error);
    }, 1500);
  }, [user, moduleId]);

  useEffect(() => {
    const loadData = async () => {
      // Try Firestore first, fallback to localStorage
      let srs: Record<string, SRSItem> = {};
      let userWords: Word[] = [];
      let userStories: Story[] = [];
      let moduleSettings: AppSettings | null = null;
      let deletedIds: string[] = [];

      if (user) {
        try {
          const cloud = await getModuleData(user.uid, moduleId);
          if (cloud) {
            if (cloud.srs) srs = cloud.srs;
            if (cloud.words) userWords = cloud.words;
            if (cloud.stories) userStories = cloud.stories;
            if (cloud.settings) moduleSettings = cloud.settings;
            if (cloud.deletedIds) deletedIds = cloud.deletedIds;
            // Sync to localStorage as cache
            localStorage.setItem(`srs_${moduleId}`, JSON.stringify(srs));
            if (userWords.length) localStorage.setItem(`words_${moduleId}`, JSON.stringify(userWords));
            if (userStories.length) localStorage.setItem(`stories_${moduleId}`, JSON.stringify(userStories));
            if (moduleSettings) localStorage.setItem(`settings_${moduleId}`, JSON.stringify(moduleSettings));
            if (deletedIds.length) localStorage.setItem(`deleted_ids_${moduleId}`, JSON.stringify(deletedIds));
          }
        } catch (e) {
          console.warn('Firestore load failed, using localStorage:', e);
        }
      }

      // Fallback to localStorage if Firestore had no data
      if (!Object.keys(srs).length) {
        const savedSRS = localStorage.getItem(`srs_${moduleId}`);
        if (savedSRS) srs = JSON.parse(savedSRS);
      }
      if (!userWords.length) {
        const savedWords = localStorage.getItem(`words_${moduleId}`);
        if (savedWords) userWords = JSON.parse(savedWords);
      }
      if (!userStories.length) {
        const savedStories = localStorage.getItem(`stories_${moduleId}`);
        if (savedStories) userStories = JSON.parse(savedStories);
      }
      if (!moduleSettings) {
        const savedSettings = localStorage.getItem(`settings_${moduleId}`);
        if (savedSettings) moduleSettings = JSON.parse(savedSettings);
      }
      if (!deletedIds.length) {
        deletedIds = JSON.parse(localStorage.getItem(`deleted_ids_${moduleId}`) || '[]');
      }

      setSrsData(srs);
      if (moduleSettings) setSettings(moduleSettings);

      let baseData = { words: [], stories: [] };
      if (moduleId === 'mod_tematico_completo') {
        baseData = DICTIONARY['mod_tematico'] || { words: [], stories: [] };
      } else if (moduleId === 'mod_tematico') {
        const fullTematico = DICTIONARY['mod_tematico'] || { words: [], stories: [] };
        let selectedCatIds = [];
        try {
          const userPrefsStr = localStorage.getItem('userNeeds');
          if (userPrefsStr) {
            const prefs = JSON.parse(userPrefsStr);
            selectedCatIds = prefs.selectedTopics || [];
          }
        } catch(e) {}
        if (selectedCatIds.length > 0) {
            baseData = {
                words: fullTematico.words.filter(w => selectedCatIds.includes(w.categoryId)),
                stories: fullTematico.stories
            };
        } else {
            baseData = fullTematico;
        }
      } else {
        baseData = getModuleDict(moduleId) || { words: [], stories: [] };
      }
      
      const filteredBaseWords = baseData.words.filter(w => !deletedIds.includes(w.id));
      const filteredBaseStories = baseData.stories.filter(s => !deletedIds.includes(s.id));

      setWords([...filteredBaseWords, ...userWords]);
      setStories([...filteredBaseStories, ...userStories]);
      setLoading(false);
    };

    loadData();
  }, [moduleId, user]);

  // Sync views with parent / network
  useEffect(() => {
    if (onSubViewChange) {
      const stateStr = selectedGroupId !== null ? `${view}:${selectedGroupId}` : view;
      onSubViewChange(stateStr);
    }
  }, [view, selectedGroupId, onSubViewChange]);

  // Handle incoming view changes
  useEffect(() => {
    if (externalSubView) {
      const [newView, groupIdStr] = externalSubView.split(':');
      if (newView && newView !== view) {
        setView(newView as ViewState);
      }
      if (groupIdStr) {
        // If it looks like a number, parse it. Otherwise keep as string.
        const num = Number(groupIdStr);
        setSelectedGroupId(isNaN(num) ? groupIdStr : num);
      } else {
        setSelectedGroupId(null);
      }
    }
  }, [externalSubView]);

  // Función robusta para actualizaciones masivas de SRS (lista de Escucha/Difíciles)
  const handleBulkUpdateSRS = (updates: Array<{ id: string; difficulty?: SRSItem['difficulty']; listeningFocus?: boolean }>) => {
    setSrsData(prev => {
      const next = { ...prev };
      updates.forEach(u => {
        const item = next[u.id] || { lastReviewed: 0, difficulty: 'new', listeningFocus: false };
        next[u.id] = {
          ...item,
          lastReviewed: Date.now(),
          difficulty: u.difficulty !== undefined ? u.difficulty : item.difficulty,
          listeningFocus: u.listeningFocus !== undefined ? u.listeningFocus : item.listeningFocus
        };
      });
      localStorage.setItem(`srs_${moduleId}`, JSON.stringify(next));
      syncToFirestore({ srs: next });
      return next;
    });
  };

  const handleUpdateSRS = (wordId: string, difficulty: SRSItem['difficulty']) => {
    handleBulkUpdateSRS([{ id: wordId, difficulty }]);
  };

  const handleToggleListeningFocus = (wordId: string, forceState?: boolean) => {
    setSrsData(prev => {
      const item = prev[wordId] || { lastReviewed: 0, difficulty: 'new', listeningFocus: false };
      const updated = {
        ...prev,
        [wordId]: {
          ...item,
          listeningFocus: forceState !== undefined ? forceState : !item.listeningFocus
        }
      };
      localStorage.setItem(`srs_${moduleId}`, JSON.stringify(updated));
      syncToFirestore({ srs: updated });
      return updated;
    });
  };

  const handleSaveWord = (word: Word) => {
    const isNew = !words.find(w => w.id === word.id);
    let newWordsList = isNew ? [...words, word] : words.map(w => w.id === word.id ? word : w);
    setWords(newWordsList);
    const customOnly = newWordsList.filter(w => !getModuleDict(moduleId).words.find(dw => dw.id === w.id));
    localStorage.setItem(`words_${moduleId}`, JSON.stringify(customOnly));
    syncToFirestore({ words: customOnly });
  };

  const handleBulkSave = (newWords: Word[]) => {
    const existingIds = new Set(words.map(w => w.id));
    const toAdd = newWords.filter(w => !existingIds.has(w.id));
    const updatedWords = [...words, ...toAdd];
    setWords(updatedWords);
    const customOnly = updatedWords.filter(w => !getModuleDict(moduleId).words.find(dw => dw.id === w.id));
    localStorage.setItem(`words_${moduleId}`, JSON.stringify(customOnly));
    syncToFirestore({ words: customOnly });
  };

  const handleDeleteWord = (id: string) => {
    const updated = words.filter(w => w.id !== id);
    setWords(updated);
    const isBaseWord = getModuleDict(moduleId).words.find(dw => dw.id === id);
    if (isBaseWord) {
      const deletedIds = JSON.parse(localStorage.getItem(`deleted_ids_${moduleId}`) || '[]');
      if (!deletedIds.includes(id)) {
        deletedIds.push(id);
        localStorage.setItem(`deleted_ids_${moduleId}`, JSON.stringify(deletedIds));
        syncToFirestore({ deletedIds });
      }
    }
    const savedWordsStr = localStorage.getItem(`words_${moduleId}`);
    if (savedWordsStr) {
      const savedWords: Word[] = JSON.parse(savedWordsStr);
      const filteredCustom = savedWords.filter(w => w.id !== id);
      localStorage.setItem(`words_${moduleId}`, JSON.stringify(filteredCustom));
      syncToFirestore({ words: filteredCustom });
    }
  };

  const handleSaveStory = (story: Story) => {
    const isNew = !stories.find(s => s.id === story.id);
    let newStoriesList = isNew ? [...stories, story] : stories.map(s => s.id === story.id ? story : s);
    setStories(newStoriesList);
    const customOnly = newStoriesList.filter(s => !getModuleDict(moduleId).stories.find(ds => ds.id === s.id));
    localStorage.setItem(`stories_${moduleId}`, JSON.stringify(customOnly));
    syncToFirestore({ stories: customOnly });
  };

  const handleBulkSaveStories = (newStories: Story[]) => {
    const existingIds = new Set(stories.map(s => s.id));
    const toAdd = newStories.filter(s => !existingIds.has(s.id));
    const updatedStories = [...stories, ...toAdd];
    setStories(updatedStories);
    const customOnly = updatedStories.filter(s => !getModuleDict(moduleId).stories.find(ds => ds.id === s.id));
    localStorage.setItem(`stories_${moduleId}`, JSON.stringify(customOnly));
    syncToFirestore({ stories: customOnly });
  };

  const handleDeleteStory = (id: string) => {
    const updated = stories.filter(s => s.id !== id);
    setStories(updated);
    const isBaseStory = getModuleDict(moduleId).stories.find(ds => ds.id === id);
    if (isBaseStory) {
      const deletedIds = JSON.parse(localStorage.getItem(`deleted_ids_${moduleId}`) || '[]');
      if (!deletedIds.includes(id)) {
        deletedIds.push(id);
        localStorage.setItem(`deleted_ids_${moduleId}`, JSON.stringify(deletedIds));
        syncToFirestore({ deletedIds });
      }
    }
    const savedStoriesStr = localStorage.getItem(`stories_${moduleId}`);
    if (savedStoriesStr) {
      const savedStories: Story[] = JSON.parse(savedStoriesStr);
      const filteredCustom = savedStories.filter(s => s.id !== id);
      localStorage.setItem(`stories_${moduleId}`, JSON.stringify(filteredCustom));
      syncToFirestore({ stories: filteredCustom });
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-28 h-28 rounded-[2rem] overflow-hidden mx-auto mb-4 shadow-xl border border-indigo-100 bg-white flex items-center justify-center select-none animate-pulse">
            <img src="/corgi_assets/poses_cuerpo_completo/corgi_cargando_laptop_estudiando.png" alt="Loading Module" className="w-full h-full object-cover mix-blend-multiply" />
          </div>
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest animate-pulse">Cargando Módulo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl flex flex-col relative border-x border-slate-100 overflow-hidden">

      <div className="bg-indigo-600 p-4 text-white shadow-lg sticky top-0 z-50 flex items-center justify-between shrink-0 h-14">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={() => { if (view === 'home' && selectedGroupId === null) onExit(); else { setView('home'); setSelectedGroupId(null); } }} className="p-2 rounded-full"><Icon name={(view === 'home' && selectedGroupId === null) ? "arrow-left" : "house"} /></button>
          <h1 className="font-bold text-sm truncate">{getModuleTitle()}</h1>
        </div>
        <div className="flex gap-1 items-center shrink-0">
          <div className="px-2.5 py-1 bg-white/10 rounded-xl text-[10px] font-black tracking-wider flex items-center gap-1.5 select-none border border-white/5">
            <span>⏱️</span>
            <span>{getTimerLabel()}</span>
          </div>
          <button onClick={() => setView('progress')} className="p-2 bg-white/10 rounded-full"><Icon name="chart-pie" /></button>
          <button onClick={() => setView('settings')} className="p-2 bg-white/10 rounded-full"><Icon name="gear" /></button>
          <button onClick={() => setView('editor')} className="p-2 bg-white/10 rounded-full"><Icon name="edit" /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar bg-slate-50 relative">
        {view === 'home' && (
          <HomeView 
            moduleId={moduleId}
            onNavigate={setView}
            hardCount={words.filter(w => srsData[w.id]?.difficulty === 'hard').length}
            listeningCount={words.filter(w => srsData[w.id]?.listeningFocus).length}
            wordCount={words.length}
            words={words}
            srsData={srsData}
            selectedGroupId={selectedGroupId}
            onSelectGroup={setSelectedGroupId}
          />
        )}

        {/* Flashcards */}
        {view === 'flashcards' && <FlashcardSession sessionType="general" words={selectedGroupId !== null ? (typeof selectedGroupId === 'number' ? words.slice(selectedGroupId * 25, (selectedGroupId + 1) * 25) : filterWordsByCategory(words, null, selectedGroupId)) : words} srsData={srsData} onUpdateSRS={handleUpdateSRS} onBulkUpdateSRS={handleBulkUpdateSRS} onToggleListeningFocus={handleToggleListeningFocus} settings={settings} onBack={() => setView('home')} roomState={roomState} isHost={isHost} />}
        {view === 'flashcards_hard' && <FlashcardSession sessionType="hard" words={words.filter(w => srsData[w.id]?.difficulty === 'hard')} srsData={srsData} onUpdateSRS={handleUpdateSRS} onBulkUpdateSRS={handleBulkUpdateSRS} onToggleListeningFocus={handleToggleListeningFocus} settings={settings} onBack={() => setView('home')} roomState={roomState} isHost={isHost} />}
        {view === 'flashcards_hard_group' && selectedGroupId !== null && <FlashcardSession sessionType="hard" words={(typeof selectedGroupId === 'number' ? words.slice(selectedGroupId * 25, (selectedGroupId + 1) * 25) : filterWordsByCategory(words, null, selectedGroupId)).filter(w => srsData[w.id]?.difficulty === 'hard')} srsData={srsData} onUpdateSRS={handleUpdateSRS} onBulkUpdateSRS={handleBulkUpdateSRS} onToggleListeningFocus={handleToggleListeningFocus} settings={settings} onBack={() => setView('home')} roomState={roomState} isHost={isHost} />}
        {view === 'flashcards_listening' && <FlashcardSession sessionType="listening" words={words.filter(w => srsData[w.id]?.listeningFocus)} srsData={srsData} onUpdateSRS={handleUpdateSRS} onBulkUpdateSRS={handleBulkUpdateSRS} onToggleListeningFocus={handleToggleListeningFocus} settings={settings} onBack={() => setView('home')} roomState={roomState} isHost={isHost} />}

        {view === 'tutor' && (
          isPremium ? <AITutor onBack={() => setView('home')} roomState={roomState} isHost={isHost} /> : (
            <div className="h-full flex items-center justify-center p-8 text-center bg-slate-50 animate-in fade-in">
              <div className="space-y-6">
                <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-[2rem] flex items-center justify-center text-3xl mx-auto shadow-inner"><Icon name="lock" /></div>
                <div>
                  <h2 className="text-2xl font-black text-slate-800">IA Tutor Maestro</h2>
                  <p className="text-slate-500 font-bold mt-2 text-sm">Esta función requiere el Plan Premium (IA).</p>
                </div>
                <button onClick={() => setView('home')} className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg">Volver</button>
              </div>
            </div>
          )
        )}

        {/* Exercises */}
        {view === 'exercises' && <WritingExercises words={selectedGroupId !== null ? (typeof selectedGroupId === 'number' ? words.slice(selectedGroupId * 25, (selectedGroupId + 1) * 25) : filterWordsByCategory(words, null, selectedGroupId)) : words.slice(0, 25)} srsData={srsData} onUpdateSRS={handleUpdateSRS} onBack={() => setView('home')} roomState={roomState} isHost={isHost} />}

        {/* Player */}
        {view === 'player' && <PlayerSession words={selectedGroupId !== null ? (typeof selectedGroupId === 'number' ? words.slice(selectedGroupId * 25, (selectedGroupId + 1) * 25) : filterWordsByCategory(words, null, selectedGroupId)) : words} srsData={srsData} onUpdateSRS={handleUpdateSRS} onToggleListeningFocus={handleToggleListeningFocus} onBack={() => setView('home')} roomState={roomState} isHost={isHost} />}
        {view === 'player_hard' && <PlayerSession words={words.filter(w => srsData[w.id]?.difficulty === 'hard')} srsData={srsData} onUpdateSRS={handleUpdateSRS} onToggleListeningFocus={handleToggleListeningFocus} onBack={() => setView('home')} roomState={roomState} isHost={isHost} />}
        {view === 'player_listening' && <PlayerSession words={words.filter(w => srsData[w.id]?.listeningFocus)} srsData={srsData} onUpdateSRS={handleUpdateSRS} onToggleListeningFocus={handleToggleListeningFocus} onBack={() => setView('home')} roomState={roomState} isHost={isHost} />}
        {view === 'player_hard_group' && selectedGroupId !== null && <PlayerSession words={(typeof selectedGroupId === 'number' ? words.slice(selectedGroupId * 25, (selectedGroupId + 1) * 25) : filterWordsByCategory(words, null, selectedGroupId)).filter(w => srsData[w.id]?.difficulty === 'hard')} srsData={srsData} onUpdateSRS={handleUpdateSRS} onToggleListeningFocus={handleToggleListeningFocus} onBack={() => setView('home')} roomState={roomState} isHost={isHost} />}

        {view === 'progress' && <ProgressView words={words} srsData={srsData} onUpdateSRS={handleUpdateSRS} onBack={() => setView('home')} />}
        {view === 'settings' && <SettingsView settings={settings} onSave={(s) => { setSettings(s); setView('home'); localStorage.setItem(`settings_${moduleId}`, JSON.stringify(s)); syncToFirestore({ settings: s }); }} onBack={() => setView('home')} />}
        {view === 'stories' && <StoryView words={words} stories={stories} onSaveStory={handleSaveStory} onBack={() => setView('home')} gemini={gemini.current} isPremium={isPremium} roomState={roomState} isHost={isHost} />}
        {view === 'editor' && (
          <EditorView
            words={words}
            stories={stories}
            onSave={handleSaveWord}
            onSaveStory={handleSaveStory}
            onBulkSave={handleBulkSave}
            onBulkSaveStories={handleBulkSaveStories}
            onDeleteWord={handleDeleteWord}
            onDeleteStory={handleDeleteStory}
            onBack={() => setView('home')}
            gemini={gemini.current}
            isPremium={isPremium}
          />
        )}
      </div>
    </div>
  );
};

export default ModuleApp;
