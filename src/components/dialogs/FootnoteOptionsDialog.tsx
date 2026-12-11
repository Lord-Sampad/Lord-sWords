import React, { useState, useEffect } from 'react';
import { X, Hash, Check } from 'lucide-react';
import { TauriDocxService } from '../../services/tauriDocxService';
import { NoteFormatOptions } from '../../types/document';

interface FootnoteOptionsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onNoteInserted?: () => void;
}

export const FootnoteOptionsDialog: React.FC<FootnoteOptionsDialogProps> = ({
  isOpen,
  onClose,
  onNoteInserted,
}) => {
  const [noteType, setNoteType] = useState<'footnote' | 'endnote'>('footnote');
  const [footnotePos, setFootnotePos] = useState<'bottom_page' | 'below_text'>('bottom_page');
  const [endnotePos, setEndnotePos] = useState<'end_doc' | 'end_section'>('end_doc');
  const [numberFormat, setNumberFormat] = useState<'numeric' | 'alpha' | 'roman' | 'symbols'>('numeric');
  const [startAt, setStartAt] = useState(1);
  const [numbering, setNumbering] = useState<'continuous' | 'restart_page' | 'restart_section'>('continuous');

  const syncFromEngine = (typeToLoad: 'footnote' | 'endnote') => {
    const allOpts = TauriDocxService.getFootnoteOptions();
    const cur = typeToLoad === 'footnote' ? allOpts.footnote : allOpts.endnote;
    if (allOpts.footnote.position === 'beneath_text') setFootnotePos('below_text');
    else setFootnotePos('bottom_page');
    if (allOpts.endnote.position === 'section_end') setEndnotePos('end_section');
    else setEndnotePos('end_doc');
    setNumberFormat(cur.numberFormat || (typeToLoad === 'endnote' ? 'roman' : 'numeric'));
    setStartAt(cur.startAt || 1);
    setNumbering(cur.numbering || 'continuous');
  };

  useEffect(() => {
    if (isOpen) {
      syncFromEngine(noteType);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const buildOptions = (typeToUse: 'footnote' | 'endnote'): NoteFormatOptions => ({
    position:
      typeToUse === 'footnote'
        ? footnotePos === 'below_text'
          ? 'beneath_text'
          : 'page_bottom'
        : endnotePos === 'end_section'
        ? 'section_end'
        : 'doc_end',
    numberFormat,
    startAt: Math.max(1, startAt || 1),
    numbering,
  });

  const dispatchRefresh = (scrollToCaret: boolean) => {
    window.dispatchEvent(
      new CustomEvent('signetword:canvas-updated', {
        detail: { pages: TauriDocxService.getEngine().pages, scrollToCaret },
      })
    );
  };

  const handleApply = () => {
    TauriDocxService.setFootnoteOptions(noteType, buildOptions(noteType));
    dispatchRefresh(false);
    if (onNoteInserted) onNoteInserted();
    onClose();
  };

  const handleInsert = () => {
    const opts = buildOptions(noteType);
    if (noteType === 'footnote') {
      TauriDocxService.insertFootnote(undefined, opts);
    } else {
      TauriDocxService.insertEndnote(undefined, opts);
    }
    dispatchRefresh(true);
    if (onNoteInserted) onNoteInserted();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#333] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Footnote and Endnote Options</span>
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
          {/* Location Group */}
          <div className="space-y-2 border-b border-slate-200 dark:border-slate-700 pb-3">
            <span className="font-semibold text-slate-700 dark:text-slate-300 block">
              Location
            </span>
            <div className="space-y-2">
              <label
                onClick={() => {
                  setNoteType('footnote');
                  syncFromEngine('footnote');
                }}
                className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition ${
                  noteType === 'footnote'
                    ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="note_type"
                    checked={noteType === 'footnote'}
                    onChange={() => {
                      setNoteType('footnote');
                      syncFromEngine('footnote');
                    }}
                    className="accent-[#185ABD]"
                  />
                  <span>Footnotes:</span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={footnotePos}
                    onChange={(e) => setFootnotePos(e.target.value as any)}
                    disabled={noteType !== 'footnote'}
                    className="px-2 py-1 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded disabled:opacity-50 text-slate-800 dark:text-slate-100"
                  >
                    <option value="bottom_page">Bottom of page</option>
                    <option value="below_text">Below text</option>
                  </select>
                  {noteType === 'footnote' && <Check className="w-4 h-4 text-[#185ABD] shrink-0" />}
                </div>
              </label>

              <label
                onClick={() => {
                  setNoteType('endnote');
                  syncFromEngine('endnote');
                }}
                className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition ${
                  noteType === 'endnote'
                    ? 'border-[#185ABD] bg-blue-50/80 text-[#185ABD] font-semibold ring-1 ring-[#185ABD]/20'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="note_type"
                    checked={noteType === 'endnote'}
                    onChange={() => {
                      setNoteType('endnote');
                      syncFromEngine('endnote');
                    }}
                    className="accent-[#185ABD]"
                  />
                  <span>Endnotes:</span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={endnotePos}
                    onChange={(e) => setEndnotePos(e.target.value as any)}
                    disabled={noteType !== 'endnote'}
                    className="px-2 py-1 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded disabled:opacity-50 text-slate-800 dark:text-slate-100"
                  >
                    <option value="end_doc">End of document</option>
                    <option value="end_section">End of section</option>
                  </select>
                  {noteType === 'endnote' && <Check className="w-4 h-4 text-[#185ABD] shrink-0" />}
                </div>
              </label>
            </div>
          </div>

          {/* Format Group */}
          <div className="space-y-3">
            <span className="font-semibold text-slate-700 dark:text-slate-300 block">
              Format
            </span>

            <div className="grid grid-cols-2 gap-3 pl-2">
              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                  Number format:
                </label>
                <select
                  value={numberFormat}
                  onChange={(e) => setNumberFormat(e.target.value as any)}
                  className="w-full px-2 py-1 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded"
                >
                  <option value="numeric">1, 2, 3, ...</option>
                  <option value="alpha">a, b, c, ...</option>
                  <option value="roman">i, ii, iii, ...</option>
                  <option value="symbols">*, †, ‡, §, ...</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                  Start at:
                </label>
                <input
                  type="number"
                  min={1}
                  value={startAt}
                  onChange={(e) => setStartAt(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-2 py-1 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded"
                />
              </div>
            </div>

            <div className="pl-2">
              <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                Numbering:
              </label>
              <select
                value={numbering}
                onChange={(e) => setNumbering(e.target.value as any)}
                className="w-full px-2 py-1 bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded"
              >
                <option value="continuous">Continuous</option>
                <option value="restart_page">Restart each page</option>
                <option value="restart_section">Restart each section</option>
              </select>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-2.5 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#2A2A2A] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs transition"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-3.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#2A2A2A] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs transition"
          >
            Apply
          </button>
          <button
            onClick={handleInsert}
            className="px-4 py-1.5 rounded bg-[#185ABD] hover:bg-[#154fa8] text-white font-medium text-xs shadow-xs transition"
          >
            Insert
          </button>
        </div>
      </div>
    </div>
  );
};
