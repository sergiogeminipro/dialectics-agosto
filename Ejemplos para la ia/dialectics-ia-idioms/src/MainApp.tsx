import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from './contexts/AuthContext';
import { Icon } from './constants';
import { 
  generateText, 
  generateThinkingText, 
  generateImage, 
  generateMusic, 
  generateSpeech, 
  transcribeAudio, 
  connectLive 
} from './services/geminiService';
import { saveUserStats, getUserStats, addLessonHistory } from './services/firestoreService';
import { UserStats } from './types';
import UserHub from './components/UserHub';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

const MainApp: React.FC = () => {
  const { user } = useAuth();
  const [view, setView] = useState<'home' | 'chat' | 'live' | 'story' | 'words' | 'profile'>('home');
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      getUserStats(user.uid).then(s => {
        if (s) setStats(s);
        else {
          const initialStats: UserStats = {
            xp: 0, level: 1, wordsLearned: 0, lessonsCompleted: 0, streak: 1, lastVisit: Date.now(),
            dailyWordsGoal: 10, dailyLessonsGoal: 2, history: {}
          };
          setStats(initialStats);
          saveUserStats(user.uid, initialStats);
        }
      });
    }
  }, [user]);

  const addXP = (amount: number) => {
    if (!stats || !user) return;
    const today = new Date().toISOString().split('T')[0];
    const newHistory = { ...stats.history };
    if (!newHistory[today]) newHistory[today] = { words: 0, lessons: 0, xp: 0 };
    newHistory[today].xp += amount;
    
    const newStats = { 
      ...stats, 
      xp: stats.xp + amount,
      level: Math.floor((stats.xp + amount) / 500) + 1,
      history: newHistory
    };
    setStats(newStats);
    saveUserStats(user.uid, newStats);
  };

  const renderView = () => {
    switch (view) {
      case 'chat': return <ChatView onBack={() => setView('home')} onXP={addXP} />;
      case 'live': return <LiveView onBack={() => setView('home')} onXP={addXP} />;
      case 'story': return <StoryView onBack={() => setView('home')} onXP={addXP} />;
      case 'words': return <WordsView onBack={() => setView('home')} onXP={addXP} />;
      case 'profile': return <UserHub onBack={() => setView('home')} />;
      default: return <HomeView setView={setView} stats={stats} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="max-w-md mx-auto h-screen overflow-hidden flex flex-col"
        >
          {renderView()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const HomeView = ({ setView, stats }: { setView: any, stats: UserStats | null }) => (
  <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-24">
    <header className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Hello, Student!</h1>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Ready to learn today?</p>
      </div>
      <button onClick={() => setView('profile')} className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center text-indigo-600 hover:bg-slate-50 transition-all">
        <Icon name="user" />
      </button>
    </header>

    <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
      <div className="relative z-10">
        <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Your Progress</span>
        <div className="flex items-end gap-2 mt-2">
          <span className="text-4xl font-black">{stats?.xp || 0}</span>
          <span className="text-xs font-bold mb-1.5 opacity-80">XP Total</span>
        </div>
        <div className="mt-6 space-y-2">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
            <span>Level {stats?.level || 1}</span>
            <span>{stats ? (stats.xp % 500) : 0} / 500 XP</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]" style={{ width: `${stats ? (stats.xp % 500) / 5 : 0}%` }}></div>
          </div>
        </div>
      </div>
      <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
    </div>

    <div className="grid grid-cols-2 gap-4">
      <MenuCard icon="message-square" title="AI Chat" desc="Practice conversation" color="bg-blue-500" onClick={() => setView('chat')} />
      <MenuCard icon="mic" title="Live Voice" desc="Talk to Gemini" color="bg-rose-500" onClick={() => setView('live')} />
      <MenuCard icon="book" title="AI Stories" desc="Read & Learn" color="bg-amber-500" onClick={() => setView('story')} />
      <MenuCard icon="sparkles" title="Vocabulary" desc="Words & Icons" color="bg-emerald-500" onClick={() => setView('words')} />
    </div>

    <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm">
      <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Daily Streak</h3>
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          {[1,2,3,4,5,6,7].map(d => (
            <div key={d} className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black ${d <= (stats?.streak || 0) ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-300'}`}>
              {d}
            </div>
          ))}
        </div>
        <div className="text-orange-500 flex items-center gap-1">
          <Icon name="fire" className="w-4 h-4" />
          <span className="text-lg font-black">{stats?.streak || 0}</span>
        </div>
      </div>
    </div>
  </div>
);

const MenuCard = ({ icon, title, desc, color, onClick }: any) => (
  <button onClick={onClick} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all text-left group">
    <div className={`w-12 h-12 ${color} text-white rounded-2xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
      <Icon name={icon} />
    </div>
    <h3 className="text-sm font-black text-slate-800">{title}</h3>
    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest">{desc}</p>
  </button>
);

const ChatView = ({ onBack, onXP }: any) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);
    
    try {
      const response = await generateText(userMsg, "You are a friendly English teacher. Help the user practice their English. Correct their mistakes gently.");
      setMessages(prev => [...prev, { role: 'ai', text: response || "I'm sorry, I couldn't process that." }]);
      onXP(10);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', text: "Error connecting to AI." }]);
    }
    setLoading(false);
  };

  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];
          setLoading(true);
          try {
            const text = await transcribeAudio(base64, 'audio/webm');
            if (text) setInput(text);
          } catch (e) {
            console.error(e);
          }
          setLoading(false);
        };
      };
      
      recorder.start();
      setIsRecording(true);
    } catch (e) {
      console.error(e);
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <header className="p-4 border-b flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-slate-50 rounded-full text-slate-400"><Icon name="arrow-left" /></button>
        <h2 className="text-xs font-black uppercase tracking-widest">AI English Tutor</h2>
      </header>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-[1.5rem] text-sm font-medium ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-100 text-slate-800 rounded-bl-none'}`}>
              <ReactMarkdown>{m.text}</ReactMarkdown>
            </div>
          </div>
        ))}
        {loading && <div className="text-slate-300 animate-pulse text-xs font-bold uppercase tracking-widest">AI is thinking...</div>}
      </div>
      <div className="p-4 border-t flex gap-2">
        <button 
          onMouseDown={startRecording} 
          onMouseUp={stopRecording}
          onTouchStart={startRecording}
          onTouchEnd={stopRecording}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isRecording ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-100 text-slate-400'}`}
        >
          <Icon name="mic" />
        </button>
        <input 
          value={input} 
          onChange={e => setInput(e.target.value)} 
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="Type or hold mic..." 
          className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3 text-sm outline-none focus:border-indigo-300 focus:bg-white transition-all"
        />
        <button onClick={handleSend} className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-indigo-700 active:scale-95 transition-all">
          <Icon name="send" />
        </button>
      </div>
    </div>
  );
};

const LiveView = ({ onBack, onXP }: any) => {
  const [active, setActive] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const startSession = async () => {
    setActive(true);
    try {
      const session = await connectLive({
        onopen: () => console.log('Live connected'),
        onmessage: (msg) => {
          if (msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
            // Handle audio output
            const base64 = msg.serverContent.modelTurn.parts[0].inlineData.data;
            playAudio(base64);
          }
          if (msg.serverContent?.modelTurn?.parts?.[0]?.text) {
            setTranscript(prev => [...prev, "AI: " + msg.serverContent!.modelTurn!.parts[0].text!]);
          }
        },
        onerror: (e) => console.error('Live error:', e),
        onclose: () => setActive(false)
      });
      sessionRef.current = session;
      onXP(20);
    } catch (e) {
      console.error(e);
      setActive(false);
    }
  };

  const playAudio = async (base64: string) => {
    if (!audioContextRef.current) audioContextRef.current = new AudioContext({ sampleRate: 24000 });
    const binary = atob(base64);
    const bytes = new Float32Array(binary.length / 2);
    const view = new DataView(new ArrayBuffer(binary.length));
    for (let i = 0; i < binary.length; i++) view.setUint8(i, binary.charCodeAt(i));
    for (let i = 0; i < bytes.length; i++) bytes[i] = view.getInt16(i * 2, true) / 32768;
    
    const buffer = audioContextRef.current.createBuffer(1, bytes.length, 24000);
    buffer.getChannelData(0).set(bytes);
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.start();
  };

  const stopSession = () => {
    sessionRef.current?.close();
    setActive(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white">
      <header className="p-4 flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full text-white/40"><Icon name="arrow-left" /></button>
        <h2 className="text-xs font-black uppercase tracking-widest">Live Practice</h2>
      </header>
      <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-12">
        <div className={`w-40 h-40 rounded-full flex items-center justify-center relative ${active ? 'bg-rose-500 shadow-[0_0_50px_rgba(244,63,94,0.5)]' : 'bg-white/10'}`}>
          {active && <div className="absolute inset-0 rounded-full border-4 border-rose-400 animate-ping"></div>}
          <Icon name="mic" className={`w-16 h-16 ${active ? 'text-white' : 'text-white/20'}`} />
        </div>
        <div className="text-center">
          <h3 className="text-xl font-black">{active ? 'Listening...' : 'Ready to talk?'}</h3>
          <p className="text-white/40 text-xs font-bold uppercase tracking-widest mt-2">Speak naturally in English</p>
        </div>
        <button 
          onClick={active ? stopSession : startSession}
          className={`px-12 py-4 rounded-[2rem] font-black text-sm uppercase tracking-widest transition-all ${active ? 'bg-white text-slate-900' : 'bg-rose-500 text-white shadow-xl shadow-rose-900/20'}`}
        >
          {active ? 'Stop Session' : 'Start Session'}
        </button>
      </div>
      <div className="p-6 bg-white/5 max-h-40 overflow-y-auto text-[10px] font-mono text-white/40">
        {transcript.map((t, i) => <div key={i} className="mb-1">{t}</div>)}
      </div>
    </div>
  );
};

const StoryView = ({ onBack, onXP }: any) => {
  const [topic, setTopic] = useState('');
  const [story, setStory] = useState('');
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const generateStory = async () => {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setStory('');
    setAudioUrl(null);
    try {
      const content = await generateThinkingText(`Write a short, educational English story about: ${topic}. Include a vocabulary list at the end.`);
      setStory(content || '');
      onXP(30);
      
      // Generate TTS for the story
      const speech = await generateSpeech(content?.substring(0, 1000) || '');
      if (speech) setAudioUrl(speech);
    } catch (e) {
      setStory("Failed to generate story.");
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <header className="p-4 border-b flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-slate-50 rounded-full text-slate-400"><Icon name="arrow-left" /></button>
        <h2 className="text-xs font-black uppercase tracking-widest">AI Story Generator</h2>
      </header>
      <div className="flex-1 overflow-y-auto p-6">
        {!story ? (
          <div className="space-y-6 py-12 text-center">
            <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-[2rem] flex items-center justify-center mx-auto mb-4">
              <Icon name="book" className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-black">What should the story be about?</h3>
            <input 
              value={topic} 
              onChange={e => setTopic(e.target.value)}
              placeholder="e.g. A trip to London, Space adventure..." 
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm outline-none focus:border-amber-300 focus:bg-white transition-all"
            />
            <button 
              onClick={generateStory}
              disabled={loading}
              className="w-full py-4 bg-amber-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-amber-100 disabled:opacity-50"
            >
              {loading ? 'Generating...' : 'Generate Story'}
            </button>
          </div>
        ) : (
          <div className="space-y-6 pb-24">
            {audioUrl && (
              <div className="bg-amber-50 p-4 rounded-2xl flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-600">Listen to story</span>
                <audio src={audioUrl} controls className="h-8" />
              </div>
            )}
            <div className="prose prose-slate max-w-none">
              <ReactMarkdown>{story}</ReactMarkdown>
            </div>
            <button onClick={() => setStory('')} className="w-full py-4 border-2 border-slate-100 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-400">New Story</button>
          </div>
        )}
      </div>
    </div>
  );
};

const WordsView = ({ onBack, onXP }: any) => {
  const [word, setWord] = useState('');
  const [result, setResult] = useState<{ definition: string, image: string | null } | null>(null);
  const [loading, setLoading] = useState(false);

  const learnWord = async () => {
    if (!word.trim() || loading) return;
    setLoading(true);
    try {
      const [definition, image] = await Promise.all([
        generateText(`Define the English word "${word}" in simple English and provide an example sentence.`),
        generateImage(`A clear, high-quality educational icon or illustration representing the word "${word}"`)
      ]);
      setResult({ definition: definition || '', image: image });
      onXP(15);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <header className="p-4 border-b flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-slate-50 rounded-full text-slate-400"><Icon name="arrow-left" /></button>
        <h2 className="text-xs font-black uppercase tracking-widest">Vocabulary Builder</h2>
      </header>
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex gap-2 mb-8">
          <input 
            value={word} 
            onChange={e => setWord(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && learnWord()}
            placeholder="Enter a word..." 
            className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3 text-sm outline-none focus:border-emerald-300 focus:bg-white transition-all"
          />
          <button onClick={learnWord} disabled={loading} className="w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-emerald-600 disabled:opacity-50">
            <Icon name="sparkles" />
          </button>
        </div>

        {loading && (
          <div className="space-y-4 animate-pulse">
            <div className="aspect-square bg-slate-100 rounded-[2.5rem]"></div>
            <div className="h-4 bg-slate-100 rounded w-3/4"></div>
            <div className="h-4 bg-slate-100 rounded w-1/2"></div>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-6 animate-in zoom-in duration-300">
            {result.image && (
              <div className="aspect-square bg-slate-50 rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-inner">
                <img src={result.image} alt={word} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            )}
            <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100">
              <h3 className="text-2xl font-black text-emerald-900 mb-2 capitalize">{word}</h3>
              <div className="text-sm text-emerald-800 leading-relaxed">
                <ReactMarkdown>{result.definition}</ReactMarkdown>
              </div>
            </div>
            <button onClick={() => { setWord(''); setResult(null); }} className="w-full py-4 border-2 border-slate-100 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-400">Learn Another</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MainApp;
