import { jsPDF } from 'jspdf';

/**
 * Generates a unique, human-readable LearnSphere certificate ID.
 * Example: LS-2026-RX84-K2P9
 */
export function generateCertificateId(courseId = '') {
  const year = new Date().getFullYear();
  const prefix = courseId
    .replace(/[^a-zA-Z]/g, '')
    .slice(0, 2)
    .toUpperCase()
    .padEnd(2, 'X');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rand = (len) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `LS-${year}-${prefix}${rand(2)}-${rand(4)}`;
}

export function formatCertificateDate(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Exports a landscape A4 LearnSphere Certificate of Completion PDF using jsPDF.
 */
export function downloadCertificatePdf(certificate) {
  if (!certificate) return;

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const width = doc.internal.pageSize.getWidth(); // 297mm
  const height = doc.internal.pageSize.getHeight(); // 210mm

  // Soft white-slate background
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, width, height, 'F');

  // Deep navy outer border frame
  doc.setDrawColor(11, 25, 44);
  doc.setLineWidth(4);
  doc.rect(8, 8, width - 16, height - 16);

  // Subtle indigo inner hairline border
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(0.7);
  doc.rect(13, 13, width - 26, height - 26);

  // Top navy & teal accent bar
  doc.setFillColor(11, 25, 44);
  doc.rect(13, 13, width - 26, 24, 'F');
  doc.setFillColor(20, 184, 166);
  doc.rect(13, 37, width - 26, 2.5, 'F');

  // Header brand text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('LearnSphere', width / 2 - 4, 28, { align: 'center' });
  doc.setTextColor(94, 234, 212);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('SMART INTERACTIVE LEARNING PLATFORM', width / 2, 33.5, { align: 'center' });

  // Main title
  doc.setTextColor(79, 70, 229);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('CERTIFICATE OF COMPLETION', width / 2, 60, { align: 'center' });

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('This is proudly presented to', width / 2, 73, { align: 'center' });

  // Student Name
  doc.setTextColor(11, 25, 44);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.text(certificate.studentName || 'Student', width / 2, 91, { align: 'center' });

  // Underline beneath student name
  doc.setDrawColor(20, 184, 166);
  doc.setLineWidth(1);
  doc.line(width / 2 - 60, 96, width / 2 + 60, 96);

  // Course completion line
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('for successfully completing all lessons and the final assessment of', width / 2, 109, {
    align: 'center',
  });

  // Course title (wrapped if long)
  doc.setTextColor(16, 42, 67);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  const titleLines = doc.splitTextToSize(certificate.courseTitle || 'Course', 220);
  doc.text(titleLines, width / 2, 123, { align: 'center' });

  // Score & Duration pills
  const pillY = titleLines.length > 1 ? 143 : 138;
  doc.setFillColor(238, 242, 255);
  doc.roundedRect(width / 2 - 68, pillY, 62, 12, 3, 3, 'F');
  doc.setTextColor(67, 56, 202);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Assessment Score: ${certificate.quizScore}%`, width / 2 - 37, pillY + 7.5, {
    align: 'center',
  });

  doc.setFillColor(240, 253, 250);
  doc.roundedRect(width / 2 + 6, pillY, 62, 12, 3, 3, 'F');
  doc.setTextColor(15, 118, 110);
  doc.text(`Course Load: ${certificate.durationHours || 0} Hours`, width / 2 + 37, pillY + 7.5, {
    align: 'center',
  });

  // Footer signature columns
  const footerY = 176;

  // Left: Instructor
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.5);
  doc.line(34, footerY, 96, footerY);
  doc.setTextColor(11, 25, 44);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(certificate.instructorName || 'Lead Instructor', 65, footerY - 3, { align: 'center' });
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Course Instructor', 65, footerY + 5, { align: 'center' });

  // Center: Verified Seal
  doc.setDrawColor(20, 184, 166);
  doc.setFillColor(240, 253, 250);
  doc.setLineWidth(1.2);
  doc.circle(width / 2, footerY - 1, 13, 'FD');
  doc.setTextColor(13, 148, 136);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('VERIFIED', width / 2, footerY - 2, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text('LEARNSPHERE', width / 2, footerY + 2.5, { align: 'center' });

  // Right: Date & ID
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.5);
  doc.line(width - 96, footerY, width - 34, footerY);
  doc.setTextColor(11, 25, 44);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(formatCertificateDate(certificate.issuedAt), width - 65, footerY - 3, {
    align: 'center',
  });
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Date of Completion', width - 65, footerY + 5, { align: 'center' });

  // Certificate ID footer
  doc.setTextColor(100, 116, 139);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.text(`Certificate ID: ${certificate.certificateId}`, width / 2, 192, { align: 'center' });

  const safeSlug = (certificate.courseId || 'course').replace(/[^a-z0-9-]/gi, '-');
  doc.save(`LearnSphere-Certificate-${safeSlug}.pdf`);
}
