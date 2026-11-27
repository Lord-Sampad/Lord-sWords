import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Replace as ReplaceIcon, ChevronLeft, ChevronRight, Check, Info } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface FindReplaceProps {
  onFind: (
    query: string,
    matchCase: boolean,
    forward?: boolean,
    wholeWord?: boolean,
    useWildcards?: boolean
  ) => void;
  onFindNext?: (forward: boolean) => void;
  onClearSearch?: () => void;
  onReplace: (
    find: string,
    replace: string,
    replaceAll: boolean,
    matchCase: boolean,
    wholeWord?: boolean,
    useWildcards?: boolean
  ) => { count: number } | void | number;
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
    findReplaceInitialSearch,
    setFindReplaceOpen,
    searchMatchIndex,
    searchMatchTotal,
  } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<'find' | 'replace'>('find');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useWildcards, setUseWildcards] = useState(false);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'info' | 'success' | 'warning'>('info');
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = (msg: string, type: 'info' | 'success' | 'warning' = 'info') => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToastMessage(msg);
    setToastType(type);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  useEffect(() => {
    if (isFindReplaceOpen) {
      setActiveTab(findReplaceInitialTab || 'find');
      if (typeof findReplaceInitialSearch === 'string' && findReplaceInitialSearch.length > 0) {
        setFindText(findReplaceInitialSearch);
        onFind(findReplaceInitialSearch, matchCase, true, wholeWord, useWildcards);
      }
    }
  }, [isFindReplaceOpen, findReplaceInitialTab, findReplaceInitialSearch]);

  const onClearSearchRef = React.useRef(onClearSearch);
  useEffect(() => {
    onClearSearchRef.current = onClearSearch;
  });

  // Clear search on component unmount
  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      onClearSearchRef.current?.();
    };
  }, []);

  if (!isFindReplaceOpen) return null;

  const handleFindTextChange = (text: string) => {
    setFindText(text);
    if (!text.trim()) {
      onClearSearch ? onClearSearch() : onFind('', matchCase, true, wholeWord, useWildcards);
    } else {
      onFind(text, matchCase, true, wholeWord, useWildcards);
    }
  };

  const handleMatchCaseChange = (checked: boolean) => {
    setMatchCase(checked);
    if (findText.trim()) {
      onFind(findText, checked, true, wholeWord, useWildcards);
    }
  };

  const handleWholeWordChange = (checked: boolean) => {
    setWholeWord(checked);
    if (findText.trim()) {
      onFind(findText, matchCase, true, checked, useWildcards);
    }
  };

  const handleUseWildcardsChange = (checked: boolean) => {
    setUseWildcards(checked);
    if (findText.trim()) {
      onFind(findText, matchCase, true, wholeWord, checked);
    }
  };

  const handleFindPrev = () => {
    if (!findText.trim()) return;
    if (onFindNext) {
      onFindNext(false);
    } else {
      onFind(findText, matchCase, false, wholeWord, useWildcards);
    }
  };

  const handleFindNext = () => {
    if (!findText.trim()) return;
    if (onFindNext) {
      onFindNext(true);
    } else {
      onFind(findText, matchCase, true, wholeWord, useWildcards);
    }
  };

  const handleReplaceSingle = () => {
    if (!findText.trim()) return;
    const res = onReplace(findText, replaceText, false, matchCase, wholeWord, useWildcards);
    const count =
      typeof res === 'object' && res !== null && 'count' in res
        ? res.count
        : typeof res === 'number'
        ? res
        : 0;
    if (count > 0) {
      showToast('1 replacement made.', 'info');
    } else {
      showToast('No matching text found to replace.', 'warning');
    }
  };

  const handleReplaceAll = () => {
    if (!findText.trim()) return;
    const res = onReplace(findText, replaceText, true, matchCase, wholeWord, useWildcards);
    const count =
      typeof res === 'object' && res !== null && 'count' in res
        ? res.count
        : typeof res === 'number'
        ? res
        : 0;
    if (count > 0) {
      showToast(`All done. We made ${count} replacement${count === 1 ? '' : 's'}.`, 'success');
    } else {
      showToast('No replacements made. The search term was not found.', 'warning');
    }
  };

  const handleClose = () => {
    onClearSearch?.();
    setFindReplaceOpen(false);
  };

  return (
    <div className="fixed top-36 right-6 z-40 w-96 bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border overflow-hidden select-none anim-modal-pop no-print">
      {/* Titlebar */}
      <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-3.5 py-2 flex items-center justify-between cursor-move select-none">
        <div className="flex items-center gap-2">
          {activeTab === 'find' ? (
            <Search className="w-3.5 h-3.5 text-brand-primary" />
          ) : (
            <ReplaceIcon className="w-3.5 h-3.5 text-brand-primary" />
          )}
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
                  handleReplaceSingle();
                }
              }}
            />
          </div>
        )}

        {/* Search Options Section */}
        <div className="space-y-1.5 pt-2 border-t border-dialog-border/60">
          <div className="text-[10px] font-semibold text-dialog-text-muted uppercase tracking-wider">
            Search Options
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center gap-1.5 cursor-pointer text-dialog-text-muted hover:text-dialog-text text-xs">
              <input
                type="checkbox"
                checked={matchCase}
                onChange={(e) => handleMatchCaseChange(e.target.checked)}
                className="accent-brand-primary rounded"
              />
              <span>Match case</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer text-dialog-text-muted hover:text-dialog-text text-xs">
              <input
                type="checkbox"
                checked={wholeWord}
                onChange={(e) => handleWholeWordChange(e.target.checked)}
                className="accent-brand-primary rounded"
              />
              <span>Whole word</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer text-dialog-text-muted hover:text-dialog-text text-xs col-span-2">
              <input
                type="checkbox"
                checked={useWildcards}
                onChange={(e) => handleUseWildcardsChange(e.target.checked)}
                className="accent-brand-primary rounded"
              />
              <span>Use wildcards / regex</span>
            </label>
          </div>
        </div>

        {/* Confirmation Toast Notification Banner */}
        {toastMessage && (
          <div
            className={`px-3 py-2 rounded text-xs flex items-center gap-2 border animate-in fade-in slide-in-from-top-1 duration-150 ${
              toastType === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800'
                : toastType === 'warning'
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-800'
                : 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-800'
            }`}
          >
            {toastType === 'success' ? (
              <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Info className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            )}
            <span className="flex-1 font-medium leading-tight">{toastMessage}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="text-xs opacity-60 hover:opacity-100 cursor-pointer p-0.5 rounded"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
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
              onClick={handleReplaceSingle}
              disabled={!findText.trim()}
              className="px-3 py-1.5 bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border font-medium rounded transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
            >
              Replace
            </button>
            <button
              onClick={handleReplaceAll}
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
