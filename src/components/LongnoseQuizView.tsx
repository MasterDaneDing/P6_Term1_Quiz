import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Lock,
  ShieldAlert,
} from 'lucide-react';

const LONGNOSE_LIVE_URL = 'https://masterdaneding.github.io/P6_Longnose-Quiz/';
const LONGNOSE_REPO_URL = 'https://github.com/MasterDaneDing/P6_Longnose-Quiz';

interface LongnoseQuizViewProps {
  studentName: string;
  studentClass: string;
  onBackToHub: () => void;
  onOpenStory: () => void;
  onMarkCompleted: () => void;
}

export function LongnoseQuizView({
  studentName,
  studentClass,
  onBackToHub,
  onOpenStory,
  onMarkCompleted,
}: LongnoseQuizViewProps) {
  const [confirmingFinish, setConfirmingFinish] = useState(false);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.includes('masterdaneding.github.io')) return;
      const data = event.data as
        | { type?: string; status?: string; completed?: boolean }
        | string
        | null;
      if (
        data === 'quiz-completed' ||
        (typeof data === 'object' &&
          data !== null &&
          (data.completed === true ||
            data.type === 'QUIZ_COMPLETED' ||
            data.status === 'submitted'))
      ) {
        onMarkCompleted();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onMarkCompleted]);

  return (
    <div className="min-h-screen flex flex-col bg-[#dfd0b2]">
      {/* Top Bar */}
      <header className="bg-[#faf4e6] border-b-[3px] border-[#231a14] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Quiz Hall
          </button>

          <div>
            <h1 className="font-display text-lg font-bold text-[#231a14] m-0 leading-tight">
              Mr. Longnose&apos;s Quiz
            </h1>
            <p className="text-xs text-[#534235] m-0">
              {studentName.trim()} ({studentClass.trim()}) ·{' '}
              <a
                href={LONGNOSE_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#2e5d5e] hover:text-[#231a14] inline-flex items-center gap-0.5"
              >
                MasterDaneDing/P6_Longnose-Quiz
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenStory}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border-2 border-[#231a14] bg-[#e0ecea] hover:bg-[#ebd18d] text-[#2e5d5e] hover:text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Read Story
          </button>

          <button
            type="button"
            onClick={() => setConfirmingFinish(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer shadow-[0_2px_0_#231a14] transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            I Finished &amp; Submitted — Mark Complete
          </button>
        </div>
      </header>

      {/* Embedded Hosted Mr. Longnose Quiz */}
      <div className="flex-1 relative min-h-[calc(100vh-70px)]">
        <iframe
          src={LONGNOSE_LIVE_URL}
          title="Mr. Longnose's Comprehension Quiz"
          allow="camera; microphone; fullscreen; clipboard-write"
          className="w-full h-[calc(100vh-70px)] border-0 block bg-white"
        />
      </div>

      {/* Confirmation Dialog before permanently locking Mr. Longnose Quiz */}
      {confirmingFinish && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirmLongnoseTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmingFinish(false);
          }}
          className="fixed inset-0 z-50 bg-[#18120d]/70 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[#faf4e6] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_10px_0_#231a14] p-6">
            <div className="flex items-center gap-2.5 text-[#872b33] mb-3">
              <ShieldAlert className="w-6 h-6 shrink-0" />
              <h2
                id="confirmLongnoseTitle"
                className="font-display text-xl font-bold text-[#231a14] m-0"
              >
                Confirm Quiz Completion
              </h2>
            </div>

            <p className="text-base text-[#534235] mt-0 mb-4">
              Make sure you have already submitted your answers inside{' '}
              <strong className="text-[#231a14]">Mr. Longnose&apos;s Quiz</strong>. Once you mark it complete, it will be{' '}
              <strong className="text-[#872b33]">locked</strong> and cannot be taken again without a teacher&apos;s key.
            </p>

            <div className="flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmingFinish(false)}
                className="px-4 py-2 rounded-lg border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] font-display text-sm font-bold cursor-pointer"
              >
                Keep Working
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmingFinish(false);
                  onMarkCompleted();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-sm font-bold cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                Mark Complete &amp; Lock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
