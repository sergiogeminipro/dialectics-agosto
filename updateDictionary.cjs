const fs = require('fs');
const xlsx = require('xlsx');

// Helper to sanitize category names
const sanitize = (name) => {
  return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "_").replace(/_+/g, "_").replace(/_$/, "");
};

// 1. Load the words
console.log("Loading words...");
const vocabWb = xlsx.readFile("Vocabulario por tematica.xlsx");
const words = [];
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
console.log(`Loaded ${words.length} words.`);

// 2. Load the stories
console.log("Loading stories...");
const storiesWb = xlsx.readFile("historias_tematicas_generadas.xlsx");
const stories = [];
let storyIndex = 0;

for (const sheetName of storiesWb.SheetNames) {
  // Wait, the sheets in historias_tematicas_generadas.xlsx were generated with:
  // const safeSheetName = `Historias (${category})`.substring(0, 31);
  // We need to extract the original category name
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
    const en = row.Text || row.English || row.Texto;
    const es = row.Translation || row.Spanish || row.Traduccion || row["Traducción"];
    const pron = row.Pronunciation || row.Pronunciacion || row["Pronunciación"] || "";
    
    if (en && es) {
      stories.push({
        id: `story_${categoryId}_${storyIndex++}`,
        title: String(title),
        en: String(en),
        es: String(es),
        audio_en: "",
        audio_es: "",
        categoryId: categoryId,
        targetWords: [] // Not extracted directly in output currently, but UI does not strictly need it to show the story text.
      });
    }
  });
}
console.log(`Loaded ${stories.length} stories.`);

// 3. Update dictionary.ts
console.log("Updating dictionary.ts...");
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
  console.log("dictionary.ts successfully updated.");
} else {
  console.log("Failed to find DICTIONARY export in dictionary.ts.");
}

