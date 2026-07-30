import fs from 'fs';
import { execSync } from 'child_process';
import path from 'path';

function processFiles(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      processFiles(filePath);
    } else if (file.endsWith('.tsx')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      content = content.replace(/hover:bg-slate-50 dark:bg-slate-800/g, 'hover:bg-slate-50 dark:hover:bg-slate-800');
      content = content.replace(/hover:bg-slate-100 dark:bg-slate-700/g, 'hover:bg-slate-100 dark:hover:bg-slate-700');

      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated ${file}`);
    }
  });
}

processFiles(path.join(process.cwd(), 'src', 'components'));
processFiles(path.join(process.cwd(), 'src')); // For App.tsx

console.log('Fixed hover dark bug');
