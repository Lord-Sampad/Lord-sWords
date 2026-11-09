import React from 'react';
import { BookOpen, X, Sparkles, EyeOff, Plus } from 'lucide-react';
import { SpellPopoverState } from './canvasUtils';

export interface SpellingPopoverProps {
  spellPopover: SpellPopoverState;
  spellPopoverRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onReplaceWord: (word: string, replacement: string, all?: boolean) => void;
  onIgnoreOnce?: (word: string) => void;
  onIgnoreAll: (word: string) => void;
  onAddToDictionary: (word: string) => void;
  onOpenSpellingDialog: () => void;
}

export const SpellingPopover: React.FC<SpellingPopoverProps> = React.memo(({
  spellPopover,
  spellPopoverRef,
  onClose,
  onReplaceWord,
  onIgnoreOnce,
  onIgnoreAll,
  onAddToDictionary,
  onOpenSpellingDialog,
}) => {
  if (!spellPopover.isOpen) return null;

  return (
    <div
      ref={spellPopoverRef}
      className="fixed bottom-12 right-8 z-50 bg-dialog-bg border border-dialog-border rounded-xl shadow-2xl p-3.5 w-72 text-dialog-text text-xs animate-in fade-in slide-in-from-bottom-2 duration-150 no-print"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2">
        <div className="flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-brand-primary" />
          <span className="font-semibold text-slate-800 text-xs">Proofing & Lexicon</span>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 p-0.5 rounded hover:bg-slate-100 transition cursor-pointer"
          title="Close"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mb-2.5 p-2 bg-rose-50/70 border border-rose-200/80 rounded-md">
        <span className="text-[10px] text-slate-500 font-medium block">Spelling Issue:</span>
        <span className="font-mono font-bold text-rose-700 text-sm underline decoration-wavy decoration-rose-500">
          {spellPopover.word}
        </span>
      </div>

      {/* Suggestions List */}
      <div className="space-y-1 mb-2.5">
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
          Suggestions:
        </span>
        {spellPopover.suggestions.length > 0 ? (
          <div className="space-y-1 max-h-36 overflow-y-auto pr-0.5">
            {spellPopover.suggestions.map((sug) => (
              <button
                key={sug}
                onClick={() => onReplaceWord(spellPopover.word, sug, false)}
                className="w-full text-left px-2 py-1.5 bg-dialog-panel-bg hover:bg-surface-hover hover:text-brand-primary rounded-md font-semibold text-dialog-text flex items-center justify-between transition group border border-dialog-panel-border shadow-2xs cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  <span>{sug}</span>
                </span>
                <span className="text-[10px] text-slate-400 group-hover:text-blue-600 font-normal">Change</span>
              </button>
            ))}
          </div>
        ) : (
          <span className="text-slate-400 italic text-[11px] block px-1 py-1">
            No direct suggestions found
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="border-t border-slate-100 pt-1.5 space-y-1">
        {onIgnoreOnce && (
          <button
            onClick={() => onIgnoreOnce(spellPopover.word)}
            className="w-full text-left px-2 py-1 text-slate-600 hover:bg-slate-100 rounded text-[11px] flex items-center gap-1.5 transition cursor-pointer"
          >
            <EyeOff className="w-3 h-3 text-slate-400" />
            <span>Ignore Once</span>
          </button>
        )}
        <button
          onClick={() => onIgnoreAll(spellPopover.word)}
          className="w-full text-left px-2 py-1 text-slate-600 hover:bg-slate-100 rounded text-[11px] flex items-center gap-1.5 transition cursor-pointer"
        >
          <EyeOff className="w-3 h-3 text-slate-400" />
          <span>Ignore All Occurrences</span>
        </button>
        <button
          onClick={() => onAddToDictionary(spellPopover.word)}
          className="w-full text-left px-2 py-1 text-brand-primary hover:bg-brand-primary/10 rounded text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          <span>Add to Custom Dictionary</span>
        </button>
        <button
          onClick={onOpenSpellingDialog}
          className="w-full text-center mt-1 pt-1.5 border-t border-dialog-panel-border text-[10px] text-dialog-text-muted hover:text-brand-primary font-medium cursor-pointer"
        >
          Open Proofing & Spellcheck Editor...
        </button>
      </div>
    </div>
  );
});

SpellingPopover.displayName = 'SpellingPopover';
