import { describe, it, expect, vi } from 'vitest';
import {
  generateCertificateId,
  formatCertificateDate,
  downloadCertificatePdf,
} from '../utils/certificate';

const saveMock = vi.fn();

vi.mock('jspdf', async (importOriginal) => {
  const actual = await importOriginal();
  const OriginalJsPDF = actual.jsPDF;
  function MockedJsPDF(...args) {
    const instance = new OriginalJsPDF(...args);
    instance.save = saveMock;
    return instance;
  }
  return {
    ...actual,
    jsPDF: MockedJsPDF,
  };
});

describe('Certificate Utilities & PDF Generation', () => {
  it('generates unique properly formatted certificate IDs', () => {
    const ids = new Set(
      Array.from({ length: 100 }, () => generateCertificateId('react-architecture-mastery'))
    );
    expect(ids.size).toBe(100);
    for (const id of ids) {
      expect(id).toMatch(/^LS-\d{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    }
  });

  it('formats completion dates cleanly', () => {
    const formatted = formatCertificateDate('2026-12-27T10:00:00.000Z');
    expect(formatted).toContain('2026');
    expect(formatted).toContain('December');
  });

  it('builds a complete certificate PDF and triggers download with expected filename', () => {
    saveMock.mockClear();
    downloadCertificatePdf({
      certificateId: 'LS-2026-UI84-K7P2',
      courseId: 'ui-ux-design-systems',
      courseTitle: 'UI/UX Design Systems with Tailwind & Figma',
      studentName: 'Aarav Sharma',
      instructorName: 'Daniel Brooks',
      issuedAt: '2026-12-27T10:00:00.000Z',
      quizScore: 80,
      durationHours: 11,
    });
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(saveMock).toHaveBeenCalledWith('LearnSphere-Certificate-ui-ux-design-systems.pdf');
  });
});
