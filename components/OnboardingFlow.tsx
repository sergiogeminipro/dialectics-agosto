import React, { useState } from 'react';
import { VOCABULARY_TAXONOMY, Icon, getAllSubcategories } from '../constants';

interface OnboardingPrefs {
  studiedBefore: string;
  selectedTopics: string[];
  dailyWordsGoal: number;
  dailyLessonsGoal: number;
  dailyMinutesGoal: number;
}

interface Props {
  onComplete: (preferences: OnboardingPrefs) => void;
}

const studiedOptions = [
  { id: 'tutor', label: 'Con un tutor o en cursos de idiomas', emoji: '🧑‍🏫' },
  { id: 'apps', label: 'Con aplicaciones para aprender inglés', emoji: '📱' },
  { id: 'autodidacta', label: 'Autodidacta con ayuda de videos o libros', emoji: '📚' },
  { id: 'escuela', label: 'En la escuela o la universidad', emoji: '🏫' },
  { id: 'nativo', label: 'Cuando converso con un hablante nativo', emoji: '🗣️' },
  { id: 'nunca', label: 'Nunca lo aprendí', emoji: '❌' },
];

const wordsGoalOptions = [5, 10, 15, 20, 30, 50];
const lessonsGoalOptions = [1, 2, 3, 4, 5];
const minutesGoalOptions = [5, 10, 15, 20, 30, 45, 60];

export const OnboardingFlow: React.FC<Props> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [studiedBefore, setStudiedBefore] = useState<string | null>(null);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  
  const [dailyWordsGoal, setDailyWordsGoal] = useState(10);
  const [dailyLessonsGoal, setDailyLessonsGoal] = useState(2);
  const [dailyMinutesGoal, setDailyMinutesGoal] = useState(15);
  
  const topics = getAllSubcategories();

  const handleTopicToggle = (topicId: string) => {
    if (selectedTopics.includes(topicId)) {
      setSelectedTopics(selectedTopics.filter(t => t !== topicId));
    } else {
      setSelectedTopics([...selectedTopics, topicId]);
    }
  };

  const handleNext = () => {
    if (step === 1 && studiedBefore) {
      setStep(2);
    } else if (step === 2) {
      if (selectedTopics.length === 0) {
        alert("Elige al menos 1 tema de interés.");
        return;
      }
      setStep(3);
    } else if (step === 3) {
      onComplete({
        studiedBefore: studiedBefore!,
        selectedTopics: selectedTopics,
        dailyWordsGoal,
        dailyLessonsGoal,
        dailyMinutesGoal
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col items-center pt-16 px-6 overflow-y-auto font-sans">
      {/* Progress Dots */}
      <div className="flex gap-2 mb-10">
        <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${step >= 1 ? 'bg-indigo-600 scale-110' : 'bg-slate-200'}`} />
        <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${step >= 2 ? 'bg-indigo-600 scale-110' : 'bg-slate-200'}`} />
        <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${step >= 3 ? 'bg-indigo-600 scale-110' : 'bg-slate-200'}`} />
      </div>

      <div className="w-full max-w-md flex-1 flex flex-col pb-28">
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-black text-center mb-2 text-slate-800">¿Has estudiado inglés antes?</h2>
            <p className="text-center text-slate-400 text-xs font-bold uppercase tracking-wider mb-8">Personalicemos tu experiencia</p>
            <div className="space-y-4">
              {studiedOptions.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setStudiedBefore(opt.id)}
                  className={`w-full p-4 rounded-3xl border-2 flex items-center gap-4 transition-all scale-up-reactive ${
                    studiedBefore === opt.id 
                      ? 'border-indigo-500 bg-indigo-50/50 shadow-soft-indigo' 
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <span className="text-3xl">{opt.emoji}</span>
                  <span className="text-slate-700 font-bold text-left">{opt.label}</span>
                  <div className={`ml-auto w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                    studiedBefore === opt.id ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-slate-200'
                  }`}>
                    {studiedBefore === opt.id && <Icon name="check" className="text-xs" />}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-black text-center mb-1 text-slate-800">Temas que te interesan</h2>
            <p className="text-center text-indigo-600 text-[10px] font-black uppercase tracking-widest mb-3">Cada tema tendrá su propio módulo personalizado.</p>
            <p className="text-center text-slate-400 text-[10px] font-medium mb-5">💡 Recomendación: entre 3 y 5 temas para una mejor experiencia.</p>
            
            <div className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-3 px-1">Temas seleccionados: {selectedTopics.length}</div>
            
            <div className="space-y-3">
              {topics.map(topic => {
                const selected = selectedTopics.includes(topic.id);
                return (
                  <button
                    key={topic.id}
                    onClick={() => handleTopicToggle(topic.id)}
                    className={`w-full p-4 rounded-3xl border-2 flex items-center gap-4 transition-all scale-up-reactive ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50/50 shadow-soft-indigo' 
                        : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl bg-white shadow-sm border border-slate-100`}>
                      {topic.emoji}
                    </div>
                    <span className="text-slate-700 font-bold text-left flex-1">{topic.label}</span>
                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                      selected ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-slate-200'
                    }`}>
                      {selected && <Icon name="check" className="text-xs" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-8">
            <div className="text-center">
              <h2 className="text-2xl font-black text-slate-800 mb-1">Define tus metas diarias</h2>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Te ayudaremos a mantener la constancia</p>
            </div>

            <div className="space-y-6">
              {/* Words goal selector */}
              <div className="bg-slate-50/50 p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-3 text-left">
                <div className="flex items-center gap-2 text-slate-700 font-black text-sm">
                  <span>📖</span>
                  <h3>Palabras al día</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {wordsGoalOptions.map(opt => (
                    <button
                      key={opt}
                      onClick={() => setDailyWordsGoal(opt)}
                      className={`px-4 py-2.5 rounded-full font-black text-xs transition-all ${
                        dailyWordsGoal === opt 
                          ? 'bg-indigo-600 text-white shadow-md' 
                          : 'bg-white text-slate-600 border border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      {opt} palabras
                    </button>
                  ))}
                </div>
              </div>

              {/* Lessons goal selector */}
              <div className="bg-slate-50/50 p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-3 text-left">
                <div className="flex items-center gap-2 text-slate-700 font-black text-sm">
                  <span>⚡</span>
                  <h3>Lecciones completas al día</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {lessonsGoalOptions.map(opt => (
                    <button
                      key={opt}
                      onClick={() => setDailyLessonsGoal(opt)}
                      className={`px-4 py-2.5 rounded-full font-black text-xs transition-all ${
                        dailyLessonsGoal === opt 
                          ? 'bg-emerald-600 text-white shadow-md' 
                          : 'bg-white text-slate-600 border border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      {opt} {opt === 1 ? 'lección' : 'lecciones'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Study time timer selector */}
              <div className="bg-slate-50/50 p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-3 text-left">
                <div className="flex items-center gap-2 text-slate-700 font-black text-sm">
                  <span>⏱️</span>
                  <h3>Tiempo diario de estudio</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {minutesGoalOptions.map(opt => (
                    <button
                      key={opt}
                      onClick={() => setDailyMinutesGoal(opt)}
                      className={`px-4 py-2.5 rounded-full font-black text-xs transition-all ${
                        dailyMinutesGoal === opt 
                          ? 'bg-amber-500 text-white shadow-md' 
                          : 'bg-white text-slate-600 border border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      {opt} minutos
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white to-transparent">
        <button
          onClick={handleNext}
          disabled={
            (step === 1 && !studiedBefore) ||
            (step === 2 && selectedTopics.length === 0)
          }
          className="w-full max-w-md mx-auto block py-4 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-black text-sm uppercase tracking-widest rounded-3xl shadow-lg transition-all disabled:opacity-50 disabled:grayscale"
        >
          {step === 3 ? 'Comenzar a Aprender' : 'Siguiente'}
        </button>
      </div>
    </div>
  );
};

export default OnboardingFlow;
