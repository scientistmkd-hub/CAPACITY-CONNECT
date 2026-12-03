import { jsPDF } from 'jspdf';
import type { Certificate } from '../types';

export function downloadCertificatePdf(cert: Certificate): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Background
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, width, height, 'F');

  // Outer Navy Frame
  doc.setDrawColor(20, 33, 61);
  doc.setLineWidth(3);
  doc.rect(10, 10, width - 20, height - 20);

  // Inner Cyan Accent Rule
  doc.setDrawColor(6, 182, 212);
  doc.setLineWidth(0.7);
  doc.rect(14, 14, width - 28, height - 28);

  // Header Band
  doc.setFillColor(20, 33, 61);
  doc.rect(14, 14, width - 28, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SKILORA', 24, 30);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(186, 230, 253);
  doc.text('Discover Skills. Build Futures.', width - 24, 30, { align: 'right' });

  // Certificate Title
  doc.setTextColor(37, 99, 235);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('CERTIFICATE OF COMPLETION', width / 2, 60, { align: 'center' });

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text('This is to certify that', width / 2, 74, { align: 'center' });

  // Trainee Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(20, 33, 61);
  doc.text(cert.traineeName, width / 2, 91, { align: 'center' });

  // Divider under name
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(width / 2 - 65, 96, width / 2 + 65, 96);

  // Course Description
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(51, 65, 85);
  doc.text('has successfully completed all required coursework and passed the competency assessment for', width / 2, 108, {
    align: 'center',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(37, 99, 235);
  doc.text(cert.courseTitle, width / 2, 122, { align: 'center', maxWidth: width - 60 });

  // Metadata Box
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text(`Assessment Score: ${cert.scorePercent}%`, width / 2, 138, { align: 'center' });

  // Footer Columns
  const colY = 166;
  doc.setDrawColor(148, 163, 184);
  doc.line(30, colY - 6, 95, colY - 6);
  doc.line(width / 2 - 32, colY - 6, width / 2 + 32, colY - 6);
  doc.line(width - 95, colY - 6, width - 30, colY - 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(cert.trainerName, 62.5, colY, { align: 'center' });
  doc.text(cert.completionDate, width / 2, colY, { align: 'center' });
  doc.text(cert.id, width - 62.5, colY, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Course Trainer / Instructor', 62.5, colY + 6, { align: 'center' });
  doc.text('Date of Completion', width / 2, colY + 6, { align: 'center' });
  doc.text('Verification Certificate ID', width - 62.5, colY + 6, { align: 'center' });

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Issued by ${cert.platformName} · Verify authenticity online using Certificate ID ${cert.id}`,
    width / 2,
    height - 19,
    { align: 'center' }
  );

  doc.save(`${cert.id}.pdf`);
}
