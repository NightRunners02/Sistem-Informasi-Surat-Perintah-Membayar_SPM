import fs from 'fs';
import path from 'path';

let targetPath = path.join(process.cwd(), 'src', 'App.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

const closeButtonHtml = `
          <div className="md:hidden flex justify-between items-center px-3 mb-4">
            <span className="font-bold text-slate-800 dark:text-white">Menu Navigasi</span>
            <button className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-lg" onClick={() => setIsMobileMenuOpen(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <span className="text-[9px]`;

content = content.replace(
  /<span className="text-\[9px\]/g,
  closeButtonHtml
);

fs.writeFileSync(targetPath, content, 'utf8');
console.log("Fixed sidebar mobile close button");
