const fs = require('fs');
const xlsx = require('xlsx');

const sanitize = (name) => {
  return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "_").replace(/_+/g, "_").replace(/_$/, "");
};

const vocab = xlsx.readFile("Vocabulario por tematica.xlsx");
const sheets = vocab.SheetNames;

const newCats = sheets.map(s => {
    return {
        id: "g_" + sanitize(s),
        label: s.trim(),
        emoji: "?" // We could try to map emojis, but this is a default
    }
});

let content = fs.readFileSync("constants.tsx", "utf8");

// Instead of manually doing regex, let us just generate a new VOCABULARY_TAXONOMY block.
// But we want to preserve the old groups.
// Actually, it is easier to just append missing categories to a new group.

const match = content.match(/export const VOCABULARY_TAXONOMY = \{([\s\S]*?)\} as const;/);
if (match) {
    let taxonomyStr = match[1];
    
    const missing = newCats.filter(c => !content.includes(`id: "${c.id}"`));
    
    if (missing.length > 0) {
        console.log("Missing categories:", missing.map(m=>m.id));
        
        const newGroup = `
  grupo5: {
    label: "Nuevas Temáticas y Expresiones",
    emoji: "??",
    color: "bg-fuchsia-600",
    subcategories: [
${missing.map(m => `      { id: "${m.id}", label: "${m.label}", emoji: "${m.emoji}" },`).join("\n")}
    ],
  },
`;
        
        const newContent = content.replace(/\} as const;/, newGroup + "} as const;");
        fs.writeFileSync("constants.tsx", newContent);
        console.log("constants.tsx updated.");
    } else {
        console.log("No missing categories.");
    }
}

