import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { OfferLetter, Certificate } from './types';
import { formatDate } from './utils';

async function qrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, { margin: 1, width: 240 });
}

const INDIGO: [number, number, number] = [79, 70, 229];
const SLATE: [number, number, number] = [51, 65, 85];
const LIGHT: [number, number, number] = [148, 163, 184];

export async function generateOfferLetterPdf(letter: OfferLetter): Promise<void> {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();

  doc.setFillColor(...INDIGO);
  doc.rect(0, 0, W, 110, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.text('InternPath', 48, 55);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('Remote Tech Internship Program', 48, 78);

  doc.setTextColor(...SLATE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Internship Offer Letter', 48, 160);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  const lines = [
    `Dear ${letter.full_name},`,
    '',
    `We are pleased to offer you a place in the InternPath 8-week remote internship program`,
    `in the ${letter.track} track.`,
    '',
    `Duration:       8 weeks (${formatDate(letter.start_date)} to ${formatDate(letter.end_date)})`,
    `Track:          ${letter.track}`,
    `Offer ID:       ${letter.offer_id}`,
    '',
    `This is an unpaid, learning-focused internship. You will build two projects, submit`,
    `them for review, and receive a verifiable certificate upon completion.`,
    '',
    `Verify this offer at any time using the QR code on the right, or by visiting`,
    `the program website and entering your offer ID.`,
  ];
  let y = 200;
  for (const line of lines) {
    doc.text(line, 48, y);
    y += line === '' ? 12 : 19;
  }

  try {
    const qr = await qrDataUrl(`${window.location.origin}/verify/${letter.offer_id}`);
    doc.addImage(qr, 'PNG', W - 180, 200, 120, 120);
    doc.setFontSize(9);
    doc.setTextColor(...LIGHT);
    doc.text(`Offer ID: ${letter.offer_id}`, W - 180, 335);
  } catch {
    // QR is optional decoration
  }

  doc.setTextColor(...SLATE);
  doc.setFontSize(11);
  doc.text('Signature', 48, 620);
  doc.setDrawColor(...LIGHT);
  doc.line(48, 610, 250, 610);
  doc.text('Program Director, InternPath', 48, 640);
  doc.text(`Issued: ${formatDate(letter.issued_at)}`, 48, 658);

  doc.setFontSize(9);
  doc.setTextColor(...LIGHT);
  doc.text(
    `${letter.offer_id} - generated ${new Date().toLocaleDateString('en-IN')}`,
    W / 2,
    doc.internal.pageSize.getHeight() - 30,
    { align: 'center' }
  );

  doc.save(`InternPath-Offer-${letter.offer_id}.pdf`);
}

export async function generateCertificatePdf(cert: Certificate): Promise<void> {
  const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  doc.setFillColor(...INDIGO);
  doc.rect(0, 0, W, 14, 'F');
  doc.rect(0, H - 14, W, 14, 'F');

  doc.setTextColor(...INDIGO);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('InternPath', W / 2, 90, { align: 'center' });
  doc.setTextColor(...LIGHT);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text('FREE REMOTE TECH INTERNSHIP PROGRAM', W / 2, 110, { align: 'center' });

  doc.setTextColor(...SLATE);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(18);
  doc.text('Certificate of Internship', W / 2, 165, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(...LIGHT);
  doc.text('This certifies that', W / 2, 205, { align: 'center' });

  doc.setFont('times', 'bolditalic');
  doc.setFontSize(34);
  doc.setTextColor(...SLATE);
  doc.text(cert.full_name, W / 2, 252, { align: 'center' });

  doc.setDrawColor(...INDIGO);
  doc.setLineWidth(1.2);
  doc.line(W / 2 - 180, 268, W / 2 + 180, 268);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(...SLATE);
  doc.text(
    `has successfully completed the 8-week remote internship in the`,
    W / 2,
    300,
    { align: 'center' }
  );
  doc.setFont('helvetica', 'bold');
  doc.text(`${cert.track} track`, W / 2, 322, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.text(`earning the ${cert.tier} tier certificate.`, W / 2, 344, { align: 'center' });

  doc.setTextColor(...SLATE);
  doc.setFontSize(10.5);
  doc.text(`Completion date: ${formatDate(cert.completion_date)}`, 110, 430);
  doc.text('Program Director', 110, 480);
  doc.setDrawColor(...LIGHT);
  doc.line(110, 468, 290, 468);

  try {
    const qr = await qrDataUrl(`${window.location.origin}/verify/${cert.certificate_id}`);
    doc.addImage(qr, 'PNG', W - 210, H - 230, 130, 130);
    doc.setFontSize(9);
    doc.setTextColor(...LIGHT);
    doc.text('Scan to verify', W - 145, H - 85, { align: 'center' });
  } catch {
    // QR is optional decoration
  }

  doc.setFontSize(9);
  doc.setTextColor(...LIGHT);
  doc.text(`Certificate ID: ${cert.certificate_id}`, W - 210, H - 240);

  doc.save(`InternPath-Certificate-${cert.certificate_id}.pdf`);
}
