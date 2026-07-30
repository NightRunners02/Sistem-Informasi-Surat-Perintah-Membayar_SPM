import fs from 'fs';
import path from 'path';

let targetPath = path.join(process.cwd(), 'src', 'App.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

content = content.replace(
  /<header id="state-emboss-navbar" className="relative z-30 bg-slate-900 dark:bg-black border-b border-slate-900 dark:border-slate-800 text-white py-3\.5 px-4 md:px-6 flex items-center justify-between shadow-md">/,
  '<header id="state-emboss-navbar" className="relative z-30 bg-slate-900 dark:bg-black border-b border-slate-900 dark:border-slate-800 text-white py-2.5 md:py-3.5 px-3 md:px-6 flex items-center justify-between shadow-md">'
);

content = content.replace(
  /<div className="flex items-center gap-3">/,
  '<div className="flex items-center gap-2 md:gap-3">'
);

content = content.replace(
  /<div className="bg-emerald-700\/80 rounded-lg border border-emerald-500\/30 text-white flex items-center justify-center shadow-inner w-9 h-9 overflow-hidden shrink-0">/,
  '<div className="bg-emerald-700/80 rounded-lg border border-emerald-500/30 text-white flex items-center justify-center shadow-inner w-7 h-7 md:w-9 md:h-9 overflow-hidden shrink-0">'
);

content = content.replace(
  /<LandmarkIcon className="h-5 w-5" \/>/,
  '<LandmarkIcon className="h-4 w-4 md:h-5 md:w-5" />'
);

content = content.replace(
  /<h1 className="text-sm font-extrabold text-white uppercase tracking-tight sm:text-base">/,
  '<h1 className="text-xs md:text-sm font-extrabold text-white uppercase tracking-tight sm:text-base leading-tight">'
);

content = content.replace(
  /<p className="text-\[10px\] text-emerald-400 font-bold uppercase tracking-wider mt-0\.5">/,
  '<p className="text-[8px] md:text-[10px] text-emerald-400 font-bold uppercase tracking-wider mt-0 md:mt-0.5 max-w-[200px] md:max-w-none truncate md:whitespace-normal">'
);

fs.writeFileSync(targetPath, content, 'utf8');
console.log("Fixed navbar mobile");
