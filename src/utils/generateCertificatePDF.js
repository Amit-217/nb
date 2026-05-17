import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Try backend public first, then fall back to frontend public
const LOGO_PATH = (() => {
  const backendLogo  = path.join(__dirname, '..', '..', 'public', 'logo.png');
  const frontendLogo = path.join(__dirname, '..', '..', '..', 'NIIT_SOFT_FRONTEND', 'public', 'logo.png');
  if (fs.existsSync(backendLogo))  return backendLogo;
  if (fs.existsSync(frontendLogo)) return frontendLogo;
  return null;
})();

/**
 * Generates a simple certificate PDF as a Buffer.
 * @param {{ student, test, submission }} params
 * @returns {Promise<Buffer>}
 */
export const generateCertificatePDF = ({ student, test, submission }) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const W = doc.page.width;   // 841.89
    const H = doc.page.height;  // 595.28

    const passed = submission.isPassed;
    const accentR = passed ? 21  : 185;
    const accentG = passed ? 128 : 28;
    const accentB = passed ? 61  : 28;
    const accentHex = passed ? '#15803d' : '#b91c1c';

    // ── Outer border ──────────────────────────────────────────────────────────
    const pad = 18;
    doc.rect(pad, pad, W - pad * 2, H - pad * 2)
      .lineWidth(3)
      .strokeColor('#0C447C')
      .stroke();

    doc.rect(pad + 5, pad + 5, W - (pad + 5) * 2, H - (pad + 5) * 2)
      .lineWidth(0.6)
      .strokeColor('#0C447C')
      .stroke();

    // ── Header bar ────────────────────────────────────────────────────────────
    const HDR_H = 90;
    doc.rect(pad + 5, pad + 5, W - (pad + 5) * 2, HDR_H)
      .fillColor('#0C447C')
      .fill();

    // Logo
    if (LOGO_PATH) {
      doc.image(LOGO_PATH, pad + 16, pad + 10, { width: 70, height: 70 });
    }

    // Company name in header
    doc.fillColor('#ffffff')
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('NATIONAL INDUSTRIAL INSPECTION AND TRAINING', pad + 95, pad + 18, {
        width: W - (pad + 95) * 2,
        align: 'center',
      });

    doc.fontSize(8.5)
      .font('Helvetica')
      .fillColor('rgba(255,255,255,0.85)')
      .text(
        'THIRD PARTY INSPECTION  |  NDT SERVICES & NDT TRAINING  |  NDT CONSULTANCY',
        pad + 95, pad + 40,
        { width: W - (pad + 95) * 2, align: 'center' }
      );

    doc.fontSize(8)
      .font('Helvetica-Bold')
      .fillColor('rgba(255,255,255,0.9)')
      .text('(AN ISO 9001:2015 CERTIFIED ORGANIZATION)', pad + 95, pad + 57, {
        width: W - (pad + 95) * 2,
        align: 'center',
      });

    // ── Certificate type label ────────────────────────────────────────────────
    const certTop = pad + 5 + HDR_H + 28;
    doc.fontSize(11)
      .font('Helvetica')
      .fillColor('#94a3b8')
      .text('CERTIFICATE OF ' + (passed ? 'ACHIEVEMENT' : 'COMPLETION'), 0, certTop, {
        width: W,
        align: 'center',
        characterSpacing: 3,
      });

    // Thin accent line under label
    const lineY = certTop + 22;
    doc.moveTo(W / 2 - 80, lineY).lineTo(W / 2 + 80, lineY)
      .lineWidth(1)
      .strokeColor(accentHex)
      .stroke();

    // ── "This is to certify that" ─────────────────────────────────────────────
    doc.fontSize(13)
      .font('Helvetica')
      .fillColor('#374151')
      .text('This is to certify that', 0, lineY + 22, { width: W, align: 'center' });

    // ── Student Name ──────────────────────────────────────────────────────────
    doc.fontSize(34)
      .font('Helvetica-Bold')
      .fillColor('#0C447C')
      .text(student.fullName, 0, lineY + 46, { width: W, align: 'center' });

    // Underline under name
    const nameY = lineY + 46 + 38;
    doc.moveTo(W / 2 - 160, nameY).lineTo(W / 2 + 160, nameY)
      .lineWidth(1.2)
      .strokeColor('#cbd5e1')
      .stroke();

    // ── Body text ─────────────────────────────────────────────────────────────
    const bodyTop = nameY + 16;
    const verb = passed ? 'has successfully PASSED the examination' : 'has completed the examination';

    doc.fontSize(13)
      .font('Helvetica')
      .fillColor('#374151')
      .text(verb, 0, bodyTop, { width: W, align: 'center' });

    // ── Test title ────────────────────────────────────────────────────────────
    doc.fontSize(16)
      .font('Helvetica-Bold')
      .fillColor(accentHex)
      .text(`"${test.questionPaper?.title || ''}"`, 0, bodyTop + 24, {
        width: W,
        align: 'center',
      });

    // ── Score pill ────────────────────────────────────────────────────────────
    const scoreText = `Score: ${submission.score} / ${submission.totalMarks}  (${submission.percentage}%)`;
    const pillY = bodyTop + 58;
    const pillW = 220;
    const pillX = (W - pillW) / 2;
    doc.roundedRect(pillX, pillY, pillW, 26, 13)
      .fillColor(passed ? '#dcfce7' : '#fee2e2')
      .fill();
    doc.fontSize(12)
      .font('Helvetica-Bold')
      .fillColor(accentHex)
      .text(scoreText, pillX, pillY + 7, { width: pillW, align: 'center' });

    // ── Date ──────────────────────────────────────────────────────────────────
    const dateStr = new Date(submission.submittedAt).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'long', year: 'numeric',
    });
    doc.fontSize(11)
      .font('Helvetica')
      .fillColor('#6b7280')
      .text(`Date: ${dateStr}`, 0, pillY + 40, { width: W, align: 'center' });

    // ── Footer bar ────────────────────────────────────────────────────────────
    const FTR_H = 26;
    const ftrY = H - pad - 5 - FTR_H;
    doc.rect(pad + 5, ftrY, W - (pad + 5) * 2, FTR_H)
      .fillColor('#185FA5')
      .fill();

    doc.fontSize(8)
      .font('Helvetica')
      .fillColor('rgba(255,255,255,0.85)')
      .text(
        'NIIT NDT — CBT Examination Portal  |  This is a system-generated certificate.',
        pad + 5, ftrY + 9,
        { width: W - (pad + 5) * 2, align: 'center' }
      );

    doc.end();
  });
};
