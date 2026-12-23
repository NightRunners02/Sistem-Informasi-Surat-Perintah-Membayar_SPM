import fs from 'fs';
import path from 'path';
import { jsPDF } from 'jspdf';

const OUTPUT_DIR = path.join(process.cwd(), 'laporan-pkn');
const OUTPUT_PDF = path.join(OUTPUT_DIR, 'Laporan-PKN-BAB-I-dan-BAB-II.pdf');
const IMG_DIR = path.join(process.cwd(), 'src', 'assets', 'images');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

function cleanText(str) {
  return String(str)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u00A0/g, ' ');
}

const doc = new jsPDF({
  orientation: 'portrait',
  unit: 'mm',
  format: 'a4',
  compress: true,
});

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN_L = 30;
const MARGIN_R = 25;
const MARGIN_T = 25;
const MARGIN_B = 25;
const CONTENT_W = PAGE_W - MARGIN_L - MARGIN_R; // 155 mm
const MAX_Y = PAGE_H - MARGIN_B; // 272 mm

let y = MARGIN_T;
const tocEntries = [];
let tocPageNumber = 2;
let tocStartY = 0;

function addHeaderToContentPage() {
  doc.setFont('times', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    cleanText('Laporan Praktek Kerja Nyata (PKN) - PT UNIMASOFT | S-1 Informatika UMM'),
    MARGIN_L,
    14
  );
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(MARGIN_L, 16.5, PAGE_W - MARGIN_R, 16.5);
  doc.setTextColor(15, 23, 42);
}

function newPage() {
  doc.addPage();
  y = MARGIN_T;
  addHeaderToContentPage();
}

function ensureSpace(neededMm) {
  if (y + neededMm > MAX_Y) {
    newPage();
    return true;
  }
  return false;
}

function writeParagraph(text, options = {}) {
  const {
    fontSize = 11,
    fontStyle = 'normal',
    lineHeight = 5.4,
    afterSpace = 3.5,
    indent = 0,
    color = [20, 25, 35],
    align = 'justify',
  } = options;

  doc.setFont('times', fontStyle);
  doc.setFontSize(fontSize);
  doc.setTextColor(color[0], color[1], color[2]);

  const usableW = CONTENT_W - indent;
  const lines = doc.splitTextToSize(cleanText(text), usableW);

  for (let i = 0; i < lines.length; i++) {
    ensureSpace(lineHeight + 1);
    const isLastLine = i === lines.length - 1;
    if (align === 'justify' && !isLastLine && lines[i].trim().includes(' ')) {
      doc.text(lines[i], MARGIN_L + indent, y, {
        align: 'justify',
        maxWidth: usableW,
      });
    } else {
      doc.text(lines[i], MARGIN_L + indent, y);
    }
    y += lineHeight;
  }
  y += afterSpace;
}

// Clean hanging-indent numbered/lettered item without redundant dash and with proper bold prefix spacing
function writeListItem(marker, boldPrefix, text, options = {}) {
  const {
    markerX = 4,
    textX = 11,
    fontSize = 11,
    lineHeight = 5.3,
    afterSpace = 2.6,
  } = options;

  const usableW = CONTENT_W - textX;
  const prefixClean = boldPrefix ? cleanText(boldPrefix).trim() : '';
  const bodyClean = cleanText(text).trim();
  const fullStr = prefixClean ? `${prefixClean} ${bodyClean}` : bodyClean;

  doc.setFont('times', 'normal');
  doc.setFontSize(fontSize);
  const lines = doc.splitTextToSize(fullStr, usableW);

  ensureSpace(lineHeight * Math.min(2, lines.length) + 1);

  // Draw marker (e.g. "1." or "a.")
  doc.setFont('times', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(cleanText(marker), MARGIN_L + markerX, y);

  let prefixRemaining = prefixClean;

  for (let i = 0; i < lines.length; i++) {
    if (i > 0) ensureSpace(lineHeight + 1);
    const lineStr = lines[i];

    if (prefixRemaining.length > 0) {
      if (lineStr.startsWith(prefixRemaining)) {
        // Bold prefix finishes on this line
        doc.setFont('times', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(prefixRemaining, MARGIN_L + textX, y);
        const pw = doc.getTextWidth(prefixRemaining);
        const spaceW = doc.getTextWidth(' ') + 1.4;
        const restOfLine = lineStr.slice(prefixRemaining.length).trimStart();
        if (restOfLine) {
          doc.setFont('times', 'normal');
          doc.setTextColor(20, 25, 35);
          doc.text(restOfLine, MARGIN_L + textX + pw + spaceW, y);
        }
        prefixRemaining = '';
      } else if (prefixRemaining.startsWith(lineStr)) {
        // Entire line is still part of the bold prefix
        doc.setFont('times', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(lineStr, MARGIN_L + textX, y);
        prefixRemaining = prefixRemaining.slice(lineStr.length).trimStart();
      } else {
        doc.setFont('times', 'normal');
        doc.setTextColor(20, 25, 35);
        doc.text(lineStr, MARGIN_L + textX, y);
        prefixRemaining = '';
      }
    } else {
      doc.setFont('times', 'normal');
      doc.setTextColor(20, 25, 35);
      doc.text(lineStr, MARGIN_L + textX, y);
    }

    y += lineHeight;
  }
  y += afterSpace;
}

function writeChapterTitle(chapterLabel, titleText) {
  if (y > MARGIN_T + 5) {
    newPage();
  }
  const pageNum = doc.getCurrentPageInfo().pageNumber - 1; // excluding cover
  tocEntries.push({
    code: chapterLabel,
    title: titleText,
    page: pageNum,
    isChapter: true,
  });

  y += 2;
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(cleanText(chapterLabel), PAGE_W / 2, y, { align: 'center' });
  y += 7;
  doc.text(cleanText(titleText), PAGE_W / 2, y, { align: 'center' });
  y += 4;
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(0.7);
  doc.line(MARGIN_L + 35, y, PAGE_W - MARGIN_R - 35, y);
  y += 9;
}

function writeSectionHeading(title, recordInToc = true) {
  ensureSpace(16);
  y += 2.5;
  if (recordInToc) {
    const match = title.match(/^(\d+\.\d+)\s+(.+)$/);
    if (match) {
      tocEntries.push({
        code: match[1],
        title: match[2],
        page: doc.getCurrentPageInfo().pageNumber - 1,
        isChapter: false,
      });
    }
  }
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  const lines = doc.splitTextToSize(cleanText(title), CONTENT_W);
  for (const line of lines) {
    doc.text(line, MARGIN_L, y);
    y += 5.8;
  }
  y += 1.5;
}

function writeSubSectionHeading(title) {
  ensureSpace(14);
  y += 1.5;
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 41, 59);
  const lines = doc.splitTextToSize(cleanText(title), CONTENT_W);
  for (const line of lines) {
    doc.text(line, MARGIN_L, y);
    y += 5.3;
  }
  y += 1.2;
}

function writeCalloutBox(title, bodyText) {
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  const boxPadding = 4;
  const lines = doc.splitTextToSize(cleanText(bodyText), CONTENT_W - boxPadding * 2 - 2);
  const boxH = 7 + lines.length * 4.8 + boxPadding;

  ensureSpace(boxH + 4);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.35);
  doc.rect(MARGIN_L, y, CONTENT_W, boxH, 'FD');

  doc.setFillColor(16, 185, 129);
  doc.rect(MARGIN_L, y, 1.5, boxH, 'F');

  let boxY = y + 5.5;
  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(cleanText(title), MARGIN_L + boxPadding + 1, boxY);
  boxY += 5.2;

  doc.setFont('times', 'normal');
  doc.setTextColor(51, 65, 85);
  for (const l of lines) {
    doc.text(l, MARGIN_L + boxPadding + 1, boxY);
    boxY += 4.8;
  }

  y += boxH + 5;
  doc.setTextColor(15, 23, 42);
}

function drawTable(caption, headers, rows, colWidths) {
  const fontSize = 9.5;
  const lineH = 4.4;
  const padX = 2.5;
  const padY = 2.2;

  ensureSpace(22);

  if (caption) {
    doc.setFont('times', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    const capLines = doc.splitTextToSize(cleanText(caption), CONTENT_W);
    for (const cl of capLines) {
      doc.text(cl, MARGIN_L, y);
      y += 4.8;
    }
    y += 1;
  }

  function renderHeader() {
    doc.setFont('times', 'bold');
    doc.setFontSize(fontSize);
    let maxHeaderLines = 1;
    const headerWrapped = headers.map((h, idx) => {
      const w = doc.splitTextToSize(cleanText(h), colWidths[idx] - padX * 2);
      if (w.length > maxHeaderLines) maxHeaderLines = w.length;
      return w;
    });
    const headerH = maxHeaderLines * lineH + padY * 2;

    let x = MARGIN_L;
    for (let i = 0; i < headers.length; i++) {
      doc.setFillColor(30, 41, 59);
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.25);
      doc.rect(x, y, colWidths[i], headerH, 'FD');

      doc.setTextColor(255, 255, 255);
      let ty = y + padY + 3.2;
      for (const hl of headerWrapped[i]) {
        doc.text(hl, x + padX, ty);
        ty += lineH;
      }
      x += colWidths[i];
    }
    y += headerH;
  }

  renderHeader();

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    doc.setFont('times', 'normal');
    doc.setFontSize(fontSize);

    let maxLines = 1;
    const cellWrapped = row.map((cell, idx) => {
      const w = doc.splitTextToSize(cleanText(cell), colWidths[idx] - padX * 2);
      if (w.length > maxLines) maxLines = w.length;
      return w;
    });
    const rowH = maxLines * lineH + padY * 2;

    if (y + rowH > MAX_Y) {
      newPage();
      renderHeader();
    }

    let x = MARGIN_L;
    const isEven = r % 2 === 1;
    for (let c = 0; c < row.length; c++) {
      doc.setFillColor(isEven ? 248 : 255, isEven ? 250 : 255, isEven ? 252 : 255);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.25);
      doc.rect(x, y, colWidths[c], rowH, 'FD');

      doc.setFont('times', c === 0 ? 'bold' : 'normal');
      doc.setFontSize(fontSize);
      doc.setTextColor(30, 41, 59);

      let ty = y + padY + 3.2;
      for (const cl of cellWrapped[c]) {
        doc.text(cl, x + padX, ty);
        ty += lineH;
      }
      x += colWidths[c];
    }
    y += rowH;
  }
  y += 5;
}

function drawFigure(imgFileName, figTitle, statusNote, descriptionText) {
  const imgPath = path.join(IMG_DIR, imgFileName);
  const imgW = 116; // Centered 116 mm x 65.25 mm so 2 figures + closing box fit cleanly
  const imgH = (imgW * 9) / 16;
  const imgX = MARGIN_L + (CONTENT_W - imgW) / 2;

  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  const titleOnlyLines = doc.splitTextToSize(cleanText(figTitle), CONTENT_W);
  const noteLines = doc.splitTextToSize(cleanText(statusNote), CONTENT_W);
  const descLines = doc.splitTextToSize(cleanText(descriptionText), CONTENT_W);
  const totalNeeded =
    imgH + 5 + titleOnlyLines.length * 4.5 + noteLines.length * 4.2 + descLines.length * 4.8 + 7;

  ensureSpace(totalNeeded);

  if (fs.existsSync(imgPath)) {
    const imgData = fs.readFileSync(imgPath);
    const base64Img = 'data:image/jpeg;base64,' + imgData.toString('base64');
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.rect(imgX - 0.5, y - 0.5, imgW + 1, imgH + 1);
    doc.addImage(base64Img, 'JPEG', imgX, y, imgW, imgH);
  }
  y += imgH + 4.5;

  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  for (const tl of titleOnlyLines) {
    doc.text(tl, PAGE_W / 2, y, { align: 'center' });
    y += 4.5;
  }

  doc.setFont('times', 'italic');
  doc.setFontSize(9.2);
  doc.setTextColor(100, 116, 139);
  for (const nl of noteLines) {
    doc.text(nl, PAGE_W / 2, y, { align: 'center' });
    y += 4.2;
  }
  y += 1.2;

  writeParagraph(descriptionText, {
    fontSize: 10.2,
    lineHeight: 4.8,
    afterSpace: 5.5,
    align: 'justify',
  });
}

// ============================================================================
// 1. HALAMAN SAMPUL (COVER PAGE)
// ============================================================================
y = 34;
doc.setFont('times', 'bold');
doc.setFontSize(16);
doc.setTextColor(15, 23, 42);
doc.text('LAPORAN PRAKTEK KERJA NYATA (PKN)', PAGE_W / 2, y, { align: 'center' });

y += 9;
doc.setDrawColor(16, 185, 129);
doc.setLineWidth(0.9);
doc.line(MARGIN_L + 25, y, PAGE_W - MARGIN_R - 25, y);

y += 12;
doc.setFont('times', 'bold');
doc.setFontSize(13);
const coverSub = doc.splitTextToSize(
  'PELAKSANAAN KEGIATAN PENGEMBANGAN SISTEM, PENGOLAHAN DATA, PENGUJIAN APLIKASI, DAN PEMELIHARAAN PERANGKAT LUNAK PADA PT UNIMASOFT',
  CONTENT_W - 10
);
for (const line of coverSub) {
  doc.text(line, PAGE_W / 2, y, { align: 'center' });
  y += 6.5;
}

y += 6;
doc.setFont('times', 'italic');
doc.setFontSize(11);
doc.setTextColor(71, 85, 105);
doc.text('Disusun sebagai bagian dari Laporan Akademik Praktek Kerja Nyata (BAB I dan BAB II)', PAGE_W / 2, y, { align: 'center' });
y += 5.5;
doc.text('Periode Pelaksanaan: 1 Mei 2026 - 31 Mei 2026', PAGE_W / 2, y, { align: 'center' });

y += 18;
doc.setFillColor(248, 250, 252);
doc.setDrawColor(203, 213, 225);
doc.setLineWidth(0.4);
doc.rect(MARGIN_L + 6, y, CONTENT_W - 12, 84, 'FD');

let cy = y + 9;
doc.setFont('times', 'bold');
doc.setFontSize(11);
doc.setTextColor(15, 23, 42);
doc.text('DISUSUN OLEH KELOMPOK PESERTA PKN:', PAGE_W / 2, cy, { align: 'center' });

cy += 9;
doc.setFont('times', 'normal');
doc.setFontSize(11);
doc.text('1. Khairy Zhafran H Kastella   (NIM. 202210370311439)', MARGIN_L + 20, cy);
cy += 7;
doc.text('2. Mahrus Mahbubi              (NIM. 202210370311411)', MARGIN_L + 20, cy);
cy += 7;
doc.text('3. Deysen                      (NIM. 202210370311457)', MARGIN_L + 20, cy);

cy += 12;
doc.setDrawColor(226, 232, 240);
doc.line(MARGIN_L + 16, cy, PAGE_W - MARGIN_R - 16, cy);
cy += 9;

doc.setFont('times', 'bold');
doc.text('Instansi Mitra PKN :', MARGIN_L + 20, cy);
doc.setFont('times', 'normal');
doc.text('PT UNIMASOFT', MARGIN_L + 68, cy);

cy += 7;
doc.setFont('times', 'bold');
doc.text('Pendamping Lapangan :', MARGIN_L + 20, cy);
doc.setFont('times', 'normal');
doc.text('Zaman Sari', MARGIN_L + 68, cy);

cy += 7;
doc.setFont('times', 'bold');
doc.text('Dosen Pembimbing :', MARGIN_L + 20, cy);
doc.setFont('times', 'normal');
doc.text('Ir. Denar Regata Akbi, S.Kom., M.Kom.', MARGIN_L + 68, cy);

cy += 6;
doc.setFontSize(9.5);
doc.setTextColor(100, 116, 139);
doc.text('NIP. 10816120591', MARGIN_L + 68, cy);

y = 236;
doc.setFont('times', 'bold');
doc.setFontSize(13);
doc.setTextColor(15, 23, 42);
doc.text('PROGRAM STUDI S-1 INFORMATIKA', PAGE_W / 2, y, { align: 'center' });
y += 6.5;
doc.text('FAKULTAS TEKNIK', PAGE_W / 2, y, { align: 'center' });
y += 6.5;
doc.text('UNIVERSITAS MUHAMMADIYAH MALANG', PAGE_W / 2, y, { align: 'center' });
y += 7;
doc.setFontSize(12);
doc.text('2026', PAGE_W / 2, y, { align: 'center' });

// ============================================================================
// 2. HALAMAN IDENTITAS DOKUMEN & DAFTAR ISI
// ============================================================================
newPage();
tocPageNumber = doc.getCurrentPageInfo().pageNumber;

writeSectionHeading('INFORMASI SUMBER DOKUMEN DAN STRUKTUR LAPORAN', false);
writeParagraph(
  'Dokumen ini menyajikan uraian lengkap BAB I (Pendahuluan) dan BAB II (Pelaksanaan Praktek Kerja Nyata) yang disusun berdasarkan sumber utama Laporan Harian Praktek Kerja Nyata (PKN) atas nama kelompok mahasiswa Program Studi S-1 Informatika Universitas Muhammadiyah Malang dengan kode berkas Laporan-PKN-1791350190.pdf. Seluruh kronologi aktivitas harian dari tanggal 1 Mei 2026 hingga 31 Mei 2026, identitas instansi mitra (PT UNIMASOFT), nama Pendamping Lapangan, nama Dosen Pembimbing PKN, serta perangkat lunak persiapan lingkungan kerja (Flyenv) mengacu langsung pada dokumen sumber tersebut dan terverifikasi pada portal SIMPKN Informatika UMM (https://simpkn-informatika.umm.ac.id/check/pkn?id=rd4emwn38k).'
);

writeCalloutBox(
  'Prinsip Objektivitas Akademik Dokumen',
  'Informasi yang tidak tercantum di dalam PDF sumber (seperti alamat lengkap kantor PT UNIMASOFT, nomor kontak Pendamping Lapangan, profil sejarah perusahaan, nama bahasa pemrograman/framework spesifik, serta nama DBMS) tidak dikarang dan ditandai secara jelas sebagai informasi yang perlu dilengkapi. Karena seluruh kolom Lampiran Gambar pada PDF sumber bernilai "-" (kosong), dokumentasi visual pada Subbab 2.6 menggunakan ilustrasi relevan yang diberi keterangan tegas sebagai ilustrasi, bukan bukti foto atau screenshot kegiatan asli.'
);

writeSectionHeading('DAFTAR ISI DOKUMEN', false);
tocStartY = y;

// ============================================================================
// 3. BAB I PENDAHULUAN
// ============================================================================
writeChapterTitle('BAB I', 'PENDAHULUAN');

writeSectionHeading('1.1 Latar Belakang');

writeParagraph(
  'Perkembangan teknologi informasi yang sangat pesat telah mendorong hampir seluruh sektor industri, layanan publik, dan perusahaan untuk mengadopsi sistem berbasis perangkat lunak dalam menunjang efektivitas operasionalnya. Di tengah kebutuhan digitalisasi tersebut, industri teknologi informasi menuntut ketersediaan sumber daya manusia yang tidak hanya memahami teori dasar komputasi, tetapi juga mampu mengimplementasikan pengetahuan tersebut secara nyata dalam sebuah proyek pengembangan sistem yang terstruktur. Oleh karena itu, perguruan tinggi memiliki tanggung jawab strategis untuk membekali mahasiswa dengan kombinasi penguasaan konsep ilmiah dan pengalaman praktis di lapangan kerja.'
);

writeParagraph(
  'Pada Program Studi S-1 Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang (UMM), mahasiswa memperoleh beragam kompetensi inti selama masa perkuliahan. Kompetensi tersebut mencakup dasar-dasar algoritma dan pemrograman, rekayasa perangkat lunak (software engineering), perancangan serta pengelolaan basis data (database), pengembangan antarmuka pengguna (user interface), hingga metode pengujian perangkat lunak (software testing), penelusuran kesalahan program (debugging), serta pemeliharaan sistem. Meskipun mahasiswa telah mengerjakan berbagai tugas pemrograman dan proyek praktikum di lingkungan kampus, karakteristik studi kasus akademik umumnya bersifat terkendali dan berbeda dengan dinamika proyek di dunia industri yang melibatkan kebutuhan nyata, pengawasan pimpinan, tenggat waktu berkala, serta tuntutan stabilitas sistem.'
);

writeParagraph(
  'Praktek Kerja Nyata (PKN) hadir sebagai mata kuliah wajib yang dirancang untuk menjembatani kesenjangan antara teori di bangku perkuliahan dan praktik kerja profesional di perusahaan. Melalui pelaksanaan PKN, mahasiswa mendapatkan kesempatan terjun langsung ke lingkungan kerja untuk mengamati alur kerja (workflow) perusahaan, beradaptasi dengan standar perangkat pengembangan yang digunakan di industri, berkoordinasi dengan pimpinan dan pendamping lapangan, serta berkontribusi langsung dalam tahapan pengembangan hingga pemeliharaan sistem informasi. Pengalaman empiris semacam ini sangat penting dalam membentuk etos kerja, ketelitian teknis, kemampuan komunikasi profesional, dan kesiapan mahasiswa sebelum memasuki dunia kerja setelah lulus.'
);

writeParagraph(
  'Dalam rangka memenuhi tuntutan akademik dan pengembangan kompetensi tersebut, mahasiswa Program Studi S-1 Informatika UMM melaksanakan kegiatan PKN di PT UNIMASOFT pada periode 1 Mei 2026 hingga 31 Mei 2026. Berdasarkan catatan laporan harian PKN yang terekam secara resmi, aktivitas yang dijalankan selama di PT UNIMASOFT memiliki keterkaitan yang sangat erat dengan keilmuan Informatika. Rangkaian kegiatan dimulai dari koordinasi awal proyek bersama Direktur PT UNIMASOFT, instalasi dan penyiapan lingkungan kerja menggunakan perangkat lunak Flyenv, pemahaman alur kerja proyek serta observasi bahasa aplikasi dan dokumentasi proyek berjalan, hingga pelaksanaan tugas teknis seperti penginputan dan pengolahan data, perbaikan isi dan struktur database, pembaruan fitur, improvisasi tampilan antarmuka pengguna (UI), pengujian dan debugging, serta observasi proses deployment dan maintenance sistem.'
);

writeParagraph(
  'Keseluruhan proses yang dialami mahasiswa di PT UNIMASOFT memperlihatkan penerapan langsung siklus hidup pengembangan perangkat lunak (Software Development Life Cycle) dalam skala industri. Dengan menyusun laporan PKN ini secara sistematis, diharapkan seluruh aktivitas, hasil pencapaian, perangkat yang digunakan, serta kendala dan solusi selama pelaksanaan magang dapat terdokumentasi dengan baik sebagai pertanggungjawaban akademik sekaligus referensi pembelajaran bagi mahasiswa Informatika di masa mendatang.'
);

writeSectionHeading('1.2 Rumusan Masalah');

writeParagraph(
  'Berdasarkan latar belakang pelaksanaan Praktek Kerja Nyata serta rangkaian aktivitas yang tercatat dalam dokumen laporan harian selama satu bulan di PT UNIMASOFT, maka rumusan masalah yang dibahas dalam laporan ini dapat dirinci sebagai berikut:'
);

writeListItem(
  '1.',
  '',
  'Bagaimana pelaksanaan Praktek Kerja Nyata (PKN) mahasiswa Program Studi S-1 Informatika Fakultas Teknik Universitas Muhammadiyah Malang di PT UNIMASOFT selama periode 1 Mei 2026 hingga 31 Mei 2026?'
);
writeListItem(
  '2.',
  '',
  'Bagaimana proses persiapan lingkungan kerja menggunakan perangkat lunak Flyenv serta pemahaman terhadap alur kerja (workflow) proyek, bahasa aplikasi, dan dokumentasi proyek yang berjalan di PT UNIMASOFT?'
);
writeListItem(
  '3.',
  '',
  'Bagaimana proses pengelolaan dan penginputan data, perbaikan isi serta struktur database, pembaruan fitur, dan improvisasi tampilan antarmuka pengguna (User Interface) pada sistem yang dikembangkan selama PKN?'
);
writeListItem(
  '4.',
  '',
  'Bagaimana mekanisme pengujian aplikasi (testing), identifikasi bug, dan penelusuran kesalahan program (debugging) untuk memastikan fungsionalitas sistem berjalan sesuai spesifikasi sebelum dan sesudah pembaruan?'
);
writeListItem(
  '5.',
  '',
  'Bagaimana proses evaluasi progres berkala, observasi deployment, pemeliharaan (maintenance) stabilitas sistem, serta tindak lanjut revisi berdasarkan umpan balik (feedback) Direktur PT UNIMASOFT?'
);
y += 2;

writeSectionHeading('1.3 Tujuan Praktek Kerja Nyata');

writeParagraph(
  'Pelaksanaan Praktek Kerja Nyata (PKN) di PT UNIMASOFT bertujuan untuk memberikan pengalaman belajar aplikatif kepada mahasiswa di lingkungan industri teknologi informasi. Secara spesifik, tujuan pelaksanaan PKN ini meliputi:'
);

writeListItem(
  '1.',
  'Meningkatkan Kemampuan Teknis di Bidang Informatika:',
  'Mengasah keterampilan praktis mahasiswa dalam menyiapkan lingkungan kerja lokal menggunakan Flyenv, mengolah data dan memperbaiki struktur database, memperbarui serta menyempurnakan fitur aplikasi, melakukan improvisasi antarmuka pengguna (UI), serta menjalankan proses testing dan debugging secara sistematis.'
);
writeListItem(
  '2.',
  'Memahami Lingkungan Kerja Profesional dan Alur Kerja Perusahaan:',
  'Membiasakan mahasiswa dengan budaya kerja industri perangkat lunak, termasuk tata cara koordinasi dan konsultasi bersama Direktur PT UNIMASOFT dan Pendamping Lapangan, pemahaman workflow proyek, pelaksanaan briefing kerja, serta penyampaian laporan progres secara periodik setiap minggu.'
);
writeListItem(
  '3.',
  'Memperoleh Pengalaman Langsung dalam Pengembangan dan Pemeliharaan Perangkat Lunak:',
  'Memberikan pemahaman menyeluruh mengenai tahapan pengerjaan proyek mulai dari studi dokumentasi sistem berjalan, implementasi perubahan sistem, penyusunan dokumentasi teknis, hingga observasi proses deployment dan maintenance agar aplikasi tetap stabil.'
);
writeListItem(
  '4.',
  'Melatih Sikap Profesional, Kemandirian, dan Pertanggungjawaban Akademik:',
  'Menumbuhkan kedisiplinan dalam mencatat aktivitas harian pada sistem SIMPKN Informatika UMM, mengelola revisi berdasarkan masukan pimpinan, serta menyusun laporan akhir PKN yang memenuhi kaidah ilmiah.'
);
y += 2;

writeSectionHeading('1.4 Manfaat Praktek Kerja Nyata');

writeParagraph(
  'Kegiatan Praktek Kerja Nyata yang dilaksanakan di PT UNIMASOFT diharapkan mampu memberikan nilai tambah dan manfaat nyata bagi mahasiswa peserta PKN, pihak perguruan tinggi, maupun instansi tempat pelaksanaan PKN.'
);

writeSubSectionHeading('1.4.1 Manfaat bagi Mahasiswa');
writeListItem(
  'a.',
  '',
  'Memperoleh pengalaman kerja nyata dalam memahami dinamika proyek perangkat lunak di perusahaan serta penerapan ilmu Informatika di luar ruang kelas.'
);
writeListItem(
  'b.',
  '',
  'Meningkatkan ketajaman analisis teknis dalam membaca dokumentasi proyek berjalan, mengelola struktur database, melacak bug atau error melalui debugging, serta menguji kestabilan aplikasi.'
);
writeListItem(
  'c.',
  '',
  'Melatih kemampuan komunikasi profesional saat memaparkan progres mingguan, menerima arahan (briefing), dan menindaklanjuti umpan balik (feedback) dari pimpinan proyek.'
);
writeListItem(
  'd.',
  '',
  'Memperluas kesiapan portofolio pengalaman kerja sebagai bekal memasuki dunia industri teknologi informasi setelah menyelesaikan studi.'
);

writeSubSectionHeading('1.4.2 Manfaat bagi Perguruan Tinggi (Universitas Muhammadiyah Malang)');
writeListItem(
  'a.',
  '',
  'Mempererat hubungan kemitraan dan jejaring kerja sama antara Program Studi S-1 Informatika Fakultas Teknik UMM dengan PT UNIMASOFT sebagai mitra industri.'
);
writeListItem(
  'b.',
  '',
  'Menjadi sarana umpan balik untuk mengevaluasi kesesuaian materi kurikulum akademik dengan kebutuhan keterampilan praktis di industri pengembangan aplikasi.'
);
writeListItem(
  'c.',
  '',
  'Menghasilkan dokumentasi akademik dan rekam jejak pelaksanaan magang mahasiswa yang tercatat secara terstruktur melalui sistem SIMPKN Informatika UMM.'
);

writeSubSectionHeading('1.4.3 Manfaat bagi Instansi Tempat PKN (PT UNIMASOFT)');
writeListItem(
  'a.',
  '',
  'Memperoleh dukungan tenaga mahasiswa magang dalam membantu pekerjaan teknis operasional, meliputi penginputan dan pengolahan data, pengecekan bug sederhana, pembaruan fitur, perbaikan struktur database, improvisasi UI, hingga pengujian ulang sistem.'
);
writeListItem(
  'b.',
  '',
  'Membantu penyusunan dokumentasi sistem dan laporan progres yang mendukung keteraturan arsip pengembangan proyek perusahaan.'
);
writeListItem(
  'c.',
  '',
  'Menjadi wadah kontribusi perusahaan dalam membina serta menjaring potensi talenta muda di bidang Informatika yang memahami workflow internal perusahaan.'
);
y += 2;

writeSectionHeading('1.5 Waktu dan Tempat Pelaksanaan');

writeParagraph(
  'Berdasarkan dokumen sumber Laporan Harian Praktek Kerja Nyata (Laporan-PKN-1791350190.pdf), pelaksanaan PKN dilaksanakan oleh kelompok mahasiswa Program Studi S-1 Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang selama satu bulan penuh pada bulan Mei 2026. Rincian administratif waktu, tempat, pembimbingan, dan identitas mahasiswa peserta disajikan pada Tabel 1.1 dan Tabel 1.2 berikut.'
);

drawTable(
  'Tabel 1.1 Identitas Waktu, Tempat, dan Pembimbingan PKN',
  ['Komponen Administratif', 'Keterangan (Sesuai Sumber PDF)'],
  [
    ['Instansi Tempat PKN', 'PT UNIMASOFT'],
    ['Alamat Instansi', '[Informasi perlu dilengkapi - tidak tercantum pada PDF sumber]'],
    ['Periode Pelaksanaan', '1 Mei 2026 - 31 Mei 2026 (31 hari kegiatan harian)'],
    ['Program Studi', 'S-1 Informatika'],
    ['Fakultas', 'Fakultas Teknik'],
    ['Perguruan Tinggi', 'Universitas Muhammadiyah Malang (UMM)'],
    ['Pendamping Lapangan (PL)', 'Zaman Sari (Kontak PL perlu dilengkapi - kosong pada PDF)'],
    ['Dosen Pembimbing PKN', 'Ir. Denar Regata Akbi, S.Kom., M.Kom. (NIP. 10816120591)'],
    ['Tautan Verifikasi Sistem', 'https://simpkn-informatika.umm.ac.id/check/pkn?id=rd4emwn38k'],
  ],
  [55, 100]
);

drawTable(
  'Tabel 1.2 Daftar Mahasiswa Peserta PKN dalam Dokumen Logbook',
  ['No', 'Nama Mahasiswa', 'Nomor Induk Mahasiswa (NIM)', 'Program Studi'],
  [
    ['1', 'Khairy Zhafran H Kastella', '202210370311439', 'S-1 Informatika'],
    ['2', 'Mahrus Mahbubi', '202210370311411', 'S-1 Informatika'],
    ['3', 'Deysen', '202210370311457', 'S-1 Informatika'],
  ],
  [12, 63, 45, 35]
);

// ============================================================================
// 4. BAB II PELAKSANAAN PRAKTEK KERJA NYATA
// ============================================================================
writeChapterTitle('BAB II', 'PELAKSANAAN PRAKTEK KERJA NYATA');

writeSectionHeading('2.1 Gambaran Umum Tempat PKN');

writeParagraph(
  'PT UNIMASOFT merupakan instansi mitra tempat pelaksanaan Praktek Kerja Nyata (PKN) mahasiswa Program Studi S-1 Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang pada periode 1 Mei 2026 hingga 31 Mei 2026. Berdasarkan keseluruhan aktivitas yang tercatat di dalam dokumen laporan harian PKN, PT UNIMASOFT merupakan perusahaan yang bergerak pada bidang pengembangan dan pengelolaan proyek perangkat lunak serta aplikasi sistem informasi.'
);

writeParagraph(
  'Dalam tata kelola operasionalnya, proyek yang dikerjakan di PT UNIMASOFT berada di bawah koordinasi langsung Direktur PT UNIMASOFT, sementara pendampingan teknis harian mahasiswa di lapangan dilaksanakan oleh Pendamping Lapangan (PL) bernama Bapak Zaman Sari. Pola pengelolaan proyek di PT UNIMASOFT memperlihatkan penerapan manajemen kerja yang sistematis. Setiap proyek diawali dengan sesi koordinasi dan konsultasi awal bersama direktur, penyiapan lingkungan pengembangan yang terstandar menggunakan perangkat lunak Flyenv, serta pengenalan alur kerja (workflow) dan dokumentasi proyek yang sedang berjalan sebelum anggota tim mulai melakukan perubahan teknis.'
);

writeParagraph(
  'Lebih lanjut, ritme kerja di PT UNIMASOFT mengedepankan pemantauan berkala melalui sesi presentasi progres mingguan, mulai dari Minggu ke-1 hingga Minggu ke-4. Dalam siklus kerja tersebut, mahasiswa tidak hanya diarahkan untuk melakukan pengolahan data, perbaikan struktur database, pembaruan fitur, dan improvisasi tampilan antarmuka (UI), tetapi juga dilibatkan dalam proses penjaminan kualitas sistem berupa pengujian berkala, debugging program, revisi berbasis umpan balik pimpinan, hingga pengamatan proses deployment dan pemeliharaan (maintenance) agar sistem tetap stabil saat digunakan.'
);

writeCalloutBox(
  'Catatan Kelengkapan Profil Perusahaan (Informasi yang Perlu Dilengkapi)',
  'Dokumen sumber PDF (Laporan-PKN-1791350190.pdf) hanya memuat nama instansi (PT UNIMASOFT), nama Pendamping Lapangan (Zaman Sari), peran Direktur Unimasoft, serta rincian aktivitas proyek harian. Informasi profil perusahaan seperti alamat lengkap kantor, sejarah pendirian, visi dan misi, struktur organisasi lengkap, serta daftar produk atau layanan komersial perusahaan tidak tersedia dalam dokumen PDF dan perlu dilengkapi oleh mahasiswa melalui konfirmasi resmi kepada pihak PT UNIMASOFT.'
);

writeSectionHeading('2.2 Pelaksanaan Kegiatan PKN');

writeParagraph(
  'Selama satu bulan masa pelaksanaan PKN dari tanggal 1 Mei 2026 sampai dengan 31 Mei 2026, seluruh kegiatan mahasiswa tercatat setiap hari secara berurutan pada laporan harian sistem SIMPKN Informatika UMM. Untuk memberikan gambaran yang komprehensif mengenai alur teknis dan manajerial pekerjaan, uraian kegiatan harian tersebut dikelompokkan ke dalam enam tahapan utama dengan tetap menjaga kesinambungan kronologis dari hari pertama hingga hari terakhir PKN.'
);

writeSubSectionHeading('2.2.1 Tahap Persiapan dan Pengenalan Lingkungan Kerja (1 - 2 Mei 2026)');

writeParagraph(
  'Rangkaian PKN diawali pada tanggal 1 Mei 2026 melalui kegiatan koordinasi dan konsultasi bersama Direktur PT UNIMASOFT terkait tahapan awal proyek yang akan dikerjakan. Pada pertemuan pembuka ini, mahasiswa memperoleh penjelasan mengenai gambaran umum proyek, ruang lingkup tanggung jawab selama masa magang, serta pola komunikasi dan pelaporan progres yang diharapkan oleh pihak perusahaan. Koordinasi awal ini sangat penting untuk menyamakan persepsi antara tim mahasiswa dan pimpinan perusahaan agar langkah kerja berikutnya berjalan terarah.'
);

writeParagraph(
  'Setelah arah pekerjaan disepakati, pada tanggal 2 Mei 2026 mahasiswa melaksanakan persiapan lingkungan pengembangan melalui instalasi perangkat lunak Flyenv dan setup lingkungan kerja. Pada tahap ini, mahasiswa memasang serta mengonfigurasi Flyenv di perangkat kerja masing-masing guna menyiapkan layanan lokal yang dibutuhkan agar proyek aplikasi dapat dijalankan dengan stabil. Penyiapan lingkungan kerja yang seragam di awal masa magang membantu mencegah kendala ketidaksesuaian konfigurasi ketika memasuki tahap pengembangan dan pengujian.'
);

writeSubSectionHeading('2.2.2 Tahap Pembelajaran Workflow dan Teknologi (3 - 5 Mei 2026)');

writeParagraph(
  'Memasuki hari ketiga pada tanggal 3 Mei 2026, mahasiswa mulai mempelajari workflow project perusahaan. Kegiatan ini berfokus pada pemahaman bagaimana alur pengerjaan proyek di PT UNIMASOFT disusun, mulai dari tahapan analisis kebutuhan, pengelolaan berkas proyek, hingga prosedur evaluasi berkala. Pemahaman terhadap workflow membuat mahasiswa mampu menyesuaikan diri dengan ritme kerja tim profesional.'
);

writeParagraph(
  'Pada tanggal 4 Mei 2026, kegiatan dilanjutkan dengan mengobservasi bahasa aplikasi yang digunakan dalam proyek. Mahasiswa menelaah struktur kode sumber, konvensi penulisan program, serta pembagian modul pada sistem untuk memahami bagaimana aplikasi dibangun. Selanjutnya, pada tanggal 5 Mei 2026, mahasiswa mempelajari dokumentasi proyek yang sedang berjalan. Telaah dokumentasi ini bertujuan memperoleh pemahaman utuh mengenai alur data, fungsi modul yang sudah tersedia, serta batasan sistem agar setiap pengembangan maupun perbaikan yang dilakukan tidak merusak komponen yang telah berfungsi.'
);

writeSubSectionHeading('2.2.3 Tahap Pengolahan Data dan Pengembangan Awal Sistem (6 - 9 Mei dan 11 - 13 Mei 2026)');

writeParagraph(
  'Setelah memahami alur kerja dan struktur proyek, pada tanggal 6 Mei 2026 mahasiswa mulai terlibat langsung dalam kegiatan operasional teknis berupa penginputan dan pengolahan data pada sistem. Aktivitas ini melatih ketelitian dalam memvalidasi kesesuaian format data yang dimasukkan ke dalam aplikasi. Sehari berikutnya, pada tanggal 7 Mei 2026, mahasiswa membantu melakukan pengecekan bug atau error sederhana yang muncul pada sistem untuk memastikan fungsi dasar aplikasi berjalan tanpa gangguan berarti.'
);

writeParagraph(
  'Kontribusi pengembangan mulai dilakukan pada tanggal 8 Mei 2026 melalui kegiatan update fitur sederhana pada aplikasi. Hasil rangkaian pekerjaan selama pekan pertama tersebut kemudian dipresentasikan dalam kegiatan menunjukan progres kepada Direktur PT UNIMASOFT pada tanggal 9 Mei 2026, guna memperoleh penilaian awal serta arahan lanjutan. Setelah menjalani sesi pengujian awal aplikasi pada 10 Mei 2026, pada tanggal 11 Mei 2026 mahasiswa melaksanakan kegiatan dokumentasi sistem untuk mencatat komponen, struktur, dan pembaruan yang telah diterapkan agar mudah ditelusuri kembali.'
);

writeParagraph(
  'Memasuki pertengahan minggu kedua, tepatnya tanggal 12 Mei 2026, mahasiswa mengerjakan perbaikan isi database dan penataan struktur data proyek dari sistem yang dibuat. Perbaikan ini dilakukan agar skema dan isi basis data lebih konsisten, terstruktur, dan mendukung kelancaran pemrosesan data pada fitur aplikasi. Selanjutnya, pada tanggal 13 Mei 2026, dilakukan improvisasi tampilan User Interface (UI) agar antarmuka sistem menjadi lebih baik, rapi, dan memberikan pengalaman penggunaan yang lebih nyaman.'
);

writeSubSectionHeading('2.2.4 Tahap Implementasi Fitur, Perubahan Sistem, dan Pemeliharaan (15, 18, 21, 22, dan 24 Mei 2026)');

writeParagraph(
  'Setelah melakukan evaluasi internal minggu kedua, pada tanggal 15 Mei 2026 mahasiswa melanjutkan progres pengembangan sistem sesuai dengan briefing dari Direktur PT UNIMASOFT. Briefing tersebut memberikan arahan spesifik mengenai bagian sistem yang perlu diperbaiki atau dikembangkan lebih lanjut. Setelah dilakukan proses debugging pada 17 Mei 2026, mahasiswa menindaklanjutinya pada tanggal 18 Mei 2026 dengan mengimplementasikan perubahan kecil pada sistem yang diperbarui agar kesalahan yang ditemukan dapat teratasi dan selaras dengan kebutuhan sistem.'
);

writeParagraph(
  'Memasuki minggu ketiga dan keempat, cakupan pembelajaran mahasiswa meluas ke fase operasional sistem. Pada tanggal 21 Mei 2026, mahasiswa melaksanakan observasi proses deployment untuk mempelajari bagaimana aplikasi dipersiapkan dan dipublikasikan ke lingkungan server atau produksi. Pada tanggal 22 Mei 2026, mahasiswa turut membantu kegiatan maintenance sistem agar aplikasi tetap stabil saat dijalankan. Menjelang pengujian akhir, pada tanggal 24 Mei 2026 mahasiswa melaksanakan penyempurnaan fitur agar aplikasi bekerja lebih optimal, baik dari sisi fungsi maupun keandalan sistem.'
);

writeSubSectionHeading('2.2.5 Tahap Pengujian dan Debugging Sistem (10, 17, 19, 25, dan 26 Mei 2026)');

writeParagraph(
  'Aspek pengujian kualitas perangkat lunak dilakukan secara berulang sepanjang pelaksanaan PKN. Pada tanggal 10 Mei 2026, setelah pembaruan fitur sederhana pada minggu pertama, mahasiswa melakukan testing aplikasi yang dibuat untuk memverifikasi apakah seluruh alur fitur berjalan sesuai harapan. Pada tanggal 17 Mei 2026, ketika melanjutkan progres pasca-briefing direktur, mahasiswa melaksanakan debugging pada program untuk menelusuri bagian kode yang mengalami ketidaksesuaian logika maupun kesalahan eksekusi.'
);

writeParagraph(
  'Setelah implementasi perubahan kecil selesai diterapkan, pada tanggal 19 Mei 2026 dilakukan uji ulang sistem guna memastikan aplikasi kembali berjalan dengan baik tanpa menimbulkan regresi pada fitur lainnya. Memasuki akhir fase pengembangan pada tanggal 25 Mei 2026, mahasiswa melaksanakan pengujian final secara menyeluruh terhadap seluruh sistem yang telah disempurnakan. Berdasarkan hasil pengujian final dan tinjauan pimpinan, pada tanggal 26 Mei 2026 mahasiswa melaksanakan revisi berdasarkan feedback dari Direktur PT UNIMASOFT untuk menyempurnakan hasil akhir pekerjaan.'
);

writeSubSectionHeading('2.2.6 Tahap Evaluasi Berkala, Penyusunan Laporan, dan Penyelesaian PKN (14, 16, 20, 23, dan 27 - 31 Mei 2026)');

writeParagraph(
  'Pengendalian mutu dan akuntabilitas kerja di PT UNIMASOFT diwujudkan melalui evaluasi mingguan serta penyusunan laporan secara bertahap. Pada tanggal 14 Mei 2026, mahasiswa melakukan evaluasi progres minggu ke-2 untuk meninjau capaian dan kendala yang dihadapi, lalu menunjukan progres minggu ke-2 tersebut kepada Direktur PT UNIMASOFT pada tanggal 16 Mei 2026. Pada tanggal 20 Mei 2026, mahasiswa menyusun laporan progres tertulis sebagai dokumentasi perkembangan proyek, yang kemudian dilanjutkan dengan pemaparan progres Minggu ke-3 kepada Direktur pada tanggal 23 Mei 2026.'
);

writeParagraph(
  'Pada pekan terakhir masa PKN, kegiatan difokuskan pada finalisasi laporan dan evaluasi menyeluruh. Tanggal 27 Mei 2026 diisi dengan penyusunan laporan akhir, diikuti pada tanggal 28 Mei 2026 dengan kegiatan evaluasi seluruh pekerjaan selama magang untuk memastikan tidak ada tugas yang tertinggal. Pada tanggal 29 Mei 2026, mahasiswa menyelesaikan laporan akhir magang secara tuntas. Pemaparan progres terakhir (Minggu ke-4) kepada Direktur PT UNIMASOFT dilaksanakan pada tanggal 30 Mei 2026. Akhirnya, pada tanggal 31 Mei 2026, mahasiswa berpamitan secara resmi dengan Direktur PT UNIMASOFT sekaligus menandai berakhirnya seluruh rangkaian kegiatan PKN.'
);

drawTable(
  'Tabel 2.1 Rekapitulasi Kronologis Pelaksanaan Kegiatan Harian PKN (1 - 31 Mei 2026)',
  ['No', 'Tanggal', 'Kegiatan Tercatat pada PDF Sumber', 'Kelompok Tahapan'],
  [
    ['1', '1 Mei 2026', 'Koordinasi dan konsultasi terkait tahapan awal projek yang akan di kerjakan bersama direktur Unimasoft', 'Persiapan & Pengenalan'],
    ['2', '2 Mei 2026', 'Instalasi Software Flyenv dan setup lingkungan kerja', 'Persiapan & Pengenalan'],
    ['3', '3 Mei 2026', 'Mempelajari workflow project perusahaan', 'Pembelajaran Workflow'],
    ['4', '4 Mei 2026', 'Mengobservasi bahasa aplikasi yang digunakan', 'Pembelajaran Workflow'],
    ['5', '5 Mei 2026', 'Belajar dokumentasi project yang sedang berjalan', 'Pembelajaran Workflow'],
    ['6', '6 Mei 2026', 'Menginput dan mengolah data', 'Pengolahan Data & Dev'],
    ['7', '7 Mei 2026', 'Membantu pengecekan bug/error sederhana', 'Pengolahan Data & Dev'],
    ['8', '8 Mei 2026', 'Update Fitur sederhana', 'Pengolahan Data & Dev'],
    ['9', '9 Mei 2026', 'Menunjukan progres kepada direktur Unimasoft', 'Pengolahan Data & Dev'],
    ['10', '10 Mei 2026', 'Testing aplikasi yang dibuat', 'Pengujian & Debugging'],
    ['11', '11 Mei 2026', 'Dokumentasi sistem', 'Pengolahan Data & Dev'],
    ['12', '12 Mei 2026', 'Memperbaiki isi database dan struktur data project dari sistem yang dibuat', 'Pengolahan Data & Dev'],
    ['13', '13 Mei 2026', 'Improvisasi Tampilan UI agar lebih baik', 'Pengolahan Data & Dev'],
    ['14', '14 Mei 2026', 'Evaluasi progres minggu ke-2', 'Evaluasi & Laporan'],
    ['15', '15 Mei 2026', 'Melanjutkan progres sesuai dengan briefing dari direktur', 'Implementasi & Pemeliharaan'],
    ['16', '16 Mei 2026', 'Menunjukan progres kepada direktur Unimasoft minggu ke-2', 'Evaluasi & Laporan'],
    ['17', '17 Mei 2026', 'Melakukan debugging pada program', 'Pengujian & Debugging'],
    ['18', '18 Mei 2026', 'Implementasi perubahan kecil pada sistem yang diperbarui', 'Implementasi & Pemeliharaan'],
    ['19', '19 Mei 2026', 'Uji ulang sistem agar berjalan dengan baik', 'Pengujian & Debugging'],
    ['20', '20 Mei 2026', 'Membuat laporan progres', 'Evaluasi & Laporan'],
    ['21', '21 Mei 2026', 'Observasi proses deployment', 'Implementasi & Pemeliharaan'],
    ['22', '22 Mei 2026', 'Membantu maintenance sistem agar stabil', 'Implementasi & Pemeliharaan'],
    ['23', '23 Mei 2026', 'Menunjukan progres kepada direktur Unimasoft Minggu ke-3', 'Evaluasi & Laporan'],
    ['24', '24 Mei 2026', 'Penyempurnaan Fitur agar lebih optimal', 'Implementasi & Pemeliharaan'],
    ['25', '25 Mei 2026', 'Pengujian final', 'Pengujian & Debugging'],
    ['26', '26 Mei 2026', 'Revisi berdasarkan feedback dari direktur', 'Pengujian & Debugging'],
    ['27', '27 Mei 2026', 'Penyusunan laporan akhir', 'Evaluasi & Laporan'],
    ['28', '28 Mei 2026', 'Evaluasi seluruh pekerjaan selama magang', 'Evaluasi & Laporan'],
    ['29', '29 Mei 2026', 'Menyelesaikan laporan akhir magang', 'Evaluasi & Laporan'],
    ['30', '30 Mei 2026', 'Menunjukan progres kepada direktur Unimasoft Minggu ke-4', 'Evaluasi & Laporan'],
    ['31', '31 Mei 2026', 'Berpamitan dengan direktur Unimasoft dan mengakhiri PKN', 'Evaluasi & Laporan'],
  ],
  [10, 26, 77, 42]
);

writeSectionHeading('2.3 Tools dan Teknologi yang Digunakan');

writeParagraph(
  'Penggunaan perangkat lunak dan komponen teknologi selama pelaksanaan PKN di PT UNIMASOFT disesuaikan dengan kebutuhan proyek yang berjalan. Berdasarkan informasi yang tercatat secara eksplisit dalam dokumen laporan harian PDF, tanpa mengasumsikan bahasa pemrograman maupun framework yang tidak disebutkan, perangkat lunak dan elemen teknologi yang digunakan meliputi:'
);

writeListItem(
  '1.',
  'Flyenv (Lingkungan Pengembangan Lokal):',
  'Flyenv merupakan perangkat lunak yang secara khusus diinstal dan dikonfigurasi pada tanggal 2 Mei 2026 untuk menyiapkan lingkungan kerja pengembangan. Flyenv berfungsi sebagai pengelola environment lokal dan layanan pendukung server agar aplikasi proyek dapat dijalankan, diuji, dan dikembangkan secara konsisten pada komputer mahasiswa.'
);
writeListItem(
  '2.',
  'Bahasa Aplikasi Proyek:',
  'Pada tanggal 4 Mei 2026 tercatat aktivitas mengobservasi bahasa aplikasi yang digunakan pada sistem proyek PT UNIMASOFT. Dokumen PDF sumber tidak mencantumkan nama bahasa pemrograman atau framework spesifik sehingga informasi detail bahasa aplikasi dan framework perlu dilengkapi sesuai proyek aktual.'
);
writeListItem(
  '3.',
  'Sistem Basis Data (Database):',
  'Digunakan dalam aktivitas penginputan dan pengolahan data (6 Mei 2026) serta perbaikan isi database dan struktur data proyek (12 Mei 2026). Jenis sistem manajemen basis data (DBMS) spesifik tidak tercantum dalam dokumen PDF dan perlu dilengkapi.'
);
writeListItem(
  '4.',
  'Komponen Antarmuka Pengguna (User Interface / UI) serta Lingkungan Testing & Debugging:',
  'Dimanfaatkan untuk improvisasi tampilan UI agar lebih baik (13 Mei 2026), pengecekan bug sederhana (7 Mei), debugging program (17 Mei), serta pengujian awal, uji ulang, dan pengujian final aplikasi (10, 19, dan 25 Mei 2026).'
);
writeListItem(
  '5.',
  'Lingkungan Deployment, Maintenance, dan SIMPKN Informatika UMM:',
  'Meliputi lingkungan target yang diamati pada proses deployment (21 Mei) dan maintenance kestabilan sistem (22 Mei), serta sistem informasi SIMPKN Informatika UMM (simpkn-informatika.umm.ac.id) sebagai platform resmi pencatatan logbook harian dan validasi digital.'
);
y += 2;

drawTable(
  'Tabel 2.2 Ringkasan Tools dan Komponen Teknologi yang Tercatat',
  ['No', 'Tools / Komponen', 'Peran dalam Kegiatan PKN', 'Status Informasi di PDF'],
  [
    ['1', 'Flyenv', 'Instalasi dan setup lingkungan kerja pengembangan lokal (2 Mei 2026)', 'Tercatat eksplisit'],
    ['2', 'Bahasa Aplikasi Proyek', 'Diobservasi pada tahap pengenalan kode dan arsitektur (4 Mei 2026)', 'Nama bahasa/framework perlu dilengkapi'],
    ['3', 'Sistem Basis Data (Database)', 'Penginputan, pengolahan data, serta perbaikan isi & struktur data (6 & 12 Mei)', 'Jenis DBMS spesifik perlu dilengkapi'],
    ['4', 'Alat UI, Testing & Debugging', 'Improvisasi UI, pengecekan error, debugging program, uji sistem', 'Nama IDE/tools uji perlu dilengkapi'],
    ['5', 'Lingkungan Deployment & SIMPKN UMM', 'Observasi deployment, maintenance sistem, & pencatatan logbook', 'Infrastruktur server perlu dilengkapi; SIMPKN tercatat'],
  ],
  [10, 38, 64, 43]
);

writeSectionHeading('2.4 Hasil Pelaksanaan PKN');

writeParagraph(
  'Seluruh rangkaian kegiatan harian selama periode 1 - 31 Mei 2026 di PT UNIMASOFT menghasilkan sejumlah capaian teknis dan manajerial yang sejalan dengan tujuan Praktek Kerja Nyata. Hasil utama yang dicapai berdasarkan logbook kegiatan adalah sebagai berikut:'
);

writeListItem(
  '1.',
  'Kesiapan Lingkungan Kerja dan Pemahaman Workflow Proyek:',
  'Mahasiswa berhasil melakukan instalasi dan konfigurasi lingkungan kerja dengan Flyenv, memahami alur kerja (workflow) proyek perusahaan, mengenali bahasa aplikasi yang diterapkan, serta mempelajari dokumentasi proyek yang sedang berjalan sebagai bekal pengerjaan tugas teknis.'
);
writeListItem(
  '2.',
  'Pengolahan Data dan Perbaikan Struktur Database:',
  'Terlaksananya proses penginputan dan pengolahan data proyek serta perbaikan isi database dan struktur data agar skema penyimpanan data lebih teratur, valid, dan mendukung operasional sistem.'
);
writeListItem(
  '3.',
  'Pembaruan Fitur, Penyempurnaan Fitur, dan Improvisasi Tampilan UI:',
  'Terselesaikannya pembaruan fitur sederhana (8 Mei), implementasi perubahan kecil pada sistem (18 Mei), penyempurnaan fitur agar lebih optimal (24 Mei), serta improvisasi tampilan User Interface (13 Mei) untuk meningkatkan kualitas visual dan kemudahan interaksi pengguna.'
);
writeListItem(
  '4.',
  'Pengecekan Bug, Debugging, Pengujian Aplikasi, dan Revisi:',
  'Teridentifikasinya bug/error sederhana dan kesalahan program melalui aktivitas pengecekan serta debugging, yang diikuti oleh testing awal, uji ulang sistem, pengujian final (25 Mei), dan penyelesaian revisi berdasarkan feedback langsung dari Direktur PT UNIMASOFT (26 Mei).'
);
writeListItem(
  '5.',
  'Dokumentasi Sistem, Laporan Progres, serta Pengalaman Deployment & Maintenance:',
  'Tersusunnya dokumentasi sistem (11 Mei), laporan progres berkala (Minggu ke-1 hingga Minggu ke-4), laporan akhir magang, serta diperolehnya wawasan praktis terkait proses deployment dan bantuan maintenance dalam menjaga stabilitas sistem.'
);
y += 2;

writeCalloutBox(
  'Catatan Kelengkapan Hasil Proyek',
  'Nama aplikasi spesifik yang dikerjakan di PT UNIMASOFT serta rincian metrik kuantitatif hasil pekerjaan (misalnya jumlah tabel database yang diperbaiki, daftar modul fitur spesifik, atau jumlah kasus uji) tidak tercantum pada PDF laporan harian sehingga perlu dilengkapi apabila akan diuraikan lebih rinci pada bab analisis proyek.'
);

writeSectionHeading('2.5 Kendala dan Solusi');

writeParagraph(
  'Dalam penyusunan laporan akademik yang objektif, pembahasan mengenai kendala dan solusi dibedakan secara tegas antara fakta yang tercatat langsung di dalam dokumen sumber PDF dan analisis kendala relevan beserta solusi yang dapat diterapkan.'
);

writeSubSectionHeading('2.5.1 Catatan Faktual dari Dokumen Sumber');
writeParagraph(
  'Pada dokumen PDF Laporan-PKN-1791350190.pdf tidak tersedia kolom khusus yang menuliskan daftar kendala atau hambatan kerja secara eksplisit. Meskipun demikian, dinamika kebutuhan perbaikan teknis tersirat melalui beberapa catatan aktivitas harian, yaitu perlunya bantuan pengecekan bug/error sederhana (7 Mei), perbaikan isi database dan struktur data proyek (12 Mei), kegiatan debugging pada program (17 Mei), serta pelaksanaan revisi berdasarkan feedback Direktur PT UNIMASOFT (26 Mei). Dari sisi administratif dokumentasi, seluruh 31 entri pada kolom Lampiran Gambar masih bertanda "-" dan kolom kontak Pembimbing Lapangan belum terisi.'
);

writeSubSectionHeading('2.5.2 Analisis Kendala Relevan dan Solusi yang Diterapkan/Direkomendasikan');
writeParagraph(
  'Berdasarkan pola aktivitas teknis yang dijalankan selama satu bulan di PT UNIMASOFT, berikut adalah analisis kendala yang relevan dengan kegiatan PKN beserta solusi yang diterapkan maupun direkomendasikan:'
);

drawTable(
  'Tabel 2.3 Matriks Analisis Kendala Relevan dan Solusi',
  ['No', 'Kendala yang Relevan dengan Aktivitas', 'Solusi yang Diterapkan / Direkomendasikan'],
  [
    ['1', 'Penyesuaian awal terhadap setup lingkungan pengembangan (Flyenv) serta pemahaman workflow dan bahasa aplikasi pada proyek yang sudah berjalan.', 'Melakukan konsultasi awal bersama Direktur PT UNIMASOFT, menuntaskan instalasi Flyenv sejak hari kedua, dan mempelajari dokumentasi proyek berjalan sebelum melakukan perubahan kode.'],
    ['2', 'Potensi ketidaksesuaian isi data, struktur database, maupun munculnya bug/error setelah penambahan data dan pembaruan fitur sederhana.', 'Melakukan perbaikan isi database dan struktur data secara terfokus (12 Mei), menjalankan debugging program (17 Mei), serta melakukan uji ulang sistem (19 Mei) setiap kali terdapat pembaruan.'],
    ['3', 'Kemungkinan perbedaan antara hasil implementasi fitur atau tampilan UI dengan ekspektasi fungsional pimpinan perusahaan.', 'Menyampaikan progres secara berkala setiap minggu (Minggu 1 - 4) dan mengikuti briefing Direktur, sehingga setiap feedback dapat segera ditindaklanjuti pada tahap revisi (26 Mei).'],
    ['4', 'Belum terlampirnya bukti dokumentasi gambar pada tabel laporan harian SIMPKN (kolom Lampiran Gambar seluruhnya bertanda "-") dan kosongnya kontak PL.', 'Direkomendasikan agar mahasiswa membiasakan pengarsipan tangkapan layar (screenshot) setup Flyenv, struktur data, UI, dan foto kegiatan secara rutin setiap hari, serta melengkapi kontak Pembimbing Lapangan.'],
  ],
  [10, 68, 77]
);

writeSectionHeading('2.6 Dokumentasi Kegiatan PKN');

writeParagraph(
  'Berdasarkan pemeriksaan menyeluruh terhadap dokumen sumber Laporan-PKN-1791350190.pdf, seluruh kolom Lampiran Gambar pada 31 kegiatan harian bertanda "-", sehingga tidak tersedia foto dokumentasi lapangan maupun screenshot asli sistem di dalam dokumen PDF tersebut. Oleh karena itu, untuk melengkapi representasi visual pada setiap tahapan kegiatan yang telah dibahas, disajikan enam gambar ilustrasi visual yang relevan (Gambar 2.1 hingga Gambar 2.6). Setiap gambar di bawah ini secara tegas diberi keterangan sebagai ilustrasi visual, bukan bukti dokumentasi kegiatan asli di PT UNIMASOFT.'
);

drawFigure(
  'gambar_2_1_koordinasi_awal_1794550930898.jpg',
  'Gambar 2.1 Koordinasi Awal dengan Pihak PT UNIMASOFT.',
  '(Keterangan: Gambar ini merupakan ilustrasi visual yang relevan, bukan bukti dokumentasi foto kegiatan asli).',
  'Ilustrasi di atas menggambarkan kegiatan koordinasi dan konsultasi tahapan awal proyek bersama Direktur PT UNIMASOFT pada tanggal 1 Mei 2026 guna menyepakati ruang lingkup pekerjaan dan target selama pelaksanaan PKN.'
);

drawFigure(
  'gambar_2_2_instalasi_flyenv_1794550930444.jpg',
  'Gambar 2.2 Instalasi Software Flyenv dan Setup Lingkungan Kerja.',
  '(Keterangan: Gambar ini merupakan ilustrasi visual yang relevan, bukan bukti screenshot dokumentasi kegiatan asli).',
  'Ilustrasi di atas merepresentasikan proses instalasi perangkat lunak Flyenv dan konfigurasi layanan lingkungan pengembangan lokal pada tanggal 2 Mei 2026 agar sistem proyek perusahaan dapat dijalankan secara konsisten.'
);

drawFigure(
  'gambar_2_3_workflow_project_1794550931125.jpg',
  'Gambar 2.3 Proses Pembelajaran Workflow Project dan Observasi Bahasa Aplikasi.',
  '(Keterangan: Gambar ini merupakan ilustrasi visual yang relevan, bukan bukti dokumentasi foto kegiatan asli).',
  'Ilustrasi di atas menggambarkan aktivitas pada tanggal 3 hingga 5 Mei 2026 saat mahasiswa mempelajari alur kerja (workflow) proyek perusahaan, mengobservasi bahasa aplikasi yang digunakan, serta menelaah dokumentasi proyek berjalan.'
);

drawFigure(
  'gambar_2_4_pengolahan_data_1794550931849.jpg',
  'Gambar 2.4 Proses Pengolahan Data, Perbaikan Struktur Database, dan Improvisasi UI.',
  '(Keterangan: Gambar ini merupakan ilustrasi visual yang relevan, bukan bukti screenshot dokumentasi kegiatan asli).',
  'Ilustrasi di atas mewakili kegiatan penginputan dan pengolahan data (6 Mei), pembaruan fitur sederhana (8 Mei), perbaikan isi serta struktur database proyek (12 Mei), dan improvisasi tampilan User Interface (13 Mei 2026).'
);

drawFigure(
  'gambar_2_5_pengujian_debugging_1794550932709.jpg',
  'Gambar 2.5 Proses Pengujian Aplikasi dan Debugging Program.',
  '(Keterangan: Gambar ini merupakan ilustrasi visual yang relevan, bukan bukti screenshot dokumentasi kegiatan asli).',
  'Ilustrasi di atas menggambarkan rangkaian aktivitas penjaminan mutu perangkat lunak yang meliputi pengecekan bug/error sederhana (7 Mei), testing aplikasi (10 Mei), debugging program (17 Mei), uji ulang sistem (19 Mei), serta pengujian final dan revisi pasca-feedback Direktur (25 - 26 Mei 2026).'
);

drawFigure(
  'gambar_2_6_deployment_evaluasi_1794550932567.jpg',
  'Gambar 2.6 Observasi Deployment, Maintenance Sistem, dan Evaluasi Akhir PKN.',
  '(Keterangan: Gambar ini merupakan ilustrasi visual yang relevan, bukan bukti dokumentasi foto kegiatan asli).',
  'Ilustrasi di atas menggambarkan tahapan observasi proses deployment dan bantuan maintenance untuk menjaga stabilitas sistem (21 - 22 Mei 2026), pemaparan progres mingguan (Minggu ke-1 s.d. ke-4), serta evaluasi dan penyelesaian laporan akhir hingga berakhirnya PKN pada tanggal 31 Mei 2026.'
);

writeCalloutBox(
  'Daftar Kelengkapan Akhir Sebelum Pengumpulan ke Program Studi',
  '1) Lengkapi alamat resmi, visi-misi, struktur organisasi, dan profil PT UNIMASOFT pada Subbab 1.5 dan 2.1.  2) Lengkapi nomor kontak Pendamping Lapangan (Zaman Sari).  3) Lengkapi nama aplikasi/proyek, bahasa pemrograman/framework, dan jenis DBMS spesifik pada Subbab 2.3 dan 2.4.  4) Ganti atau tambahkan foto kegiatan asli dan screenshot proyek apabila arsip pribadi tersedia.'
);

// Populate real page numbers in Daftar Isi (page 2)
doc.setPage(tocPageNumber);
let ty = tocStartY;
for (const entry of tocEntries) {
  doc.setFont('times', entry.isChapter ? 'bold' : 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(entry.isChapter ? 15 : 51, entry.isChapter ? 23 : 65, entry.isChapter ? 42 : 85);
  const label = `${entry.code}   ${entry.title}`;
  const xPos = MARGIN_L + (entry.isChapter ? 0 : 6);
  doc.text(cleanText(label), xPos, ty);
  doc.text(String(entry.page), PAGE_W - MARGIN_R, ty, { align: 'right' });

  // Subtle dotted leader
  const lw = doc.getTextWidth(cleanText(label));
  const pw = doc.getTextWidth(String(entry.page));
  const dotStart = xPos + lw + 3;
  const dotEnd = PAGE_W - MARGIN_R - pw - 3;
  if (dotEnd > dotStart + 6) {
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.2);
    doc.setLineDashPattern([0.6, 1.4], 0);
    doc.line(dotStart, ty - 0.8, dotEnd, ty - 0.8);
    doc.setLineDashPattern([], 0);
  }

  ty += entry.isChapter ? 6.2 : 5.2;
}

// Add page numbers on all pages except cover (page 1)
const totalPages = doc.getNumberOfPages();
for (let p = 2; p <= totalPages; p++) {
  doc.setPage(p);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(MARGIN_L, PAGE_H - 17, PAGE_W - MARGIN_R, PAGE_H - 17);
  doc.setFont('times', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Halaman ${p - 1} dari ${totalPages - 1}`, PAGE_W - MARGIN_R, PAGE_H - 12, {
    align: 'right',
  });
  doc.text('Program Studi S-1 Informatika - Universitas Muhammadiyah Malang', MARGIN_L, PAGE_H - 12);
}

const pdfArrayBuffer = doc.output('arraybuffer');
fs.writeFileSync(OUTPUT_PDF, Buffer.from(pdfArrayBuffer));
console.log(`PDF generated successfully: ${OUTPUT_PDF} (${totalPages} pages)`);
