
import React, { useState } from 'react';
import { GlobalViewState } from './types';
import ModuleSelector from './components/ModuleSelector';
import ModuleApp from './components/ModuleApp';
import AITutor from './components/AITutor';
import UserHub from './components/UserHub';

const App: React.FC = () => {
  const [view, setView] = useState<GlobalViewState>('selector');
  const [currentModuleId, setCurrentModuleId] = useState<string | null>(null);

  const onSelectModule = (id: string) => {
    setCurrentModuleId(id);
    setView('module');
  };

  const onExit = () => {
    setCurrentModuleId(null);
    setView('selector');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {view === 'selector' && (
        <ModuleSelector 
          onSelect={onSelectModule} 
          onOpenTutor={() => setView('global_tutor')} 
          onOpenUserHub={() => setView('user_hub')}
        />
      )}
      
      {view === 'module' && currentModuleId && (
        <ModuleApp moduleId={currentModuleId} onExit={onExit} />
      )}

      {view === 'global_tutor' && (
        <AITutor onBack={onExit} />
      )}

      {view === 'user_hub' && (
        <UserHub onBack={onExit} />
      )}
    </div>
  );
};

export default App;
