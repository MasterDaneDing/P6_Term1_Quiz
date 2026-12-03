import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Hand } from 'lucide-react';
import {
  PART1_CHARACTERS,
  type JobRoleId,
  type Part1Prompt,
} from '../../data/longnoseQuizData';
import {
  DraggableJobCharacterSvg,
  MrLongnoseInterviewerSvg,
} from './ComicSprites';

interface Part1DragInterviewProps {
  questions: Part1Prompt[];
  answers: Record<string, JobRoleId>;
  onSelectAnswer: (questionId: string, role: JobRoleId) => void;
  onCompletePart: () => void;
}

const QUESTION_LETTERS = ['A', 'B', 'C'];

export function Part1DragInterview({
  questions,
  answers,
  onSelectAnswer,
  onCompletePart,
}: Part1DragInterviewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [draggingRole, setDraggingRole] = useState<JobRoleId | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isOverDropZone, setIsOverDropZone] = useState(false);
  const dragStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const dropZoneRef = useRef<HTMLDivElement | null>(null);

  const activeQuestion = questions[activeIndex];
  const selectedRole = answers[activeQuestion.id];

  const checkDropZoneHit = (clientX: number, clientY: number): boolean => {
    const el = dropZoneRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const pad = 28;
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    );
  };

  useEffect(() => {
    if (!draggingRole) return;

    const handlePointerMove = (e: PointerEvent) => {
      setDragPos({ x: e.clientX, y: e.clientY });
      setIsOverDropZone(checkDropZoneHit(e.clientX, e.clientY));
    };

    const handlePointerUp = (e: PointerEvent) => {
      const hit = checkDropZoneHit(e.clientX, e.clientY);
      const start = dragStartPosRef.current;
      const movedDist = start
        ? Math.hypot(e.clientX - start.x, e.clientY - start.y)
        : 999;

      // Support both dragging into the drop zone AND quick tap/click on a character
      if (hit || movedDist < 10) {
        onSelectAnswer(activeQuestion.id, draggingRole);
      }

      setDraggingRole(null);
      setIsOverDropZone(false);
      dragStartPosRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [draggingRole, activeQuestion.id, onSelectAnswer]);

  const startDrag = (role: JobRoleId, e: React.PointerEvent) => {
    e.preventDefault();
    dragStartPosRef.current = { x: e.clientX, y: e.clientY };
    setDraggingRole(role);
    setDragPos({ x: e.clientX, y: e.clientY });
    setIsOverDropZone(checkDropZoneHit(e.clientX, e.clientY));
  };

  const allAnswered = questions.every((q) => Boolean(answers[q.id]));
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#e6d3ad] pb-4">
        <div className="space-y-1">
          <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#8c621b] m-0">
            Part 1 of 4 · 3 Marks (1 mark each)
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#231a14] m-0">
            Help Mr. Longnose interview the right people!
          </h2>
          <p className="text-sm text-[#534235] m-0">
            Drag (or tap) one of the 7 people below to bring them over to Mr. Longnose&apos;s microphone.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {questions.map((q, idx) => {
            const isCurrent = idx === activeIndex;
            const answered = Boolean(answers[q.id]);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[42px] py-1.5 px-3.5 rounded-lg font-display text-sm font-bold border-2 border-[#231a14] transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isCurrent
                    ? 'bg-[#231a14] text-[#faf4e6]'
                    : answered
                      ? 'bg-[#e0ecea] text-[#2e5d5e]'
                      : 'bg-[#f3e8cf] text-[#231a14] hover:bg-[#ebd18d]'
                }`}
              >
                <span>Question {QUESTION_LETTERS[idx]}</span>
                {answered && !isCurrent && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interview Stage */}
      <div
        ref={dropZoneRef}
        className={`relative bg-[#fffdf7] border-2 border-[#231a14] rounded-xl p-5 sm:p-7 transition-all shadow-[3px_4px_0_rgba(35,26,20,0.12)] ${
          isOverDropZone ? 'ring-4 ring-[#c49234]' : ''
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 flex flex-col sm:flex-row items-center gap-4">
            <MrLongnoseInterviewerSvg className="w-36 h-44 sm:w-44 sm:h-52 shrink-0" />
            <div className="relative bg-[#faf4e6] border-2 border-[#231a14] rounded-2xl p-5 shadow-[2px_3px_0_#c49234] flex-1">
              <div className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[#8c621b] mb-1">
                Question {QUESTION_LETTERS[activeIndex]} · Mr. Longnose says:
              </div>
              <p className="font-display text-xl sm:text-2xl font-bold text-[#231a14] leading-snug m-0">
                &ldquo;{activeQuestion.quote}&rdquo;
              </p>
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col items-center justify-center">
            <div
              className={`w-full min-h-[180px] rounded-xl border-2 border-dashed p-4 flex flex-col items-center justify-center text-center transition-all ${
                isOverDropZone
                  ? 'border-[#2e5d5e] bg-[#e0ecea] scale-[1.02]'
                  : selectedRole
                    ? 'border-[#2c6e49] bg-[#e6f2ea]'
                    : 'border-[#8c621b] bg-[#f3e8cf]/65'
              }`}
            >
              {selectedRole ? (
                <div className="flex flex-col items-center gap-1">
                  <DraggableJobCharacterSvg
                    role={selectedRole}
                    shocked={false}
                    className="w-24 h-28"
                  />
                  <span className="font-display text-base font-bold text-[#231a14]">
                    {PART1_CHARACTERS.find((c) => c.id === selectedRole)?.label}
                  </span>
                  <span className="text-xs text-[#215738] font-semibold">
                    Ready for interview (drag or tap another person to change)
                  </span>
                </div>
              ) : (
                <div className="space-y-2 text-[#534235]">
                  <Hand className="w-8 h-8 mx-auto text-[#2e5d5e]" />
                  <p className="font-display text-base font-bold text-[#231a14] m-0">
                    Drop the guest here!
                  </p>
                  <p className="text-xs m-0">
                    Drag or tap one of the 7 people standing below
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 7 Characters */}
      <div className="bg-[#f3e8cf] border-2 border-dashed border-[#8c621b] rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between text-xs font-display font-bold text-[#534235]">
          <span>Drag or tap a person to bring them to Mr. Longnose</span>
          <span className="hidden sm:inline">7 Characters Available</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {PART1_CHARACTERS.map((char) => {
            const isBeingDragged = draggingRole === char.id;
            const isSelectedForCurrent = selectedRole === char.id;
            return (
              <div
                key={char.id}
                onPointerDown={(e) => startDrag(char.id, e)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectAnswer(activeQuestion.id, char.id);
                  }
                }}
                aria-label={`Choose ${char.label}`}
                className={`touch-none select-none bg-[#fffdf7] border-2 rounded-xl p-2.5 flex flex-col items-center justify-between cursor-grab active:cursor-grabbing transition-all ${
                  isBeingDragged
                    ? 'opacity-30 border-dashed border-[#8c621b] scale-95'
                    : isSelectedForCurrent
                      ? 'border-[#2e5d5e] ring-3 ring-[#2e5d5e]/35 bg-[#e0ecea]/40'
                      : 'border-[#231a14] hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#231a14]'
                }`}
              >
                <DraggableJobCharacterSvg
                  role={char.id}
                  shocked={isBeingDragged}
                  className="w-20 h-24 pointer-events-none"
                />
                <span className="mt-1 font-display text-xs sm:text-sm font-bold text-[#231a14] text-center pointer-events-none">
                  {char.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Comic Ghost */}
      {draggingRole && (
        <div
          className="fixed z-50 pointer-events-none select-none"
          style={{
            left: dragPos.x,
            top: dragPos.y,
            transform: 'translate(-50%, -55%) scale(1.15)',
          }}
        >
          <div className="bg-[#fffdf7]/95 border-2 border-[#872b33] rounded-2xl p-2 shadow-xl flex flex-col items-center">
            <DraggableJobCharacterSvg
              role={draggingRole}
              shocked={true}
              className="w-24 h-28"
            />
            <span className="font-display text-xs font-extrabold text-[#872b33]">
              WHOA!!
            </span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="text-xs font-semibold text-[#534235]">
          Answered <span className="tabular-nums">{answeredCount}</span> of{' '}
          {questions.length} in Part 1
        </div>

        {activeIndex < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => prev + 1)}
            disabled={!selectedRole}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-sm font-bold shadow-[0_3px_0_#231a14] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <span>Next Question ({QUESTION_LETTERS[activeIndex + 1]})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onCompletePart}
            disabled={!allAnswered}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-sm font-bold shadow-[0_3px_0_#231a14] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <span>Continue to Part 2</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
