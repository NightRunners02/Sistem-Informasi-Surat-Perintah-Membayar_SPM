import fs from 'fs';
import path from 'path';

let appPath = path.join(process.cwd(), 'src', 'App.tsx');
let content = fs.readFileSync(appPath, 'utf8');

if (!content.includes('isMobileMenuOpen')) {
  content = content.replace(
    /const \[activeView, setActiveView\] = useState<ActiveView>\("dashboard"\);/,
    'const [activeView, setActiveView] = useState<ActiveView>("dashboard");\n  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);'
  );
}

// 1. Sidebar toggle logic
content = content.replace(
  /<nav id="app-sidebar-nav" className="w-full md:w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-6 flex flex-col gap-1 md:h-auto md:shrink-0 transition-colors">/,
  '<nav id="app-sidebar-nav" className={`w-full md:w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-6 flex-col gap-1 md:h-auto md:shrink-0 transition-colors z-20 ${isMobileMenuOpen ? "flex fixed inset-y-0 left-0 shadow-2xl md:relative md:shadow-none" : "hidden md:flex"}`}>'
);

// We should also add a hamburger button in the header
if (!content.includes('setIsMobileMenuOpen(!isMobileMenuOpen)')) {
  content = content.replace(
    /(<div className="flex items-center gap-3 text-xs">)/,
    '$1\n          <button className="md:hidden p-2 text-slate-300 hover:text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>\n            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}\n          </button>\n'
  );
}

// Close mobile menu on clicking any navigation item
content = content.replace(/setActiveView\("dashboard"\)/g, 'setActiveView("dashboard"); setIsMobileMenuOpen(false)');
content = content.replace(/setActiveView\("spm_list"\)/g, 'setActiveView("spm_list"); setIsMobileMenuOpen(false)');
content = content.replace(/setActiveView\("laporan"\)/g, 'setActiveView("laporan"); setIsMobileMenuOpen(false)');
content = content.replace(/setActiveView\("master_data"\)/g, 'setActiveView("master_data"); setIsMobileMenuOpen(false)');
content = content.replace(/setActiveView\("audit_trail"\)/g, 'setActiveView("audit_trail"); setIsMobileMenuOpen(false)');

fs.writeFileSync(appPath, content, 'utf8');
console.log("App mobile menu fixed");
