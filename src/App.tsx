import { IS_STATIC_HOSTING } from './utils/withBase';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  KeyRound,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { ILLUSTRATION_CATALOG } from './data/assetCatalog';
import {
  QUIZ_BANK,
  QUIZ_CONFIG,
  type AdverbWord,
  type ComicPanelItem,
  type EmotionKey,
  type PartBQuestion,
  type PartCQuestion,
} from './data/quizData';
import { buildGradedPdf, gradeQuizAttempt } from './utils/pdfReport';
import type { AssetStatusEntry } from './components/StorybookIllustration';
import { PartAComicStrip } from './components/PartAComicStrip';
import { PartBEmotionSwiper } from './components/PartBEmotionSwiper';
import { PartCAdverbWheel } from './components/PartCAdverbWheel';
import { StoryModal } from './components/StoryModal';
import { LongnoseStoryModal } from './components/LongnoseStoryModal';
import { TeacherModal } from './components/TeacherModal';
import {
  FrontPageHub,
  type QuizCompletionRecord,
} from './components/FrontPageHub';
import { LongnoseQuizView } from './components/LongnoseQuizView';

type ActiveView = 'hub' | 'emoji' | 'longnose';

function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom<T>(arr: T[], count: number): T[] {
  return shuffle(arr).slice(0, count);
}

interface QuizSession {
  attemptId: string;
  partASlots: ComicPanelItem[];
  partATray: ComicPanelItem[];
  partBQuestions: PartBQuestion[];
  partBAnswers: Record<string, EmotionKey>;
  partCQuestions: PartCQuestion[];
  partCAnswers: Record<string, string>;
}

function createFreshQuizSession(): QuizSession {
  const p1 = pickRandom(QUIZ_BANK.partA.panel1Options, 1)[0];
  const branch = pickRandom(QUIZ_BANK.partA.branches, 1)[0];

  const targetPanels: ComicPanelItem[] = [p1, ...branch.panels];

  const otherP1 = QUIZ_BANK.partA.panel1Options.filter((o) => o.id !== p1.id);
  const otherBranchPanels = QUIZ_BANK.partA.branches
    .filter((b) => b.id !== branch.id)
    .flatMap((b) => b.panels)
    .filter((p) => p.slot === 2 || p.slot === 4);

  const distractors = pickRandom([...otherP1, ...otherBranchPanels], 3);
  const partATray = shuffle([...targetPanels, ...distractors]);

  const partBQuestions = pickRandom(QUIZ_BANK.partB.questions, 2);
  const partBAnswers: Record<string, EmotionKey> = {};
  for (const q of partBQuestions) {
    const others = QUIZ_BANK.partB.emotions.filter((e) => e !== q.correctEmotion);
    partBAnswers[q.id] = pickRandom(others, 1)[0];
  }

  const partCQuestions = pickRandom(QUIZ_BANK.partC.questions, 3);
  const partCAnswers: Record<string, string> = {};
  for (const q of partCQuestions) {
    partCAnswers[q.id] = '';
  }

  return {
    attemptId: 'ME-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
    partASlots: targetPanels,
    partATray,
    partBQuestions,
    partBAnswers,
    partCQuestions,
    partCAnswers,
  };
}

function buildInitialAssetMap(): Record<string, AssetStatusEntry> {
  const map: Record<string, AssetStatusEntry> = {};
  for (const spec of ILLUSTRATION_CATALOG) {
    map[spec.id] = spec.builtinUrl
      ? { id: spec.id, url: spec.builtinUrl, source: 'builtin' }
      : { id: spec.id, url: null, source: 'svg-fallback' };
  }
  return map;
}

function loadCompletionRecord(key: string): QuizCompletionRecord | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as QuizCompletionRecord) : null;
  } catch {
    return null;
  }
}

interface SubmissionFeedback {
  kind: 'success' | 'warning' | 'error';
  title: string;
  detail: string;
  subDetail?: string;
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('hub');

  const [session, setSession] = useState<QuizSession>(() => createFreshQuizSession());
  const [partAPlaced, setPartAPlaced] = useState<Record<number, ComicPanelItem>>({});
  const [selectedTrayPanelId, setSelectedTrayPanelId] = useState<string | null>(null);
  const [partBAnswers, setPartBAnswers] = useState<Record<string, EmotionKey>>(
    () => session.partBAnswers
  );
  const [partCAnswers, setPartCAnswers] = useState<Record<string, string>>(
    () => session.partCAnswers
  );

  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<SubmissionFeedback | null>(null);

  const [emojiCompletion, setEmojiCompletion] = useState<QuizCompletionRecord | null>(() =>
    loadCompletionRecord(QUIZ_CONFIG.LOCK_STORAGE_KEY)
  );
  const [longnoseCompletion, setLongnoseCompletion] =
    useState<QuizCompletionRecord | null>(() =>
      loadCompletionRecord(QUIZ_CONFIG.LONGNOSE_LOCK_STORAGE_KEY)
    );

  const [scriptUrl, setScriptUrl] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('script');
    if (fromQuery && fromQuery.trim()) return fromQuery.trim();
    const fromStorage = localStorage.getItem(QUIZ_CONFIG.SCRIPT_URL_STORAGE_KEY);
    if (fromStorage && fromStorage.trim()) return fromStorage.trim();
    return QUIZ_CONFIG.APPS_SCRIPT_URL.trim();
  });

  const [assets, setAssets] = useState<Record<string, AssetStatusEntry>>(() =>
    buildInitialAssetMap()
  );

  const [isEmojiStoryOpen, setIsEmojiStoryOpen] = useState(false);
  const [isLongnoseStoryOpen, setIsLongnoseStoryOpen] = useState(false);
  const [isTeacherOpen, setIsTeacherOpen] = useState(false);

  const studentNameRef = useRef<HTMLInputElement>(null);
  const studentClassRef = useRef<HTMLInputElement>(null);
  const isEmojiLocked = emojiCompletion !== null;
  const isLongnoseLocked = longnoseCompletion !== null;
  const hasStudentDetails =
    studentName.trim().length > 0 && studentClass.trim().length > 0;

  // Sync generated watercolor plates from server on mount
  useEffect(() => {
    if (IS_STATIC_HOSTING) return;
    let active = true;
    fetch('/api/assets/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { assets?: Record<string, AssetStatusEntry> } | null) => {
        if (active && data?.assets) {
          setAssets((prev) => ({ ...prev, ...data.assets }));
        }
      })
      .catch(() => {
        // Keep built-in plates seamlessly
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePlacePanel = useCallback(
    (panelId: string, targetSlot: number) => {
      if (isEmojiLocked) return;
      const panel = session.partATray.find((p) => p.id === panelId);
      if (!panel) return;
      setPartAPlaced((prev) => {
        const next: Record<number, ComicPanelItem> = {};
        for (const [slotKey, placedPanel] of Object.entries(prev)) {
          if (placedPanel.id !== panelId) {
            next[Number(slotKey)] = placedPanel;
          }
        }
        next[targetSlot] = panel;
        return next;
      });
      setSelectedTrayPanelId(null);
    },
    [isEmojiLocked, session.partATray]
  );

  const handleRemoveFromSlot = useCallback(
    (slotNumber: number) => {
      if (isEmojiLocked) return;
      setPartAPlaced((prev) => {
        const next = { ...prev };
        delete next[slotNumber];
        return next;
      });
    },
    [isEmojiLocked]
  );

  const handleSelectAdverb = useCallback(
    (questionId: string, adverb: AdverbWord) => {
      if (isEmojiLocked) return;
      setPartCAnswers((prev) => ({
        ...prev,
        [questionId]: adverb,
      }));
    },
    [isEmojiLocked]
  );

  const handleNewRandomQuiz = () => {
    if (isEmojiLocked) return;
    const fresh = createFreshQuizSession();
    setSession(fresh);
    setPartAPlaced({});
    setSelectedTrayPanelId(null);
    setPartBAnswers(fresh.partBAnswers);
    setPartCAnswers(fresh.partCAnswers);
    setFeedback(null);
  };

  const buildCurrentReport = () =>
    gradeQuizAttempt({
      studentName,
      studentClass,
      attemptId: session.attemptId,
      partASlots: session.partASlots,
      partAPlaced,
      partBQuestions: session.partBQuestions,
      partBAnswers,
      partCQuestions: session.partCQuestions,
      partCAnswers,
    });

  const lockEmojiQuiz = (record: QuizCompletionRecord) => {
    localStorage.setItem(QUIZ_CONFIG.LOCK_STORAGE_KEY, JSON.stringify(record));
    setEmojiCompletion(record);
  };

  const handleMarkLongnoseComplete = useCallback(() => {
    const record: QuizCompletionRecord = {
      studentName: studentName.trim() || undefined,
      studentClass: studentClass.trim() || undefined,
      submittedAt: new Date().toLocaleString(),
    };
    localStorage.setItem(
      QUIZ_CONFIG.LONGNOSE_LOCK_STORAGE_KEY,
      JSON.stringify(record)
    );
    setLongnoseCompletion(record);
    setActiveView('hub');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [studentName, studentClass]);

  const handleFinishEmoji = async () => {
    if (isEmojiLocked || isSubmitting) return;

    if (!studentName.trim()) {
      setFeedback({
        kind: 'warning',
        title: 'Please enter your Student Name',
        detail: 'Type your full name at the top of the quiz before clicking Finished.',
      });
      studentNameRef.current?.focus();
      return;
    }

    if (!studentClass.trim()) {
      setFeedback({
        kind: 'warning',
        title: 'Please enter your Class / Group',
        detail: 'Type your class at the top of the quiz before clicking Finished.',
      });
      studentClassRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const report = buildCurrentReport();
      const { doc, filename, pdfBase64 } = buildGradedPdf(report);

      if (!scriptUrl) {
        doc.save(filename);
        lockEmojiQuiz({
          studentName: report.studentName,
          studentClass: report.studentClass,
          score: report.total,
          maxScore: report.maxTotal,
          submittedAt: report.submittedAt,
        });
        setFeedback({
          kind: 'success',
          title: `Submitted! Final Score: ${report.total} / ${report.maxTotal}`,
          detail: `Part A: ${report.partAScore}/5 · Part B: ${report.partBScore}/2 · Part C: ${report.partCScore}/3`,
          subDetail: `Your graded PDF (${filename}) has been downloaded and this quiz is now marked complete and locked.`,
        });
        setIsSubmitting(false);
        return;
      }

      const response = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ pdfBase64, filename }),
        redirect: 'follow',
      });

      const text = await response.text();
      let parsed: { status?: string; message?: string; fileId?: string } | null = null;
      try {
        parsed = JSON.parse(text) as { status?: string; message?: string; fileId?: string };
      } catch {
        // Non-JSON Apps Script success response
      }

      if (!response.ok || (parsed && parsed.status === 'error')) {
        throw new Error((parsed && parsed.message) || `HTTP ${response.status}`);
      }

      lockEmojiQuiz({
        studentName: report.studentName,
        studentClass: report.studentClass,
        score: report.total,
        maxScore: report.maxTotal,
        submittedAt: report.submittedAt,
      });

      setFeedback({
        kind: 'success',
        title: `Well done, ${report.studentName}! Your quiz has been sent to Google Drive.`,
        detail: `Final Score: ${report.total} / ${report.maxTotal} (Part A: ${report.partAScore}/5 · Part B: ${report.partBScore}/2 · Part C: ${report.partCScore}/3)`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setFeedback({
        kind: 'error',
        title: 'Could not send to Google Drive',
        detail: msg,
        subDetail:
          'Check your internet connection or ask your teacher to verify the Apps Script URL in the Teacher Key menu.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveScriptUrl = (url: string) => {
    setScriptUrl(url);
    localStorage.setItem(QUIZ_CONFIG.SCRIPT_URL_STORAGE_KEY, url);
  };

  const handleUnlockEmoji = () => {
    localStorage.removeItem(QUIZ_CONFIG.LOCK_STORAGE_KEY);
    setEmojiCompletion(null);
    setFeedback(null);
  };

  const handleUnlockLongnose = () => {
    localStorage.removeItem(QUIZ_CONFIG.LONGNOSE_LOCK_STORAGE_KEY);
    setLongnoseCompletion(null);
  };

  const handleDownloadPdfPreview = () => {
    const report = buildCurrentReport();
    const { doc, filename } = buildGradedPdf(report);
    doc.save(filename);
    return `Downloaded ${filename} (${report.total}/${report.maxTotal}).`;
  };

  const partAPlacedCount = Object.keys(partAPlaced).length;
  const partCAnsweredCount = session.partCQuestions.filter((q) =>
    Boolean(partCAnswers[q.id])
  ).length;

  return (
    <>
      {activeView === 'hub' && (
        <FrontPageHub
          studentName={studentName}
          studentClass={studentClass}
          onStudentNameChange={setStudentName}
          onStudentClassChange={setStudentClass}
          longnoseCompletion={longnoseCompletion}
          emojiCompletion={emojiCompletion}
          onStartLongnose={() => {
            if (!isLongnoseLocked && hasStudentDetails) {
              setActiveView('longnose');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onStartEmoji={() => {
            if (!isEmojiLocked && hasStudentDetails) {
              setActiveView('emoji');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onOpenLongnoseStory={() => setIsLongnoseStoryOpen(true)}
          onOpenEmojiStory={() => setIsEmojiStoryOpen(true)}
          onOpenTeacher={() => setIsTeacherOpen(true)}
        />
      )}

      {activeView === 'longnose' && (
        <LongnoseQuizView
          studentName={studentName}
          studentClass={studentClass}
          onBackToHub={() => {
            setActiveView('hub');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenStory={() => setIsLongnoseStoryOpen(true)}
          onMarkCompleted={handleMarkLongnoseComplete}
        />
      )}

      {activeView === 'emoji' && (
        <div className="min-h-screen relative">
          <div
            className="storybook-backdrop fixed inset-0 pointer-events-none z-0"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-[1080px] mx-auto px-4 sm:px-5 pt-6 pb-16">
            {/* Masthead */}
            <header className="relative bg-gradient-to-b from-[#faf4e6] to-[#f3e8cf] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_10px_0_#231a14,0_18px_34px_rgba(35,26,20,0.14)] px-5 sm:px-6 pt-4 pb-6 mb-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[6px] border-[1.5px] border-[#c49234] rounded-[9px]"
              />

              {/* Top Deco & Utility Row */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-dashed border-[#8c621b]/45 pb-3 mb-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('hub');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-[1.5px] border-[#231a14] bg-[#faf4e6] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Quiz Hall
                  </button>
                  <span className="font-display italic text-sm text-[#534235] hidden sm:inline">
                    1920s Storybook Comprehension Quiz · 10 Marks
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEmojiStoryOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-[1.5px] border-[#231a14] bg-[#e0ecea] hover:bg-[#ebd18d] text-[#2e5d5e] hover:text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Read Story
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsTeacherOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-[1.5px] border-[#231a14] bg-[#e6d3ad] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    Teacher Key
                  </button>
                </div>
              </div>

              {/* Title Row */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-5">
                <div className="flex items-center gap-4">
                  <div
                    aria-hidden="true"
                    className="shrink-0 bg-[#faf4e6] border-2 border-[#231a14] rounded-full p-1 shadow-[3px_3px_0_#c49234]"
                  >
                    <svg viewBox="0 0 80 80" width="60" height="60">
                      <circle
                        cx="40"
                        cy="40"
                        r="34"
                        fill="#f7c828"
                        stroke="#241b14"
                        strokeWidth="3"
                      />
                      <ellipse cx="30" cy="33" rx="4.2" ry="6.2" fill="#241b14" />
                      <ellipse cx="50" cy="33" rx="4.2" ry="6.2" fill="#241b14" />
                      <path
                        d="M24 47 Q40 61 56 47"
                        fill="none"
                        stroke="#241b14"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <h1 className="font-display-ornate text-2xl sm:text-4xl font-bold leading-tight text-[#231a14] m-0 [text-wrap:balance]">
                      Mr. Emoji &amp; Friends
                    </h1>
                    <p className="font-display italic text-[#872b33] text-base sm:text-lg mt-0.5 mb-0">
                      Starring Mr. Emoji, Flooby McWooby &amp; Mary Dove
                    </p>
                  </div>
                </div>

                {!isEmojiLocked && (
                  <button
                    type="button"
                    onClick={handleNewRandomQuiz}
                    title="Shuffle a new randomized quiz set"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-[1.5px] border-[#231a14] bg-[#faf4e6] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    New Set
                  </button>
                )}
              </div>

              {/* Student Details Strip */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-[1fr_180px_auto] gap-3.5 items-end">
                <label className="flex flex-col gap-1">
                  <span className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[#534235]">
                    Student Name
                  </span>
                  <input
                    ref={studentNameRef}
                    type="text"
                    maxLength={60}
                    disabled={isEmojiLocked}
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Type your full name..."
                    autoComplete="name"
                    className="bg-[#fffdf7] border-2 border-[#231a14] rounded-lg px-3 py-2 text-base text-[#231a14] outline-none focus:ring-3 focus:ring-[#c49234]/40 disabled:opacity-65"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[#534235]">
                    Class / Group
                  </span>
                  <input
                    ref={studentClassRef}
                    type="text"
                    maxLength={24}
                    disabled={isEmojiLocked}
                    value={studentClass}
                    onChange={(e) => setStudentClass(e.target.value)}
                    placeholder="e.g. 6A"
                    className="bg-[#fffdf7] border-2 border-[#231a14] rounded-lg px-3 py-2 text-base text-[#231a14] outline-none focus:ring-3 focus:ring-[#c49234]/40 disabled:opacity-65"
                  />
                </label>

                <div className="bg-[#2e5d5e] text-[#faf4e6] border-2 border-[#231a14] rounded-[10px] px-4 py-2 text-center shadow-[2px_3px_0_#231a14]">
                  <span className="block text-[11px] uppercase tracking-[0.08em] opacity-85">
                    Total
                  </span>
                  <strong className="font-display text-lg tabular-nums">10 Marks</strong>
                </div>
              </div>

              {isEmojiLocked && (
                <div
                  role="status"
                  className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 bg-[#f6e3e5] border-2 border-[#872b33] rounded-[10px] px-4 py-3 text-[#872b33]"
                >
                  <div className="flex items-start gap-3">
                    <Lock className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <strong className="block font-display">Quiz Already Submitted</strong>
                      <span>
                        Submitted by {emojiCompletion.studentName || 'student'} (
                        {emojiCompletion.score ?? '?'}/10) on{' '}
                        {emojiCompletion.submittedAt || 'this device'}.
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('hub')}
                    className="px-3.5 py-1.5 rounded-lg border-2 border-[#231a14] bg-[#faf4e6] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    Return to Quiz Hall
                  </button>
                </div>
              )}
            </header>

            {/* Main Quiz Sections */}
            <main>
              <PartAComicStrip
                slots={session.partASlots}
                trayPanels={session.partATray}
                placed={partAPlaced}
                selectedTrayPanelId={selectedTrayPanelId}
                isLocked={isEmojiLocked}
                assets={assets}
                onSelectTrayPanel={setSelectedTrayPanelId}
                onPlacePanel={handlePlacePanel}
                onRemoveFromSlot={handleRemoveFromSlot}
                onResetAll={() => {
                  setPartAPlaced({});
                  setSelectedTrayPanelId(null);
                }}
              />

              <PartBEmotionSwiper
                questions={session.partBQuestions}
                emotions={QUIZ_BANK.partB.emotions}
                answers={partBAnswers}
                isLocked={isEmojiLocked}
                assets={assets}
                onSelectEmotion={(qId, emotion) =>
                  setPartBAnswers((prev) => ({ ...prev, [qId]: emotion }))
                }
              />

              <PartCAdverbWheel
                questions={session.partCQuestions}
                adverbs={QUIZ_BANK.partC.adverbs}
                answers={partCAnswers}
                isLocked={isEmojiLocked}
                assets={assets}
                onSelectAdverb={handleSelectAdverb}
              />

              {/* Submit Footer */}
              <section className="bg-gradient-to-b from-[#f3e8cf] to-[#e6d3ad] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_8px_0_#231a14] p-6 text-center">
                <p className="text-[#534235] text-base mt-0 mb-4">
                  Progress: Part A{' '}
                  <strong className="tabular-nums text-[#231a14]">
                    {partAPlacedCount}/5
                  </strong>{' '}
                  · Part B <strong className="tabular-nums text-[#231a14]">2/2</strong> ·
                  Part C{' '}
                  <strong className="tabular-nums text-[#231a14]">
                    {partCAnsweredCount}/3
                  </strong>
                  . You can only submit this quiz once.
                </p>

                <button
                  type="button"
                  disabled={isEmojiLocked || isSubmitting}
                  onClick={handleFinishEmoji}
                  className="inline-flex items-center justify-center gap-3 bg-gradient-to-b from-[#a6343e] to-[#872b33] text-[#fffaf0] border-[3px] border-[#231a14] rounded-xl px-9 py-3.5 font-display-ornate text-xl font-bold tracking-[0.04em] shadow-[0_5px_0_#231a14] hover:-translate-y-0.5 hover:shadow-[0_7px_0_#231a14] active:translate-y-0.5 active:shadow-[0_2px_0_#231a14] disabled:bg-[#8a7f76] disabled:from-[#8a7f76] disabled:to-[#7a7068] disabled:cursor-not-allowed disabled:opacity-80 cursor-pointer transition-all"
                >
                  {isEmojiLocked
                    ? 'Submitted & Locked'
                    : isSubmitting
                      ? 'Grading & Sending...'
                      : 'Finished!'}
                </button>

                {feedback && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`mt-5 p-4 rounded-xl border-2 text-left flex flex-wrap items-start justify-between gap-4 ${
                      feedback.kind === 'success'
                        ? 'bg-[#e6f2ea] border-[#2c6e49] text-[#1d4d32]'
                        : feedback.kind === 'warning'
                          ? 'bg-[#fff6dc] border-[#8c621b] text-[#3d2d11]'
                          : 'bg-[#f6e3e5] border-[#872b33] text-[#6d1f26]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {feedback.kind === 'success' ? (
                        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1 text-base">
                        <div className="font-display font-bold">{feedback.title}</div>
                        <div>{feedback.detail}</div>
                        {feedback.subDetail && (
                          <div className="text-sm opacity-90">{feedback.subDetail}</div>
                        )}
                      </div>
                    </div>

                    {isEmojiLocked && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveView('hub');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-4 py-2 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-xs font-bold whitespace-nowrap cursor-pointer"
                      >
                        Back to Quiz Hall
                      </button>
                    )}
                  </div>
                )}
              </section>
            </main>
          </div>
        </div>
      )}

      {/* Shared Modals */}
      <StoryModal
        isOpen={isEmojiStoryOpen}
        onClose={() => setIsEmojiStoryOpen(false)}
      />

      <LongnoseStoryModal
        isOpen={isLongnoseStoryOpen}
        onClose={() => setIsLongnoseStoryOpen(false)}
      />

      <TeacherModal
        isOpen={isTeacherOpen}
        onClose={() => setIsTeacherOpen(false)}
        scriptUrl={scriptUrl}
        onSaveScriptUrl={handleSaveScriptUrl}
        isEmojiLocked={isEmojiLocked}
        isLongnoseLocked={isLongnoseLocked}
        onUnlockEmoji={handleUnlockEmoji}
        onUnlockLongnose={handleUnlockLongnose}
        onDownloadPdfPreview={activeView === 'emoji' ? handleDownloadPdfPreview : undefined}
      />
    </>
  );
}
