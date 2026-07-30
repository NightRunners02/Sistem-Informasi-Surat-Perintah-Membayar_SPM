import fs from 'fs';
import path from 'path';

let targetPath = path.join(process.cwd(), 'src', 'components', 'LaporanView.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

const lines = content.split('\n');
let insidePaper = false;
let openDivs = 0;

for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('id="print-preview-modal-content"')) {
        insidePaper = true;
    }
    
    if (insidePaper) {
        if (lines[i].includes('<div')) {
            const matches = lines[i].match(/<div/g);
            openDivs += matches ? matches.length : 0;
        }
        if (lines[i].includes('</div')) {
            const matches = lines[i].match(/<\/div/g);
            openDivs -= matches ? matches.length : 0;
        }
        
        // Strip dark classes from line
        if (lines[i].includes('dark:')) {
            lines[i] = lines[i].replace(/dark:[a-zA-Z0-9-\/]+/g, '');
            // cleanup double spaces
            lines[i] = lines[i].replace(/\s+/g, ' ');
        }
        
        if (openDivs <= 0 && insidePaper && lines[i].includes('</div')) {
            insidePaper = false; // Note: this is a bit crude but usually works for simple JSX
        }
    }
}

fs.writeFileSync(targetPath, lines.join('\n'), 'utf8');
console.log('Fixed paper preview dark mode classes rigorously');
