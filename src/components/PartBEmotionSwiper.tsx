import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { EmotionKey, PartBQuestion } from '../data/quizData';
import {
  StorybookIllustration,
  type AssetStatusEntry,
} from './StorybookIllustration';

interface PartBEmotionSwiperProps {
  questions: PartBQuestion[];
  emotions: EmotionKey[];
  answers: Record<string, EmotionKey>;
  isLocked: boolean;
  assets: Record<string, AssetStatusEntry>;
  onSelectEmotion: (questionId: string, emotion: EmotionKey) => void;
}

export function PartBEmotionSwiper({
  questions,
  emotions,
  answers,
  isLocked,
  assets,
  onSelectEmotion,
}: PartBEmotionSwiperProps) {
  const swipeStartX = useRef<Record<string, number | null>>({});

  const cycleEmotion = (questionId: string, delta: number) => {
    if (isLocked) return;
    const current = answers[questionId] ?? emotions[0];
    const idx = emotions.indexOf(current);
    const nextIdx = (idx + delta + emotions.length) % emotions.length;
    onSelectEmotion(questionId, emotions[nextIdx]);
  };

  return (
    <section
      aria-labelledby="partBTitle"
      className="bg-[#faf4e6] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_8px_0_#231a14] p-5 sm:p-6 mb-7"
    >
      <div className="border-b-2 border-[#e6d3ad] pb-4 mb-5">
        <p className="font-display text-xs font-bold tracking-[0.08em] uppercase text-[#8c621b] mb-1">
          Part B · 2 Marks
        </p>
        <h2 id="partBTitle" className="font-display text-2xl font-bold text-[#231a14] m-0">
          Read Mr. Emoji&apos;s Face
        </h2>
        <p className="text-[#534235] text-base mt-1 mb-0">
          Read Mr. Emoji&apos;s speech bubble below him. Swipe left or right—or click the brass arrows—to choose the matching facial expression.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {questions.map((q, idx) => {
          const currentEmotion = answers[q.id] ?? emotions[0];
          const assetId = `part_b_${currentEmotion}`;

          return (
            <div
              key={q.id}
              className="bg-[#fffdf7] border-2 border-[#231a14] rounded-xl p-5 flex flex-col items-center shadow-[4px_5px_0_rgba(35,26,20,0.12)]"
            >
              <div className="self-start font-display text-xs font-bold uppercase tracking-[0.06em] text-[#2e5d5e] mb-2">
                Question {idx + 1} · 1 Mark
              </div>

              <div className="flex items-center justify-center gap-3 w-full my-1">
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => cycleEmotion(q.id, -1)}
                  aria-label={`Previous face for Question ${idx + 1}`}
                  className="w-11 h-11 rounded-full border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] shadow-[2px_3px_0_#231a14] active:translate-y-0.5 flex items-center justify-center shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5d5e]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div
                  onPointerDown={(e) => {
                    if (isLocked) return;
                    swipeStartX.current[q.id] = e.clientX;
                  }}
                  onPointerUp={(e) => {
                    const start = swipeStartX.current[q.id];
                    swipeStartX.current[q.id] = null;
                    if (isLocked || start === null || start === undefined) return;
                    const dx = e.clientX - start;
                    if (Math.abs(dx) > 26) {
                      cycleEmotion(q.id, dx < 0 ? 1 : -1);
                    }
                  }}
                  className={`w-[208px] h-[208px] rounded-2xl border-2 border-[#231a14] bg-[#f3e8cf] overflow-hidden select-none touch-pan-y shadow-inner ${
                    isLocked ? '' : 'cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <StorybookIllustration
                    assetId={assetId}
                    alt={`Mr. Emoji portrait expression ${idx + 1}`}
                    assetEntry={assets[assetId]}
                  />
                </div>

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => cycleEmotion(q.id, 1)}
                  aria-label={`Next face for Question ${idx + 1}`}
                  className="w-11 h-11 rounded-full border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] shadow-[2px_3px_0_#231a14] active:translate-y-0.5 flex items-center justify-center shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5d5e]"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-2 my-3" role="tablist" aria-label="Expression selector">
                {emotions.map((em, emIdx) => {
                  const isActive = em === currentEmotion;
                  return (
                    <button
                      key={em}
                      type="button"
                      disabled={isLocked}
                      onClick={() => onSelectEmotion(q.id, em)}
                      aria-label={`Choose expression ${emIdx + 1}`}
                      aria-selected={isActive}
                      className={`w-3 h-3 rounded-full border-[1.5px] border-[#231a14] transition-transform cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5d5e] ${
                        isActive ? 'bg-[#c49234] scale-125' : 'bg-[#f3e8cf] hover:bg-[#ebd18d]'
                      }`}
                    />
                  );
                })}
              </div>

              <p className="text-xs italic text-[#534235] mb-3 mt-0">
                Swipe left or right, or tap the arrows to change Mr. Emoji&apos;s face
              </p>

              <div className="speech-bubble-tail relative w-full bg-[#f3e8cf] border-2 border-[#231a14] rounded-xl px-4 py-3.5 text-center font-display text-lg font-semibold text-[#231a14] shadow-[2px_3px_0_rgba(35,26,20,0.1)]">
                {q.speech}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
