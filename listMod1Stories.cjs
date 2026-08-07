const fs = require('fs');

// dictionary.ts exports a JS/TS object — evaluate it by extracting the JSON portion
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

// Split by individual story objects {}
// We parse story objects by tracking braces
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

console.log(`Found ${stories.length} stories in mod1`);

// Print ID of each story so user can verify
stories.forEach((s, i) => {
  const idMatch = s.match(/"id"\s*:\s*"([^"]+)"/);
  const titleMatch = s.match(/"title"\s*:\s*"([^"]+)"/);
  console.log(`Story ${i + 1}: ${idMatch ? idMatch[1] : '?'} — ${titleMatch ? titleMatch[1] : '?'}`);
});
