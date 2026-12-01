import { BookOpen, X } from 'lucide-react';
import { STORY_CHAPTERS } from '../data/quizData';

interface StoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StoryModal({ isOpen, onClose }: StoryModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="storyModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#18120d]/65 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl max-h-[84vh] flex flex-col bg-[#faf4e6] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_10px_0_#231a14] p-5 sm:p-6">
        <div className="flex items-center justify-between border-b-2 border-[#e6d3ad] pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#2e5d5e]" />
            <h3 id="storyModalTitle" className="font-display text-xl font-bold text-[#231a14] m-0">
              The Story of Mr. Emoji
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close story"
            className="w-9 h-9 rounded-lg border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto pr-2 space-y-5 text-[1.06rem] leading-relaxed text-[#231a14]">
          {STORY_CHAPTERS.map((chapter) => (
            <section
              key={chapter.title}
              className="pb-4 border-b border-dashed border-[#8c621b]/40 last:border-b-0 last:pb-0"
            >
              <h4 className="font-display text-lg font-bold text-[#872b33] mt-0 mb-2">
                {chapter.title}
              </h4>
              <div className="space-y-2.5">
                {chapter.paragraphs.map((para, i) => (
                  <p key={i} className="m-0">
                    {para}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
