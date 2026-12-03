import { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
} from 'lucide-react';
import {
  PART2_FEELINGS,
  type FeelingId,
  type Part2Prompt,
} from '../../data/longnoseQuizData';
import { MrLongnoseFeelingFaceSvg } from './ComicSprites';

interface Part2SwipeFeelingsProps {
  questions: Part2Prompt[];
  answers: Record<string, FeelingId>;
  onSelectAnswer: (questionId: string, feeling: FeelingId) => void;
  onCompletePart: () => void;
}

export function Part2SwipeFeelings({
  questions,
  answers,
  onSelectAnswer,
  onCompletePart,
}: Part2SwipeFeelingsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [swipeDeltaX, setSwipeDeltaX] = useState(0);
  const startXRef = useRef<number | null>(null);

  const activeQuestion = questions[activeIndex];
  const currentFeeling: FeelingId = answers[activeQuestion.id] ?? 'happy';
  const currentFeelingIdx = PART2_FEELINGS.findIndex(
    (f) => f.id === currentFeeling
  );

  const stepFeeling = (dir: -1 | 1) => {
    const nextIdx =
      (currentFeelingIdx + dir + PART2_FEELINGS.length) % PART2_FEELINGS.length;
    onSelectAnswer(activeQuestion.id, PART2_FEELINGS[nextIdx].id);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    startXRef.current = e.clientX;
    if (!answers[activeQuestion.id]) {
      onSelectAnswer(activeQuestion.id, currentFeeling);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startXRef.current === null) return;
    const delta = e.clientX - startXRef.current;
    setSwipeDeltaX(Math.max(-90, Math.min(90, delta)));
  };

  const handlePointerUp = () => {
    if (startXRef.current === null) return;
    if (swipeDeltaX > 36) {
      stepFeeling(-1);
    } else if (swipeDeltaX < -36) {
      stepFeeling(1);
    }
    startXRef.current = null;
    setSwipeDeltaX(0);
  };

  const handleConfirmAndNext = () => {
    if (!answers[activeQuestion.id]) {
      onSelectAnswer(activeQuestion.id, currentFeeling);
    }
    if (activeIndex < questions.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else {
      onCompletePart();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#e6d3ad] pb-4">
        <div className="space-y-1">
          <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#8c621b] m-0">
            Part 2 of 4 · 3 Marks (1 mark each)
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#231a14] m-0">
            Swipe Mr. Longnose&apos;s face and choose the right feeling!
          </h2>
          <p className="text-sm text-[#534235] m-0">
            Swipe left or right across Mr. Longnose&apos;s face—or click the arrows or buttons—to match what he says.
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
                <span>Q{idx + 1}</span>
                {answered && !isCurrent && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-[#fffdf7] border-2 border-[#231a14] rounded-xl p-6 sm:p-8 space-y-6 shadow-[3px_4px_0_rgba(35,26,20,0.12)]">
        <div className="max-w-xl mx-auto bg-[#faf4e6] border-2 border-[#231a14] rounded-2xl p-5 text-center shadow-[2px_3px_0_#c49234]">
          <p className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[#8c621b] m-0 mb-1">
            Question {activeIndex + 1} of {questions.length} · Mr. Longnose says:
          </p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#231a14] m-0">
            &ldquo;{activeQuestion.quote}&rdquo;
          </p>
        </div>

        <div className="flex flex-col items-center space-y-4">
          <div className="flex items-center gap-3 sm:gap-6">
            <button
              type="button"
              onClick={() => stepFeeling(-1)}
              aria-label="Previous feeling"
              className="w-11 h-11 rounded-full border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                transform: `translateX(${swipeDeltaX}px) rotate(${swipeDeltaX * 0.08}deg)`,
              }}
              className="touch-pan-y select-none cursor-grab active:cursor-grabbing transition-transform duration-75"
            >
              <MrLongnoseFeelingFaceSvg
                feeling={currentFeeling}
                className="w-56 h-52 sm:w-64 sm:h-60"
              />
            </div>

            <button
              type="button"
              onClick={() => stepFeeling(1)}
              aria-label="Next feeling"
              className="w-11 h-11 rounded-full border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#534235]">
            <MoveHorizontal className="w-4 h-4 text-[#2e5d5e]" />
            <span>Swipe his face left or right, or tap a feeling below</span>
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {PART2_FEELINGS.map((feeling) => {
              const active = feeling.id === currentFeeling;
              return (
                <button
                  key={feeling.id}
                  type="button"
                  onClick={() => onSelectAnswer(activeQuestion.id, feeling.id)}
                  className={`px-4 py-2 rounded-lg border-2 border-[#231a14] font-display text-sm sm:text-base font-bold transition-colors cursor-pointer capitalize ${
                    active
                      ? 'bg-[#2e5d5e] text-[#fffaf0] shadow-[2px_2px_0_#231a14]'
                      : 'bg-[#f3e8cf] text-[#231a14] hover:bg-[#ebd18d]'
                  }`}
                >
                  {feeling.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-[#e6d3ad]">
          <button
            type="button"
            onClick={handleConfirmAndNext}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-sm font-bold shadow-[0_3px_0_#231a14] cursor-pointer transition-colors"
          >
            <span>
              {activeIndex < questions.length - 1
                ? 'Confirm & Next Face'
                : 'Continue to Part 3'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
