import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  ArrowRight,
  Plus,
  Trash2,
  Check,
  RefreshCw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { useSpellCheck } from '../../hooks/useSpellCheck';

export const SpellingDialog: React.FC = () => {
  const {
    isSpellingDialogOpen,
    setSpellingDialogOpen,
    content,
    setContent,
    isSpellCheckEnabled,
    toggleSpellCheck,
    replaceDocumentWord,
  } = useDocumentStore();

  const {
    misspelledWords,
    errorCount,
    addToDictionary,
    ignoreOnce,
    ignoreAll,
    customDictionary,
    recheck,
  } = useSpellCheck(content, { enabled: isSpellCheckEnabled });

  const [activeTab, setActiveTab] = useState<'review' | 'dictionary'>('review');
  const [selectedWordIndex, setSelectedWordIndex] = useState(0);

  if (!isSpellingDialogOpen) return null;

  const currentError = misspelledWords[selectedWordIndex] || misspelledWords[0];

  const handleApplySuggestion = (original: string, replacement: string, all = false) => {
    replaceDocumentWord(original, replacement, all);
    if (selectedWordIndex >= misspelledWords.length - 1) {
      setSelectedWordIndex(Math.max(0, misspelledWords.length - 2));
    }
  };

  const handleIgnoreOnce = (error: any) => {
    if (!error) return;
    ignoreOnce(error.id, error.word);
    if (selectedWordIndex >= misspelledWords.length - 1) {
      setSelectedWordIndex(Math.max(0, misspelledWords.length - 2));
    }
  };

  const handleIgnoreAll = (word: string) => {
    ignoreAll(word);
    if (selectedWordIndex >= misspelledWords.length - 1) {
      setSelectedWordIndex(Math.max(0, misspelledWords.length - 2));
    }
  };

  const handleAddToDict = (word: string) => {
    addToDictionary(word);
    if (selectedWordIndex >= misspelledWords.length - 1) {
      setSelectedWordIndex(Math.max(0, misspelledWords.length - 2));
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setSpellingDialogOpen(false);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150"
    >
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-white" />
            <h2 className="font-semibold text-sm">Editor: Proofing & Spellcheck</h2>
          </div>
          <button
            onClick={() => setSpellingDialogOpen(false)}
            className="p-1 hover:bg-white/20 rounded transition text-white/90 hover:text-white"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab navigation & Real-time toggle */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex items-center justify-between dark:bg-[#252526] dark:border-slate-700">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('review')}
              className={`px-3 py-1 text-xs font-medium rounded transition flex items-center gap-1.5 ${
                activeTab === 'review'
                  ? 'bg-white shadow-xs text-[#185ABD] font-semibold border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Issues ({errorCount})</span>
            </button>
            <button
              onClick={() => setActiveTab('dictionary')}
              className={`px-3 py-1 text-xs font-medium rounded transition flex items-center gap-1.5 ${
                activeTab === 'dictionary'
                  ? 'bg-white shadow-xs text-[#185ABD] font-semibold border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Custom Dictionary ({customDictionary.length})</span>
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isSpellCheckEnabled}
              onChange={toggleSpellCheck}
              className="accent-[#185ABD] w-3.5 h-3.5 rounded"
            />
            <span className="font-medium">Check as you type</span>
          </label>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto flex-1">
          {activeTab === 'review' ? (
            errorCount === 0 ? (
              <div className="text-center py-10 px-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-base font-semibold text-slate-800 mb-1">
                  You're all set!
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
                  No spelling or grammatical issues detected in your document. Your text follows standard English conventions.
                </p>
                <button
                  onClick={recheck}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded text-xs font-medium text-slate-700 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Re-scan Document</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Misspelled word carousel / card */}
                {currentError && (
                  <div className="border border-rose-200 bg-rose-50/40 rounded-lg p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                          {currentError.word}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Spelling issue ({selectedWordIndex + 1} of {errorCount})
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          disabled={selectedWordIndex <= 0}
                          onClick={() => setSelectedWordIndex((i) => Math.max(0, i - 1))}
                          className="px-2 py-0.5 text-xs bg-white border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-40 dark:bg-[#252526] dark:border-slate-700"
                        >
                          Prev
                        </button>
                        <button
                          disabled={selectedWordIndex >= misspelledWords.length - 1}
                          onClick={() => setSelectedWordIndex((i) => Math.min(misspelledWords.length - 1, i + 1))}
                          className="px-2 py-0.5 text-xs bg-white border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-40 dark:bg-[#252526] dark:border-slate-700"
                        >
                          Next
                        </button>
                      </div>
                    </div>

                    {/* Context sentence */}
                    {currentError.contextSentence && (
                      <div className="bg-white/80 border border-slate-200 rounded p-2 text-xs text-slate-700 italic mb-3 font-mono">
                        "{currentError.contextSentence}"
                      </div>
                    )}

                    {/* Suggestions */}
                    <div className="space-y-1.5 mb-3">
                      <span className="text-[11px] font-semibold text-slate-600 block">
                        Suggestions:
                      </span>
                      {currentError.suggestions.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {currentError.suggestions.map((sug) => (
                            <div
                              key={sug}
                              className="bg-white border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50/40 rounded p-2 flex items-center justify-between transition group"
                            >
                              <div className="flex items-center gap-2">
                                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                                <span className="font-semibold text-xs text-slate-800">{sug}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleApplySuggestion(currentError.word, sug, false)}
                                  className="px-2 py-0.5 text-[11px] font-medium bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white rounded hover:bg-[#104A9B] transition"
                                  title="Change this instance"
                                >
                                  Change
                                </button>
                                <button
                                  onClick={() => handleApplySuggestion(currentError.word, sug, true)}
                                  className="px-1.5 py-0.5 text-[11px] text-slate-600 hover:bg-slate-100 rounded"
                                  title="Change all instances"
                                >
                                  All
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 italic">No direct suggestions found. Consider adding to dictionary or ignoring.</p>
                      )}
                    </div>

                    {/* Actions Row */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rose-200/60">
                      <button
                        onClick={() => handleIgnoreOnce(currentError)}
                        className="px-2.5 py-1 text-xs bg-white border border-slate-300 hover:bg-slate-100 hover:border-slate-400 text-slate-700 rounded transition cursor-pointer font-medium dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        Ignore Once
                      </button>
                      <button
                        onClick={() => handleIgnoreAll(currentError.word)}
                        className="px-2.5 py-1 text-xs bg-white border border-slate-300 hover:bg-slate-100 hover:border-slate-400 text-slate-700 rounded transition cursor-pointer font-medium dark:bg-[#2A2A2A] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        Ignore All
                      </button>
                      <button
                        onClick={() => handleAddToDict(currentError.word)}
                        className="px-2.5 py-1 text-xs bg-white border border-blue-200 hover:bg-blue-50 text-[#185ABD] font-medium rounded transition flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add to Dictionary</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* All detected errors list overview */}
                <div className="mt-4">
                  <span className="text-xs font-semibold text-slate-700 block mb-2">
                    All Detected Words ({misspelledWords.length}):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {misspelledWords.map((item, idx) => (
                      <button
                        key={item.id}
                        onClick={() => setSelectedWordIndex(idx)}
                        className={`px-2 py-0.5 rounded text-xs transition border ${
                          selectedWordIndex === idx
                            ? 'bg-rose-600 text-white border-rose-700 font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-rose-300'
                        }`}
                      >
                        {item.word}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )
          ) : (
            // Custom Dictionary Tab
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">User Added Words</h4>
                  <p className="text-[11px] text-slate-500">
                    Words in this list are recognized across all documents on this browser.
                  </p>
                </div>
              </div>

              {customDictionary.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 italic">
                  Your custom dictionary is empty. Click "Add to Dictionary" on any highlighted word.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {customDictionary.map((w) => (
                    <div
                      key={w}
                      className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 flex items-center justify-between dark:bg-[#252526] dark:border-slate-700"
                    >
                      <span className="font-mono">{w}</span>
                      <Check className="w-3 h-3 text-emerald-600" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 flex items-center justify-between dark:bg-[#252526] dark:border-slate-700">
          <span className="text-[11px] text-slate-500">
            DocuWord Pro Real-time Lexicon Engine
          </span>
          <button
            onClick={() => setSpellingDialogOpen(false)}
            className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white text-xs font-medium rounded transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
