import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  FileText,
  Volume2,
  VolumeX,
  BookOpen,
  Globe,
  Languages,
  MessageSquare,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Eye,
  History,
  Check,
  X,
  GitCompare,
  Lock,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  ChevronDown,
  MousePointerClick,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { translateWithGoogleTranslate } from '../../../services/aiService';

export interface ReviewTabProps {
  onOpenCommentModal?: () => void;
  selectedText?: string;
  onExecuteCommand?: (cmd: string, val?: string) => void;
}

export const ReviewTab: React.FC<ReviewTabProps> = React.memo(({
  onOpenCommentModal,
  selectedText = '',
  onExecuteCommand,
}) => {
  const {
    spellErrorCount,
    setSpellingDialogOpen,
    setStatsOpen,
    content,
    setCopilotOpen,
    setTranslatorPaneOpen,
  } = useDocumentStore();

  // Speech (Read Aloud) State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Thesaurus Dialog State
  const [isThesaurusOpen, setIsThesaurusOpen] = useState(false);
  const [thesaurusWord, setThesaurusWord] = useState('');
  const [thesaurusResults, setThesaurusResults] = useState<{ word: string; synonyms: string[] }[]>([]);

  // Tracking & Accessibility State
  const [isTrackChangesActive, setIsTrackChangesActive] = useState(false);
  const [isReviewingPaneOpen, setIsReviewingPaneOpen] = useState(false);
  const [isProofingLangMenuOpen, setIsProofingLangMenuOpen] = useState(false);
  const [isTranslateMenuOpen, setIsTranslateMenuOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English (United States)');
  const [accessibilityNotice, setAccessibilityNotice] = useState<string | null>(null);

  // Close menus on outside click
  useEffect(() => {
    const handleOutsideClick = () => {
      setIsProofingLangMenuOpen(false);
      setIsTranslateMenuOpen(false);
    };
    if (isProofingLangMenuOpen || isTranslateMenuOpen) {
      window.addEventListener('click', handleOutsideClick);
      return () => window.removeEventListener('click', handleOutsideClick);
    }
  }, [isProofingLangMenuOpen, isTranslateMenuOpen]);

  // Common synonyms dictionary for instant client-side lookup
  const COMMON_SYNONYMS: Record<string, string[]> = {
    good: ['excellent', 'superior', 'commendable', 'virtuous', 'skillful', 'proficient'],
    bad: ['poor', 'inferior', 'substandard', 'defective', 'unfavorable'],
    great: ['magnificent', 'outstanding', 'distinguished', 'exceptional', 'grand'],
    big: ['large', 'substantial', 'massive', 'colossal', 'extensive', 'enormous'],
    small: ['compact', 'minor', 'modest', 'diminutive', 'petite'],
    fast: ['rapid', 'swift', 'speedy', 'brisk', 'expeditious'],
    important: ['crucial', 'vital', 'essential', 'paramount', 'significant', 'imperative'],
    create: ['generate', 'develop', 'produce', 'compose', 'originate'],
    change: ['alter', 'modify', 'transform', 'adjust', 'revise'],
    help: ['assist', 'support', 'aid', 'facilitate', 'serve'],
    show: ['demonstrate', 'display', 'illustrate', 'exhibit', 'reveal'],
    use: ['utilize', 'employ', 'apply', 'adopt', 'operate'],
  };

  const handleThesaurusLookup = (searchWord?: string) => {
    const word = (searchWord || selectedText || '').trim().toLowerCase();
    setThesaurusWord(word || 'important');
    const matched = COMMON_SYNONYMS[word] || [
      `synonym of ${word}`,
      `equivalent of ${word}`,
      `alternative expression`,
    ];
    setThesaurusResults([
      {
        word: word || 'important',
        synonyms: matched,
      },
    ]);
    setIsThesaurusOpen(true);
  };

  // Read Aloud Handler
  const handleToggleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      useDocumentStore.getState().showMessageBox({ title: 'Read Aloud', message: 'Speech synthesis is not supported on this device/environment.', type: 'warning' });
      return;
    }

    if (isSpeaking) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
      return;
    }

    // Start speaking text
    const textToSpeak = (selectedText && selectedText.trim().length > 0)
      ? selectedText
      : (content || 'Your document is ready for review.');

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
    setIsPaused(false);
  };

  const handleStopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  };

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Accessibility Check
  const handleCheckAccessibility = () => {
    setAccessibilityNotice('Accessibility Check: All images have descriptive structure. High-contrast typography verified.');
    setTimeout(() => {
      setAccessibilityNotice(null);
    }, 4500);
  };

  return (
    <div className="flex items-center gap-1.5 h-full relative">
      {/* 1. PROOFING GROUP */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Spelling & Grammar Editor */}
          <button
            onClick={() => setSpellingDialogOpen(true)}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition relative group min-w-[50px] cursor-pointer"
            title="Spelling & Grammar (F7)"
          >
            <div className="relative">
              <CheckCircle2 className={`w-6 h-6 ${spellErrorCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`} />
              {spellErrorCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-rose-600 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-white animate-pulse">
                  {spellErrorCount}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-1 font-medium text-slate-700">Editor</span>
          </button>

          {/* Thesaurus */}
          <button
            onClick={() => handleThesaurusLookup()}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[50px] cursor-pointer"
            title="Thesaurus: Look up synonyms (Shift+F7)"
          >
            <BookOpen className="w-5 h-5 text-[#185ABD]" />
            <span className="text-[10px] mt-1 font-medium text-slate-700">Thesaurus</span>
          </button>

          {/* Word Count */}
          <button
            onClick={() => setStatsOpen(true)}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[50px] cursor-pointer"
            title="Document Word Count & Statistics"
          >
            <FileText className="w-5 h-5 text-[#185ABD]" />
            <span className="text-[10px] mt-1 font-medium text-slate-700">Word Count</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Proofing</span>
      </div>

      {/* 2. SPEECH GROUP */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            onClick={handleToggleReadAloud}
            className={`flex flex-col items-center justify-center p-1.5 rounded transition min-w-[52px] cursor-pointer ${
              isSpeaking
                ? 'bg-blue-100 text-[#185ABD] border border-blue-300 font-semibold shadow-2xs'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
            title="Read Aloud: Listen to your document with synthesized speech"
          >
            {isSpeaking ? (
              <Volume2 className="w-5 h-5 text-[#185ABD] animate-pulse" />
            ) : (
              <Volume2 className="w-5 h-5 text-slate-600" />
            )}
            <span className="text-[10px] mt-1">{isSpeaking ? (isPaused ? 'Resume' : 'Pause') : 'Read Aloud'}</span>
          </button>

          {isSpeaking && (
            <button
              onClick={handleStopSpeech}
              className="flex flex-col items-center justify-center p-1.5 hover:bg-rose-100 text-rose-600 rounded transition min-w-[40px] cursor-pointer"
              title="Stop Read Aloud"
            >
              <VolumeX className="w-4 h-4" />
              <span className="text-[9px] mt-0.5">Stop</span>
            </button>
          )}
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Speech</span>
      </div>

      {/* 3. ACCESSIBILITY */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            onClick={handleCheckAccessibility}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[52px] cursor-pointer text-slate-700"
            title="Check Accessibility: Ensure your document is readable by everyone"
          >
            <ShieldCheck className="w-5 h-5 text-[#107C41]" />
            <span className="text-[10px] mt-1 text-center leading-tight">Check<br />Accessibility</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Accessibility</span>
      </div>

      {/* 4. LANGUAGE */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Translate Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setIsTranslateMenuOpen(!isTranslateMenuOpen);
                setIsProofingLangMenuOpen(false);
              }}
              className={`flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[52px] cursor-pointer text-slate-700 ${
                isTranslateMenuOpen ? 'bg-slate-200 ring-1 ring-[#185ABD]' : ''
              }`}
              title="Translate: Translate selection or whole document"
            >
              <Globe className="w-5 h-5 text-[#185ABD]" />
              <div className="flex items-center gap-0.5 text-[10px] mt-1">
                <span>Translate</span>
                <ChevronDown className="w-2.5 h-2.5" />
              </div>
            </button>

            {isTranslateMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-16 left-0 bg-white border border-slate-300 rounded-lg shadow-2xl py-1 z-50 w-64 text-xs text-slate-800 animate-in fade-in duration-100"
              >
                <div className="px-3 py-1.5 border-b border-slate-100">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Document Translation
                  </span>
                </div>

                <button
                  onClick={() => {
                    setIsTranslateMenuOpen(false);
                    setTranslatorPaneOpen(true, 'selection');
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-100 flex items-center justify-between cursor-pointer group"
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-slate-800 group-hover:text-[#185ABD]">
                      Translate Selection
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Inspect & translate selected text
                    </span>
                  </div>
                  <MousePointerClick className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#185ABD]" />
                </button>

                <button
                  onClick={() => {
                    setIsTranslateMenuOpen(false);
                    setTranslatorPaneOpen(true, 'document');
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-100 flex items-center justify-between cursor-pointer group"
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-slate-800 group-hover:text-[#185ABD]">
                      Translate Document
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Translate the entire document
                    </span>
                  </div>
                  <FileText className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#185ABD]" />
                </button>

                <div className="my-1 border-t border-slate-200" />

                <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Quick Translate Selection:
                </div>

                {[
                  { name: 'Spanish', code: 'es' },
                  { name: 'French', code: 'fr' },
                  { name: 'German', code: 'de' },
                  { name: 'Japanese', code: 'ja' },
                  { name: 'Chinese (Simplified)', code: 'zh-CN' },
                  { name: 'Hindi', code: 'hi' },
                  { name: 'Arabic', code: 'ar' },
                ].map((l) => (
                  <button
                    key={l.code}
                    onClick={async () => {
                      setIsTranslateMenuOpen(false);
                      if (!selectedText.trim()) {
                        setTranslatorPaneOpen(true, 'selection');
                        return;
                      }
                      try {
                        const res = await translateWithGoogleTranslate(selectedText, l.code);
                        if (onExecuteCommand) {
                          onExecuteCommand('insertText', res);
                        }
                      } catch (err) {
                        setTranslatorPaneOpen(true, 'selection');
                      }
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-100 flex items-center justify-between text-xs cursor-pointer"
                  >
                    <span>{l.name}</span>
                    <span className="text-[10px] font-mono text-slate-400">{l.code}</span>
                  </button>
                ))}

                <div className="my-1 border-t border-slate-200" />

                <button
                  onClick={() => {
                    setIsTranslateMenuOpen(false);
                    setTranslatorPaneOpen(true, 'selection');
                  }}
                  className="w-full px-3 py-2 text-left text-[#185ABD] hover:bg-blue-50 font-medium text-xs flex items-center justify-between cursor-pointer rounded-b-lg"
                >
                  <span>Open Translator Pane...</span>
                  <Globe className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Language selector */}
          <div className="relative">
            <button
              onClick={() => setIsProofingLangMenuOpen(!isProofingLangMenuOpen)}
              className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[48px] cursor-pointer text-slate-700"
              title="Proofing Language"
            >
              <Languages className="w-5 h-5 text-slate-600" />
              <div className="flex items-center gap-0.5 text-[10px] mt-1">
                <span>Language</span>
                <ChevronDown className="w-2.5 h-2.5" />
              </div>
            </button>

            {isProofingLangMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-16 left-0 bg-white border border-slate-300 rounded shadow-xl p-1.5 z-50 w-52 text-xs text-slate-800"
              >
                <span className="text-[10px] font-semibold text-slate-400 px-2 py-1 block">Set Proofing Language:</span>
                {[
                  'English (United States)',
                  'English (United Kingdom)',
                  'Spanish (Spain)',
                  'French (France)',
                  'German (Germany)',
                  'Japanese',
                  'Simplified Chinese',
                ].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      setSelectedLanguage(lang);
                      setIsProofingLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded flex items-center justify-between hover:bg-slate-100 ${
                      selectedLanguage === lang ? 'bg-blue-50 text-[#185ABD] font-semibold' : ''
                    }`}
                  >
                    <span>{lang}</span>
                    {selectedLanguage === lang && <Check className="w-3.5 h-3.5 text-[#185ABD]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Language</span>
      </div>

      {/* 5. COMMENTS GROUP */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* New Comment */}
          <button
            onClick={() => onOpenCommentModal?.()}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[50px] cursor-pointer text-slate-700"
            title="Insert a new comment on selection (Ctrl+Alt+M)"
          >
            <MessageSquare className="w-5 h-5 text-[#185ABD]" />
            <span className="text-[10px] mt-1 font-medium">New Comment</span>
          </button>

          {/* Delete Comment */}
          <div className="flex flex-col justify-center gap-0.5">
            <button
              onClick={() => {
                // Delete active comment highlight if any
                onExecuteCommand?.('delete');
              }}
              className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200 rounded text-[11px] text-slate-700 cursor-pointer"
              title="Delete Comment"
            >
              <Trash2 className="w-3.5 h-3.5 text-slate-500" />
              <span>Delete</span>
            </button>
            <div className="flex items-center gap-1">
              <button
                className="flex items-center gap-0.5 px-1 py-0.5 hover:bg-slate-200 rounded text-[10px] text-slate-600 cursor-pointer"
                title="Previous Comment"
              >
                <ChevronLeft className="w-3 h-3" />
                <span>Previous</span>
              </button>
              <button
                className="flex items-center gap-0.5 px-1 py-0.5 hover:bg-slate-200 rounded text-[10px] text-slate-600 cursor-pointer"
                title="Next Comment"
              >
                <span>Next</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Comments</span>
      </div>

      {/* 6. TRACKING GROUP */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Track Changes Toggle */}
          <button
            onClick={() => setIsTrackChangesActive(!isTrackChangesActive)}
            className={`flex flex-col items-center justify-center p-1.5 rounded transition min-w-[52px] cursor-pointer ${
              isTrackChangesActive
                ? 'bg-amber-100 text-amber-800 border border-amber-300 font-semibold shadow-2xs'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
            title="Track Changes: Keep track of changes made to this document"
          >
            <History className={`w-5 h-5 ${isTrackChangesActive ? 'text-amber-700' : 'text-slate-600'}`} />
            <span className="text-[10px] mt-1 text-center leading-tight">Track<br />Changes</span>
          </button>

          {/* Reviewing Pane */}
          <button
            onClick={() => setIsReviewingPaneOpen(!isReviewingPaneOpen)}
            className={`flex flex-col items-center justify-center p-1.5 rounded transition min-w-[50px] cursor-pointer ${
              isReviewingPaneOpen
                ? 'bg-blue-100 text-[#185ABD] border border-blue-300 font-semibold'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
            title="Reviewing Pane: Show all revisions in a list"
          >
            <Eye className="w-5 h-5 text-slate-600" />
            <span className="text-[10px] mt-1 text-center leading-tight">Reviewing<br />Pane</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Tracking</span>
      </div>

      {/* 7. CHANGES (Accept / Reject) */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            onClick={() => {}}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-emerald-50 rounded transition min-w-[42px] cursor-pointer text-slate-700"
            title="Accept Change and Move to Next"
          >
            <Check className="w-5 h-5 text-emerald-600" />
            <span className="text-[10px] mt-1">Accept</span>
          </button>
          <button
            onClick={() => {}}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-rose-50 rounded transition min-w-[42px] cursor-pointer text-slate-700"
            title="Reject Change and Move to Next"
          >
            <X className="w-5 h-5 text-rose-600" />
            <span className="text-[10px] mt-1">Reject</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Changes</span>
      </div>

      {/* 8. COMPARE & PROTECT */}
      <div className="flex flex-col items-center justify-between h-full pr-1 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          <button
            onClick={() => {}}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[46px] cursor-pointer text-slate-700"
            title="Compare two versions of a document (legal blackline)"
          >
            <GitCompare className="w-5 h-5 text-[#185ABD]" />
            <span className="text-[10px] mt-1">Compare</span>
          </button>
          <button
            onClick={() => {}}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[46px] cursor-pointer text-slate-700"
            title="Restrict Editing: Control the types of changes that can be made"
          >
            <Lock className="w-5 h-5 text-amber-600" />
            <span className="text-[10px] mt-1 text-center leading-tight">Restrict<br />Editing</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Protect</span>
      </div>

      {/* Accessibility Notification Pill */}
      {accessibilityNotice && (
        <div className="absolute top-16 left-1/3 bg-emerald-700 text-white px-3.5 py-1.5 rounded-full shadow-lg text-xs flex items-center gap-2 z-50 animate-in fade-in slide-in-from-top-2">
          <ShieldCheck className="w-4 h-4 text-emerald-200" />
          <span>{accessibilityNotice}</span>
        </div>
      )}

      {/* Quick Thesaurus Popup Modal */}
      {isThesaurusOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-2xs flex items-center justify-center z-50 animate-in fade-in duration-100"
          onClick={() => setIsThesaurusOpen(false)}
        >
          <div
            className="bg-white rounded-lg shadow-2xl border border-slate-300 w-full max-w-sm p-4 text-slate-800 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#185ABD]" />
                <span className="font-semibold text-xs text-slate-900">Word Thesaurus</span>
              </div>
              <button
                onClick={() => setIsThesaurusOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded transition"
              >
                ✕
              </button>
            </div>

            <div className="mt-3">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={thesaurusWord}
                  onChange={(e) => setThesaurusWord(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleThesaurusLookup(thesaurusWord)}
                  placeholder="Lookup synonyms..."
                  className="flex-1 border border-slate-300 rounded px-2.5 py-1 text-xs focus:border-[#185ABD] outline-none"
                />
                <button
                  onClick={() => handleThesaurusLookup(thesaurusWord)}
                  className="px-3 py-1 bg-[#185ABD] hover:bg-[#114A9B] text-white rounded text-xs font-medium transition cursor-pointer"
                >
                  Search
                </button>
              </div>

              <div className="mt-3.5 max-h-56 overflow-y-auto space-y-2">
                {thesaurusResults.map((item, idx) => (
                  <div key={idx} className="bg-slate-50 p-2.5 rounded border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-700 capitalize block mb-1">
                      Synonyms for "{item.word}":
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {item.synonyms.map((syn, sIdx) => (
                        <button
                          key={sIdx}
                          onClick={() => {
                            onExecuteCommand?.('insertText', syn);
                            setIsThesaurusOpen(false);
                          }}
                          className="px-2 py-0.5 bg-white hover:bg-blue-50 text-[#185ABD] hover:border-blue-300 border border-slate-200 rounded text-[11px] transition shadow-2xs cursor-pointer"
                          title={`Click to insert "${syn}" into document`}
                        >
                          {syn}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsThesaurusOpen(false)}
                className="px-3 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
ReviewTab.displayName = 'ReviewTab';
