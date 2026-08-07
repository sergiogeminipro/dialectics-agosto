const fs = require('fs');
const xlsx = require('xlsx');

const sanitize = (name) => {
  return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "_").replace(/_+/g, "_").replace(/_$/, "");
};

// Load emojis from excel
const vocabWb = xlsx.readFile("Vocabulario por tematica.xlsx");
const categoryToEmoji = {};
for (const sheetName of vocabWb.SheetNames) {
  const categoryId = "g_" + sanitize(sheetName);
  const sheet = vocabWb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet);
  let emoji = "?";
  for(let row of rows) {
      if(row["Icon/Image"] || row.Emoji || row.Icon) {
          emoji = row["Icon/Image"] || row.Emoji || row.Icon;
          break;
      }
  }
  categoryToEmoji[categoryId] = emoji;
}

const fileContent = `import React from 'react';
import { Word, SRSItem } from './types';

export const CARD_INTERVALS = { hard: 25, medium: 50, easy: 100 };

export const Icon = ({ name, className = "" }: { name: string; className?: string }) => (
  <i className={\`fa-solid fa-\${name} \${className}\`}></i>
);

export const COMMON_EMOJIS = [
  "??", "??", "??", "??", "??", "??", "??", "?", "?", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??",
  "??", "??", "??", "??", "??", "?", "??", "??", "??", "??", "??", "???", "??", "??", "???", "??", "???", "??", "??", "??",
  "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "?", "??", "??", "??",
  "??", "??", "??", "??", "??", "??", "?", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??",
  "?", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "???", "??", "??", "?", "??", "??", "??", "???",
  "?", "?", "?", "??", "?", "?", "??", "??", "??", "??", "??", "??", "??", "??", "??", "???", "??", "??", "??", "??"
];

export const VOCABULARY_TAXONOMY = {
  grupo1: {
    label: "Vida Cotidiana y Social",
    emoji: "??",
    color: "bg-blue-600",
    subcategories: [
      { id: "g_familia",                   label: "Familia y Amigos",         emoji: "????????" },
      { id: "g_hogar_y_muebles",           label: "En casa (Hogar y Muebles)", emoji: "???" },
      { id: "g_ciudad_y_transporte",       label: "Ciudad y Transporte",       emoji: "???" },
      { id: "g_comidas",                   label: "Comidas y Bebidas",        emoji: "???" },
      { id: "g_rutina_diaria",             label: "Rutina Diaria",            emoji: "?" },
      { id: "g_partes_del_dia",            label: "Partes del Día",           emoji: "???" },
      { id: "g_ropa_y_accesorios",         label: "Ropa y Accesorios",        emoji: "??" },
      { id: "g_cuerpo_humano",             label: "Cuerpo Humano",            emoji: "??" },
      { id: "g_emociones_y_sentimientos",  label: "Sentimientos y Emociones", emoji: "??" },
    ],
  },
  grupo2: {
    label: "Profesional y Académico",
    emoji: "??",
    color: "bg-indigo-600",
    subcategories: [
      { id: "g_profesiones_y_oficios",     label: "Profesiones y Oficios",    emoji: "??" },
      { id: "g_escuela_y_educacion",       label: "Escuela y Educación",       emoji: "??" },
      { id: "g_economia_y_dinero",         label: "Economía y Dinero",        emoji: "??" },
      { id: "g_tecnologia_e_internet",     label: "Tecnología e Internet",    emoji: "??" },
    ],
  },
  grupo3: {
    label: "Estilo de Vida y Viajes",
    emoji: "??",
    color: "bg-emerald-600",
    subcategories: [
      { id: "g_viajes_y_turismo",          label: "Viajes y Turismo",         emoji: "??" },
      { id: "g_hobbies_y_pasatiempos",     label: "Hobbies y Pasatiempos",    emoji: "??" },
      { id: "g_deportes_y_ejercicio",      label: "Deportes y Ejercicio",     emoji: "?" },
    ],
  },
  grupo4: {
    label: "Ciencia, Naturaleza y Tiempo",
    emoji: "??",
    color: "bg-amber-600",
    subcategories: [
      { id: "g_animales",                  label: "Animales",                 emoji: "??" },
      { id: "g_salud_y_medicina",          label: "Salud y Medicina",         emoji: "??" },
      { id: "g_clima_y_tiempo",            label: "Clima y Tiempo",           emoji: "???" },
      { id: "g_naturaleza_y_medioambiente",label: "Naturaleza y Medioambiente",emoji: "??" },
    ],
  },
  grupo5: {
    label: "Nuevas Temáticas y Expresiones",
    emoji: "??",
    color: "bg-fuchsia-600",
    subcategories: [
      { id: "g_trabajo_y_profesiones", label: "Trabajo y profesiones", emoji: "${categoryToEmoji["g_trabajo_y_profesiones"] || "??"}" },
      { id: "g_arte_y_cultura", label: "Arte y cultura", emoji: "${categoryToEmoji["g_arte_y_cultura"] || "??"}" },
      { id: "g_musica_e_instrumentos", label: "Música e instrumentos", emoji: "${categoryToEmoji["g_musica_e_instrumentos"] || "??"}" },
      { id: "g_peliculas_y_cine", label: "Peliculas y cine", emoji: "${categoryToEmoji["g_peliculas_y_cine"] || "??"}" },
      { id: "g_fiesta_y_celebracion", label: "Fiesta y celebración", emoji: "${categoryToEmoji["g_fiesta_y_celebracion"] || "??"}" },
      { id: "g_politica_y_sociedad", label: "Politica y sociedad", emoji: "${categoryToEmoji["g_politica_y_sociedad"] || "???"}" },
      { id: "g_direcciones_y_lugares", label: "Direcciones y lugares", emoji: "${categoryToEmoji["g_direcciones_y_lugares"] || "???"}" },
      { id: "g_expresiones_de_tiempo", label: "Expresiones de Tiempo", emoji: "${categoryToEmoji["g_expresiones_de_tiempo"] || "?"}" },
      { id: "g_verbos_de_movimiento", label: "Verbos de Movimiento", emoji: "${categoryToEmoji["g_verbos_de_movimiento"] || "??"}" },
      { id: "g_verbos_de_comunicacion", label: "Verbos de Comunicación", emoji: "${categoryToEmoji["g_verbos_de_comunicacion"] || "???"}" },
      { id: "g_adjetivos_de_personalidad", label: "Adjetivos de Personalidad", emoji: "${categoryToEmoji["g_adjetivos_de_personalidad"] || "??"}" },
      { id: "g_adjetivos_de_apariencia", label: "Adjetivos de Apariencia", emoji: "${categoryToEmoji["g_adjetivos_de_apariencia"] || "??"}" },
      { id: "g__adjetivos_de_sentimientos", label: "Adjetivos de Sentimientos", emoji: "${categoryToEmoji["g__adjetivos_de_sentimientos"] || "??"}" },
      { id: "g_conectores_logicos", label: "conectores lógicos", emoji: "${categoryToEmoji["g_conectores_logicos"] || "??"}" },
      { id: "g_frases_de_supervivencia", label: "Frases de Supervivencia", emoji: "${categoryToEmoji["g_frases_de_supervivencia"] || "??"}" },
      { id: "g_entrevista_laboral", label: "Entrevista laboral", emoji: "${categoryToEmoji["g_entrevista_laboral"] || "??"}" },
      { id: "g_viaje_y_turismo", label: "Viaje y turismo", emoji: "${categoryToEmoji["g_viaje_y_turismo"] || "??"}" },
      { id: "g_presentacion", label: "Presentación", emoji: "${categoryToEmoji["g_presentacion"] || "??"}" }
    ],
  },
} as const;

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
    if (!stats[key]) stats[key] = { total: number: 0, learned: 0 };
    stats[key].total++;
    const diff = srsData[w.id]?.difficulty;
    if (diff === 'easy' || diff === 'medium') stats[key].learned++;
  });
  return stats;
};
`;

// use base64 encoding or just write correctly to prevent utf8 mess up from powershell
fs.writeFileSync("constants.tsx", fileContent, "utf8");
console.log("Successfully fixed constants.tsx!");

