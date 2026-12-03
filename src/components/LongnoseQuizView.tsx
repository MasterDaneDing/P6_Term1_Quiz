import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';
import {
  PART1_POOL,
  PART2_POOL,
  PART3_POOL,
  PARTD_POOL,
  pickRandomLongnoseItems,
  type FeelingId,
  type JobRoleId,
  type Part1Prompt,
  type Part2Prompt,
  type Part3Question,
  type PartDScenario,
} from '../data/longnoseQuizData';
import { Part1DragInterview } from './longnose/Part1DragInterview';
import { Part2SwipeFeelings } from './longnose/Part2SwipeFeelings';
import { Part3AdjectivesQuiz } from './longnose/Part3AdjectivesQuiz';
import {
  PartDSelfieDraw,
  type StudentGender,
} from './longnose/PartDSelfieDraw';
import {
  buildLongnoseGradedPdf,
  gradeLongnoseAttempt,
} from '../utils/longnosePdfReport';
import { uploadPdfToGoogleDrive } from '../services/driveUpload';

type QuizStage = 'part1' | 'part2' | 'part3' | 'partd' | 'submitted';

interface LongnoseSession {
  part1Questions: Part1Prompt[];
  part2Questions: Part2Prompt[];
  part3Questions: Part3Question[];
  partDScenario: PartDScenario;
}

function createLongnoseSession(): LongnoseSession {
  return {
    part1Questions: pickRandomLongnoseItems(PART1_POOL, 3),
    part2Questions: pickRandomLongnoseItems(PART2_POOL, 3),
    part3Questions: pickRandomLongnoseItems(PART3_POOL, 2),
    partDScenario: pickRandomLongnoseItems(PARTD_POOL, 1)[0],
  };
}

interface LongnoseQuizViewProps {
  studentName: string;
  studentClass: string;
  scriptUrl: string;
  onBackToHub: () => void;
  onOpenStory: () => void;
  onOpenTeacher: () => void;
  onMarkCompleted: () => void;
}

export function LongnoseQuizView({
  studentName,
  studentClass,
  scriptUrl,
  onBackToHub,
  onOpenStory,
  onOpenTeacher,
  onMarkCompleted,
}: LongnoseQuizViewProps) {
  const [session] = useState<LongnoseSession>(() => createLongnoseSession());
  const [stage, setStage] = useState<QuizStage>('part1');

  const [part1Answers, setPart1Answers] = useState<Record<string, JobRoleId>>(
    {}
  );
  const [part2Answers, setPart2Answers] = useState<Record<string, FeelingId>>(
    {}
  );
  const [part3Answers, setPart3Answers] = useState<Record<string, string>>({});
  const [partDGender, setPartDGender] = useState<StudentGender>('boy');
  const [partDFeeling, setPartDFeeling] = useState('');
  const [partDImageUrl, setPartDImageUrl] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submittedFilename, setSubmittedFilename] = useState<string | null>(
    null
  );

  const steps: { id: Exclude<QuizStage, 'submitted'>; label: string; marks: string }[] = [
    { id: 'part1', label: 'Part 1: Interview', marks: '3 marks' },
    { id: 'part2', label: 'Part 2: Feelings', marks: '3 marks' },
    { id: 'part3', label: 'Part 3: Describe', marks: '2 marks' },
    { id: 'partd', label: 'Part D: Comic & Feeling', marks: '2 marks' },
  ];

  const handleSubmitToGoogleDrive = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setUploadError(null);

    try {
      const report = gradeLongnoseAttempt({
        studentName,
        studentClass,
        part1Questions: session.part1Questions,
        part1Answers,
        part2Questions: session.part2Questions,
        part2Answers,
        part3Questions: session.part3Questions,
        part3Answers,
        partDScenario: session.partDScenario,
        partDFeeling,
        partDImageUrl,
      });

      const { filename, pdfBase64 } = buildLongnoseGradedPdf(report);
      const uploaded = await uploadPdfToGoogleDrive({
        filename,
        pdfBase64,
        scriptUrl,
      });

      setSubmittedFilename(uploaded.filename);
      setStage('submitted');
      onMarkCompleted();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setUploadError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <div
        className="storybook-backdrop fixed inset-0 pointer-events-none z-0"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1080px] mx-auto px-4 sm:px-5 pt-6 pb-16">
        {/* Masthead */}
        <header className="relative bg-gradient-to-b from-[#faf4e6] to-[#f3e8cf] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_10px_0_#231a14,0_18px_34px_rgba(35,26,20,0.14)] px-5 sm:px-6 pt-4 pb-5 mb-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] border-[1.5px] border-[#c49234] rounded-[9px]"
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-dashed border-[#8c621b]/45 pb-3 mb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBackToHub}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-[1.5px] border-[#231a14] bg-[#faf4e6] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Quiz Hall
              </button>
              <span className="font-display italic text-sm text-[#534235] hidden sm:inline">
                P6 Storybook Comprehension Quiz · 10 Marks
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenStory}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-[1.5px] border-[#231a14] bg-[#e0ecea] hover:bg-[#ebd18d] text-[#2e5d5e] hover:text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Read Story
              </button>

              <button
                type="button"
                onClick={onOpenTeacher}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-[1.5px] border-[#231a14] bg-[#e6d3ad] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Teacher Key
              </button>
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display-ornate text-2xl sm:text-4xl font-bold leading-tight text-[#231a14] m-0">
                Mr. Longnose&apos;s Quiz
              </h1>
              <p className="font-display italic text-[#872b33] text-base mt-0.5 mb-0">
                Student: <strong className="not-italic text-[#231a14]">{studentName.trim()}</strong> · Class:{' '}
                <strong className="not-italic text-[#231a14]">{studentClass.trim()}</strong>
              </p>
            </div>

            {stage !== 'submitted' && (
              <div className="flex flex-wrap items-center gap-2">
                {steps.map((s, idx) => {
                  const active = stage === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStage(s.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold border-2 border-[#231a14] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#231a14] text-[#faf4e6]'
                          : 'bg-[#fffdf7] text-[#231a14] hover:bg-[#ebd18d]'
                      }`}
                    >
                      {idx + 1}. {s.label} ({s.marks})
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </header>

        {/* Main Quiz Body */}
        <main className="bg-[#faf4e6] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_8px_0_#231a14] p-5 sm:p-6">
          {uploadError && stage !== 'submitted' && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-xl border-2 border-[#872b33] bg-[#f6e3e5] text-[#6d1f26] flex flex-wrap items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-sm space-y-1">
                  <strong className="font-display block">
                    Could not send quiz to Google Drive
                  </strong>
                  <span>{uploadError}</span>
                </div>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmitToGoogleDrive}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-2 border-[#231a14] bg-[#872b33] hover:bg-[#6e2128] text-[#fffaf0] font-display text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Send to Google Drive
              </button>
            </div>
          )}

          {stage === 'part1' && (
            <Part1DragInterview
              questions={session.part1Questions}
              answers={part1Answers}
              onSelectAnswer={(qId, role) =>
                setPart1Answers((prev) => ({ ...prev, [qId]: role }))
              }
              onCompletePart={() => {
                setStage('part2');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {stage === 'part2' && (
            <Part2SwipeFeelings
              questions={session.part2Questions}
              answers={part2Answers}
              onSelectAnswer={(qId, feeling) =>
                setPart2Answers((prev) => ({ ...prev, [qId]: feeling }))
              }
              onCompletePart={() => {
                setStage('part3');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {stage === 'part3' && (
            <Part3AdjectivesQuiz
              questions={session.part3Questions}
              answers={part3Answers}
              onSelectAnswer={(qId, adj) =>
                setPart3Answers((prev) => ({ ...prev, [qId]: adj }))
              }
              onCompletePart={() => {
                setStage('partd');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {stage === 'partd' && (
            <PartDSelfieDraw
              scenario={session.partDScenario}
              gender={partDGender}
              onChangeGender={setPartDGender}
              feelingAnswer={partDFeeling}
              onChangeFeelingAnswer={setPartDFeeling}
              compositeImageDataUrl={partDImageUrl}
              onChangeCompositeImage={setPartDImageUrl}
              isSubmitting={isSubmitting}
              onSubmitQuiz={handleSubmitToGoogleDrive}
            />
          )}

          {/* Clean Submission Confirmation — NO quiz answers shown to students */}
          {stage === 'submitted' && (
            <div className="py-10 px-4 max-w-xl mx-auto text-center space-y-5">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#e6f2ea] border-[3px] border-[#2c6e49] flex items-center justify-center text-[#2c6e49]">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-2">
                <h2 className="font-display-ornate text-3xl font-bold text-[#231a14] m-0">
                  Quiz Submitted!
                </h2>
                <p className="text-lg text-[#534235] m-0">
                  Well done, <strong className="text-[#231a14]">{studentName.trim()}</strong> ({studentClass.trim()})! Your Mr. Longnose Quiz has been sent to your teacher&apos;s Google Drive.
                </p>
              </div>

              <div className="bg-[#e6f2ea] border-2 border-[#2c6e49] rounded-xl p-4 text-sm text-[#1d4d32] inline-flex items-center gap-2.5">
                <UploadCloud className="w-5 h-5 shrink-0" />
                <span>
                  Saved to Google Drive{submittedFilename ? ` as ${submittedFilename}` : ''}. Your teacher will review your work and share your marks with you.
                </span>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onBackToHub}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-base font-bold shadow-[0_4px_0_#231a14] cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Return to Storybook Quiz Hall
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
