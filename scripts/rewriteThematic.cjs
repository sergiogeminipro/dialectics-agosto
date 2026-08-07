const fs = require('fs');
const path = require('path');

const dictPath = path.join(__dirname, '../data/dictionary.ts');
let dictContent = fs.readFileSync(dictPath, 'utf8');

const constantsPath = path.join(__dirname, '../constants.tsx');
const constantsContent = fs.readFileSync(constantsPath, 'utf8');

const regex = /id:\s*"([^"]+)"/g;
let match;
const allCategories = [];
while ((match = regex.exec(constantsContent)) !== null) {
  allCategories.push(match[1]);
}

let allWords = [];
allCategories.forEach(catId => {
  for(let i = 0; i < 100; i++) {
    allWords.push({
      id: `tem_${catId}_${i}`,
      en: `word ${i} for ${catId}`,
      es: `palabra ${i} para ${catId}`,
      pron: `pron ${i}`,
      img: '🔹',
      categoryId: catId
    });
  }
});

const modTematicoStr = `  mod_tematico: {
    words: ${JSON.stringify(allWords, null, 6)},
    stories: []
  },`;

// Remove existing mod_tematico block which goes from `  mod_tematico: {` up to `  mod1: {`
// Assuming mod1: { comes right after.
dictContent = dictContent.replace(/mod_tematico:\s*\{[\s\S]*?mod1:\s*\{/, `${modTematicoStr}\n  mod1: {`);

fs.writeFileSync(dictPath, dictContent);
console.log('Successfully updated mod_tematico with 3900 words.');
