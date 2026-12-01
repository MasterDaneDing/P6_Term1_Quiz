import type { AdverbWord, PartCQuestion } from '../data/quizData';
import {
  StorybookIllustration,
  type AssetStatusEntry,
} from './StorybookIllustration';

interface PartCAdverbsProps {
  questions: PartCQuestion[];
  adverbs: AdverbWord[];
  answers: Record<string, string>;
  isLocked: boolean;
  assets: Record<string, AssetStatusEntry>;
  onSelectAdverb: (questionId: string, adverb: AdverbWord) => void;
}

export function PartCAdverbWheel({
  questions,
  adverbs,
  answers,
  isLocked,
  assets,
  onSelectAdverb,
}: PartCAdverbsProps) {
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;

  return (
    <section
      aria-labelledby="partCTitle"
      className="bg-[#faf4e6] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_8px_0_#231a14] p-5 sm:p-6 mb-7"
    >
      <div className="border-b-2 border-[#e6d3ad] pb-4 mb-5">
        <p className="font-display text-xs font-bold tracking-[0.08em] uppercase text-[#8c621b] mb-1">
          Part C · 3 Marks · <span className="tabular-nums">{answeredCount}/3</span> Selected
        </p>
        <h2 id="partCTitle" className="font-display text-2xl font-bold text-[#231a14] m-0">
          Choose the Matching Adverb
        </h2>
        <p className="text-[#534235] text-base mt-1 mb-0">
          Look closely at each 1920s illustration and select the adverb that best completes the sentence.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {questions.map((q, idx) => {
          const selectedAdverb = answers[q.id] || '';

          return (
            <div
              key={q.id}
              className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-center bg-[#fffdf7] border-2 border-[#231a14] rounded-xl p-4 sm:p-5 shadow-[4px_5px_0_rgba(35,26,20,0.12)]"
            >
              {/* 1920s Watercolor Scene Plate */}
              <div className="aspect-square w-full max-w-[240px] mx-auto border-2 border-[#231a14] rounded-[10px] overflow-hidden bg-[#f3e8cf] shadow-[2px_3px_0_#c49234]">
                <StorybookIllustration
                  assetId={q.assetId}
                  alt={q.alt}
                  assetEntry={assets[q.assetId]}
                />
              </div>

              {/* Sentence & Adverb Selection Buttons */}
              <div className="flex flex-col gap-4">
                <div className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[#2e5d5e]">
                  Question {idx + 1} · 1 Mark
                </div>

                <p className="font-display text-xl sm:text-2xl leading-relaxed m-0 text-[#231a14]">
                  {q.beforeBlank}{' '}
                  <span
                    className={`inline-block min-w-[124px] px-3 py-0.5 mx-1 border-b-[3px] border-[#872b33] rounded-t-md text-center ${
                      selectedAdverb
                        ? 'bg-[#e0ecea] text-[#2e5d5e] font-extrabold'
                        : 'bg-[#f3e8cf] text-[#534235] italic font-normal'
                    }`}
                  >
                    {selectedAdverb || '_______'}
                  </span>{' '}
                  {q.afterBlank}
                </p>

                <div
                  className="flex flex-wrap gap-2.5 pt-1"
                  role="group"
                  aria-label={`Adverb choices for Question ${idx + 1}`}
                >
                  {adverbs.map((adv) => {
                    const isSelected = selectedAdverb === adv;
                    return (
                      <button
                        key={adv}
                        type="button"
                        disabled={isLocked}
                        aria-pressed={isSelected}
                        onClick={() => onSelectAdverb(q.id, adv)}
                        className={`min-h-[44px] px-4 py-2 rounded-lg border-2 border-[#231a14] font-display text-base font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5d5e] ${
                          isSelected
                            ? 'bg-[#2e5d5e] text-[#fffaf0] shadow-[2px_2px_0_#231a14]'
                            : 'bg-[#f3e8cf] text-[#231a14] hover:bg-[#ebd18d] shadow-[2px_3px_0_rgba(35,26,20,0.18)]'
                        }`}
                      >
                        {adv}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
