const fs = require('fs');
const path = require('path');

const dictPath = path.join(__dirname, '../data/dictionary.ts');
let content = fs.readFileSync(dictPath, 'utf8');

const categories = [
  'g1_saludos', 'g1_familia', 'g1_casa', 'g1_comida',
  'g2_trabajo', 'g2_escuela', 'g2_finanzas',
  'g3_viajes', 'g3_compras', 'g3_salud',
  'g4_tecnologia', 'g4_entretenimiento', 'g4_deportes',
  'g5_verbos', 'g5_adjetivos', 'g5_adverbios'
];

let catIndex = 0;
let wordCount = 0;

content = content.replace(/\{ id: '([^']+)', en: '([^']+)', es: '([^']+)', pron: '([^']+)', img: '([^']+)'(?:, categoryId: '[^']+')? \}/g, (match, id, en, es, pron, img) => {
  const cat = categories[Math.floor(wordCount / 25) % categories.length];
  wordCount++;
  return `{ id: '${id}', en: '${en}', es: '${es}', pron: '${pron}', img: '${img}', categoryId: '${cat}' }`;
});

fs.writeFileSync(dictPath, content);
console.log(`Updated ${wordCount} words with categoryIds.`);
