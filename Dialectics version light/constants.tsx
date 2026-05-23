
import React from 'react';
import { Word, SRSItem } from './types';

export const CARD_INTERVALS = { hard: 25, medium: 50, easy: 100 };

export const Icon = ({ name, className = "" }: { name: string; className?: string }) => (
  <i className={`fa-solid fa-${name} ${className}`}></i>
);

export const COMMON_EMOJIS = [
  // Caras y Emociones
  "😀", "😎", "🤔", "💡", "🚀", "🔥", "⚠️", "✅", "❌", "❤️", "🤩", "🥳", "😱", "😴", "😇", "🤓", "🤯", "🤖", "👽", "👻",
  // Objetos y Trabajo
  "💼", "🎓", "🏠", "💻", "💰", "⏰", "📅", "📝", "📞", "📦", "🛒", "🛠️", "🔑", "📚", "🖊️", "📁", "🗄️", "📏", "✂️", "🔨",
  // Animales y Naturaleza
  "🐶", "🐱", "🦁", "🦊", "🐘", "🐢", "🐧", "🦉", "🦋", "🐝", "🌲", "🍀", "🌍", "🌈", "☀️", "🌙", "⭐", "🌊", "❄️", "🔥",
  // Comida y Bebida
  "🍕", "🍔", "🍎", "🍓", "🍦", "🍫", "☕", "🍺", "🍷", "🍹", "🍱", "🥪", "🍰", "🍩", "🍪", "🍿", "🥗", "🥑", "🥦", "🥨",
  // Actividades y Viajes
  "⚽", "🎵", "🚗", "✈️", "🚢", "🚲", "🎨", "🎭", "🎤", "🎬", "🎸", "🎮", "🏎️", "🏐", "🏀", "⛳", "🧗", "🏃", "🧳", "🗺️",
  // Símbolos
  "➕", "➖", "➗", "✖️", "❓", "❗", "🔄", "♾️", "🆔", "💯", "🔔", "🔇", "📡", "🔋", "🔌", "🛡️", "🔗", "⛓️", "🔭", "🔬"
];

// ─── Taxonomía de Categorías ─────────────────────────────────────────────────

export const VOCABULARY_TAXONOMY = {
  grupo1: {
    label: "Vida Cotidiana y Social",
    emoji: "🏠",
    color: "bg-blue-600",
    subcategories: [
      { id: "g1_familia",       label: "Familia y Amigos",         emoji: "👨‍👩‍👧" },
      { id: "g1_casa",          label: "En casa",                  emoji: "🛋️" },
      { id: "g1_ciudad",        label: "En la ciudad",             emoji: "🏙️" },
      { id: "g1_comida",        label: "Comida y Bebida",          emoji: "🍽️" },
      { id: "g1_comunicacion",  label: "Comunicación",             emoji: "💬" },
      { id: "g1_restaurante",   label: "Salidas a comer",          emoji: "🍴" },
      { id: "g1_caracter",      label: "Carácter",                 emoji: "🧠" },
      { id: "g1_emociones",     label: "Sentimientos y Emociones", emoji: "❤️" },
      { id: "g1_cuerpo",        label: "Cuerpo humano",            emoji: "🫀" },
      { id: "g1_ropa",          label: "Ropa y Accesorios",        emoji: "👗" },
    ],
  },
  grupo2: {
    label: "Profesional y Académico",
    emoji: "💼",
    color: "bg-indigo-600",
    subcategories: [
      { id: "g2_escuela",       label: "Escuela y Universidad",    emoji: "🎓" },
      { id: "g2_empleo",        label: "Servicio y Empleo",        emoji: "🔧" },
      { id: "g2_entrevista",    label: "Entrevista de trabajo",    emoji: "🤝" },
      { id: "g2_negocios",      label: "Negocios y Finanzas",      emoji: "📈" },
      { id: "g2_ley",           label: "Ley y Orden",              emoji: "⚖️" },
      { id: "g2_politica",      label: "Política y Gobierno",      emoji: "🏛️" },
    ],
  },
  grupo3: {
    label: "Estilo de Vida y Viajes",
    emoji: "✈️",
    color: "bg-emerald-600",
    subcategories: [
      { id: "g3_viajes",        label: "Viajes",                   emoji: "🧳" },
      { id: "g3_compras",       label: "De compras",               emoji: "🛍️" },
      { id: "g3_tecnologia",    label: "Tecnología",               emoji: "💻" },
      { id: "g3_hobbies",       label: "Actividades e Intereses",  emoji: "🎯" },
      { id: "g3_cine",          label: "Cine y Teatro",            emoji: "🎬" },
      { id: "g3_musica",        label: "Música",                   emoji: "🎵" },
      { id: "g3_deporte",       label: "Deporte",                  emoji: "⚽" },
      { id: "g3_celebraciones", label: "Celebraciones",            emoji: "🎉" },
      { id: "g3_estilo_vida",   label: "Estilos de vida",          emoji: "🌿" },
    ],
  },
  grupo4: {
    label: "Ciencia, Naturaleza y Tiempo",
    emoji: "🔬",
    color: "bg-amber-600",
    subcategories: [
      { id: "g4_espacio",       label: "Espacio y ciencia",        emoji: "🚀" },
      { id: "g4_ambiente",      label: "El medio ambiente",        emoji: "♻️" },
      { id: "g4_salud",         label: "Salud y Medicina",         emoji: "⚕️" },
      { id: "g4_clima",         label: "Tiempo y Clima",           emoji: "🌤️" },
      { id: "g4_geografia",     label: "Geografía física",         emoji: "🗺️" },
      { id: "g4_animales",      label: "Animales",                 emoji: "🦁" },
      { id: "g4_plantas",       label: "Plantas",                  emoji: "🌿" },
      { id: "g4_tiempo",        label: "Todo sobre el tiempo",     emoji: "⏰" },
    ],
  },
  grupo5: {
    label: "Gramática Práctica y Especializados",
    emoji: "📚",
    color: "bg-rose-600",
    subcategories: [
      { id: "g5_verbos",        label: "Top 100 Verbos",           emoji: "⚡" },
      { id: "g5_adjetivos",     label: "Top 100 Adjetivos",        emoji: "🎨" },
      { id: "g5_adverbios",     label: "Top 100 Adverbios",        emoji: "🔀" },
      { id: "g5_conectores",    label: "Expresiones conectoras",   emoji: "🔗" },
      { id: "g5_idioms",        label: "Modismos (Idioms)",        emoji: "💡" },
      { id: "g5_slang",         label: "Argot (Slang)",            emoji: "😎" },
      { id: "g5_conceptos",     label: "Conceptos teóricos",       emoji: "🧩" },
      { id: "g5_avisos",        label: "Avisos y Señales",         emoji: "⚠️" },
      { id: "g5_historia",      label: "Viaje al pasado",          emoji: "🏛️" },
    ],
  },
} as const;

// ─── Utilidades de Categoría ─────────────────────────────────────────────────

export type GroupKey = keyof typeof VOCABULARY_TAXONOMY;

export const getAllSubcategories = () =>
  (Object.entries(VOCABULARY_TAXONOMY) as [GroupKey, typeof VOCABULARY_TAXONOMY[GroupKey]][]).flatMap(
    ([groupId, group]) =>
      group.subcategories.map(sub => ({
        ...sub,
        groupId,
        groupLabel: group.label,
        groupColor: group.color,
        groupEmoji: group.emoji,
      }))
  );

export const filterWordsByCategory = (
  words: Word[],
  groupId: string | null,
  subcategoryId: string | null
): Word[] => {
  if (!groupId && !subcategoryId) return words;
  return words.filter(w => {
    if (subcategoryId) return w.categoryId === subcategoryId;
    if (groupId) return w.categoryGroup === groupId;
    return true;
  });
};

export const getCategoryStats = (
  words: Word[],
  srsData: Record<string, SRSItem>
): Record<string, { total: number; learned: number }> => {
  const stats: Record<string, { total: number; learned: number }> = {};
  words.forEach(w => {
    const key = w.categoryId || 'uncategorized';
    if (!stats[key]) stats[key] = { total: 0, learned: 0 };
    stats[key].total++;
    const diff = srsData[w.id]?.difficulty;
    if (diff === 'easy' || diff === 'medium') stats[key].learned++;
  });
  return stats;
};
