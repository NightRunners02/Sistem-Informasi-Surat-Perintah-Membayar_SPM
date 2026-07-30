import fs from 'fs';
import path from 'path';

const directoryPath = path.join(process.cwd(), 'src', 'components');

const replacements = [
  { regex: /\bbg-white\b(?! dark:bg-)/g, replace: 'bg-white dark:bg-slate-900' },
  { regex: /\bborder-slate-200\b(?! dark:border-)/g, replace: 'border-slate-200 dark:border-slate-700/80' },
  { regex: /\bborder-slate-300\b(?! dark:border-)/g, replace: 'border-slate-300 dark:border-slate-600' },
  { regex: /\bbg-slate-50\b(?! dark:bg-)/g, replace: 'bg-slate-50 dark:bg-slate-800' },
  { regex: /\bbg-slate-100\b(?! dark:bg-)/g, replace: 'bg-slate-100 dark:bg-slate-800/80' },
  { regex: /\btext-slate-800\b(?! dark:text-)/g, replace: 'text-slate-800 dark:text-slate-100' },
  { regex: /\btext-slate-900\b(?! dark:text-)/g, replace: 'text-slate-900 dark:text-white' },
  { regex: /\btext-slate-700\b(?! dark:text-)/g, replace: 'text-slate-700 dark:text-slate-200' },
  { regex: /\btext-slate-600\b(?! dark:text-)/g, replace: 'text-slate-600 dark:text-slate-300' },
  { regex: /\btext-slate-500\b(?! dark:text-)/g, replace: 'text-slate-500 dark:text-slate-400' },
  { regex: /\bhover:bg-slate-50\b(?! dark:)/g, replace: 'hover:bg-slate-50 dark:hover:bg-slate-800' },
  { regex: /\bhover:bg-slate-100\b(?! dark:)/g, replace: 'hover:bg-slate-100 dark:hover:bg-slate-700' },
];

function processFiles(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      processFiles(filePath);
    } else if (file.endsWith('.tsx')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      replacements.forEach(({ regex, replace }) => {
        content = content.replace(regex, replace);
      });

      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated ${file}`);
    }
  });
}

function processAppMap() {
    processFiles(directoryPath);
    // process App.tsx as well
    const appPath = path.join(process.cwd(), 'src', 'App.tsx');
    let content = fs.readFileSync(appPath, 'utf8');
    replacements.forEach(({ regex, replace }) => {
    content = content.replace(regex, replace);
    });
    fs.writeFileSync(appPath, content, 'utf8');
    console.log(`Updated App.tsx`);
}
processAppMap();
