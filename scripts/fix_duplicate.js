import fs from 'fs';
let c = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');
fs.writeFileSync('src/components/Dashboard.tsx', c.replace(/dark:border-slate-800 dark:border-slate-800/g, 'dark:border-slate-800'));
console.log('Fixed duplicate border class');
