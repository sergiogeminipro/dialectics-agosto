const fs = require('fs');
const path = 'components/UserHub.tsx';
let code = fs.readFileSync(path, 'utf8');

code = code.replace(/InterAcs/g, 'Interés');
code = code.replace(/InterA\?s/g, 'Interés');
code = code.replace(/RecomendaciA3n/g, 'Recomendación');

fs.writeFileSync(path, code, 'utf8');
console.log("Fixed encoding in UserHub!");

