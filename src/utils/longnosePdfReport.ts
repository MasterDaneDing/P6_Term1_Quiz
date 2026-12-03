import { jsPDF } from 'jspdf';
import {
  PART1_CHARACTERS,
  type FeelingId,
  type JobRoleId,
  type Part1Prompt,
  type Part2Prompt,
  type Part3Question,
  type PartDScenario,
} from '../data/longnoseQuizData';

export interface LongnoseGradedReport {
  studentName: string;
  studentClass: string;
  submittedAt: string;
  part1Score: number;
  part2Score: number;
  part3Score: number;
  autoTotal: number;
  part1Details: Array<{
    label: string;
    quote: string;
    chosen: string;
    expected: string;
    isCorrect: boolean;
  }>;
  part2Details: Array<{
    num: number;
    quote: string;
    chosen: string;
    expected: string;
    isCorrect: boolean;
  }>;
  part3Details: Array<{
    num: number;
    sentence: string;
    chosen: string;
    expected: string;
    isCorrect: boolean;
  }>;
  partD: {
    speakerLabel: string;
    speechText: string;
    feelingAnswer: string;
    expectedFeelings: string[];
    compositeImageDataUrl: string;
  };
}

export function gradeLongnoseAttempt(params: {
  studentName: string;
  studentClass: string;
  part1Questions: Part1Prompt[];
  part1Answers: Record<string, JobRoleId>;
  part2Questions: Part2Prompt[];
  part2Answers: Record<string, FeelingId>;
  part3Questions: Part3Question[];
  part3Answers: Record<string, string>;
  partDScenario: PartDScenario;
  partDFeeling: string;
  partDImageUrl: string;
}): LongnoseGradedReport {
  const studentName = params.studentName.trim() || 'Unnamed Student';
  const studentClass = params.studentClass.trim() || 'P6';

  const letters = ['A', 'B', 'C'];
  let part1Score = 0;
  const part1Details = params.part1Questions.map((q, idx) => {
    const picked = params.part1Answers[q.id];
    const chosen =
      PART1_CHARACTERS.find((c) => c.id === picked)?.label || '(None)';
    const expected =
      PART1_CHARACTERS.find((c) => c.id === q.targetRole)?.label || q.targetRole;
    const isCorrect = picked === q.targetRole;
    if (isCorrect) part1Score += 1;
    return {
      label: `Part 1-${letters[idx] ?? idx + 1}`,
      quote: q.quote,
      chosen,
      expected,
      isCorrect,
    };
  });

  let part2Score = 0;
  const part2Details = params.part2Questions.map((q, idx) => {
    const chosen = params.part2Answers[q.id] || '(None)';
    const isCorrect = chosen === q.targetFeeling;
    if (isCorrect) part2Score += 1;
    return {
      num: idx + 1,
      quote: q.quote,
      chosen,
      expected: q.targetFeeling,
      isCorrect,
    };
  });

  const norm = (v?: string) => (v || '').toLowerCase().trim().replace(/\s+/g, '-');
  let part3Score = 0;
  const part3Details = params.part3Questions.map((q, idx) => {
    const chosen = params.part3Answers[q.id] || '(Blank)';
    const isCorrect = norm(params.part3Answers[q.id]) === q.targetAdjective;
    if (isCorrect) part3Score += 1;
    return {
      num: idx + 1,
      sentence: `${q.sentenceBefore}[ ${chosen} ]${q.sentenceAfter}`,
      chosen,
      expected: q.targetAdjective,
      isCorrect,
    };
  });

  return {
    studentName,
    studentClass,
    submittedAt: new Date().toLocaleString(),
    part1Score,
    part2Score,
    part3Score,
    autoTotal: part1Score + part2Score + part3Score,
    part1Details,
    part2Details,
    part3Details,
    partD: {
      speakerLabel: params.partDScenario.speakerLabel,
      speechText: params.partDScenario.speechText,
      feelingAnswer: params.partDFeeling.trim() || '(blank)',
      expectedFeelings: params.partDScenario.expectedFeelings,
      compositeImageDataUrl: params.partDImageUrl,
    },
  };
}

export function buildLongnoseGradedPdf(report: LongnoseGradedReport) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  let y = 44;

  const ensureSpace = (needed = 44) => {
    if (y + needed > 790) {
      doc.addPage();
      y = 44;
    }
  };

  // Title Banner
  doc.setFillColor(243, 232, 207);
  doc.setDrawColor(35, 26, 20);
  doc.setLineWidth(1.5);
  doc.rect(36, 28, pageW - 72, 64, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(35, 26, 20);
  doc.text('Mr. Longnose — Graded Comprehension Quiz Report', 50, 54);

  doc.setFont('times', 'normal');
  doc.setFontSize(11);
  doc.text(
    `Student: ${report.studentName}   |   Class: ${report.studentClass}   |   Submitted: ${report.submittedAt}`,
    50,
    76,
    { maxWidth: pageW - 100 }
  );

  y = 110;

  // Score Summary Box
  doc.setFillColor(46, 93, 94);
  doc.rect(36, y, pageW - 72, 42, 'F');
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 250, 240);
  doc.text(
    `AUTO-MARKED (Parts 1–3): ${report.autoTotal} / 8   (Part 1: ${report.part1Score}/3  |  Part 2: ${report.part2Score}/3  |  Part 3: ${report.part3Score}/2)`,
    48,
    y + 18
  );
  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  doc.text(
    'Part D (2 Marks: Picture + Feeling & Spelling) — Pending Personal Teacher Check (? / 2)',
    48,
    y + 34
  );

  y += 60;
  doc.setTextColor(35, 26, 20);

  // Part 1
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text(`Part 1 — Interview Matching (${report.part1Score} / 3)`, 40, y);
  y += 16;
  doc.setFontSize(10.5);
  for (const item of report.part1Details) {
    ensureSpace(40);
    const status = item.isCorrect ? '[PASS +1]' : '[MISS  0]';
    doc.setFont('times', 'bold');
    doc.text(`${status} ${item.label}: "${item.quote}"`, 44, y, {
      maxWidth: pageW - 88,
    });
    y += 14;
    doc.setFont('times', 'normal');
    doc.text(`Chosen: ${item.chosen}  |  Expected: ${item.expected}`, 56, y, {
      maxWidth: pageW - 100,
    });
    y += 16;
  }

  y += 8;
  ensureSpace(48);

  // Part 2
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text(`Part 2 — Swipe Mr. Longnose's Face (${report.part2Score} / 3)`, 40, y);
  y += 16;
  doc.setFontSize(10.5);
  for (const item of report.part2Details) {
    ensureSpace(40);
    const status = item.isCorrect ? '[PASS +1]' : '[MISS  0]';
    doc.setFont('times', 'bold');
    doc.text(`${status} Q${item.num}: "${item.quote}"`, 44, y, {
      maxWidth: pageW - 88,
    });
    y += 14;
    doc.setFont('times', 'normal');
    doc.text(`Chosen Face: ${item.chosen}  |  Expected: ${item.expected}`, 56, y);
    y += 16;
  }

  y += 8;
  ensureSpace(48);

  // Part 3
  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text(`Part 3 — Describing People (${report.part3Score} / 2)`, 40, y);
  y += 16;
  doc.setFontSize(10.5);
  for (const item of report.part3Details) {
    ensureSpace(40);
    const status = item.isCorrect ? '[PASS +1]' : '[MISS  0]';
    doc.setFont('times', 'bold');
    doc.text(`${status} Q${item.num}: ${item.sentence}`, 44, y, {
      maxWidth: pageW - 88,
    });
    y += 14;
    doc.setFont('times', 'normal');
    doc.text(`Chosen: ${item.chosen}  |  Expected: ${item.expected}`, 56, y);
    y += 16;
  }

  // Part D (Teacher Check + Comic Image)
  y += 10;
  ensureSpace(310);

  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.text('Part D — Teacher Review Required (2 Marks)', 40, y);
  y += 16;

  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  doc.text(
    `Scenario (${report.partD.speakerLabel}): "${report.partD.speechText}"`,
    44,
    y,
    { maxWidth: pageW - 88 }
  );
  y += 16;

  doc.setFont('times', 'bold');
  doc.text(`Student wrote: "I feel ${report.partD.feelingAnswer}."`, 44, y, {
    maxWidth: pageW - 88,
  });
  y += 16;

  doc.setFont('times', 'normal');
  doc.text(
    `Rubric: 1 mark for picture match + 1 mark for feeling & spelling (Suggested: ${report.partD.expectedFeelings.join(' / ')})`,
    44,
    y,
    { maxWidth: pageW - 88 }
  );
  y += 18;

  if (report.partD.compositeImageDataUrl) {
    try {
      const imgW = 320;
      const imgH = 240;
      const format = report.partD.compositeImageDataUrl.startsWith(
        'data:image/jpeg'
      )
        ? 'JPEG'
        : 'PNG';
      doc.setDrawColor(35, 26, 20);
      doc.setLineWidth(1);
      doc.addImage(report.partD.compositeImageDataUrl, format, 44, y, imgW, imgH);
      doc.rect(44, y, imgW, imgH, 'S');
      y += imgH + 12;
    } catch {
      doc.text('(Comic illustration preview could not be embedded.)', 44, y);
      y += 16;
    }
  }

  const safeName =
    report.studentName.replace(/[^a-z0-9_-]+/gi, '_').replace(/^_+|_+$/g, '') ||
    'Student';
  const safeClass =
    report.studentClass.replace(/[^a-z0-9_-]+/gi, '_').replace(/^_+|_+$/g, '') ||
    'P6';
  const dateStr = new Date().toISOString().slice(0, 10);
  const filename = `MrLongnose_Quiz_${safeName}_${safeClass}_${report.autoTotal}_of_8_${dateStr}.pdf`;

  const dataUri = doc.output('datauristring');
  const comma = dataUri.indexOf(',');
  const pdfBase64 = comma >= 0 ? dataUri.slice(comma + 1) : dataUri;

  return { doc, filename, pdfBase64 };
}
