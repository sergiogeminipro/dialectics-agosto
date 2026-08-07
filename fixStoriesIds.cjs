const fs = require('fs');

const dictPath = "data/dictionary.ts";
let content = fs.readFileSync(dictPath, "utf8");
const match = content.match(/export const DICTIONARY: Record<string, ModuleData> = (\{[\s\S]*?\});$/);

if (match) {
  const dictStr = match[1];
  const dict = eval("(" + dictStr + ")");
  
  // List of all true category IDs
  const trueIds = [
    "g_familia", "g_hogar_y_muebles", "g_ciudad_y_transporte", "g_comidas", "g_rutina_diaria", 
    "g_partes_del_dia", "g_ropa_y_accesorios", "g_cuerpo_humano", "g_emociones_y_sentimientos",
    "g_profesiones_y_oficios", "g_escuela_y_educacion", "g_economia_y_dinero", "g_tecnologia_e_internet",
    "g_viajes_y_turismo", "g_hobbies_y_pasatiempos", "g_deportes_y_ejercicio",
    "g_animales", "g_salud_y_medicina", "g_clima_y_tiempo", "g_naturaleza_y_medioambiente",
    "g_trabajo_y_profesiones", "g_arte_y_cultura", "g_musica_e_instrumentos", "g_peliculas_y_cine",
    "g_fiesta_y_celebracion", "g_politica_y_sociedad", "g_direcciones_y_lugares", "g_expresiones_de_tiempo",
    "g_verbos_de_movimiento", "g_verbos_de_comunicacion", "g_adjetivos_de_personalidad", "g_adjetivos_de_apariencia",
    "g__adjetivos_de_sentimientos", "g_conectores_logicos", "g_frases_de_supervivencia", "g_entrevista_laboral",
    "g_viaje_y_turismo", "g_presentacion"
  ];
  
  let fixedCount = 0;
  
  if (dict.mod_tematico && dict.mod_tematico.stories) {
      dict.mod_tematico.stories.forEach(story => {
          const catId = story.categoryId;
          if (!trueIds.includes(catId)) {
              // Find the true ID that starts with this truncated ID
              const matchingId = trueIds.find(tid => tid.startsWith(catId) || catId.startsWith(tid));
              if (matchingId) {
                  story.categoryId = matchingId;
                  fixedCount++;
              }
          }
      });
  }
  if (dict.mod_tematico_completo && dict.mod_tematico_completo.stories) {
      dict.mod_tematico_completo.stories.forEach(story => {
          const catId = story.categoryId;
          if (!trueIds.includes(catId)) {
              const matchingId = trueIds.find(tid => tid.startsWith(catId) || catId.startsWith(tid));
              if (matchingId) {
                  story.categoryId = matchingId;
              }
          }
      });
  }
  
  console.log("Fixed " + fixedCount + " stories.");
  const newDictStr = JSON.stringify(dict, null, 2);
  const newContent = content.replace(/export const DICTIONARY: Record<string, ModuleData> = \{[\s\S]*?\};$/, `export const DICTIONARY: Record<string, ModuleData> = ${newDictStr};`);
  fs.writeFileSync(dictPath, newContent, "utf8");
} else {
  console.log("Could not parse DICTIONARY.");
}

