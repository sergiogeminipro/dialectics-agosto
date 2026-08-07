const fs = require('fs');
const path = "data/dictionary.ts";
let text = fs.readFileSync(path, "utf8");

const replacements = {
  "g_emociones_y_sentimie": "g_emociones_y_sentimientos",
  "g_hobbies_y_pasatiempo": "g_hobbies_y_pasatiempos",
  "g_profesiones_y_oficio": "g_profesiones_y_oficios",
  "g_tecnologia_e_interne": "g_tecnologia_e_internet",
  "g_naturaleza_y_medioam": "g_naturaleza_y_medioambiente",
  "g_musica_e_instrumento": "g_musica_e_instrumentos",
  "g_direcciones_y_lugare": "g_direcciones_y_lugares",
  "g_verbos_de_comunicaci": "g_verbos_de_comunicacion",
  "g_adjetivos_de_persona": "g_adjetivos_de_personalidad",
  "g_adjetivos_de_aparien": "g_adjetivos_de_apariencia",
  "g__adjetivos_de_sentim": "g__adjetivos_de_sentimientos",
  "g_frases_de_superviven": "g_frases_de_supervivencia",
  "g_expresiones_de_tiemp": "g_expresiones_de_tiempo"
};

for (const [bad, good] of Object.entries(replacements)) {
  const regex = new RegExp(`categoryId: "${bad}"`, "g");
  text = text.replace(regex, `categoryId: "${good}"`);
}

fs.writeFileSync(path, text, "utf8");
console.log("Dictionary updated with correct category IDs!");

