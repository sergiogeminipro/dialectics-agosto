const fs = require('fs');
const path = 'components/AITutor.tsx';
let code = fs.readFileSync(path, 'utf8');

// 1. Add getAllSubcategories import
code = code.replace(
  /import \{ Icon \} from '\.\.\/constants';/,
  `import { Icon, getAllSubcategories } from '../constants';`
);

// 2. Update useEffect
const newUseEffect = `  useEffect(() => {
    const standard = [
      { id: 'mod1', name: 'Módulo 1', color: 'bg-blue-500' },
      { id: 'mod2', name: 'Módulo 2', color: 'bg-emerald-500' },
      { id: 'mod3', name: 'Módulo 3', color: 'bg-purple-500' },
      { id: 'mod4', name: 'Módulo 4', color: 'bg-orange-500' },
      { id: 'mod5', name: 'Módulo 5', color: 'bg-red-500' },
    ];
    const savedCustom = localStorage.getItem('custom_modules_list');
    const custom = savedCustom ? JSON.parse(savedCustom).map((m: any) => ({
      id: m.id,
      name: m.title,
      color: m.color,
      isCustom: true
    })) : [];

    const userNeedsStr = localStorage.getItem('userNeeds');
    const userNeeds = userNeedsStr ? JSON.parse(userNeedsStr) : null;
    const userSelectedTopics: string[] = userNeeds?.selectedTopics || [];
    
    const overridesStr = localStorage.getItem('thematic_overrides');
    const thematicOverrides = overridesStr ? JSON.parse(overridesStr) : {};

    const allSubcategories = getAllSubcategories();
    const thematic = userSelectedTopics.map(topicId => {
      const topicInfo = allSubcategories.find(t => t.id === topicId);
      const title = topicInfo ? \`Tema: \${topicInfo.label}\` : 'Tema Personalizado';
      const emoji = topicInfo ? topicInfo.emoji : '?';
      const color = topicInfo ? topicInfo.groupColor : 'bg-indigo-500';
      const override = thematicOverrides[topicId] || {};
      
      return {
        id: topicId,
        name: override.title || \`\${emoji} \${title}\`,
        color: override.color || color,
        isThematic: true
      };
    });

    setAvailableModules([...standard, ...thematic, ...custom]);
  }, []);`;

code = code.replace(/useEffect\(\(\) => \{\s*const standard = \[\s*\{ id: 'mod1'[\s\S]*?setAvailableModules\(\[\.\.\.standard, \.\.\.custom\]\);\s*\}, \[\]\);/, newUseEffect);

fs.writeFileSync(path, code, 'utf8');
console.log("AITutor updated successfully!");

