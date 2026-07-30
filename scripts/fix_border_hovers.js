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
      
      content = content.replace(/hover:border-slate-300 dark:border-slate-600/g, 'hover:border-slate-300 dark:hover:border-slate-600');
      content = content.replace(/dark:border-slate-700\/80\/60 dark:border-slate-800/g, 'dark:border-slate-800');

      fs.writeFileSync(filePath, content, 'utf8');
    }
  });
}

processFiles(path.join(process.cwd(), 'src', 'components'));
processFiles(path.join(process.cwd(), 'src')); 

console.log('Fixed border hover dark bug');
