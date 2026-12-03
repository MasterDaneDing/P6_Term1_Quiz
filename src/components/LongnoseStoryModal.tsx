import { useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { LONGNOSE_STORY_PAGES } from '../data/longnoseStory';
import { resolveAssetUrl } from '../utils/assetUrl';

interface LongnoseStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LongnoseStoryModal({ isOpen, onClose }: LongnoseStoryModalProps) {
  const [pageIdx, setPageIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState<Record<number, boolean>>({});

  if (!isOpen) return null;

  const page = LONGNOSE_STORY_PAGES[pageIdx] ?? LONGNOSE_STORY_PAGES[0];
  const totalPages = LONGNOSE_STORY_PAGES.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="longnoseStoryTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#18120d]/65 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-[#faf4e6] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_10px_0_#231a14] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-[#f3e8cf] border-b-2 border-[#231a14]">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-5 h-5 text-[#2e5d5e] shrink-0" />
            <div className="min-w-0">
              <h3
                id="longnoseStoryTitle"
                className="font-display text-lg sm:text-xl font-bold text-[#231a14] m-0 truncate"
              >
                The Story of Mr. Longnose
              </h3>
              <p className="text-xs text-[#534235] m-0 truncate">
                {page.chapter} · Page <span className="tabular-nums">{page.pageNumber}</span> of{' '}
                <span className="tabular-nums">{totalPages}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mr. Longnose story"
            className="w-9 h-9 rounded-lg border-2 border-[#231a14] bg-[#faf4e6] hover:bg-[#ebd18d] text-[#231a14] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Page Body */}
        <div className="overflow-y-auto p-5 sm:p-6 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-[290px_1fr] gap-5 items-start">
            {!imgFailed[page.pageNumber] && (
              <div className="w-full aspect-[4/3] md:aspect-square rounded-xl border-2 border-[#231a14] overflow-hidden bg-[#f3e8cf] shadow-[3px_4px_0_rgba(35,26,20,0.12)]">
                <img
                  src={resolveAssetUrl(page.imageUrl)}
                  alt={`Mr. Longnose page ${page.pageNumber}: ${page.chapter}`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImgFailed((prev) => ({ ...prev, [page.pageNumber]: true }))
                  }
                  className="w-full h-full object-cover block"
                />
              </div>
            )}

            <div className={imgFailed[page.pageNumber] ? 'md:col-span-2' : ''}>
              <div className="font-display text-xs font-bold uppercase tracking-[0.07em] text-[#872b33] mb-2">
                {page.chapter}
              </div>
              <div className="space-y-3 text-lg leading-relaxed text-[#231a14]">
                {page.paragraphs.map((para, i) => (
                  <p key={i} className="m-0">
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Page Controls */}
        <div className="px-5 py-3.5 bg-[#f3e8cf] border-t-2 border-[#231a14] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={pageIdx === 0}
            onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 border-[#231a14] bg-[#faf4e6] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous Page
          </button>

          <label className="flex items-center gap-2 text-xs font-display font-bold text-[#534235]">
            <span>Jump to page:</span>
            <select
              value={pageIdx}
              onChange={(e) => setPageIdx(Number(e.target.value))}
              className="bg-[#fffdf7] border-[1.5px] border-[#231a14] rounded-md px-2 py-1 text-xs font-bold text-[#231a14] cursor-pointer"
            >
              {LONGNOSE_STORY_PAGES.map((p, idx) => (
                <option key={p.pageNumber} value={idx}>
                  Page {p.pageNumber} — {p.chapter}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            disabled={pageIdx === totalPages - 1}
            onClick={() => setPageIdx((p) => Math.min(totalPages - 1, p + 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            Next Page
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
