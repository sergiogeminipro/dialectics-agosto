const fs = require('fs');
const path = 'components/UserHub.tsx';
let code = fs.readFileSync(path, 'utf8');

// I will look for:
// <p className="text-[9px] text-amber-600 font-bold text-center mb-2 bg-amber-50 rounded-xl px-3 py-1.5 border border-amber-100">
//   👍 Recomendación: entre 3 y 5 temas • Seleccionados: {selectedTopics.length}
// </p>
// 
// Note: It might have encoding artifacts like dY' RecomendaciA3n or A Seleccionados. I will just match a broader RegExp.

const targetRegex = /<div>\s*<p className="text-\[9px\] text-amber-600 font-bold text-center mb-2 bg-amber-50 rounded-xl px-3\s*py-1\.5 border border-amber-100">[\s\S]*?\{selectedTopics\.length\}\s*<\/p>\s*<div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">/;

const replacement = `<div>
                    <div className="flex flex-col gap-2 mb-2">
                       <div className="flex justify-between items-center bg-slate-50 p-2 rounded-xl border border-slate-100">
                         <p className="text-[9px] text-amber-600 font-bold mb-0">
                           Seleccionados: {selectedTopics.length} / {allSubcategories.length}
                         </p>
                         <button 
                           onClick={() => {
                             const isAllSelected = selectedTopics.length === allSubcategories.length;
                             const nextTopics = isAllSelected ? [] : allSubcategories.map(t => t.id);
                             setSelectedTopics(nextTopics);
                             saveTopics(nextTopics);
                           }}
                           className="text-[9px] font-black text-indigo-600 uppercase tracking-wider bg-indigo-50/50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors border border-indigo-100/50"
                         >
                           {selectedTopics.length === allSubcategories.length ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
                         </button>
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">`;

if (targetRegex.test(code)) {
    code = code.replace(targetRegex, replacement);
    fs.writeFileSync(path, code, 'utf8');
    console.log("Successfully added select all button");
} else {
    console.log("Could not find the target regex in UserHub.tsx");
}
