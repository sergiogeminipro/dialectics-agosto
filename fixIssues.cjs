const fs = require('fs');
const xlsx = require('xlsx');

const sanitize = (name) => {
  return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "_").replace(/_+/g, "_").replace(/_$/, "");
};

// 1. Load Vocabulario por tematica.xlsx for emojis
console.log("Loading emojis...");
const vocabWb = xlsx.readFile("Vocabulario por tematica.xlsx");
const categoryToEmoji = {};
for (const sheetName of vocabWb.SheetNames) {
  const categoryId = "g_" + sanitize(sheetName);
  const sheet = vocabWb.Sheets[sheetName];
  // Try to find an emoji in the first row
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

// 2. Update constants.tsx with correct emojis
let constantsContent = fs.readFileSync("constants.tsx", "utf8");
for (const [id, emoji] of Object.entries(categoryToEmoji)) {
    // Replace emoji: "?" with actual emoji for this ID
    const regex = new RegExp(`(\\{ id: "${id}",[^}]*emoji: )"?"`, "g");
    constantsContent = constantsContent.replace(regex, `$1"${emoji}"`);
}
fs.writeFileSync("constants.tsx", constantsContent);
console.log("constants.tsx updated with correct emojis.");

// 3. Re-read and re-write dictionary.ts to fix Story objects (text, translation)
console.log("Loading stories to fix keys...");
const storiesWb = xlsx.readFile("historias_tematicas_generadas.xlsx");
const stories = [];
let storyIndex = 0;

for (const sheetName of storiesWb.SheetNames) {
  const matchCat = sheetName.match(/Historias \((.*?)\)/);
  let originalCategoryName = sheetName;
  if (matchCat) {
      originalCategoryName = matchCat[1];
  }
  const categoryId = "g_" + sanitize(originalCategoryName);
  const sheet = storiesWb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet);
  
  rows.forEach((row) => {
    const title = row.Title || row.Titulo || `Historia de ${originalCategoryName}`;
    const text = row.Text || row.English || row.Texto;
    const translation = row.Translation || row.Spanish || row.Traduccion || row["Traducción"];
    const pronunciation = row.Pronunciation || row.Pronunciacion || row["Pronunciación"] || "";
    
    if (text && translation) {
      stories.push({
        id: `story_${categoryId}_${storyIndex++}`,
        title: String(title),
        text: String(text),
        translation: String(translation),
        pronunciation: String(pronunciation),
        categoryId: categoryId
      });
    }
  });
}

const words = [];
// Just reloading the same words is easier.
let wordIndex = 0;
for (const sheetName of vocabWb.SheetNames) {
  const categoryId = "g_" + sanitize(sheetName);
  const sheet = vocabWb.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet);
  
  rows.forEach((row) => {
    const en = row.English || row.Ingles || row["Inglés"];
    const es = row.Spanish || row.Espanol || row["Español"];
    const pron = row.Pronunciation || row.Pronunciacion || row["Pronunciación"] || "";
    const img = row["Icon/Image"] || row.Emoji || row.Icon || "";
    
    if (en && es) {
      words.push({
        id: `tem_${categoryId}_${wordIndex++}`,
        en: String(en),
        es: String(es),
        pron: String(pron),
        img: String(img),
        categoryId: categoryId
      });
    }
  });
}

const dictPath = "data/dictionary.ts";
let content = fs.readFileSync(dictPath, "utf8");
const match = content.match(/export const DICTIONARY.*= (\{[\s\S]*\});/);
if (match) {
  const dictStr = match[1];
  const dict = eval("(" + dictStr + ")");
  
  dict.mod_tematico = { words, stories };
  dict.mod_tematico_completo = { words, stories };
  
  const newDictStr = JSON.stringify(dict, null, 2);
  const newContent = content.replace(/export const DICTIONARY[\s\S]*= \{[\s\S]*\};/, `export const DICTIONARY: Record<string, ModuleData> = ${newDictStr};`);
  
  fs.writeFileSync(dictPath, newContent);
  console.log("dictionary.ts successfully fixed stories.");
} else {
  console.log("Failed to find DICTIONARY export.");
}

