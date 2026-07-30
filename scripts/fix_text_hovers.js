import fs from 'fs';
import path from 'path';

function processFiles(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      processFiles(filePath);
    } else if (file.endsWith('.tsx')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      content = content.replace(/hover:text-slate-900 dark:text-white/g, 'hover:text-slate-900 dark:hover:text-white');
      content = content.replace(/hover:bg-slate-55 hover:text-slate-900 dark:hover:text-white/g, 'hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'); // typo in SPMList.tsx with hover:bg-slate-55

      fs.writeFileSync(filePath, content, 'utf8');
    }
  });
}

processFiles(path.join(process.cwd(), 'src', 'components'));
processFiles(path.join(process.cwd(), 'src')); 

console.log('Fixed text hover dark bug');
