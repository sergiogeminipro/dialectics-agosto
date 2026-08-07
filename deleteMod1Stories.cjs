const fs = require('fs');
const text = fs.readFileSync('data/dictionary.ts', 'utf8');

// Find mod1 stories array
const mod1Start = text.indexOf('"mod1"');
const storiesKeyPos = text.indexOf('"stories"', mod1Start);
const arrayStart = text.indexOf('[', storiesKeyPos);

// Walk the array to find matching brackets
let depth = 0;
let arrayEnd = -1;
for (let i = arrayStart; i < text.length; i++) {
  if (text[i] === '[') depth++;
  else if (text[i] === ']') {
    depth--;
    if (depth === 0) { arrayEnd = i; break; }
  }
}

const storiesBlock = text.slice(arrayStart + 1, arrayEnd);

// Split by individual story objects
const stories = [];
let objDepth = 0;
let objStart = -1;

for (let i = 0; i < storiesBlock.length; i++) {
  if (storiesBlock[i] === '{') {
    if (objDepth === 0) objStart = i;
    objDepth++;
  } else if (storiesBlock[i] === '}') {
    objDepth--;
    if (objDepth === 0 && objStart !== -1) {
      stories.push(storiesBlock.slice(objStart, i + 1));
      objStart = -1;
    }
  }
}

console.log(`Keeping stories 1-10 out of ${stories.length}`);

// Keep only the first 10 stories
const kept = stories.slice(0, 10);
const newStoriesBlock = '\n        ' + kept.join(',\n        ') + '\n      ';

// Replace in original text
const newText = text.slice(0, arrayStart + 1) + newStoriesBlock + text.slice(arrayEnd);
fs.writeFileSync('data/dictionary.ts', newText, 'utf8');
console.log(`Done! Removed ${stories.length - 10} stories (stories 11 through ${stories.length})`);
kept.forEach((s, i) => {
  const idMatch = s.match(/"id"\s*:\s*"([^"]+)"/);
  const titleMatch = s.match(/"title"\s*:\s*"([^"]+)"/);
  console.log(`  Kept ${i + 1}: ${titleMatch ? titleMatch[1] : idMatch ? idMatch[1] : '?'}`);
});
