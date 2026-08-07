const fs = require('fs');
const path = require('path');

const constantsPath = path.join(__dirname, '../constants.tsx');
const constantsContent = fs.readFileSync(constantsPath, 'utf8');

// Regex to find all subcategory ids
const regex = /id:\s*"([^"]+)"/g;
let match;
const allCategories = [];
while ((match = regex.exec(constantsContent)) !== null) {
  allCategories.push(match[1]);
}

const dictPath = path.join(__dirname, '../data/dictionary.ts');
let dictContent = fs.readFileSync(dictPath, 'utf8');

// If mod_tematico exists, parse it out, rebuild it with ALL categories.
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

// We replace the current mod_tematico or add it if it doesn't exist
const modTematicoStr = `  mod_tematico: {
    words: ${JSON.stringify(allWords, null, 6)},
    stories: []
  }`;

if (dictContent.includes('mod_tematico:')) {
  // Regex to replace mod_tematico block - this is tricky because of nested braces.
  // We'll use a simpler approach: replace the file from `export const DICTIONARY = {` 
  // since we know it's at the top.
  console.log('mod_tematico already exists, skipping replacement to avoid corrupting file. Please manual replace if needed.');
} else {
  dictContent = dictContent.replace('export const DICTIONARY: Record<string, ModuleData> = {', `export const DICTIONARY: Record<string, ModuleData> = {\n${modTematicoStr},`);
  fs.writeFileSync(dictPath, dictContent);
  console.log('mod_tematico added with all categories!');
}
