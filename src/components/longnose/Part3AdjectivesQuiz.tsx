import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  PART3_OPTIONS,
  type Part3Question,
} from '../../data/longnoseQuizData';
import { resolveAssetUrl } from '../../utils/assetUrl';

interface Part3AdjectivesQuizProps {
  questions: Part3Question[];
  answers: Record<string, string>;
  onSelectAnswer: (questionId: string, adjective: string) => void;
  onCompletePart: () => void;
}

export function Part3AdjectivesQuiz({
  questions,
  answers,
  onSelectAnswer,
  onCompletePart,
}: Part3AdjectivesQuizProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeQuestion = questions[activeIndex];
  const selectedWord = answers[activeQuestion.id] || '';
  const allAnswered = questions.every((q) => Boolean(answers[q.id]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#e6d3ad] pb-4">
        <div className="space-y-1">
          <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#8c621b] m-0">
            Part 3 of 4 · 2 Marks (1 mark each)
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#231a14] m-0">
            Look at the people. How would you describe them?
          </h2>
          <p className="text-sm text-[#534235] m-0">
            Select the best adjective on the right to complete the sentence under the comic panel.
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
                <span>Question {idx + 1}</span>
                {answered && !isCurrent && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Picture + Fill-in-the-blank Sentence */}
        <div className="lg:col-span-7 bg-[#fffdf7] border-2 border-[#231a14] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-[3px_4px_0_rgba(35,26,20,0.12)]">
          <div className="aspect-[4/3] w-full rounded-lg border-2 border-[#231a14] overflow-hidden bg-[#f3e8cf]">
            <img
              key={activeQuestion.id}
              src={resolveAssetUrl(activeQuestion.image)}
              alt={activeQuestion.altText}
              className="w-full h-full object-cover block"
            />
          </div>

          <div className="bg-[#faf4e6] border-2 border-[#231a14] rounded-xl p-4 text-center">
            <p className="font-display text-xl sm:text-2xl font-bold text-[#231a14] m-0">
              &ldquo;{activeQuestion.sentenceBefore}
              <span className="inline-block min-w-[130px] border-b-[3px] border-[#872b33] px-2 mx-1 text-[#2e5d5e] font-extrabold">
                {selectedWord || '________'}
              </span>
              {activeQuestion.sentenceAfter}&rdquo;
            </p>
          </div>
        </div>

        {/* Right: Selectable Answers */}
        <div className="lg:col-span-5 bg-[#fffdf7] border-2 border-[#231a14] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-6 shadow-[3px_4px_0_rgba(35,26,20,0.12)]">
          <div className="space-y-3">
            <div className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[#534235]">
              Choose an adjective ({activeIndex + 1} of {questions.length})
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {PART3_OPTIONS.map((adj) => {
                const isPicked = selectedWord === adj;
                return (
                  <button
                    key={adj}
                    type="button"
                    onClick={() => onSelectAnswer(activeQuestion.id, adj)}
                    className={`px-4 py-3 rounded-lg border-2 border-[#231a14] text-left font-display text-lg font-bold transition-colors cursor-pointer flex items-center justify-between ${
                      isPicked
                        ? 'bg-[#2e5d5e] text-[#fffaf0] shadow-[2px_2px_0_#231a14]'
                        : 'bg-[#f3e8cf] text-[#231a14] hover:bg-[#ebd18d]'
                    }`}
                  >
                    <span>{adj}</span>
                    {isPicked && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-[#e6d3ad]">
            {activeIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => prev + 1)}
                disabled={!selectedWord}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-sm font-bold shadow-[0_3px_0_#231a14] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <span>Next Picture</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onCompletePart}
                disabled={!allAnswered}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-sm font-bold shadow-[0_3px_0_#231a14] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <span>Continue to Part D</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
