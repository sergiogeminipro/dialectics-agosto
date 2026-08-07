const fs = require('fs');
const txt = fs.readFileSync('data/dictionary.ts', 'utf8');
console.log('Stories overall:', (txt.match(/"id": "sto_tem_/g) || []).length);
console.log('Total categories of stories:');
const categories = new Set();
const matches = txt.matchAll(/"categoryId": "(g_[^"]+)"/g);
for (const match of matches) {
  categories.add(match[1]);
}
console.log(Array.from(categories));
