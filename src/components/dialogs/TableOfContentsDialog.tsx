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
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#333] w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#185ABD] dark:bg-[#252526] text-white px-4 py-2.5 flex items-center justify-between border-b border-[#14489a] dark:border-[#383838]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-white" />
            <span className="font-semibold text-sm">Table of Contents</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded transition text-white/80 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5 max-h-[82vh] overflow-y-auto text-xs">
          {/* Source Selection (Headings vs Bookmarks) */}
          <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 rounded-md p-3.5 space-y-2">
            <div className="text-[12px] font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
              <span>Build Table of Contents From:</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              Choose whether entries are derived from outline Headings (Levels 1–3) or defined document Bookmarks.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label
                onClick={() => setSource('headings')}
                className={`flex items-start gap-2.5 p-2.5 rounded border cursor-pointer transition ${
                  source === 'headings'
                    ? 'border-blue-500 bg-white dark:bg-[#252526] shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-white/50 dark:hover:bg-slate-800/50'
                }`}
              >
                <input
                  type="radio"
                  name="toc_source"
                  checked={source === 'headings'}
                  onChange={() => setSource('headings')}
                  className="mt-0.5 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <div className="font-semibold text-[11.5px] text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <List className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Headings (Outline Levels)</span>
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Scans document headings ({headingCount} found)
                  </div>
                </div>
              </label>

              <label
                onClick={() => setSource('bookmarks')}
                className={`flex items-start gap-2.5 p-2.5 rounded border cursor-pointer transition ${
                  source === 'bookmarks'
                    ? 'border-blue-500 bg-white dark:bg-[#252526] shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-white/50 dark:hover:bg-slate-800/50'
                }`}
              >
                <input
                  type="radio"
                  name="toc_source"
                  checked={source === 'bookmarks'}
                  onChange={() => setSource('bookmarks')}
                  className="mt-0.5 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <div className="font-semibold text-[11.5px] text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <Bookmark className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Document Bookmarks</span>
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Uses registered bookmarks ({bookmarkCount} found)
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Title & Style Preset */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                TOC Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Table of Contents"
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Formats / Style Preset
              </label>
              <select
                value={stylePreset}
                onChange={(e) => setStylePreset(e.target.value as any)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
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
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tab Leader
              </label>
              <select
                value={tabLeader}
                onChange={(e) => setTabLeader(e.target.value as any)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                <option value="dots">............... (Dots)</option>
                <option value="dashes">--------------- (Dashes)</option>
                <option value="line">_______________ (Solid Line)</option>
                <option value="none">(none)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Show Levels
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={maxLevels}
                onChange={(e) => setMaxLevels(Math.max(1, Math.min(5, parseInt(e.target.value, 10) || 3)))}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Checkboxes */}
          <div className="flex flex-col gap-2 pt-1 border-t border-slate-200 dark:border-slate-700">
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={showPageNumbers}
                onChange={(e) => setShowPageNumbers(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Show page numbers</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={rightAlign}
                onChange={(e) => setRightAlign(e.target.checked)}
                disabled={!showPageNumbers}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
              />
              <span>Right align page numbers</span>
            </label>
          </div>

          {/* Print Preview Panel */}
          <div>
            <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
              <span>Print Preview</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wide">
                {source === 'headings' ? 'Outline Headings' : 'Document Bookmarks'}
              </span>
            </div>
            <div className="bg-white dark:bg-[#121212] border border-slate-300 dark:border-slate-700 rounded-md p-4 shadow-inner font-sans text-xs space-y-2">
              <div className="font-bold text-sm text-[#185ABD] dark:text-blue-400 border-b pb-1 mb-2 dark:border-slate-800">
                {title || 'Table of Contents'}
              </div>
              {source === 'headings' ? (
                <>
                  <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
                    <span className="truncate">Heading 1</span>
                    <span className="text-slate-400 mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                      {tabLeader !== 'none' ? getLeaderChar() : ''}
                    </span>
                    {showPageNumbers && <span className="shrink-0 font-medium text-slate-600 dark:text-slate-300">1</span>}
                  </div>
                  <div className="flex items-center justify-between pl-4 text-slate-700 dark:text-slate-300">
                    <span className="truncate">Heading 2</span>
                    <span className="text-slate-400 mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                      {tabLeader !== 'none' ? getLeaderChar() : ''}
                    </span>
                    {showPageNumbers && <span className="shrink-0 text-slate-600 dark:text-slate-300">2</span>}
                  </div>
                  {maxLevels >= 3 && (
                    <div className="flex items-center justify-between pl-8 text-slate-600 dark:text-slate-400">
                      <span className="truncate">Heading 3</span>
                      <span className="text-slate-400 mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                        {tabLeader !== 'none' ? getLeaderChar() : ''}
                      </span>
                      {showPageNumbers && <span className="shrink-0 text-slate-500 dark:text-slate-400">4</span>}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
                    <span className="truncate flex items-center gap-1.5">
                      <Bookmark className="w-3 h-3 text-blue-500" />
                      <span>Bookmark_Introduction</span>
                    </span>
                    <span className="text-slate-400 mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                      {tabLeader !== 'none' ? getLeaderChar() : ''}
                    </span>
                    {showPageNumbers && <span className="shrink-0 font-medium text-slate-600 dark:text-slate-300">1</span>}
                  </div>
                  <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
                    <span className="truncate flex items-center gap-1.5">
                      <Bookmark className="w-3 h-3 text-blue-500" />
                      <span>Bookmark_Methodology</span>
                    </span>
                    <span className="text-slate-400 mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                      {tabLeader !== 'none' ? getLeaderChar() : ''}
                    </span>
                    {showPageNumbers && <span className="shrink-0 font-medium text-slate-600 dark:text-slate-300">2</span>}
                  </div>
                  <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
                    <span className="truncate flex items-center gap-1.5">
                      <Bookmark className="w-3 h-3 text-blue-500" />
                      <span>Bookmark_Conclusions</span>
                    </span>
                    <span className="text-slate-400 mx-2 overflow-hidden whitespace-nowrap text-[10px]">
                      {tabLeader !== 'none' ? getLeaderChar() : ''}
                    </span>
                    {showPageNumbers && <span className="shrink-0 font-medium text-slate-600 dark:text-slate-300">3</span>}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 dark:bg-[#252526] px-4 py-3 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium text-xs transition"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-1.5 rounded bg-[#185ABD] hover:bg-[#154fa8] text-white font-medium text-xs shadow-xs transition"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
