import fs from 'fs';
import path from 'path';

let targetPath = path.join(process.cwd(), 'src', 'App.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

const targetStr = '<span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2 block select-none">\n            Menu Utama Aplikasi\n          </span>';

const newStr = `
          <div className="md:hidden flex justify-between items-center px-3 mb-4 mt-2">
            <span className="font-bold text-slate-800 dark:text-white">Menu Navigasi</span>
            <button className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors cursor-pointer" onClick={() => setIsMobileMenuOpen(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2 block select-none">
            Menu Utama Aplikasi
          </span>`;

content = content.replace(targetStr, newStr);

fs.writeFileSync(targetPath, content, 'utf8');
console.log("Applied correct sidebar close button");
