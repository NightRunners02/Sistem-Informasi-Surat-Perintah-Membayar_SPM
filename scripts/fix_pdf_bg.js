import fs from 'fs';
import path from 'path';

let targetPath = path.join(process.cwd(), 'src', 'components', 'LaporanView.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

content = content.replace(
  /html2canvas\(element, \{ scale: 2, useCORS: true, logging: false \}\)/,
  'html2canvas(element, { scale: 2, useCORS: true, logging: false, backgroundColor: "#ffffff" })'
);

fs.writeFileSync(targetPath, content, 'utf8');
console.log("Fixed html2canvas background color");
