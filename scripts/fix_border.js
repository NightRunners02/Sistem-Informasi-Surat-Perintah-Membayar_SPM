import fs from 'fs';
import { execSync } from 'child_process';

const files = execSync('grep -rl "border-slate-700/80/80" src/').toString().split('\n').filter(Boolean);
files.forEach(f => {
  let c = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, c.replace(/border-slate-700\/80\/80/g, 'border-slate-800'));
});
console.log('Fixed border /80/80 issue');
