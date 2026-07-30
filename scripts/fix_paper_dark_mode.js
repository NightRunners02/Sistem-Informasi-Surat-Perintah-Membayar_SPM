import fs from 'fs';
import path from 'path';

let targetPath = path.join(process.cwd(), 'src', 'components', 'LaporanView.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// Find the paper modal element
const startIdx = content.indexOf('id="print-preview-modal-content"');
if (startIdx !== -1) {
    const endIdx = content.indexOf('</div>\n          </div>\n        </div>\n      )}', startIdx);
    if (endIdx !== -1) {
        let paperContent = content.substring(startIdx, endIdx);
        // Replace dark mode classes inside the paper preview
        paperContent = paperContent.replace(/dark:bg-slate-[0-9]+\/?[0-9]*/g, '');
        paperContent = paperContent.replace(/dark:text-slate-[0-9]+/g, '');
        paperContent = paperContent.replace(/dark:text-white/g, '');
        paperContent = paperContent.replace(/dark:border-slate-[0-9]+\/?[0-9]*/g, '');
        // Replace any double spaces caused by removal
        paperContent = paperContent.replace(/\s+/g, ' ');

        content = content.substring(0, startIdx) + paperContent + content.substring(endIdx);
        fs.writeFileSync(targetPath, content, 'utf8');
        console.log("Fixed paper preview dark mode classes");
    }
}
