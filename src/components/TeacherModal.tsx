import { useState } from 'react';
import { Download, KeyRound, LockOpen, Save, X } from 'lucide-react';
import { QUIZ_CONFIG } from '../data/quizData';

interface TeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  scriptUrl: string;
  onSaveScriptUrl: (url: string) => void;
  isEmojiLocked: boolean;
  isLongnoseLocked: boolean;
  onUnlockEmoji: () => void;
  onUnlockLongnose: () => void;
  onDownloadPdfPreview?: () => string;
}

export function TeacherModal({
  isOpen,
  onClose,
  scriptUrl,
  onSaveScriptUrl,
  isEmojiLocked,
  isLongnoseLocked,
  onUnlockEmoji,
  onUnlockLongnose,
  onDownloadPdfPreview,
}: TeacherModalProps) {
  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [urlDraft, setUrlDraft] = useState(scriptUrl);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setPassword('');
    setUnlocked(false);
    setAuthError(false);
    setStatusMessage(null);
    onClose();
  };

  const handleTryUnlock = () => {
    if (password === QUIZ_CONFIG.TEACHER_PASSWORD) {
      setAuthError(false);
      setUrlDraft(scriptUrl);
      setUnlocked(true);
    } else {
      setAuthError(true);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacherModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-50 bg-[#18120d]/65 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#faf4e6] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_10px_0_#231a14] p-5 sm:p-6">
        <div className="flex items-center justify-between border-b-2 border-[#e6d3ad] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#8c621b]" />
            <h3 id="teacherModalTitle" className="font-display text-xl font-bold text-[#231a14] m-0">
              Teacher Key Access
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!unlocked ? (
          <div>
            <p className="text-sm text-[#534235] mt-0 mb-3">
              Enter the teacher password to unlock quiz resubmission, download graded PDFs, or configure Google Drive submission.
            </p>
            <label className="block mb-3">
              <span className="block font-display text-xs font-bold uppercase tracking-[0.06em] text-[#534235] mb-1">
                Password
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTryUnlock();
                }}
                placeholder="Enter teacher password..."
                autoComplete="off"
                autoFocus
                className="w-full bg-[#fffdf7] border-2 border-[#231a14] rounded-lg px-3 py-2 text-base text-[#231a14] outline-none focus:ring-3 focus:ring-[#c49234]/40"
              />
            </label>
            {authError && (
              <p className="text-sm font-bold text-[#872b33] mt-0 mb-3">
                Incorrect password. Please try again.
              </p>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleTryUnlock}
                className="px-5 py-2.5 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-sm font-bold cursor-pointer transition-colors"
              >
                Unlock
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm font-bold text-[#215738] m-0">
              Teacher Access Granted
            </p>

            <div className="border-t border-dashed border-[#c49234] pt-3.5">
              <h4 className="font-display text-base font-bold text-[#231a14] mt-0 mb-1">
                Submission Locks (1 Attempt Per Quiz)
              </h4>
              <p className="text-sm text-[#534235] mt-0 mb-2.5">
                Unlock either quiz to let a student take and submit it again on this device.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={!isLongnoseLocked}
                  onClick={() => {
                    onUnlockLongnose();
                    setStatusMessage('Mr. Longnose Quiz unlocked.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  <LockOpen className="w-3.5 h-3.5" />
                  Unlock Mr. Longnose
                </button>

                <button
                  type="button"
                  disabled={!isEmojiLocked}
                  onClick={() => {
                    onUnlockEmoji();
                    setStatusMessage('Mr. Emoji Quiz unlocked.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-2 border-[#231a14] bg-[#872b33] hover:bg-[#6e2128] text-[#fffaf0] font-display text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  <LockOpen className="w-3.5 h-3.5" />
                  Unlock Mr. Emoji
                </button>
              </div>
            </div>

            <div className="border-t border-dashed border-[#c49234] pt-3.5">
              <h4 className="font-display text-base font-bold text-[#231a14] mt-0 mb-1">
                Google Apps Script Web App URL (Both Quizzes)
              </h4>
              <p className="text-sm text-[#534235] mt-0 mb-2">
                Pre-configured for both Mr. Longnose and Mr. Emoji PDF uploads to your Google Drive. You can update the deployed <code>/exec</code> URL below if needed.
              </p>
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full bg-[#fffdf7] border-2 border-[#231a14] rounded-lg px-3 py-2 text-sm text-[#231a14] outline-none focus:ring-3 focus:ring-[#c49234]/40 mb-3"
              />
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const cleaned = urlDraft.trim() || QUIZ_CONFIG.APPS_SCRIPT_URL;
                    setUrlDraft(cleaned);
                    onSaveScriptUrl(cleaned);
                    setStatusMessage('Apps Script Web App URL saved in this browser.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] font-display text-xs font-bold text-[#231a14] cursor-pointer transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save URL
                </button>
                {onDownloadPdfPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      const msg = onDownloadPdfPreview();
                      setStatusMessage(msg);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] font-display text-xs font-bold text-[#231a14] cursor-pointer transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Graded PDF
                  </button>
                )}
              </div>
              {statusMessage && (
                <p className="text-sm font-bold text-[#2e5d5e] mt-3 mb-0">
                  {statusMessage}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
