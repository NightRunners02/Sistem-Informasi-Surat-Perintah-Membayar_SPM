import fs from 'fs';
import path from 'path';

const loginPath = path.join(process.cwd(), 'src', 'components', 'Login.tsx');
let content = fs.readFileSync(loginPath, 'utf8');

content = content.replace(/bg-white dark:bg-slate-900\/10/g, 'bg-white/10');
content = content.replace(/bg-white dark:bg-slate-900\/90/g, 'bg-white/90');

fs.writeFileSync(loginPath, content, 'utf8');

console.log("Fixed Login.tsx");
