import React, { useState, useEffect } from 'react';
import { X, Search, Replace as ReplaceIcon, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface FindReplaceProps {
  onFind: (query: string, matchCase: boolean, forward?: boolean) => void;
  onFindNext?: (forward: boolean) => void;
  onClearSearch?: () => void;
  onReplace: (find: string, replace: string, replaceAll: boolean, matchCase: boolean) => void;
}

export const FindReplaceDialog: React.FC<FindReplaceProps> = ({
  onFind,
  onFindNext,
  onClearSearch,
  onReplace,
}) => {
  const {
    isFindReplaceOpen,
    findReplaceInitialTab,
    setFindReplaceOpen,
    searchMatchIndex,
    searchMatchTotal,
  } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<'find' | 'replace'>('find');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchCase, setMatchCase] = useState(false);

  useEffect(() => {
    if (isFindReplaceOpen) {
      setActiveTab(findReplaceInitialTab || 'find');
    }
  }, [isFindReplaceOpen, findReplaceInitialTab]);

  const onClearSearchRef = React.useRef(onClearSearch);
  useEffect(() => {
    onClearSearchRef.current = onClearSearch;
  });

  // Clear search on component unmount
  useEffect(() => {
    return () => {
      onClearSearchRef.current?.();
    };
  }, []);

  if (!isFindReplaceOpen) return null;

  const handleFindTextChange = (text: string) => {
    setFindText(text);
    if (!text.trim()) {
      onClearSearch ? onClearSearch() : onFind('', matchCase);
    } else {
      onFind(text, matchCase, true);
    }
  };

  const handleMatchCaseChange = (checked: boolean) => {
    setMatchCase(checked);
    if (findText.trim()) {
      onFind(findText, checked, true);
    }
  };

  const handleFindPrev = () => {
    if (!findText.trim()) return;
    if (onFindNext) {
      onFindNext(false);
    } else {
      onFind(findText, matchCase, false);
    }
  };

  const handleFindNext = () => {
    if (!findText.trim()) return;
    if (onFindNext) {
      onFindNext(true);
    } else {
      onFind(findText, matchCase, true);
    }
  };

  const handleClose = () => {
    onClearSearch?.();
    setFindReplaceOpen(false);
  };

  return (
    <div className="fixed top-36 right-6 z-40 w-92 bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border overflow-hidden select-none animate-in fade-in slide-in-from-right-4 duration-150 no-print">
      {/* Titlebar */}
      <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-3.5 py-2 flex items-center justify-between cursor-move select-none">
        <div className="flex items-center gap-2">
          {activeTab === 'find' ? <Search className="w-3.5 h-3.5 text-brand-primary" /> : <ReplaceIcon className="w-3.5 h-3.5 text-brand-primary" />}
          <span className="font-semibold text-xs tracking-tight">Navigation & Search</span>
        </div>
        <button
          onClick={handleClose}
          className="w-6 h-6 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
          title="Close (Esc)"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex border-b border-dialog-border bg-dialog-panel-bg text-xs">
        <button
          onClick={() => setActiveTab('find')}
          className={`flex-1 py-1.5 px-3 font-medium transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'find'
              ? 'text-brand-primary border-b-2 border-brand-primary bg-dialog-bg font-semibold shadow-2xs'
              : 'text-dialog-text-muted hover:text-dialog-text'
          }`}
        >
          <Search className="w-3 h-3" />
          <span>Find</span>
          {activeTab === 'find' && <Check className="w-3 h-3 text-brand-primary ml-0.5" />}
        </button>
        <button
          onClick={() => setActiveTab('replace')}
          className={`flex-1 py-1.5 px-3 font-medium transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'replace'
              ? 'text-brand-primary border-b-2 border-brand-primary bg-dialog-bg font-semibold shadow-2xs'
              : 'text-dialog-text-muted hover:text-dialog-text'
          }`}
        >
          <ReplaceIcon className="w-3 h-3" />
          <span>Replace</span>
          {activeTab === 'replace' && <Check className="w-3 h-3 text-brand-primary ml-0.5" />}
        </button>
      </div>

      {/* Form Body */}
      <div className="p-3.5 space-y-3 text-xs bg-dialog-bg">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-dialog-text-muted font-medium">Find what:</label>
            {findText.trim() && searchMatchTotal > 0 && (
              <span className="text-[10px] font-semibold text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded border border-brand-primary/20">
                {searchMatchIndex >= 0 ? `${searchMatchIndex + 1} of ${searchMatchTotal}` : `${searchMatchTotal} matches`}
              </span>
            )}
            {findText.trim() && searchMatchTotal === 0 && (
              <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                No matches
              </span>
            )}
          </div>
          <div className="relative flex items-center">
            <input
              type="text"
              value={findText}
              onChange={(e) => handleFindTextChange(e.target.value)}
              placeholder="Search in document..."
              className="w-full border border-input-border bg-input-bg rounded px-2.5 py-1.5 pr-14 outline-none focus:border-brand-primary text-xs font-sans text-input-text placeholder-input-placeholder"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (e.shiftKey) {
                    handleFindPrev();
                  } else {
                    handleFindNext();
                  }
                }
              }}
            />
            <div className="absolute right-1.5 flex items-center gap-0.5">
              {findText && (
                <button
                  onClick={() => handleFindTextChange('')}
                  className="p-1 text-dialog-text-muted hover:text-dialog-text rounded cursor-pointer"
                  title="Clear"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                onClick={handleFindPrev}
                disabled={searchMatchTotal === 0}
                className="p-1 text-dialog-text-muted hover:text-dialog-text hover:bg-surface-hover rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                title="Previous Match (Shift+Enter)"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleFindNext}
                disabled={searchMatchTotal === 0}
                className="p-1 text-dialog-text-muted hover:text-dialog-text hover:bg-surface-hover rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                title="Next Match (Enter)"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'replace' && (
          <div>
            <label className="block text-dialog-text-muted font-medium mb-1">Replace with:</label>
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replacement text..."
              className="w-full border border-input-border bg-input-bg rounded px-2.5 py-1.5 outline-none focus:border-brand-primary text-xs font-sans text-input-text placeholder-input-placeholder"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onReplace(findText, replaceText, false, matchCase);
                }
              }}
            />
          </div>
        )}

        <div className="flex items-center justify-between pt-0.5">
          <label className="flex items-center gap-1.5 cursor-pointer text-dialog-text-muted text-xs">
            <input
              type="checkbox"
              checked={matchCase}
              onChange={(e) => handleMatchCaseChange(e.target.checked)}
              className="accent-brand-primary rounded"
            />
            <span>Match case</span>
          </label>
        </div>
      </div>

      {/* Buttons */}
      <div className="bg-dialog-footer-bg px-3.5 py-2.5 border-t border-dialog-footer-border flex items-center justify-end gap-2 text-xs">
        <button
          onClick={handleFindPrev}
          disabled={searchMatchTotal === 0}
          className="px-2.5 py-1.5 bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border font-medium rounded transition flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
          title="Previous Match"
        >
          <ChevronLeft className="w-3 h-3" />
          <span>Prev</span>
        </button>
        <button
          onClick={handleFindNext}
          className="px-3 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white font-medium rounded shadow-xs transition flex items-center gap-1 cursor-pointer"
          title="Next Match"
        >
          <span>Find Next</span>
          <ChevronRight className="w-3 h-3" />
        </button>
        {activeTab === 'replace' && (
          <>
            <button
              onClick={() => onReplace(findText, replaceText, false, matchCase)}
              disabled={!findText.trim()}
              className="px-3 py-1.5 bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border font-medium rounded transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
            >
              Replace
            </button>
            <button
              onClick={() => onReplace(findText, replaceText, true, matchCase)}
              disabled={!findText.trim()}
              className="px-3 py-1.5 bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border font-medium rounded transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
            >
              Replace All
            </button>
          </>
        )}
        <button
          onClick={handleClose}
          className="px-2.5 py-1.5 text-dialog-text-muted hover:text-dialog-text transition cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
};
