import fs from 'fs';
import path from 'path';

let targetPath = path.join(process.cwd(), 'src', 'components', 'Login.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// Hide left panel on mobile
content = content.replace(
  /<div className=\{`w-full md:w-1\/2 lg:w-3\/5 p-8 md:p-12 lg:p-20 flex flex-col justify-between relative overflow-hidden text-white z-10/,
  '<div className={`hidden md:flex w-full md:w-1/2 lg:w-3/5 p-8 md:p-12 lg:p-20 flex-col justify-between relative overflow-hidden text-white z-10'
);

// Right panel min-height fix
content = content.replace(
  /<div className=\{`w-full \$\{isMinimal \? "md:w-full" : "md:w-1\/2 lg:w-2\/5"\} min-h-full flex flex-col justify-center items-center p-6 sm:p-12 md:p-16 relative z-10/,
  '<div className={`w-full ${isMinimal ? "md:w-full" : "md:w-1/2 lg:w-2/5"} min-h-screen md:min-h-full flex flex-col justify-center items-center p-4 sm:p-12 md:p-16 relative z-10'
);

// Add mobile header in right panel
const mobileHeader = `
          <div className="text-center mb-8">
            {/* Mobile-only Header */}
            <div className="md:hidden flex flex-col items-center justify-center gap-2 mb-8 pb-6 border-b border-slate-100 dark:border-slate-800">
                 {logo_url ? (
                  <img src={logo_url} alt="Logo" className="h-12 w-12 object-contain drop-shadow" />
                ) : (
                  <Landmark className="h-12 w-12 drop-shadow" style={{ color: theme_color_primary }} />
                )}
                <div className="text-center mt-2">
                  <h1 className="font-bold text-xl tracking-tight text-slate-800 dark:text-white leading-tight">{nama_aplikasi}</h1>
                  <span className="font-semibold text-[10px] uppercase tracking-widest leading-none mt-1 block" style={{ color: theme_color_primary }}>{pemerintah_daerah}</span>
                </div>
            </div>

            <div className="inline-flex`;

content = content.replace(
  /<div className="text-center mb-8">\s*<div className="inline-flex/g,
  mobileHeader
);

fs.writeFileSync(targetPath, content, 'utf8');
console.log("Fixed login mobile view");
