import React, { useState, useEffect } from 'react';
import { X, BookOpen, Bookmark, List, Check, FileText } from 'lucide-react';
import { TauriDocxService, PageDisplayList } from '../../services/tauriDocxService';
import { useDocumentStore } from '../../store/documentStore';

interface TableOfContentsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertToc?: (options: {
    source: 'headings' | 'bookmarks';
    stylePreset: 'classic' | 'modern' | 'formal' | 'simple';
    title: string;
    tabLeader: 'dots' | 'dashes' | 'line' | 'none';
    showPageNumbers: boolean;
    rightAlign: boolean;
    maxLevels: number;
  }) => void;
}

export const TableOfContentsDialog: React.FC<TableOfContentsDialogProps> = ({
  isOpen,
  onClose,
  onInsertToc,
}) => {
  const { isDarkCanvas } = useDocumentStore();
  const [source, setSource] = useState<'headings' | 'bookmarks'>('headings');
  const [stylePreset, setStylePreset] = useState<'classic' | 'modern' | 'formal' | 'simple'>('classic');
  const [title, setTitle] = useState('Table of Contents');
  const [tabLeader, setTabLeader] = useState<'dots' | 'dashes' | 'line' | 'none'>('dots');
  const [showPageNumbers, setShowPageNumbers] = useState(true);
  const [rightAlign, setRightAlign] = useState(true);
  const [maxLevels, setMaxLevels] = useState(3);

  // Scanned stats
  const [headingCount, setHeadingCount] = useState(0);
  const [bookmarkCount, setBookmarkCount] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const eng = TauriDocxService.getEngine();
      const doc = eng.document;
      let hCount = 0;
      doc.body.forEach((b) => {
        if (b.type === 'paragraph' && (b.data.heading_level || (b.data.style_name && b.data.style_name.startsWith('Heading')))) {
          hCount++;
        }
      });
      setHeadingCount(hCount);
      const bmCount = Object.keys(doc.bookmarks || {}).length + doc.body.filter((b) => b.type === 'paragraph' && b.data.bookmark).length;
      setBookmarkCount(bmCount);
    } catch {
      // fallback
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleApply = () => {
    const opts = {
      source,
      stylePreset,
      title: title.trim() || (source === 'bookmarks' ? 'Table of Contents' : 'Contents'),
      tabLeader,
      showPageNumbers,
      rightAlign,
      maxLevels,
    };

    if (onInsertToc) {
      onInsertToc(opts);
    } else {
      TauriDocxService.insertTableOfContents(opts);
    }
    window.dispatchEvent(
      new CustomEvent('signetword:canvas-updated', {
        detail: { pages: TauriDocxService.getEngine().pages, scrollToCaret: true },
      })
    );
    onClose();
  };

  const getLeaderChar = () => {
    switch (tabLeader) {
      case 'dots':
        return '........................................';
      case 'dashes':
        return '----------------------------------------';
      case 'line':
        return '________________________________________';
      case 'none':
      default:
        return '                                        ';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 flex items-center justify-between border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-brand-primary" />
            <span className="font-semibold text-xs tracking-wide">Table of Contents</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5 max-h-[82vh] overflow-y-auto text-xs">
          {/* Source Selection (Headings vs Bookmarks) */}
          <div className="bg-brand-primary/10 border border-brand-primary/20 rounded-md p-3.5 space-y-2">
            <div className="text-[12px] font-bold text-brand-primary flex items-center gap-1.5">
              <span>Build Table of Contents From:</span>
            </div>
            <p className="text-[11px] text-dialog-text-muted">
              Choose whether entries are derived from outline Headings (Levels 1–3) or defined document Bookmarks.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label
                onClick={() => setSource('headings')}
                className={`flex items-start justify-between gap-2.5 p-2.5 rounded-lg border cursor-pointer transition ${
                  source === 'headings'
                    ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-2 ring-brand-primary/20 shadow-xs'
                    : 'border-dialog-panel-border bg-dialog-panel-bg hover:bg-surface-hover text-dialog-text'
                }`}
              >
                <div className="flex items-start gap-2">
                  <input
                    type="radio"
                    name="toc_source"
                    checked={source === 'headings'}
                    onChange={() => setSource('headings')}
                    className="mt-0.5 accent-brand-primary text-brand-primary focus:ring-brand-primary"
                  />
                  <div>
                    <div className="font-semibold text-[11.5px] text-dialog-text flex items-center gap-1">
                      <List className="w-3.5 h-3.5 text-brand-primary" />
                      <span>Headings (Outline Levels)</span>
                    </div>
                    <div className="text-[10.5px] text-dialog-text-muted mt-0.5">
                      Scans document headings ({headingCount} found)
                    </div>
                  </div>
                </div>
                {source === 'headings' && <Check className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />}
              </label>

              <label
                onClick={() => setSource('bookmarks')}
                className={`flex items-start justify-between gap-2.5 p-2.5 rounded-lg border cursor-pointer transition ${
                  source === 'bookmarks'
                    ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-2 ring-brand-primary/20 shadow-xs'
                    : 'border-dialog-panel-border bg-dialog-panel-bg hover:bg-surface-hover text-dialog-text'
                }`}
              >
                <div className="flex items-start gap-2">
                  <input
                    type="radio"
                    name="toc_source"
                    checked={source === 'bookmarks'}
                    onChange={() => setSource('bookmarks')}
                    className="mt-0.5 accent-brand-primary text-brand-primary focus:ring-brand-primary"
                  />
                  <div>
                    <div className="font-semibold text-[11.5px] text-dialog-text flex items-center gap-1">
                      <Bookmark className="w-3.5 h-3.5 text-brand-primary" />
                      <span>Document Bookmarks</span>
                    </div>
                    <div className="text-[10.5px] text-dialog-text-muted mt-0.5">
                      Uses registered bookmarks ({bookmarkCount} found)
                    </div>
                  </div>
                </div>
                {source === 'bookmarks' && <Check className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />}
              </label>
            </div>
          </div>

          {/* Title & Style Preset */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-dialog-text mb-1">
                TOC Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Table of Contents"
                className="w-full px-2.5 py-1.5 text-xs bg-input-bg text-input-text border border-input-border rounded focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-dialog-text mb-1">
                Formats / Style Preset
              </label>
              <select
                value={stylePreset}
                onChange={(e) => setStylePreset(e.target.value as any)}
                className="w-full px-2.5 py-1.5 text-xs bg-input-bg text-input-text border border-input-border rounded focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              >
                <option value="classic">Classic</option>
                <option value="modern">Modern</option>
                <option value="formal">Formal</option>
                <option value="simple">Simple</option>
              </select>
            </div>
          </div>

          {/* Tab Leader & Options */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-dialog-text mb-1">
                Tab Leader
              </label>
              <select
                value={tabLeader}
                onChange={(e) => setTabLeader(e.target.value as any)}
                className="w-full px-2.5 py-1.5 text-xs bg-input-bg text-input-text border border-input-border rounded focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              >
                <option value="dots">............... (Dots)</option>
                <option value="dashes">--------------- (Dashes)</option>
                <option value="line">_______________ (Solid Line)</option>
                <option value="none">(none)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-dialog-text mb-1">
                Show Levels
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={maxLevels}
                onChange={(e) => setMaxLevels(Math.max(1, Math.min(5, parseInt(e.target.value, 10) || 3)))}
                className="w-full px-2.5 py-1.5 text-xs bg-input-bg text-input-text border border-input-border rounded focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </div>

          {/* Checkboxes */}
          <div className="flex flex-col gap-2 pt-1 border-t border-dialog-panel-border">
            <label className="flex items-center gap-2 cursor-pointer text-dialog-text">
              <input
                type="checkbox"
                checked={showPageNumbers}
                onChange={(e) => setShowPageNumbers(e.target.checked)}
                className="rounded border-input-border accent-brand-primary text-brand-primary focus:ring-brand-primary"
              />
              <span>Show page numbers</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-dialog-text">
              <input
                type="checkbox"
                checked={rightAlign}
                onChange={(e) => setRightAlign(e.target.checked)}
                disabled={!showPageNumbers}
                className="rounded border-input-border accent-brand-primary text-brand-primary focus:ring-brand-primary disabled:opacity-50"
              />
              <span>Right align page numbers</span>
            </label>
          </div>

          {/* Print Preview Panel */}
          <div>
            <div className="text-[11px] font-semibold text-dialog-text mb-1.5 flex items-center justify-between">
              <span>Print Preview</span>
              <span className="text-[10px] text-dialog-text-muted uppercase tracking-wide">
                {source === 'headings' ? 'Outline Headings' : 'Document Bookmarks'}
              </span>
            </div>
            <div className="bg-canvas-paper text-surface-text border border-dialog-panel-border rounded-md p-4 shadow-inner font-sans text-xs space-y-2">
              <div className="font-bold text-sm text-brand-primary border-b border-surface-border pb-1 mb-2">
                {title || 'Table of Contents'}
              </div>
              {source === 'headings' ? (
                <>
                  <div className="flex items-center justify-between font-semibold text-surface-text">
                    <span className="truncate">Heading 1</span>
                    <span className="text-surface-text-muted mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                      {tabLeader !== 'none' ? getLeaderChar() : ''}
                    </span>
                    {showPageNumbers && <span className="shrink-0 font-medium text-surface-text">1</span>}
                  </div>
                  <div className="flex items-center justify-between pl-4 text-surface-text">
                    <span className="truncate">Heading 2</span>
                    <span className="text-surface-text-muted mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                      {tabLeader !== 'none' ? getLeaderChar() : ''}
                    </span>
                    {showPageNumbers && <span className="shrink-0 text-surface-text">2</span>}
                  </div>
                  {maxLevels >= 3 && (
                    <div className="flex items-center justify-between pl-8 text-surface-text-muted">
                      <span className="truncate">Heading 3</span>
                      <span className="text-surface-text-muted mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                        {tabLeader !== 'none' ? getLeaderChar() : ''}
                      </span>
                      {showPageNumbers && <span className="shrink-0 text-surface-text-muted">4</span>}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between font-semibold text-surface-text">
                    <span className="truncate flex items-center gap-1.5">
                      <Bookmark className="w-3 h-3 text-brand-primary" />
                      <span>Bookmark_Introduction</span>
                    </span>
                    <span className="text-surface-text-muted mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                      {tabLeader !== 'none' ? getLeaderChar() : ''}
                    </span>
                    {showPageNumbers && <span className="shrink-0 font-medium text-surface-text">1</span>}
                  </div>
                  <div className="flex items-center justify-between font-semibold text-surface-text">
                    <span className="truncate flex items-center gap-1.5">
                      <Bookmark className="w-3 h-3 text-brand-primary" />
                      <span>Bookmark_Methodology</span>
                    </span>
                    <span className="text-surface-text-muted mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                      {tabLeader !== 'none' ? getLeaderChar() : ''}
                    </span>
                    {showPageNumbers && <span className="shrink-0 font-medium text-surface-text">2</span>}
                  </div>
                  <div className="flex items-center justify-between font-semibold text-surface-text">
                    <span className="truncate flex items-center gap-1.5">
                      <Bookmark className="w-3 h-3 text-brand-primary" />
                      <span>Bookmark_Conclusions</span>
                    </span>
                    <span className="text-surface-text-muted mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                      {tabLeader !== 'none' ? getLeaderChar() : ''}
                    </span>
                    {showPageNumbers && <span className="shrink-0 font-medium text-surface-text">3</span>}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-dialog-footer-bg px-4 py-3 flex items-center justify-end gap-2 border-t border-dialog-footer-border">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text font-medium text-xs transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-1.5 rounded bg-brand-primary hover:bg-brand-hover text-white font-medium text-xs shadow-xs transition cursor-pointer"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
