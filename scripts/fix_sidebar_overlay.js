import fs from 'fs';
import path from 'path';

let targetPath = path.join(process.cwd(), 'src', 'App.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

content = content.replace(
  /<nav id="app-sidebar-nav" className=\{`w-full md:w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-6 flex-col gap-1 md:h-auto md:shrink-0 transition-colors z-20 \$\{isMobileMenuOpen \? "flex fixed inset-y-0 left-0 shadow-2xl md:relative md:shadow-none" : "hidden md:flex"}`\}>/,
  '{isMobileMenuOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)}></div>}\n        <nav id="app-sidebar-nav" className={`w-[280px] md:w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-6 flex-col gap-1 md:h-auto md:shrink-0 transition-all z-50 ${isMobileMenuOpen ? "flex fixed inset-y-0 left-0 shadow-2xl md:relative md:shadow-none" : "hidden md:flex"}`}>'
);

fs.writeFileSync(targetPath, content, 'utf8');
console.log("Fixed sidebar overlay");
