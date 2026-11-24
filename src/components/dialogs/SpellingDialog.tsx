import React, { useState, useEffect } from 'react';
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
import { useCopilotStore } from '../../store/copilotStore';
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

  useEffect(() => {
    if (isSpellingDialogOpen) {
      setSelectedWordIndex(0);
    }
  }, [isSpellingDialogOpen]);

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
      <div className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-brand-primary" />
            <h2 className="font-semibold text-xs tracking-wide text-dialog-header-text">Editor: Proofing & Spellcheck</h2>
          </div>
          <button
            onClick={() => setSpellingDialogOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab navigation & Real-time toggle */}
        <div className="bg-dialog-panel-bg border-b border-dialog-panel-border px-4 py-2 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('review')}
              className={`px-3 py-1 text-xs font-medium rounded transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'review'
                  ? 'bg-dialog-bg shadow-xs text-brand-primary font-semibold border border-dialog-panel-border'
                  : 'text-dialog-text-muted hover:text-dialog-text'
              }`}
            >
              {activeTab === 'review' ? <Check className="w-3.5 h-3.5 text-brand-primary" /> : <AlertCircle className="w-3.5 h-3.5" />}
              <span>Issues ({errorCount})</span>
            </button>
            <button
              onClick={() => setActiveTab('dictionary')}
              className={`px-3 py-1 text-xs font-medium rounded transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'dictionary'
                  ? 'bg-dialog-bg shadow-xs text-brand-primary font-semibold border border-dialog-panel-border'
                  : 'text-dialog-text-muted hover:text-dialog-text'
              }`}
            >
              {activeTab === 'dictionary' ? <Check className="w-3.5 h-3.5 text-brand-primary" /> : <BookOpen className="w-3.5 h-3.5" />}
              <span>Custom Dictionary ({customDictionary.length})</span>
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-dialog-text cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isSpellCheckEnabled}
              onChange={toggleSpellCheck}
              className="accent-brand-primary w-3.5 h-3.5 rounded"
            />
            <span className="font-medium">Check as you type</span>
          </label>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto flex-1">
          {activeTab === 'review' ? (
            errorCount === 0 ? (
              <div className="text-center py-10 px-4">
                <div className="w-14 h-14 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-base font-semibold text-dialog-text mb-1">
                  You're all set!
                </h3>
                <p className="text-xs text-dialog-text-muted max-w-sm mx-auto mb-4">
                  No spelling or grammatical issues detected in your document. Your text follows standard English conventions.
                </p>
                <button
                  onClick={recheck}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-dialog-panel-bg hover:bg-surface-hover border border-dialog-panel-border rounded text-xs font-medium text-dialog-text transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Re-scan Document</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Misspelled word carousel / card */}
                {currentError && (
                  <div className="border border-rose-500/30 bg-rose-500/10 rounded-lg p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-500/20 text-rose-500 border border-rose-500/30">
                          {currentError.word}
                        </span>
                        <span className="text-[11px] text-dialog-text-muted">
                          Spelling issue ({selectedWordIndex + 1} of {errorCount})
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          disabled={selectedWordIndex <= 0}
                          onClick={() => setSelectedWordIndex((i) => Math.max(0, i - 1))}
                          className="px-2 py-0.5 text-xs bg-dialog-btn-secondary-bg border border-dialog-btn-secondary-border text-dialog-btn-secondary-text rounded hover:bg-dialog-btn-secondary-hover disabled:opacity-40 cursor-pointer"
                        >
                          Prev
                        </button>
                        <button
                          disabled={selectedWordIndex >= misspelledWords.length - 1}
                          onClick={() => setSelectedWordIndex((i) => Math.min(misspelledWords.length - 1, i + 1))}
                          className="px-2 py-0.5 text-xs bg-dialog-btn-secondary-bg border border-dialog-btn-secondary-border text-dialog-btn-secondary-text rounded hover:bg-dialog-btn-secondary-hover disabled:opacity-40 cursor-pointer"
                        >
                          Next
                        </button>
                      </div>
                    </div>

                    {/* Context sentence */}
                    {currentError.contextSentence && (
                      <div className="bg-dialog-bg border border-dialog-panel-border rounded p-2 text-xs text-dialog-text italic mb-3 font-mono">
                        "{currentError.contextSentence}"
                      </div>
                    )}

                    {/* Suggestions */}
                    <div className="space-y-1.5 mb-3">
                      <span className="text-[11px] font-semibold text-dialog-text-muted block">
                        Suggestions:
                      </span>
                      {currentError.suggestions.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {currentError.suggestions.map((sug) => (
                            <div
                              key={sug}
                              className="bg-dialog-panel-bg border border-dialog-panel-border hover:border-brand-primary hover:bg-surface-hover rounded p-2 flex items-center justify-between transition group"
                            >
                              <div className="flex items-center gap-2">
                                <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
                                <span className="font-semibold text-xs text-dialog-text">{sug}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleApplySuggestion(currentError.word, sug, false)}
                                  className="px-2 py-0.5 text-[11px] font-medium bg-brand-primary text-white rounded hover:bg-brand-hover transition cursor-pointer"
                                  title="Change this instance"
                                >
                                  Change
                                </button>
                                <button
                                  onClick={() => handleApplySuggestion(currentError.word, sug, true)}
                                  className="px-1.5 py-0.5 text-[11px] bg-dialog-btn-secondary-bg border border-dialog-btn-secondary-border hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text rounded cursor-pointer"
                                  title="Change all instances"
                                >
                                  All
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-dialog-text-muted italic">No direct suggestions found. Consider adding to dictionary or ignoring.</p>
                      )}
                    </div>

                    {/* Actions Row */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rose-500/20">
                      <button
                        onClick={() => handleIgnoreOnce(currentError)}
                        className="px-2.5 py-1 text-xs bg-dialog-btn-secondary-bg border border-dialog-btn-secondary-border hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text rounded transition cursor-pointer font-medium"
                      >
                        Ignore Once
                      </button>
                      <button
                        onClick={() => handleIgnoreAll(currentError.word)}
                        className="px-2.5 py-1 text-xs bg-dialog-btn-secondary-bg border border-dialog-btn-secondary-border hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text rounded transition cursor-pointer font-medium"
                      >
                        Ignore All
                      </button>
                      <button
                        onClick={() => handleAddToDict(currentError.word)}
                        className="px-2.5 py-1 text-xs bg-brand-primary/10 border border-brand-primary/30 hover:bg-brand-primary/20 text-brand-primary font-medium rounded transition flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add to Dictionary</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* All detected errors list overview */}
                <div className="mt-4">
                  <span className="text-xs font-semibold text-dialog-text block mb-2">
                    All Detected Words ({misspelledWords.length}):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {misspelledWords.map((item, idx) => (
                      <button
                        key={item.id}
                        onClick={() => setSelectedWordIndex(idx)}
                        className={`px-2 py-0.5 rounded text-xs transition border cursor-pointer ${
                          selectedWordIndex === idx
                            ? 'bg-rose-600 text-white border-rose-700 font-semibold'
                            : 'bg-dialog-panel-bg border-dialog-panel-border text-dialog-text hover:border-rose-400'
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
              <div className="flex items-center justify-between pb-2 border-b border-dialog-panel-border">
                <div>
                  <h4 className="text-xs font-semibold text-dialog-text">User Added Words</h4>
                  <p className="text-[11px] text-dialog-text-muted">
                    Words in this list are recognized across all documents on this browser.
                  </p>
                </div>
              </div>

              {customDictionary.length === 0 ? (
                <div className="text-center py-8 text-xs text-dialog-text-muted italic">
                  Your custom dictionary is empty. Click "Add to Dictionary" on any highlighted word.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {customDictionary.map((w) => (
                    <div
                      key={w}
                      className="px-2.5 py-1 bg-dialog-panel-bg border border-dialog-panel-border rounded text-xs text-dialog-text flex items-center justify-between"
                    >
                      <span className="font-mono">{w}</span>
                      <Check className="w-3 h-3 text-emerald-500" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-dialog-footer-bg border-t border-dialog-footer-border px-4 py-2.5 flex items-center justify-between">
          <button
            onClick={() => {
              setSpellingDialogOpen(false);
              useDocumentStore.getState().setCopilotOpen(true);
              useCopilotStore.getState().triggerAction({
                id: `proofread-${Date.now()}`,
                action: 'proofread',
                prompt: 'Proofread text for grammatical and phonetic errors, suggest corrections, and provide tone line enhancements',
                label: 'Proofread',
                outputMode: 'sidepane',
              });
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold transition cursor-pointer shadow-2xs"
            title="Search for grammatical and phonetic errors, suggest corrections, and improve line flow and tone"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>Deep Proofread with AI</span>
          </button>
          <button
            onClick={() => setSpellingDialogOpen(false)}
            className="px-4 py-1.5 bg-brand-primary hover:bg-brand-hover text-white text-xs font-medium rounded transition cursor-pointer shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
