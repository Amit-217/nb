import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const LOGO_PATH = (() => {
  const backendLogo = path.join(__dirname, '..', '..', 'public', 'logo.png');
  const frontendLogo = path.join(__dirname, '..', '..', '..', 'NIIT_SOFT_FRONTEND', 'public', 'logo.png');
  if (fs.existsSync(backendLogo)) return backendLogo;
  if (fs.existsSync(frontendLogo)) return frontendLogo;
  return null;
})();

const BLUE = '#0C447C';

function fmtDate(d) {
  const date = new Date(d);
  const months = ['January','February','March','April','May','June',
                  'July','August','September','October','November','December'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function ndtMethodCode(subject) {
  const s = (subject || '').toLowerCase();
  if (s.includes('magnetic'))   return 'MT';
  if (s.includes('ultrasonic')) return 'UT';
  if (s.includes('radiograph')) return 'RT';
  if (s.includes('penetrant'))  return 'PT';
  if (s.includes('visual'))     return 'VT';
  if (s.includes('eddy'))       return 'ET';
  if (s.includes('flux'))       return 'MFL';
  return 'NDT';
}

/**
 * Generates a portrait NDT certificate PDF as a Buffer.
 * @param {{ student, test, submission }} params
 * @returns {Promise<Buffer>}
 */
export const generateCertificatePDF = ({ student, test, submission }) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'portrait', margin: 0 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const W = doc.page.width;   // 595.28
    const H = doc.page.height;  // 841.89

    // ── Double border ─────────────────────────────────────────────────────────
    const PAD = 18;
    const IPAD = PAD + 6;

    doc.rect(PAD, PAD, W - PAD * 2, H - PAD * 2)
      .lineWidth(3).strokeColor(BLUE).stroke();

    doc.rect(IPAD, IPAD, W - IPAD * 2, H - IPAD * 2)
      .lineWidth(0.7).strokeColor(BLUE).stroke();

    const cX = IPAD + 14;
    const cXR = W - IPAD - 14;
    const cW = cXR - cX;

    // ── Section 1: Logo (centered) ────────────────────────────────────────────
    const LOGO_S = 80;
    const HDR_Y = IPAD + 14;

    if (LOGO_PATH) {
      doc.image(LOGO_PATH, (W - LOGO_S) / 2, HDR_Y, { width: LOGO_S, height: LOGO_S });
    }

    let y = HDR_Y + LOGO_S + 16;

    // ── Section 2: Info Table ─────────────────────────────────────────────────
    const issuedAt = new Date(submission.submittedAt || Date.now());
    const expiryAt = new Date(issuedAt);
    expiryAt.setFullYear(expiryAt.getFullYear() + 5);  // 5 years validity

    let seq = '01';
    if (submission.submissionId) {
      const m = String(submission.submissionId).match(/(\d+)$/);
      if (m) seq = String(parseInt(m[1], 10)).padStart(2, '0');
    }
    const methodCode = ndtMethodCode(test.ndtMethod || test.questionPaper?.subject);
    const levelCode  = (test.ndtLevel || 'Level II').replace(/^Level\s+/i, '');
    const yy         = String(issuedAt.getFullYear()).slice(-2);
    const certNo     = `NIIT/${methodCode}-${levelCode}/${yy}/${seq}`;
    // e.g. NIIT/MT-II/26/01

    const infoRows = [
      ['Date Of Certification', fmtDate(issuedAt)],
      ['Date Of Expiration',    fmtDate(expiryAt)],
      ['Certificate No.',       certNo],
    ];

    const tblW = cW * 0.58;   // narrower, left-aligned
    const lblW = tblW * 0.42;
    const valW = tblW - lblW;
    const rowH = 20;

    // Outer border
    doc.rect(cX, y, tblW, rowH * infoRows.length).lineWidth(0.8).strokeColor(BLUE).stroke();

    infoRows.forEach(([lbl, val], i) => {
      const ry = y + i * rowH;
      if (i > 0) {
        doc.moveTo(cX, ry).lineTo(cX + tblW, ry).lineWidth(0.5).strokeColor(BLUE).stroke();
      }
      doc.moveTo(cX + lblW, ry).lineTo(cX + lblW, ry + rowH).lineWidth(0.5).strokeColor(BLUE).stroke();
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#333')
        .text(lbl, cX + 6, ry + 5, { width: lblW - 10 });
      doc.font('Helvetica').fontSize(9).fillColor('#333')
        .text(val, cX + lblW + 6, ry + 5, { width: valW - 10 });
    });

    y += rowH * infoRows.length + 16;

    // ── Section 3: Title Block ─────────────────────────────────────────────────
    doc.moveTo(cX, y).lineTo(cXR, y).lineWidth(1.5).strokeColor(BLUE).stroke();
    y += 8;
    doc.font('Helvetica-Bold').fontSize(12).fillColor(BLUE)
      .text('NATIONAL INDUSTRIAL INSPECTION AND TRAINING', 0, y, { width: W, align: 'center' });
    y += 17;
    doc.font('Helvetica-Bold').fontSize(14).fillColor(BLUE)
      .text('NDT CERTIFICATE', 0, y, { width: W, align: 'center' });
    y += 19;
    doc.moveTo(cX, y).lineTo(cXR, y).lineWidth(1.5).strokeColor(BLUE).stroke();
    y += 14;

    // ── Section 4: Body Paragraph ─────────────────────────────────────────────
    doc.font('Helvetica').fontSize(9.5).fillColor('#333')
      .text(
        'As per Written Practice NIIT/WP/01 Rev. 03, written in accordance with ASNT Recommended Practice ' +
        'SNT-TC-1A: 2024 Edition. The following individual has been examined, tested and evaluated in NDT ' +
        'methods / techniques indicated below and has been found qualified and is hereby certified to the ' +
        'level indicated.',
        cX, y, { width: cW, align: 'justify', lineGap: 2 }
      );

    y += 56;

    // ── Section 5: Name of Individual ─────────────────────────────────────────
    const studentName = 'MR. ' + student.fullName.toUpperCase();
    doc.font('Helvetica').fontSize(10).fillColor('#333').text('Name of Individual :', cX, y);

    const nameX = cX + 150;
    const nameW = cXR - nameX;
    doc.font('Helvetica-Bold').fontSize(11).fillColor(BLUE)
      .text(studentName, nameX, y - 1, { width: nameW });

    // Underline beneath name
    const nameLineW = Math.min(doc.widthOfString(studentName, { fontSize: 11 }), nameW);
    doc.moveTo(nameX, y + 14).lineTo(nameX + nameLineW, y + 14)
      .lineWidth(0.8).strokeColor('#333').stroke();

    y += 30;

    // ── Section 6: Is hereby text ─────────────────────────────────────────────
    doc.font('Helvetica').fontSize(9.5).fillColor('#333')
      .text('Is hereby certified to perform the following Nondestructive Testing Method(s)', cX, y, { width: cW });

    y += 20;

    // ── Section 7: NDT Methods Table ──────────────────────────────────────────
    const ndtColW = [cW * 0.35, cW * 0.20, cW * 0.25, cW * 0.20];
    const ndtHeaders = ['NDT Method', 'NDT Level', 'NDT Technique', 'Limitations (if any)'];
    const NDT_ROW_H = 26;
    const ndtMethod  = test.ndtMethod    || test.questionPaper?.subject || '-';
    const ndtLevel   = test.ndtLevel     || 'Level II';
    const ndtTech    = test.ndtTechnique || '-';
    const ndtLimits  = test.limitations  || '-';

    // Header row (blue fill)
    doc.rect(cX, y, cW, NDT_ROW_H).fillColor(BLUE).fill();
    let cx = cX;
    ndtHeaders.forEach((h, i) => {
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#fff')
        .text(h, cx + 4, y + 8, { width: ndtColW[i] - 8, align: 'center' });
      if (i > 0) {
        doc.moveTo(cx, y).lineTo(cx, y + NDT_ROW_H).lineWidth(0.5).strokeColor('#fff').stroke();
      }
      cx += ndtColW[i];
    });

    // Data row (bordered)
    const dataY = y + NDT_ROW_H;
    doc.rect(cX, dataY, cW, NDT_ROW_H).lineWidth(0.8).strokeColor(BLUE).stroke();
    cx = cX;
    [ndtMethod, ndtLevel, ndtTech, ndtLimits].forEach((val, i) => {
      doc.font('Helvetica').fontSize(9).fillColor('#333')
        .text(val, cx + 4, dataY + 8, { width: ndtColW[i] - 8, align: 'center' });
      if (i > 0) {
        doc.moveTo(cx, dataY).lineTo(cx, dataY + NDT_ROW_H).lineWidth(0.5).strokeColor(BLUE).stroke();
      }
      cx += ndtColW[i];
    });

    y = dataY + NDT_ROW_H + 16;

    // ── Section 8: ASNT Statement ─────────────────────────────────────────────
    doc.font('Helvetica').fontSize(9).fillColor('#333')
      .text(
        'This company written practice intends to meet or exceed the requirements of ASNT published ' +
        'document SNT-TC-1A: 2024 as it applied to NDT performed by this company.',
        cX, y, { width: cW, align: 'justify', lineGap: 2 }
      );

    y += 42;

    // ── Section 9: Certifying Authority Box (RIGHT-aligned, stacked signatures) ──
    const BOX_W = cW * 0.68;
    const BOX_X = cXR - BOX_W;   // right-aligned
    const BOX_H = 210;

    doc.rect(BOX_X, y, BOX_W, BOX_H).lineWidth(0.8).strokeColor('#333').stroke();

    let bY = y + 8;

    // ── Top section: Mr. B. R. Lohar ─────────────────────────────────────────
    doc.font('Helvetica').fontSize(8.5).fillColor('#333')
      .text('Certified on behalf of the Certifying Authority –', BOX_X + 8, bY, { width: BOX_W - 16 });
    bY += 12;
    doc.font('Helvetica').fontSize(8.5).fillColor('#333')
      .text('M/s National Industrial Inspection and Training', BOX_X + 8, bY, { width: BOX_W - 16 });
    bY += 14;

    doc.font('Helvetica').fontSize(8.5).fillColor('#333')
      .text('Sign.  :', BOX_X + 8, bY);
    bY += 32;   // space for handwritten signature

    doc.font('Helvetica-Bold').fontSize(9).fillColor('#333')
      .text('Name : ' + (test.signatoryName1 || 'Mr. B. R. Lohar'), BOX_X + 8, bY, { width: BOX_W - 16 });
    bY += 16;

    // ── Horizontal divider between the two signatories ────────────────────────
    doc.moveTo(BOX_X, bY).lineTo(BOX_X + BOX_W, bY)
      .lineWidth(0.8).strokeColor('#333').stroke();
    bY += 8;

    // ── Bottom section: Mr. Bajirao T. Kadam ─────────────────────────────────
    doc.font('Helvetica').fontSize(8.5).fillColor('#333')
      .text('M/s  National Industrial Inspection and Training', BOX_X + 8, bY, { width: BOX_W - 16 });
    bY += 12;

    doc.font('Helvetica').fontSize(8.5).fillColor('#333')
      .text('Designated Level III', BOX_X + 8, bY);
    bY += 14;

    doc.font('Helvetica').fontSize(8.5).fillColor('#333')
      .text('Sign.  :', BOX_X + 8, bY);
    bY += 32;   // space for handwritten signature

    // Name and ASNT details
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#333')
      .text('Name : Mr. Bajirao T. Kadam', BOX_X + 8, bY, { width: BOX_W - 16 });
    bY += 13;
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#333')
      .text('        (ASNT Level III)', BOX_X + 8, bY, { width: BOX_W - 16 });
    bY += 13;
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#333')
      .text('        Certificate No: 212306', BOX_X + 8, bY, { width: BOX_W - 16 });

    // ── Section 10: Footer ────────────────────────────────────────────────────
    const FTR_LINE_Y = H - IPAD - 26;
    doc.rect(IPAD, FTR_LINE_Y, W - IPAD * 2, 1.5).fillColor(BLUE).fill();
    doc.font('Helvetica').fontSize(8).fillColor('#555')
      .text(
        '3rd Floor, Plot No. P&T 12/B, Behind BREL Office, MIDC, Ambarnath — 421506',
        0, FTR_LINE_Y + 7, { width: W, align: 'center' }
      );

    doc.end();
  });
};
