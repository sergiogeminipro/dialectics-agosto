const fs = require('fs');
const homePath = "components/HomeView.tsx";
let home = fs.readFileSync(homePath, "utf8");

// HomeView replacements
home = home.replace(
  /const \[editingObjective, setEditingObjective\] = useState<\{ id: string \| number; title: string; image: string \} \| null>\(null\);/g,
  `const [editingObjective, setEditingObjective] = useState<{ id: string | number; title: string; image: string; color?: string } | null>(null);`
);

home = home.replace(
  /\.\.\.\(editingObjective\.image \? \{ image: editingObjective\.image \} : \{\}\)/g,
  `...(editingObjective.image ? { image: editingObjective.image } : {}),\n          ...(editingObjective.color ? { color: editingObjective.color } : {})`
);

home = home.replace(
  /id: g\.id,\s*title: ov\.title \|\| g\.title,\s*image: ov\.image \|\| ''/g,
  `id: g.id,\n                          title: ov.title || g.title,\n                          image: ov.image || '',\n                          color: ov.color || ''`
);

home = home.replace(
  /const displayImage = ov\.image \|\| null;/g,
  `const displayImage = ov.image || null;\n                const displayColor = ov.color || '';`
);

home = home.replace(
  /className=\{`glass-card h-\[100px\] p-4 rounded-3xl border border-white text-left relative overflow-hidden flex flex-col justify-between scale-up-reactive transition-all w-full \$\{objectiveGlow\}`\}/g,
  `className={\`glass-card h-[100px] p-4 rounded-3xl border border-white text-left relative overflow-hidden flex flex-col justify-between scale-up-reactive transition-all w-full \${displayColor} \${objectiveGlow}\`}`
);

const homeColorPalette = `
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Color de fondo</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
                    {['bg-sky-100', 'bg-indigo-100', 'bg-emerald-100', 'bg-amber-100', 'bg-rose-100', 'bg-purple-100', 'bg-fuchsia-100', 'bg-cyan-100'].map(color => (
                      <button
                        key={color}
                        onClick={() => setEditingObjective({ ...editingObjective, color })}
                        className={\`w-10 h-10 rounded-2xl shrink-0 border-2 transition-all \${color} \${
                          editingObjective.color === color ? 'border-slate-800 scale-110 shadow-md' : 'border-white/50 hover:scale-105 shadow-sm'
                        }\`}
                      />
                    ))}
                  </div>
                </div>
`;

home = home.replace(
  /<div>\s*<label className="text-\[9px\] font-black text-slate-400 uppercase tracking-widest mb-3 block">Elige un personaje/g,
  homeColorPalette + `\n                <div>\n                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Elige un personaje`
);

fs.writeFileSync(homePath, home, "utf8");

const modPath = "components/ModuleSelector.tsx";
let mod = fs.readFileSync(modPath, "utf8");

mod = mod.replace(
  /const \[editingModule, setEditingModule\] = useState<\{ id: string; title: string; image: string; isThematic\?: boolean \} \| null>\(null\);/g,
  `const [editingModule, setEditingModule] = useState<{ id: string; title: string; image: string; color?: string; isThematic?: boolean } | null>(null);`
);

mod = mod.replace(
  /\.\.\.\(editingModule\.image \? \{ image: editingModule\.image \} : \{\}\)/g,
  `...(editingModule.image ? { image: editingModule.image } : {}),\n            ...(editingModule.color ? { color: editingModule.color } : {})`
);

mod = mod.replace(
  /\.\.\.\(editingModule\.image \? \{ image: editingModule\.image \} : \{ image: undefined \}\)/g,
  `...(editingModule.image ? { image: editingModule.image } : { image: undefined }), ...(editingModule.color ? { color: editingModule.color } : {})`
);

mod = mod.replace(
  /setEditingModule\(\{ id: mod\.id, title: mod\.title, image: mod\.image \|\| '' \}\);/g,
  `setEditingModule({ id: mod.id, title: mod.title, image: mod.image || '', color: mod.color });`
);

mod = mod.replace(
  /setEditingModule\(\{ id: mod\.id, title: override\.title \|\| mod\.title, image: override\.image \|\| '', isThematic: true \}\);/g,
  `setEditingModule({ id: mod.id, title: override.title || mod.title, image: override.image || '', color: override.color || mod.color, isThematic: true });`
);

mod = mod.replace(
  /const displayMod = \{ \.\.\.mod, title: override\.title \|\| mod\.title, image: override\.image \};/g,
  `const displayMod = { ...mod, title: override.title || mod.title, image: override.image, color: override.color || mod.color };`
);

const modColorPalette = `
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Color de fondo</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
                    {['bg-sky-100', 'bg-indigo-100', 'bg-emerald-100', 'bg-amber-100', 'bg-rose-100', 'bg-purple-100', 'bg-fuchsia-100', 'bg-cyan-100'].map(color => (
                      <button
                        key={color}
                        onClick={() => setEditingModule({ ...editingModule, color })}
                        className={\`w-10 h-10 rounded-2xl shrink-0 border-2 transition-all \${color} \${
                          editingModule.color === color ? 'border-slate-800 scale-110 shadow-md' : 'border-white/50 hover:scale-105 shadow-sm'
                        }\`}
                      />
                    ))}
                  </div>
                </div>
`;

mod = mod.replace(
  /<div>\s*<label className="text-\[9px\] font-black text-slate-400 uppercase tracking-widest mb-3 block">Elige un personaje/g,
  modColorPalette + `\n                <div>\n                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Elige un personaje`
);

fs.writeFileSync(modPath, mod, "utf8");
console.log("Color picker injected!");
