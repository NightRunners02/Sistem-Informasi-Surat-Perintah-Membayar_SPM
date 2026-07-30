import fs from 'fs';
import path from 'path';

let targetPath = path.join(process.cwd(), 'src', 'components', 'Login.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

content = content.replace(
  /<div className=\{`absolute w-full bottom-6 text-center text-\[10px\] \$\{!isSplitPanel \? "text-slate-500 dark:text-slate-400" : "text-slate-400 dark:text-slate-500 dark:text-slate-400"\} px-6 max-w-md`\}>/,
  '<div className={`mt-8 w-full text-center text-[10px] ${!isSplitPanel ? "text-slate-500 dark:text-slate-400" : "text-slate-400 dark:text-slate-500"} px-6 max-w-md pb-4`}>'
);

// We should also reduce padding on the right panel form wrapper for mobile to fit better
content = content.replace(
  /rounded-2xl \$\{!isSplitPanel \? "p-8" : "\} transition-all duration-300/,
  'rounded-2xl ${!isSplitPanel ? "p-6 md:p-8" : ""} transition-all duration-300'
);

fs.writeFileSync(targetPath, content, 'utf8');
console.log("Fixed login footer");
