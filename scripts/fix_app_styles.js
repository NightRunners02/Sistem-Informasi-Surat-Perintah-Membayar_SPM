import fs from 'fs';
import path from 'path';

let appPath = path.join(process.cwd(), 'src', 'App.tsx');
let content = fs.readFileSync(appPath, 'utf8');

content = content.replace(/<div className=\{theme === "dark" \? "dark" : ""\} style=\{\{([\s\S]*?)\} as any\}>/, '<div className={theme === "dark" ? "dark" : ""}>');
content = content.replace(/style=\{\{ backgroundImage: theme === "dark" \? "none" : "linear-gradient\(to bottom, rgba\(255,255,255,0\.95\), rgba\(255,255,255,0\.98\)\)" \}\}/, '');
content = content.replace(/<header id="state-emboss-navbar" className="border-b border-white\/10 text-white py-3\.5 px-4 md:px-6 flex items-center justify-between shadow-md" style=\{\{ backgroundColor: "var\(--theme-header\)" \}\}>/, '<header id="state-emboss-navbar" className="bg-slate-900 dark:bg-black border-b border-slate-900 dark:border-slate-800 text-white py-3.5 px-4 md:px-6 flex items-center justify-between shadow-md">');
content = content.replace(/<nav id="app-sidebar-nav" className="w-full md:w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-6 flex flex-col gap-1 md:h-auto md:shrink-0 transition-colors" style=\{\{ backgroundColor: "var\(--theme-sidebar\)", color: "inherit" \}\}>/, '<nav id="app-sidebar-nav" className="w-full md:w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-6 flex flex-col gap-1 md:h-auto md:shrink-0 transition-colors">');

fs.writeFileSync(appPath, content, 'utf8');
console.log('Fixed App.tsx inline styles');
