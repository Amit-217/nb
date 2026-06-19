import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const LOGO_PATH = (() => {
  const backendLogo  = path.join(__dirname, '..', '..', 'public', 'logo.png');
  const frontendLogo = path.join(__dirname, '..', '..', '..', 'NIIT_SOFT_FRONTEND', 'public', 'logo.png');
  if (fs.existsSync(backendLogo))  return backendLogo;
  if (fs.existsSync(frontendLogo)) return frontendLogo;
  return null;
})();

const BLUE = '#0C447C';

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'long', year: 'numeric',
  });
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
    doc.on('data',  (c) => chunks.push(c));
    doc.on('end',   ()  => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const W = doc.page.width;   // 595.28
    const H = doc.page.height;  // 841.89

    // ── Double border ─────────────────────────────────────────────────────────
    const PAD  = 18;       // outer border inset from page edge
    const IPAD = PAD + 6;  // inner border inset

    doc.rect(PAD, PAD, W - PAD * 2, H - PAD * 2)
      .lineWidth(3).strokeColor(BLUE).stroke();

    doc.rect(IPAD, IPAD, W - IPAD * 2, H - IPAD * 2)
      .lineWidth(0.7).strokeColor(BLUE).stroke();

    // ── Content bounds ────────────────────────────────────────────────────────
    const cX  = IPAD + 10;          // content left x
    const cXR = W - IPAD - 10;      // content right x
    const cW  = cXR - cX;           // content width ≈ 527

    // ── Header: Logo (left) + Company info (center-right) ────────────────────
    const HDR_Y  = IPAD + 10;
    const LOGO_W = 70;
    const LOGO_H = 70;

    if (LOGO_PATH) {
      doc.image(LOGO_PATH, cX, HDR_Y, { width: LOGO_W, height: LOGO_H });
    }

    const txtX = cX + LOGO_W + 8;
    const txtW = cXR - txtX;

    doc.font('Helvetica-Bold').fontSize(12.5).fillColor(BLUE)
      .text('NATIONAL INDUSTRIAL INSPECTION AND TRAINING', txtX, HDR_Y + 4, {
        width: txtW, align: 'center',
      });
    doc.font('Helvetica').fontSize(8).fillColor('#444')
      .text('(AN ISO 9001:2015 CERTIFIED ORGANIZATION)', txtX, HDR_Y + 22, {
        width: txtW, align: 'center',
      });
    doc.font('Helvetica').fontSize(8).fillColor('#444')
      .text('THIRD PARTY INSPECTION  |  NDT SERVICES & NDT TRAINING  |  NDT CONSULTANCY', txtX, HDR_Y + 35, {
        width: txtW, align: 'center',
      });
    doc.font('Helvetica').fontSize(8).fillColor('#444')
      .text('3rd Floor, Plot No. P&T 12/B, Behind BREL Office, MIDC, Ambarnath — 421506', txtX, HDR_Y + 48, {
        width: txtW, align: 'center',
      });
    doc.font('Helvetica').fontSize(8).fillColor('#444')
      .text('Email: niitambarnath@gmail.com  |  Web: www.niitinspection.com', txtX, HDR_Y + 61, {
        width: txtW, align: 'center',
      });

    // ── Blue separator line ───────────────────────────────────────────────────
    const SEP_Y = HDR_Y + LOGO_H + 8;
    doc.rect(IPAD, SEP_Y, W - IPAD * 2, 2.5).fillColor(BLUE).fill();

    // ── Certificate info block ────────────────────────────────────────────────
    const issuedAt = new Date(submission.submittedAt || Date.now());
    const expiryAt = new Date(issuedAt);
    expiryAt.setFullYear(expiryAt.getFullYear() + 3);

    // Derive sequence number from submissionId trailing digits
    let seq = '001';
    if (submission.submissionId) {
      const m = String(submission.submissionId).match(/(\d+)$/);
      if (m) seq = String(parseInt(m[1], 10)).padStart(3, '0');
    }
    const certNo = `NIIT/CERT/NIIT/${issuedAt.getFullYear()}/${seq}`;

    const INFO_Y = SEP_Y + 14;
    const LBL_X  = cX;
    const VAL_X  = cX + 150;

    const infoRows = [
      ['Date of Certification :', fmtDate(issuedAt)],
      ['Date of Expiry :',        fmtDate(expiryAt)],
      ['Certificate No :',        certNo],
    ];
    infoRows.forEach(([lbl, val], i) => {
      const ry = INFO_Y + i * 17;
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#333').text(lbl, LBL_X, ry);
      doc.font('Helvetica').fontSize(9).fillColor('#333').text(val, VAL_X, ry);
    });

    // ── "NDT CERTIFICATE" title box ───────────────────────────────────────────
    const TITLE_Y = INFO_Y + 58;
    const TITLE_H = 28;
    doc.rect(IPAD, TITLE_Y, W - IPAD * 2, TITLE_H).fillColor(BLUE).fill();
    doc.font('Helvetica-Bold').fontSize(15).fillColor('#fff')
      .text('NDT CERTIFICATE', 0, TITLE_Y + 7, { width: W, align: 'center' });

    // ── Body paragraph ────────────────────────────────────────────────────────
    let y = TITLE_Y + TITLE_H + 16;

    doc.font('Helvetica').fontSize(9.5).fillColor('#333')
      .text(
        'As per Written Practice NIIT/WP/01 Rev. 03, written in accordance with ASNT Recommended Practice ' +
        'SNT-TC-1A: 2024 Edition. The following individual has been examined, tested and evaluated in NDT ' +
        'methods / techniques indicated below and has been found qualified and is hereby certified to the ' +
        'level indicated.',
        cX, y, { width: cW, align: 'justify', lineGap: 2 }
      );

    y += 62;

    // ── Name of Individual ────────────────────────────────────────────────────
    doc.font('Helvetica').fontSize(10).fillColor('#333')
      .text('Name of Individual :', cX, y);
    doc.font('Helvetica-Bold').fontSize(12).fillColor(BLUE)
      .text('MR. ' + student.fullName.toUpperCase(), cX + 148, y - 1.5);

    y += 20;

    doc.font('Helvetica').fontSize(9.5).fillColor('#333')
      .text('Is hereby certified to perform works in the field of NDT as indicated below:', cX, y, {
        width: cW,
      });

    y += 22;

    // ── NDT Table ─────────────────────────────────────────────────────────────
    const TBL_X  = IPAD;
    const TBL_W  = W - IPAD * 2;
    const ROW_H  = 24;
    const headers = ['NDT Method', 'NDT Level', 'NDT Technique', 'Limitations'];
    const colW    = [TBL_W * 0.30, TBL_W * 0.20, TBL_W * 0.25, TBL_W * 0.25];
    const ndtMethod = (test.questionPaper?.subject || '').toUpperCase();

    // Header row (filled blue)
    doc.rect(TBL_X, y, TBL_W, ROW_H).fillColor(BLUE).fill();
    let cx = TBL_X;
    headers.forEach((h, i) => {
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#fff')
        .text(h, cx + 4, y + 7, { width: colW[i] - 8, align: 'center' });
      if (i > 0) {
        doc.moveTo(cx, y).lineTo(cx, y + ROW_H)
          .lineWidth(0.5).strokeColor('#fff').stroke();
      }
      cx += colW[i];
    });

    // Data row (bordered)
    const dataY = y + ROW_H;
    doc.rect(TBL_X, dataY, TBL_W, ROW_H).lineWidth(0.8).strokeColor(BLUE).stroke();
    cx = TBL_X;
    [ndtMethod, '', '', ''].forEach((val, i) => {
      doc.font('Helvetica').fontSize(9).fillColor('#333')
        .text(val, cx + 4, dataY + 7, { width: colW[i] - 8, align: 'center' });
      if (i > 0) {
        doc.moveTo(cx, dataY).lineTo(cx, dataY + ROW_H)
          .lineWidth(0.5).strokeColor(BLUE).stroke();
      }
      cx += colW[i];
    });

    y = dataY + ROW_H + 18;

    // ── ASNT statement ────────────────────────────────────────────────────────
    doc.font('Helvetica').fontSize(9).fillColor('#333')
      .text(
        'This certification is in conformance with ASNT Recommended Practice No. SNT-TC-1A: 2024 Edition ' +
        'and is valid subject to the requirements of the Written Practice NIIT/WP/01 Rev. 03.',
        cX, y, { width: cW, align: 'justify', lineGap: 2 }
      );

    y += 42;

    // ── Signatures (two blocks, centered lower half) ───────────────────────────
    const SIG_W   = 160;
    const SIG_GAP = 25;
    const totalSigW = SIG_W * 2 + SIG_GAP;
    const sig1X   = (W - totalSigW) / 2;
    const sig2X   = sig1X + SIG_W + SIG_GAP;
    const sigLineY = y + 32;

    // Signature 1 — Mr. R.K. Laher
    doc.moveTo(sig1X, sigLineY).lineTo(sig1X + SIG_W, sigLineY)
      .lineWidth(0.8).strokeColor('#333').stroke();
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#333')
      .text('Mr. R.K. Laher', sig1X, sigLineY + 4, { width: SIG_W, align: 'center' });
    doc.font('Helvetica').fontSize(8).fillColor('#555')
      .text('Designated Level III', sig1X, sigLineY + 17, { width: SIG_W, align: 'center' });

    // Signature 2 — Mr. Bajram V. Kadam
    doc.moveTo(sig2X, sigLineY).lineTo(sig2X + SIG_W, sigLineY)
      .lineWidth(0.8).strokeColor('#333').stroke();
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#333')
      .text('Mr. Bajram V. Kadam', sig2X, sigLineY + 4, { width: SIG_W, align: 'center' });
    doc.font('Helvetica').fontSize(8).fillColor('#555')
      .text('ASNT Member', sig2X, sigLineY + 17, { width: SIG_W, align: 'center' });
    doc.font('Helvetica').fontSize(8).fillColor('#555')
      .text('Certificate No: 211280', sig2X, sigLineY + 29, { width: SIG_W, align: 'center' });

    // ── Footer ────────────────────────────────────────────────────────────────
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
