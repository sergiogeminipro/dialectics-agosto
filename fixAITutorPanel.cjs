const fs = require('fs');
const path = 'components/AITutor.tsx';
let code = fs.readFileSync(path, 'utf8');

// 1. Fix standard modules encoding
code = code.replace(/\{ id: 'mod1'.*?\}/, `{ id: 'mod1', name: 'Módulo 1', color: 'bg-blue-500' }`);
code = code.replace(/\{ id: 'mod2'.*?\}/, `{ id: 'mod2', name: 'Módulo 2', color: 'bg-emerald-500' }`);
code = code.replace(/\{ id: 'mod3'.*?\}/, `{ id: 'mod3', name: 'Módulo 3', color: 'bg-purple-500' }`);
code = code.replace(/\{ id: 'mod4'.*?\}/, `{ id: 'mod4', name: 'Módulo 4', color: 'bg-orange-500' }`);
code = code.replace(/\{ id: 'mod5'.*?\}/, `{ id: 'mod5', name: 'Módulo 5', color: 'bg-red-500' }`);

// 2. Fix the thematic mapping to avoid "?" / null topicInfo
const thematicNew = `const thematic = userSelectedTopics.map(topicId => {
      const topicInfo = allSubcategories.find(t => t.id === topicId);
      if (!topicInfo) return null;
      const title = \`Tema: \${topicInfo.label}\`;
      const emoji = topicInfo.emoji;
      const color = topicInfo.groupColor;
      const override = thematicOverrides[topicId] || {};
      
      return {
        id: topicId,
        name: override.title || \`\${emoji} \${title}\`,
        color: override.color || color,
        isThematic: true
      };
    }).filter(Boolean);`;

code = code.replace(
    /const thematic = userSelectedTopics\.map\(topicId => \{[\s\S]*?return \{[\s\S]*?isThematic: true\s*\};\s*\}\);/,
    thematicNew
);

// 3. Fix encoding in headers and text
code = code.replace(/A\?QuAc quieres practicar\?/g, '¿Qué quieres practicar?');
code = code.replace(/Selecciona los mA3dulos para tu sesiA3n/g, 'Selecciona los módulos para tu sesión');
// If there are other encodings left from before:
code = code.replace(/A¿QuAc quieres practicar\?/g, '¿Qué quieres practicar?');
code = code.replace(/AQuAc quieres/g, '¿Qué quieres');
code = code.replace(/AQuAc/g, '¿Qué');
code = code.replace(/mA3dulo/g, 'módulo');
code = code.replace(/sesiA3n/g, 'sesión');

// 4. Fix numbering in map
code = code.replace(
    /\{availableModules\.map\(mod => \(/g,
    `{availableModules.map((mod, index) => (`
);
code = code.replace(
    /\{mod\.id\.includes\('custom'\) \? '~\.' : mod\.id\.slice\(-1\)\}/g,
    `{index + 1}`
);
code = code.replace(
    /\{mod\.id\.includes\('custom'\) \? '.*?' : mod\.id\.slice\(-1\)\}/g,
    `{index + 1}`
);

// 5. Change h-dvh to fixed inset-0 z-[100] for all steps to make bottom buttons stick
code = code.replace(/className="flex flex-col h-dvh/g, 'className="fixed inset-0 z-[100] flex flex-col h-dvh');

fs.writeFileSync(path, code, 'utf8');
console.log("AITutor panel fixed!");
