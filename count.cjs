const fs = require('fs');
const txt = fs.readFileSync('data/dictionary.ts', 'utf8');
console.log("Words in mod_tematico:", (txt.match(/"id": "tem_/g) || []).length);
console.log("Stories in mod_tematico:", (txt.match(/"id": "sto_tem_/g) || []).length);

