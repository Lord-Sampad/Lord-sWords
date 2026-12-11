import React, { useState, useEffect } from 'react';
import { X, BookmarkPlus, Check, Hash } from 'lucide-react';
import { TauriDocxService } from '../../services/tauriDocxService';

interface MarkIndexDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onEntryMarked?: () => void;
}

export const MarkIndexDialog: React.FC<MarkIndexDialogProps> = ({
  isOpen,
  onClose,
  onEntryMarked,
}) => {
  const [mainEntry, setMainEntry] = useState('');
  const [subentry, setSubentry] = useState('');
  const [boldPage, setBoldPage] = useState(false);
  const [italicPage, setItalicPage] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const sel = TauriDocxService.getSelectedText().trim();
      setMainEntry(sel || '');
      setSubentry('');
      setSuccessMsg(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleMark = (markAll: boolean = false) => {
    if (!mainEntry.trim()) return;
    TauriDocxService.markIndexEntry(mainEntry.trim(), subentry.trim() || undefined, {
      markAll,
      boldPage,
      italicPage,
    });
    window.dispatchEvent(
      new CustomEvent('signetword:canvas-updated', {
        detail: { pages: TauriDocxService.getEngine().pages, scrollToCaret: false },
      })
    );
    setSuccessMsg(true);
    if (onEntryMarked) onEntryMarked();
    setTimeout(() => {
      setSuccessMsg(false);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#333] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <BookmarkPlus className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Mark Index Entry</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Main entry:
            </label>
            <input
              type="text"
              value={mainEntry}
              onChange={(e) => setMainEntry(e.target.value)}
              placeholder="e.g. Artificial Intelligence"
              autoFocus
              className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Subentry (optional):
            </label>
            <input
              type="text"
              value={subentry}
              onChange={(e) => setSubentry(e.target.value)}
              placeholder="e.g. machine learning algorithms"
              className="w-full px-2.5 py-1.5 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500"
            />
          </div>

          <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Page number format:
            </span>
            <div className="flex items-center gap-5">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={boldPage}
                  onChange={(e) => setBoldPage(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="font-bold">Bold</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={italicPage}
                  onChange={(e) => setItalicPage(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="italic">Italic</span>
              </label>
            </div>
          </div>

          {successMsg && (
            <div className="p-2 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 rounded border border-green-200 dark:border-green-800 text-[11px] flex items-center gap-1.5 animate-in fade-in">
              <Check className="w-3.5 h-3.5 text-green-600" />
              <span>Index entry marked successfully.</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-2.5 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#2A2A2A] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs transition"
          >
            Close
          </button>
          <button
            onClick={() => handleMark(true)}
            className="px-3.5 py-1.5 rounded bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 font-medium text-xs transition"
          >
            Mark All
          </button>
          <button
            onClick={() => handleMark(false)}
            disabled={!mainEntry.trim()}
            className="px-4 py-1.5 rounded bg-[#185ABD] hover:bg-[#154fa8] text-white font-medium text-xs shadow-xs transition disabled:opacity-50"
          >
            Mark
          </button>
        </div>
      </div>
    </div>
  );
};
