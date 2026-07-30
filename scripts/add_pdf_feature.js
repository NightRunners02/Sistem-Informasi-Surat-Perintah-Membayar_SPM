import fs from 'fs';
import path from 'path';

let targetPath = path.join(process.cwd(), 'src', 'components', 'LaporanView.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// 1. Add imports
if (!content.includes('import { jsPDF }')) {
  // Add at the top, after imports
  content = content.replace(/(import React.*?;\n)/, match => {
    return match + 'import { jsPDF } from "jspdf";\nimport html2canvas from "html2canvas";\n';
  });
}

// Ensure icon
if (!content.includes('FileDown')) {
  content = content.replace(/AlertCircle,/g, 'AlertCircle, FileDown,');
}
if (!content.includes('FileDown')) {
    content = content.replace(/import \{ /, 'import { FileDown, ');
}

// 2. Add handleDownloadPDF function
const downloadFunc = `
  const handleDownloadPDF = async () => {
    try {
      setIsSyncing(true);
      setSyncStatus("Menyiapkan dokumen PDF...");
      
      // Need to show the print preview modal first to render the content for capture
      const wasHidden = !showPrintPreview;
      if (wasHidden) {
        setShowPrintPreview(true);
        // Wait for it to render
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      const element = document.getElementById("print-preview-modal-content");
      if (!element) {
        setIsSyncing(false);
        setSyncStatus("Gagal render PDF.");
        setTimeout(() => setSyncStatus(null), 3000);
        return;
      }
      
      // We temporarily increase scale for better resolution
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, logging: false });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("Laporan_Realisasi_SPM.pdf");
      
      setIsSyncing(false);
      setSyncStatus("PDF berhasil diunduh.");
      setTimeout(() => setSyncStatus(null), 3000);
      
      // Close only if we opened it ourselves for this process
      if (wasHidden) {
          setShowPrintPreview(false);
      }
    } catch (error) {
      console.error(error);
      setIsSyncing(false);
      setSyncStatus("Gagal mengunduh PDF.");
      setTimeout(() => setSyncStatus(null), 3000);
    }
  };
`;

if (!content.includes('handleDownloadPDF')) {
  content = content.replace(/(const handleExportExcel = \(\) => \{[\s\S]*?\n  \};\n)/, '$1' + downloadFunc);
}

// 3. Add Download PDF button beside Excel
const pdfButton = `
          <button
            onClick={handleDownloadPDF}
            className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
          >
            <FileDown className="h-4 w-4" />
            <span>Unduh PDF</span>
          </button>
`;

if (!content.includes('Unduh PDF') && !content.includes('bg-rose-600')) {
  content = content.replace(/(<span>Ekspor Excel \(\.csv\)<\/span>\n\s*<\/button>)/, '$1\n' + pdfButton);
}

// Let's also add it inside the modal for double coverage of functionality!
const modalPdfButton = `
                <button
                  onClick={handleDownloadPDF}
                  className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer mb-2"
                >
                  <FileDown className="h-4.5 w-4.5" />
                  <span>Unduh File PDF Resmi</span>
                </button>
`;

if (!content.includes('Unduh File PDF Resmi')) {
  content = content.replace(/(<button\n\s*onClick=\{triggerBrowserPrint\})/, modalPdfButton + '\n                $1');
}

fs.writeFileSync(targetPath, content, 'utf8');
console.log('PDF feature injected completely');
