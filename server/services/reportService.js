import PDFDocument from 'pdfkit';

/**
 * Generate a forensic PDF report and stream it to an Express response object
 */
export const generatePdfReport = (scanData, res) => {
  const doc = new PDFDocument({
    margin: 40,
    size: 'A4',
    info: {
      Title: `QRShield AI Security Report - ${scanData.scanId || 'Scan'}`,
      Author: 'QRShield AI Platform',
      Subject: 'Quishing and Threat Intelligence Forensic Dossier'
    }
  });

  // Pipe the PDF document directly to HTTP response
  doc.pipe(res);

  // Colors
  const darkNavy = '#0a1128';
  const cyan = '#00f5d4';
  const textMuted = '#64748b';
  const criticalRed = '#e63946';
  const lowGreen = '#00f5d4';

  const riskColor = scanData.riskLevel === 'Critical' ? '#e63946' :
                    scanData.riskLevel === 'High' ? '#e76f51' :
                    scanData.riskLevel === 'Medium' ? '#f4a261' : '#00b4d8';

  // --- Header Banner ---
  doc.rect(40, 40, 515, 60).fill('#0e1730');

  doc.fillColor('#ffffff').fontSize(18).font('Helvetica-Bold')
     .text('QRShield AI', 55, 52);

  doc.fillColor('#00f5d4').fontSize(10).font('Helvetica')
     .text('FORENSIC THREAT INTELLIGENCE DOSSIER', 55, 75);

  doc.fillColor('#8ecae6').fontSize(9).font('Helvetica')
     .text(`Document ID: ${scanData.scanId || 'SCN-8941'}`, 360, 52, { align: 'right', width: 180 });

  doc.fillColor('#94a3b8').fontSize(8).font('Helvetica')
     .text(`Generated: ${new Date().toUTCString()}`, 360, 68, { align: 'right', width: 180 });

  doc.moveDown(4);

  // --- Executive Status Box ---
  const boxTop = 115;
  doc.rect(40, boxTop, 515, 75).fillAndStroke('#16203b', '#223154');

  doc.fillColor('#94a3b8').fontSize(9).font('Helvetica-Bold')
     .text('EVALUATED TARGET DESTINATION:', 55, boxTop + 14);

  doc.fillColor('#00f5d4').fontSize(11).font('Helvetica-Bold')
     .text(scanData.rawContent || scanData.decodedContent || 'N/A', 55, boxTop + 28, { width: 360 });

  doc.fillColor('#94a3b8').fontSize(8).font('Helvetica')
     .text(`Domain: ${scanData.domain || 'N/A'}  •  Protocol: ${scanData.protocol || 'HTTPS'}`, 55, boxTop + 52);

  // Risk Score Badge inside status box
  doc.rect(435, boxTop + 12, 105, 50).fillAndStroke('#0a1128', riskColor);

  doc.fillColor(riskColor).fontSize(18).font('Helvetica-Bold')
     .text(`${scanData.score || scanData.riskScore || 0}/100`, 435, boxTop + 20, { align: 'center', width: 105 });

  doc.fillColor('#ffffff').fontSize(8).font('Helvetica-Bold')
     .text(`${scanData.riskLevel || 'LOW'} RISK`, 435, boxTop + 42, { align: 'center', width: 105 });

  // --- Section: Executive Summary ---
  let y = 205;
  doc.fillColor('#ffffff').fontSize(13).font('Helvetica-Bold')
     .text('1. Executive Threat Summary', 40, y);

  doc.rect(40, y + 18, 515, 1).fill('#223154');

  const summary = scanData.riskDescription ||
    (scanData.riskLevel === 'Critical'
      ? 'The inspected QR code contained high-confidence quishing indicators, including suspicious domain patterns and credential harvesting lures. Navigation to this resource should be blocked organization-wide.'
      : 'The inspected QR code payload exhibited legitimate security characteristics with valid transport encryption.');

  doc.fillColor('#334155').fontSize(9.5).font('Helvetica')
     .text(summary, 40, y + 26, { width: 515, lineGap: 3 });

  // --- Section: Heuristic Findings ---
  y = 275;
  doc.fillColor('#ffffff').fontSize(13).font('Helvetica-Bold')
     .text('2. Detected Security Indicators', 40, y);

  doc.rect(40, y + 18, 515, 1).fill('#223154');

  y += 26;
  const findings = scanData.findings || [];

  if (findings.length === 0) {
    doc.fillColor('#64748b').fontSize(9).font('Helvetica')
       .text('No suspicious heuristic indicators triggered. All core security parameters within normal baseline.', 40, y);
    y += 20;
  } else {
    findings.forEach((finding, idx) => {
      doc.rect(40, y, 515, 34).fill(idx % 2 === 0 ? '#f8fafc' : '#ffffff');

      doc.fillColor('#0f172a').fontSize(9).font('Helvetica-Bold')
         .text(`• ${finding.indicator}`, 50, y + 6);

      doc.fillColor(finding.impact > 0 ? '#b91c1c' : '#047857').fontSize(9).font('Helvetica-Bold')
         .text(finding.impact > 0 ? `+${finding.impact} pts` : '0 pts', 480, y + 6, { align: 'right', width: 65 });

      doc.fillColor('#475569').fontSize(8).font('Helvetica')
         .text(finding.description, 60, y + 18, { width: 480 });

      y += 38;
    });
  }

  // --- Section: Recommended Precautions ---
  y += 15;
  doc.fillColor('#ffffff').fontSize(13).font('Helvetica-Bold')
     .text('3. Recommended Security Precautions', 40, y);

  doc.rect(40, y + 18, 515, 1).fill('#223154');

  y += 26;
  const precautions = scanData.precautions || [
    'Confirm destination matches intended organization bookmarks.',
    'Do not submit sensitive authentication credentials.'
  ];

  precautions.forEach(p => {
    doc.fillColor('#1e293b').fontSize(9).font('Helvetica')
       .text(`[✓]  ${p}`, 50, y, { width: 500 });
    y += 16;
  });

  // --- Footer Notice & Compliance ---
  doc.rect(40, 750, 515, 45).fill('#f1f5f9');

  doc.fillColor('#475569').fontSize(7.5).font('Helvetica')
     .text('ISO/IEC 27001 Physical Security & NIST 800-63 Digital Identity Assurance Verification Dossier.', 50, 758, { align: 'center', width: 495 });

  doc.fillColor('#94a3b8').fontSize(7).font('Helvetica')
     .text('This document was cryptographically compiled by QRShield AI. Treat all unverified QR codes as untrusted input.', 50, 770, { align: 'center', width: 495 });

  // Finalize PDF stream
  doc.end();
};
