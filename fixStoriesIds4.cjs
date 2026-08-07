const fs = require('fs');
const path = "data/dictionary.ts";
let text = fs.readFileSync(path, "utf8");

const replacements = {
  "g_historias_emociones_y_sentimie": "g_emociones_y_sentimientos",
  "g_historias_deportes_y_ejercicio": "g_deportes_y_ejercicio",
  "g_historias_hobbies_y_pasatiempo": "g_hobbies_y_pasatiempos",
  "g_historias_profesiones_y_oficio": "g_profesiones_y_oficios",
  "g_historias_tecnologia_e_interne": "g_tecnologia_e_internet",
  "g_historias_naturaleza_y_medioam": "g_naturaleza_y_medioambiente",
  "g_historias_musica_e_instrumento": "g_musica_e_instrumentos",
  "g_historias_fiesta_y_celebracion": "g_fiesta_y_celebracion",
  "g_historias_direcciones_y_lugare": "g_direcciones_y_lugares",
  "g_historias_expresiones_de_tiemp": "g_expresiones_de_tiempo",
  "g_historias_verbos_de_movimiento": "g_verbos_de_movimiento",
  "g_historias_verbos_de_comunicaci": "g_verbos_de_comunicacion",
  "g_historias_adjetivos_de_persona": "g_adjetivos_de_personalidad",
  "g_historias_adjetivos_de_aparien": "g_adjetivos_de_apariencia",
  "g_historias_adjetivos_de_sentim": "g__adjetivos_de_sentimientos",
  "g_historias__adjetivos_de_sentim": "g__adjetivos_de_sentimientos",
  "g_historias_frases_de_superviven": "g_frases_de_supervivencia"
};

let count = 0;
for (const [bad, good] of Object.entries(replacements)) {
  const regex = new RegExp(`"categoryId"\\s*:\\s*"${bad}"`, "g");
  const matches = text.match(regex);
  if (matches) {
    count += matches.length;
    text = text.replace(regex, `"categoryId": "${good}"`);
  }
}

fs.writeFileSync(path, text, "utf8");
console.log("Replaced " + count + " incorrect category IDs in dictionary.ts!");
