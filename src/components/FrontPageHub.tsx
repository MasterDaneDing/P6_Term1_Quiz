import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  KeyRound,
  Lock,
} from 'lucide-react';
import { resolveAssetUrl } from '../utils/assetUrl';

export interface QuizCompletionRecord {
  studentName?: string;
  studentClass?: string;
  score?: number;
  maxScore?: number;
  submittedAt: string;
}

interface FrontPageHubProps {
  studentName: string;
  studentClass: string;
  onStudentNameChange: (val: string) => void;
  onStudentClassChange: (val: string) => void;
  longnoseCompletion: QuizCompletionRecord | null;
  emojiCompletion: QuizCompletionRecord | null;
  onStartLongnose: () => void;
  onStartEmoji: () => void;
  onOpenLongnoseStory: () => void;
  onOpenEmojiStory: () => void;
  onOpenTeacher: () => void;
}

export function FrontPageHub({
  studentName,
  studentClass,
  onStudentNameChange,
  onStudentClassChange,
  longnoseCompletion,
  emojiCompletion,
  onStartLongnose,
  onStartEmoji,
  onOpenLongnoseStory,
  onOpenEmojiStory,
  onOpenTeacher,
}: FrontPageHubProps) {
  const completedCount =
    (longnoseCompletion ? 1 : 0) + (emojiCompletion ? 1 : 0);
  const hasName = studentName.trim().length > 0;
  const hasClass = studentClass.trim().length > 0;
  const canStartQuiz = hasName && hasClass;

  return (
    <div className="min-h-screen relative">
      <div
        className="storybook-backdrop fixed inset-0 pointer-events-none z-0"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1080px] mx-auto px-4 sm:px-6 pt-6 pb-16">
        {/* Masthead */}
        <header className="relative bg-gradient-to-b from-[#faf4e6] to-[#f3e8cf] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_10px_0_#231a14,0_18px_34px_rgba(35,26,20,0.14)] px-5 sm:px-7 pt-4 pb-6 mb-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] border-[1.5px] border-[#c49234] rounded-[9px]"
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-dashed border-[#8c621b]/45 pb-3 mb-5">
            <span className="font-display italic text-sm text-[#534235]">
              P6 Storybook Reading Comprehension Portal · One Submission Per Quiz
            </span>

            <button
              type="button"
              onClick={onOpenTeacher}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-[1.5px] border-[#231a14] bg-[#e6d3ad] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Teacher Key
            </button>
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display-ornate text-3xl sm:text-4xl font-bold leading-tight text-[#231a14] m-0 [text-wrap:balance]">
                Storybook Quiz Hall
              </h1>
              <p className="font-display italic text-[#872b33] text-base sm:text-lg mt-1 mb-0">
                Enter your name and class, read each story, and complete both quizzes. Each quiz can only be submitted once.
              </p>
            </div>

            <div className="bg-[#2e5d5e] text-[#faf4e6] border-2 border-[#231a14] rounded-[10px] px-4 py-2 text-center shadow-[2px_3px_0_#231a14] shrink-0">
              <span className="block text-[11px] uppercase tracking-[0.08em] opacity-85">
                Progress
              </span>
              <strong className="font-display text-lg tabular-nums">
                {completedCount} / 2 Completed
              </strong>
            </div>
          </div>

          {/* Required Student Name & Class */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-4 items-end">
            <label className="flex flex-col gap-1">
              <span className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[#534235]">
                Student Name <span className="text-[#872b33]">*</span>
              </span>
              <input
                type="text"
                maxLength={60}
                required
                value={studentName}
                onChange={(e) => onStudentNameChange(e.target.value)}
                placeholder="Type your full name..."
                autoComplete="name"
                className="bg-[#fffdf7] border-2 border-[#231a14] rounded-lg px-3.5 py-2.5 text-base text-[#231a14] outline-none focus:ring-3 focus:ring-[#c49234]/40"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[#534235]">
                Class / Group <span className="text-[#872b33]">*</span>
              </span>
              <input
                type="text"
                maxLength={24}
                required
                value={studentClass}
                onChange={(e) => onStudentClassChange(e.target.value)}
                placeholder="e.g. 6A"
                className="bg-[#fffdf7] border-2 border-[#231a14] rounded-lg px-3.5 py-2.5 text-base text-[#231a14] outline-none focus:ring-3 focus:ring-[#c49234]/40"
              />
            </label>
          </div>

          {!canStartQuiz && completedCount < 2 && (
            <div
              role="status"
              className="relative z-10 mt-4 flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border-2 border-[#8c621b] bg-[#fff6dc] text-[#3d2d11] text-sm font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-[#8c621b]" />
              <span>
                Please enter both your <strong>Student Name</strong> and{' '}
                <strong>Class / Group</strong> above to unlock the quizzes. (You can still read either story first.)
              </span>
            </div>
          )}
        </header>

        {/* Two Storybook Quiz Cards */}
        <main className="grid grid-cols-1 md:grid-cols-2 gap-7 items-stretch">
          {/* Card 1: Mr. Longnose Quiz */}
          <article className="flex flex-col bg-[#faf4e6] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_8px_0_#231a14] overflow-hidden">
            <div className="relative aspect-[16/10] w-full bg-[#e6d3ad] border-b-[3px] border-[#231a14] overflow-hidden">
              <img
                src={resolveAssetUrl('/assets/longnose_cover.png')}
                alt="Mr. Longnose storybook cover illustration"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover block transition-opacity ${
                  longnoseCompletion ? 'opacity-75' : ''
                }`}
              />
            </div>

            <div className="p-6 flex flex-col flex-1 justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-display font-bold uppercase tracking-[0.06em] mb-1.5">
                  <span className="text-[#8c621b]">Story 1 · P6 Comprehension</span>
                  {longnoseCompletion ? (
                    <span className="inline-flex items-center gap-1 text-[#215738]">
                      <CheckCircle2 className="w-4 h-4" />
                      Completed
                    </span>
                  ) : (
                    <span className="text-[#534235]">Not Started</span>
                  )}
                </div>

                <h2 className="font-display text-2xl font-bold text-[#231a14] m-0">
                  Mr. Longnose&apos;s Quiz
                </h2>

                <p className="text-[#534235] text-base mt-2 mb-0">
                  Read the tale of Mr. Longnose and complete the interactive interview, feelings swipe, adjectives challenge, and final reflection.
                </p>

                {longnoseCompletion && (
                  <div className="mt-4 p-3 rounded-lg border-2 border-[#2c6e49] bg-[#e6f2ea] text-[#1d4d32] text-sm flex items-start gap-2.5">
                    <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-display block">
                        Submitted &amp; Locked
                      </strong>
                      <span>
                        Completed on {longnoseCompletion.submittedAt}
                        {longnoseCompletion.studentName
                          ? ` by ${longnoseCompletion.studentName}`
                          : ''}
                        .
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#e6d3ad] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onOpenLongnoseStory}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-[1.5px] border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Read Story
                </button>

                <button
                  type="button"
                  disabled={Boolean(longnoseCompletion) || !canStartQuiz}
                  onClick={onStartLongnose}
                  title={
                    longnoseCompletion
                      ? 'This quiz has already been completed'
                      : !canStartQuiz
                        ? 'Enter your Student Name and Class / Group first'
                        : 'Start Mr. Longnose Quiz'
                  }
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-sm font-bold shadow-[0_3px_0_#231a14] disabled:bg-[#8a7f76] disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer transition-all whitespace-nowrap shrink-0"
                >
                  {longnoseCompletion ? (
                    <>
                      <Lock className="w-4 h-4" />
                      Completed
                    </>
                  ) : !canStartQuiz ? (
                    <>
                      <Lock className="w-4 h-4" />
                      Enter Name &amp; Class
                    </>
                  ) : (
                    <>
                      Start Mr. Longnose Quiz
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </article>

          {/* Card 2: Mr. Emoji Quiz */}
          <article className="flex flex-col bg-[#faf4e6] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_8px_0_#231a14] overflow-hidden">
            <div className="relative aspect-[16/10] w-full bg-[#e6d3ad] border-b-[3px] border-[#231a14] overflow-hidden">
              <img
                src={resolveAssetUrl('/assets/aistudio/part_c_happily_7e9a12e2.png')}
                alt="Mr. Emoji and Mary Dove walking happily in a 1920s garden"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-[50%_28%] block transition-opacity ${
                  emojiCompletion ? 'opacity-75' : ''
                }`}
              />
            </div>

            <div className="p-6 flex flex-col flex-1 justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-display font-bold uppercase tracking-[0.06em] mb-1.5">
                  <span className="text-[#8c621b]">Story 2 · 10 Marks</span>
                  {emojiCompletion ? (
                    <span className="inline-flex items-center gap-1 text-[#215738]">
                      <CheckCircle2 className="w-4 h-4" />
                      Completed
                    </span>
                  ) : (
                    <span className="text-[#534235]">Not Started</span>
                  )}
                </div>

                <h2 className="font-display text-2xl font-bold text-[#231a14] m-0">
                  Mr. Emoji &amp; Friends Quiz
                </h2>

                <p className="text-[#534235] text-base mt-2 mb-0">
                  Build the 5-panel 1920s comic strip story, match Mr. Emoji&apos;s facial expressions, and choose the right adverbs for each illustrated scene.
                </p>

                {emojiCompletion && (
                  <div className="mt-4 p-3 rounded-lg border-2 border-[#2c6e49] bg-[#e6f2ea] text-[#1d4d32] text-sm flex items-start gap-2.5">
                    <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-display block">
                        Submitted &amp; Locked
                        {typeof emojiCompletion.score === 'number'
                          ? ` · Score: ${emojiCompletion.score}/${emojiCompletion.maxScore ?? 10}`
                          : ''}
                      </strong>
                      <span>
                        Completed on {emojiCompletion.submittedAt}
                        {emojiCompletion.studentName
                          ? ` by ${emojiCompletion.studentName}`
                          : ''}
                        .
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#e6d3ad] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onOpenEmojiStory}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-[1.5px] border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Read Story
                </button>

                <button
                  type="button"
                  disabled={Boolean(emojiCompletion) || !canStartQuiz}
                  onClick={onStartEmoji}
                  title={
                    emojiCompletion
                      ? 'This quiz has already been completed'
                      : !canStartQuiz
                        ? 'Enter your Student Name and Class / Group first'
                        : 'Start Mr. Emoji Quiz'
                  }
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border-2 border-[#231a14] bg-[#872b33] hover:bg-[#6e2128] text-[#fffaf0] font-display text-sm font-bold shadow-[0_3px_0_#231a14] disabled:bg-[#8a7f76] disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer transition-all whitespace-nowrap shrink-0"
                >
                  {emojiCompletion ? (
                    <>
                      <Lock className="w-4 h-4" />
                      Completed
                    </>
                  ) : !canStartQuiz ? (
                    <>
                      <Lock className="w-4 h-4" />
                      Enter Name &amp; Class
                    </>
                  ) : (
                    <>
                      Start Mr. Emoji Quiz
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </article>
        </main>

        {completedCount === 2 && (
          <div
            role="status"
            className="mt-8 p-5 rounded-[14px] border-[3px] border-[#2c6e49] bg-[#e6f2ea] text-[#1d4d32] shadow-[0_6px_0_#2c6e49] flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 shrink-0" />
              <div>
                <h3 className="font-display text-xl font-bold m-0">
                  Both Storybook Quizzes Completed!
                </h3>
                <p className="text-sm m-0 mt-0.5">
                  Both quizzes are now locked. If a retry is needed, ask your teacher to unlock using Teacher Key.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
