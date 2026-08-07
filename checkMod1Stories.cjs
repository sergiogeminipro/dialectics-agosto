const fs = require('fs');
const path = 'data/dictionary.ts';
let text = fs.readFileSync(path, 'utf8');

// Extract all stories for mod1 to understand structure
const mod1Match = text.match(/"mod1"\s*:\s*\{[\s\S]*?"stories"\s*:\s*\[([\s\S]*?)\]\s*\}/);
if (!mod1Match) {
  console.log("Could not find mod1 stories block");
  process.exit(1);
}

const storiesBlock = mod1Match[1];
// Count stories by finding all story objects
const storyMatches = storiesBlock.match(/\{\s*"id"\s*:\s*"[^"]*"/g);
console.log("Total stories found in mod1:", storyMatches ? storyMatches.length : 0);
