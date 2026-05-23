
import React, { useState, useMemo } from 'react';
import { Word, SRSItem } from '../types';
import { Icon, VOCABULARY_TAXONOMY, filterWordsByCategory, getCategoryStats } from '../constants';

interface Props {
  words: Word[];
  srsData: Record<string, SRSItem>;
  onStartSession: (words: Word[], label: string) => void;
  onBack: () => void;
}

type GroupKey = keyof typeof VOCABULARY_TAXONOMY;

const CategoryBrowser: React.FC<Props> = ({ words, srsData, onStartSession, onBack }) => {
  const [expandedGroup, setExpandedGroup] = useState<GroupKey | null>(null);

  const categoryStats = useMemo(() => getCategoryStats(words, srsData), [words, srsData]);

  const getGroupWordCount = (groupId: string) =>
    words.filter(w => w.categoryGroup === groupId).length;

  const getSubcategoryWords = (subcategoryId: string) =>
    words.filter(w => w.categoryId === subcategoryId);

  const uncategorizedWords = useMemo(
    () => words.filter(w => !w.categoryId),
    [words]
  );

  const groupColorMap: Record<string, string> = {
    grupo1: 'bg-blue-600',
    grupo2: 'bg-indigo-600',
    grupo3: 'bg-emerald-600',
    grupo4: 'bg-amber-600',
    grupo5: 'bg-rose-600',
  };

  const groupLightMap: Record<string, string> = {
    grupo1: 'bg-blue-50 border-blue-100',
    grupo2: 'bg-indigo-50 border-indigo-100',
    grupo3: 'bg-emerald-50 border-emerald-100',
    grupo4: 'bg-amber-50 border-amber-100',
    grupo5: 'bg-rose-50 border-rose-100',
  };

  const groupTextMap: Record<string, string> = {
    grupo1: 'text-blue-700',
    grupo2: 'text-indigo-700',
    grupo3: 'text-emerald-700',
    grupo4: 'text-amber-700',
    grupo5: 'text-rose-700',
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-4 bg-white border-b flex items-center gap-3 sticky top-0 z-10 shadow-sm">
        <button onClick={onBack} className="text-slate-400 p-2 hover:bg-slate-50 rounded-full transition-colors">
          <Icon name="arrow-left" />
        </button>
        <div className="flex-1">
          <h2 className="text-lg font-black text-slate-800">Por Categorías</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {words.filter(w => w.categoryId).length} palabras categorizadas de {words.length}
          </p>
        </div>
        <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center">
          <Icon name="tags" className="text-purple-600" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-24">

        {/* Grupos principales */}
        {(Object.entries(VOCABULARY_TAXONOMY) as [GroupKey, typeof VOCABULARY_TAXONOMY[GroupKey]][]).map(
          ([groupId, group]) => {
            const groupCount = getGroupWordCount(groupId);
            const isExpanded = expandedGroup === groupId;
            const colorClass = groupColorMap[groupId] || 'bg-slate-600';
            const lightClass = groupLightMap[groupId] || 'bg-slate-50 border-slate-100';
            const textClass = groupTextMap[groupId] || 'text-slate-700';

            return (
              <div key={groupId} className="rounded-3xl overflow-hidden shadow-sm border border-slate-100">
                {/* Cabecera del grupo */}
                <button
                  onClick={() => setExpandedGroup(isExpanded ? null : groupId)}
                  className={`w-full flex items-center gap-4 p-5 transition-all ${
                    isExpanded ? colorClass + ' text-white' : 'bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                      isExpanded ? 'bg-white/20' : colorClass
                    }`}
                  >
                    <span>{group.emoji}</span>
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-black text-sm leading-tight">{group.label}</h3>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mt-0.5 ${
                      isExpanded ? 'text-white/70' : 'text-slate-400'
                    }`}>
                      {groupCount} palabras • {group.subcategories.length} categorías
                    </p>
                  </div>
                  <div className={`transition-transform duration-300 ${isExpanded ? 'rotate-180 text-white/70' : 'text-slate-300'}`}>
                    <Icon name="chevron-down" />
                  </div>
                </button>

                {/* Subcategorías expandidas */}
                {isExpanded && (
                  <div className={`p-3 space-y-2 ${lightClass} border-t`}>
                    {/* Botón estudiar todo el grupo */}
                    {groupCount > 0 && (
                      <button
                        onClick={() => onStartSession(
                          filterWordsByCategory(words, groupId, null),
                          `${group.emoji} ${group.label}`
                        )}
                        className={`w-full py-3 ${colorClass} text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg mb-3 flex items-center justify-center gap-2 active:scale-95 transition-all`}
                      >
                        <Icon name="layer-group" />
                        Estudiar todo el grupo ({groupCount})
                      </button>
                    )}

                    {group.subcategories.map(sub => {
                      const subWords = getSubcategoryWords(sub.id);
                      const stats = categoryStats[sub.id] || { total: 0, learned: 0 };
                      const progress = stats.total > 0
                        ? Math.round((stats.learned / stats.total) * 100)
                        : 0;
                      const isEmpty = subWords.length === 0;

                      return (
                        <button
                          key={sub.id}
                          onClick={() => !isEmpty && onStartSession(subWords, `${sub.emoji} ${sub.label}`)}
                          disabled={isEmpty}
                          className={`w-full p-4 rounded-2xl border transition-all text-left flex items-center gap-3 ${
                            isEmpty
                              ? 'bg-white/50 border-transparent opacity-40 cursor-not-allowed'
                              : 'bg-white border-slate-100 hover:border-slate-200 active:scale-[0.98] shadow-sm'
                          }`}
                        >
                          <div className="text-xl w-8 text-center shrink-0">{sub.emoji}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-black text-slate-800 text-xs leading-tight truncate pr-2">
                                {sub.label}
                              </h4>
                              <span className={`text-[10px] font-black shrink-0 ${isEmpty ? 'text-slate-300' : textClass}`}>
                                {subWords.length} palabras
                              </span>
                            </div>
                            {!isEmpty && (
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full ${colorClass} transition-all duration-700`}
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                                <span className="text-[9px] font-black text-slate-400">{progress}%</span>
                              </div>
                            )}
                          </div>
                          {!isEmpty && (
                            <Icon name="chevron-right" className="text-slate-200 text-xs shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }
        )}

        {/* Sin categorizar */}
        {uncategorizedWords.length > 0 && (
          <div className="rounded-3xl overflow-hidden shadow-sm border border-slate-100">
            <button
              onClick={() => onStartSession(uncategorizedWords, '📂 Sin categorizar')}
              className="w-full flex items-center gap-4 p-5 bg-white hover:bg-slate-50 transition-all text-left active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl shrink-0">
                📂
              </div>
              <div className="flex-1">
                <h3 className="font-black text-sm text-slate-700 leading-tight">Sin categorizar</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  {uncategorizedWords.length} palabras sin asignar
                </p>
              </div>
              <Icon name="chevron-right" className="text-slate-300 text-xs" />
            </button>
          </div>
        )}

        {/* Estado vacío */}
        {words.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-slate-200 mt-8">
            <div className="text-4xl mb-3 opacity-30">🏷️</div>
            <p className="font-black text-slate-400 text-sm">No hay palabras en este módulo.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryBrowser;
