import { jsPDF } from 'jspdf';
import type { ComicPanelItem, EmotionKey, PartBQuestion, PartCQuestion } from '../data/quizData';

export interface GradedReport {
  studentName: string;
  studentClass: string;
  attemptId: string;
  submittedAt: string;
  total: number;
  maxTotal: number;
  partAScore: number;
  partBScore: number;
  partCScore: number;
  partADetails: Array<{
    slot: number;
    sentence: string;
    chosen: string;
    expected: string;
    isCorrect: boolean;
  }>;
  partBDetails: Array<{
    num: number;
    speech: string;
    chosen: string;
    expected: string;
    isCorrect: boolean;
  }>;
  partCDetails: Array<{
    num: number;
    sentence: string;
    chosen: string;
    expected: string;
    isCorrect: boolean;
  }>;
}

export function gradeQuizAttempt(params: {
  studentName: string;
  studentClass: string;
  attemptId: string;
  partASlots: ComicPanelItem[];
  partAPlaced: Record<number, ComicPanelItem>;
  partBQuestions: PartBQuestion[];
  partBAnswers: Record<string, EmotionKey>;
  partCQuestions: PartCQuestion[];
  partCAnswers: Record<string, string>;
}): GradedReport {
  const studentName = params.studentName.trim() || 'Unnamed Student';
  const studentClass = params.studentClass.trim() || '—';

  let partAScore = 0;
  const partADetails = params.partASlots.map((slotObj) => {
    const placed = params.partAPlaced[slotObj.slot];
    const isCorrect = Boolean(placed && placed.artId === slotObj.artId);
    if (isCorrect) partAScore += 1;
    return {
      slot: slotObj.slot,
      sentence: slotObj.sentence,
      chosen: placed ? placed.label : '(No panel placed)',
      expected: slotObj.label,
      isCorrect,
    };
  });

  let partBScore = 0;
  const partBDetails = params.partBQuestions.map((q, idx) => {
    const chosen = params.partBAnswers[q.id] || '(None)';
    const isCorrect = chosen === q.correctEmotion;
    if (isCorrect) partBScore += 1;
    return {
      num: idx + 1,
      speech: q.speech,
      chosen,
      expected: q.correctEmotion,
      isCorrect,
    };
  });

  let partCScore = 0;
  const partCDetails = params.partCQuestions.map((q, idx) => {
    const chosen = params.partCAnswers[q.id] || '(Blank)';
    const isCorrect = chosen === q.correctAdverb;
    if (isCorrect) partCScore += 1;
    return {
      num: idx + 1,
      sentence: `${q.beforeBlank} [ ${chosen} ] ${q.afterBlank}`,
      chosen,
      expected: q.correctAdverb,
      isCorrect,
    };
  });

  return {
    studentName,
    studentClass,
    attemptId: params.attemptId,
    submittedAt: new Date().toLocaleString(),
    total: partAScore + partBScore + partCScore,
    maxTotal: 10,
    partAScore,
    partBScore,
    partCScore,
    partADetails,
    partBDetails,
    partCDetails,
  };
}

export function buildGradedPdf(report: GradedReport) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  let y = 44;

  const ensureSpace = (needed = 40) => {
    if (y + needed > 790) {
      doc.addPage();
      y = 44;
    }
  };

  // Title Banner
  doc.setFillColor(243, 232, 207);
  doc.setDrawColor(35, 26, 20);
  doc.setLineWidth(1.5);
  doc.rect(36, 28, pageW - 72, 66, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(35, 26, 20);
  doc.text("Mr. Emoji's 1920s Storybook Quiz — Graded Report", 50, 54);

  doc.setFont('times', 'normal');
  doc.setFontSize(11);
  doc.text(`Student: ${report.studentName}   |   Class: ${report.studentClass}`, 50, 74);
  doc.text(`Attempt: ${report.attemptId}   |   Date: ${report.submittedAt}`, 50, 88);

  y = 114;

  // Score Summary Box
  doc.setFillColor(46, 93, 94);
  doc.rect(36, y, pageW - 72, 34, 'F');
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 250, 240);
  doc.text(
    `TOTAL SCORE: ${report.total} / ${report.maxTotal}   (Part A: ${report.partAScore}/5  |  Part B: ${report.partBScore}/2  |  Part C: ${report.partCScore}/3)`,
    50,
    y + 22
  );

  y += 54;
  doc.setTextColor(35, 26, 20);

  // Part A
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text(`Part A — The Comic Strip Story (${report.partAScore} / 5)`, 40, y);
  y += 18;
  doc.setFontSize(10.5);

  report.partADetails.forEach((item) => {
    ensureSpace(44);
    const status = item.isCorrect ? '[PASS +1]' : '[MISS  0]';
    doc.setFont('times', 'bold');
    doc.text(`${status} Panel ${item.slot}: ${item.sentence}`, 44, y, {
      maxWidth: pageW - 88,
    });
    y += 14;
    doc.setFont('times', 'normal');
    doc.text(`Chosen: ${item.chosen}  |  Expected: ${item.expected}`, 56, y, {
      maxWidth: pageW - 100,
    });
    y += 18;
  });

  y += 8;
  ensureSpace(50);

  // Part B
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text(`Part B — Read Mr. Emoji's Face (${report.partBScore} / 2)`, 40, y);
  y += 18;
  doc.setFontSize(10.5);

  report.partBDetails.forEach((item) => {
    ensureSpace(40);
    const status = item.isCorrect ? '[PASS +1]' : '[MISS  0]';
    doc.setFont('times', 'bold');
    doc.text(`${status} Q${item.num}: ${item.speech}`, 44, y, {
      maxWidth: pageW - 88,
    });
    y += 14;
    doc.setFont('times', 'normal');
    doc.text(`Chosen Face: ${item.chosen}  |  Expected: ${item.expected}`, 56, y);
    y += 18;
  });

  y += 8;
  ensureSpace(50);

  // Part C
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text(`Part C — Choose the Matching Adverb (${report.partCScore} / 3)`, 40, y);
  y += 18;
  doc.setFontSize(10.5);

  report.partCDetails.forEach((item) => {
    ensureSpace(40);
    const status = item.isCorrect ? '[PASS +1]' : '[MISS  0]';
    doc.setFont('times', 'bold');
    doc.text(`${status} Q${item.num}: ${item.sentence}`, 44, y, {
      maxWidth: pageW - 88,
    });
    y += 14;
    doc.setFont('times', 'normal');
    doc.text(`Chosen Adverb: ${item.chosen}  |  Expected: ${item.expected}`, 56, y);
    y += 18;
  });

  const safeName =
    report.studentName.replace(/[^a-z0-9_-]+/gi, '_').replace(/^_+|_+$/g, '') ||
    'Student';
  const filename = `Mr_Emoji_Quiz_${safeName}_${report.total}_of_10.pdf`;
  const dataUri = doc.output('datauristring');
  const pdfBase64 = dataUri.split(',')[1] ?? '';

  return { doc, filename, pdfBase64 };
}
