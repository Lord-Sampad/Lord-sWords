import React, { useState, useEffect } from 'react';
import { X, Search, Replace as ReplaceIcon, ChevronLeft, ChevronRight } from 'lucide-react';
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
    setFindReplaceOpen,
    searchMatchIndex,
    searchMatchTotal,
  } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<'find' | 'replace'>('find');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchCase, setMatchCase] = useState(false);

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
    <div className="fixed top-36 right-6 z-40 w-92 bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] overflow-hidden select-none animate-in fade-in slide-in-from-right-4 duration-150 no-print">
      {/* Titlebar */}
      <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] px-3.5 py-2 flex items-center justify-between cursor-move">
        <div className="flex items-center gap-2">
          {activeTab === 'find' ? <Search className="w-3.5 h-3.5" /> : <ReplaceIcon className="w-3.5 h-3.5" />}
          <span className="font-semibold text-xs tracking-tight">Navigation & Search</span>
        </div>
        <button
          onClick={handleClose}
          className="p-1 hover:bg-white/20 rounded text-white transition cursor-pointer"
          title="Close (Esc)"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#252526] text-xs">
        <button
          onClick={() => setActiveTab('find')}
          className={`flex-1 py-1.5 px-3 font-medium transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'find'
              ? 'text-[#185ABD] dark:text-blue-400 border-b-2 border-[#185ABD] dark:border-blue-400 bg-white dark:bg-[#1E1E1E]'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Search className="w-3 h-3" />
          Find
        </button>
        <button
          onClick={() => setActiveTab('replace')}
          className={`flex-1 py-1.5 px-3 font-medium transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'replace'
              ? 'text-[#185ABD] dark:text-blue-400 border-b-2 border-[#185ABD] dark:border-blue-400 bg-white dark:bg-[#1E1E1E]'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <ReplaceIcon className="w-3 h-3" />
          Replace
        </button>
      </div>

      {/* Form Body */}
      <div className="p-3.5 space-y-3 text-xs">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-slate-600 dark:text-slate-300 font-medium">Find what:</label>
            {findText.trim() && searchMatchTotal > 0 && (
              <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/40 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-700">
                {searchMatchIndex >= 0 ? `${searchMatchIndex + 1} of ${searchMatchTotal}` : `${searchMatchTotal} matches`}
              </span>
            )}
            {findText.trim() && searchMatchTotal === 0 && (
              <span className="text-[10px] font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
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
              className="w-full border border-slate-300 dark:border-slate-600 dark:bg-[#2A2A2A] rounded px-2.5 py-1.5 pr-14 outline-none focus:border-[#185ABD] text-xs font-sans text-slate-800 dark:text-slate-100"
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
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded cursor-pointer"
                  title="Clear"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                onClick={handleFindPrev}
                disabled={searchMatchTotal === 0}
                className="p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                title="Previous Match (Shift+Enter)"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleFindNext}
                disabled={searchMatchTotal === 0}
                className="p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 rounded disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                title="Next Match (Enter)"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'replace' && (
          <div>
            <label className="block text-slate-600 dark:text-slate-300 font-medium mb-1">Replace with:</label>
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replacement text..."
              className="w-full border border-slate-300 dark:border-slate-600 dark:bg-[#2A2A2A] rounded px-2.5 py-1.5 outline-none focus:border-[#185ABD] text-xs font-sans text-slate-800 dark:text-slate-100"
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
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-600 dark:text-slate-300 text-xs">
            <input
              type="checkbox"
              checked={matchCase}
              onChange={(e) => handleMatchCaseChange(e.target.checked)}
              className="accent-[#185ABD] rounded"
            />
            <span>Match case</span>
          </label>
        </div>
      </div>

      {/* Buttons */}
      <div className="bg-slate-50 dark:bg-[#252526] px-3.5 py-2.5 border-t border-slate-200 dark:border-slate-700 flex items-center justify-end gap-2 text-xs">
        <button
          onClick={handleFindPrev}
          disabled={searchMatchTotal === 0}
          className="px-2.5 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded transition flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
          title="Previous Match"
        >
          <ChevronLeft className="w-3 h-3" />
          <span>Prev</span>
        </button>
        <button
          onClick={handleFindNext}
          className="px-3 py-1.5 bg-[#185ABD] hover:bg-[#104A9B] text-white font-medium rounded shadow-xs transition flex items-center gap-1 cursor-pointer"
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
              className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
            >
              Replace
            </button>
            <button
              onClick={() => onReplace(findText, replaceText, true, matchCase)}
              disabled={!findText.trim()}
              className="px-3 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded transition cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
            >
              Replace All
            </button>
          </>
        )}
        <button
          onClick={handleClose}
          className="px-2.5 py-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
};
