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
  EyeOff,
  History,
  Check,
  X,
  GitCompare,
  Lock,
  Unlock,
  ShieldCheck,
  ShieldAlert,
  AlertCircle,
  Sparkles,
  ChevronDown,
  MousePointerClick,
  CheckCheck,
  Pause,
  Play,
  Download,
  Loader2,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { usePluginStore } from '../../../store/pluginStore';
import {
  PROOFING_LANGUAGES,
  getProofingLanguageDef,
  isDictionaryPluginDownloaded,
  isProofingLanguageUnlocked,
} from '../../../lib/proofingDictionaries';
import { useShallow } from 'zustand/react/shallow';
import { useCopilotStore } from '../../../store/copilotStore';
import { translateWithGoogleTranslate } from '../../../services/aiService';
import { TauriDocxService } from '../../../services/tauriDocxService';
import { reviewService } from '../../../services/reviewService';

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
    setCopilotOpen,
    setTranslatorPaneOpen,
    isSpellCheckEnabled,
    proofingLanguage,
    setProofingLanguage,
    toggleSpellCheck,
    isTrackChangesActive,
    toggleTrackChanges,
    isTrackChangesPaused,
    togglePauseTrackChanges,
    trackedRevisions,
    activeRevisionId,
    setActiveRevisionId,
    acceptRevision,
    rejectRevision,
    acceptAllRevisions,
    rejectAllRevisions,
    isReviewingPaneOpen,
    toggleReviewingPane,
    setReviewingPaneOpen,
    isDocumentProtected,
    setRestrictEditingDialogOpen,
    setCompareDialogOpen,
    setAccessibilityDialogOpen,
    setThesaurusDialogOpen,
    isCommentsVisible,
    toggleCommentsVisible,
    isCommentsPanelOpen,
    toggleCommentsPanel,
    comments,
    activeCommentId,
    setActiveCommentId,
    activeTabId,
    showMessageBox,
    setCommentModalOpen,
  } = useDocumentStore(
    useShallow((s) => ({
      spellErrorCount: s.spellErrorCount,
      setSpellingDialogOpen: s.setSpellingDialogOpen,
      setStatsOpen: s.setStatsOpen,
      setCopilotOpen: s.setCopilotOpen,
      setTranslatorPaneOpen: s.setTranslatorPaneOpen,
      isSpellCheckEnabled: s.isSpellCheckEnabled,
      proofingLanguage: s.proofingLanguage,
      setProofingLanguage: s.setProofingLanguage,
      toggleSpellCheck: s.toggleSpellCheck,
      isTrackChangesActive: s.isTrackChangesActive,
      toggleTrackChanges: s.toggleTrackChanges,
      isTrackChangesPaused: s.isTrackChangesPaused,
      togglePauseTrackChanges: s.togglePauseTrackChanges,
      trackedRevisions: s.trackedRevisions,
      activeRevisionId: s.activeRevisionId,
      setActiveRevisionId: s.setActiveRevisionId,
      acceptRevision: s.acceptRevision,
      rejectRevision: s.rejectRevision,
      acceptAllRevisions: s.acceptAllRevisions,
      rejectAllRevisions: s.rejectAllRevisions,
      isReviewingPaneOpen: s.isReviewingPaneOpen,
      toggleReviewingPane: s.toggleReviewingPane,
      setReviewingPaneOpen: s.setReviewingPaneOpen,
      isDocumentProtected: s.isDocumentProtected,
      setRestrictEditingDialogOpen: s.setRestrictEditingDialogOpen,
      setCompareDialogOpen: s.setCompareDialogOpen,
      setAccessibilityDialogOpen: s.setAccessibilityDialogOpen,
      setThesaurusDialogOpen: s.setThesaurusDialogOpen,
      isCommentsVisible: s.isCommentsVisible,
      toggleCommentsVisible: s.toggleCommentsVisible,
      isCommentsPanelOpen: s.isCommentsPanelOpen,
      toggleCommentsPanel: s.toggleCommentsPanel,
      comments: s.comments,
      activeCommentId: s.activeCommentId,
      setActiveCommentId: s.setActiveCommentId,
      activeTabId: s.activeTabId,
      showMessageBox: s.showMessageBox,
      setCommentModalOpen: s.setCommentModalOpen,
    }))
  );

  // Speech (Read Aloud) State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Dropdown States
  const [isProofingLangMenuOpen, setIsProofingLangMenuOpen] = useState(false);
  const [isTranslateMenuOpen, setIsTranslateMenuOpen] = useState(false);
  const [isDeleteCommentMenuOpen, setIsDeleteCommentMenuOpen] = useState(false);
  const [isAcceptMenuOpen, setIsAcceptMenuOpen] = useState(false);
  const [isRejectMenuOpen, setIsRejectMenuOpen] = useState(false);
  const [currentCommentId, setCurrentCommentId] = useState<string | null>(null);

  const installedPlugins = usePluginStore((s) => s.installedPlugins);
  const downloadingPlugins = usePluginStore((s) => s.downloadingPlugins);
  const installPlugin = usePluginStore((s) => s.installPlugin);
  const togglePluginEnabled = usePluginStore((s) => s.togglePluginEnabled);
  const activeLangDef = getProofingLanguageDef(proofingLanguage);

  // Close menus on outside click
  useEffect(() => {
    const handleOutsideClick = () => {
      setIsProofingLangMenuOpen(false);
      setIsTranslateMenuOpen(false);
      setIsDeleteCommentMenuOpen(false);
      setIsAcceptMenuOpen(false);
      setIsRejectMenuOpen(false);
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  // Read Aloud Handler
  const handleToggleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showMessageBox({
        title: 'Read Aloud',
        message: 'Speech synthesis is not supported on this device/environment.',
        type: 'warning',
      });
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

    const curContent = useDocumentStore.getState().content;
    const textToSpeak = selectedText && selectedText.trim().length > 0
      ? selectedText
      : (curContent?.replace(/<[^>]+>/g, ' ').trim() || 'Your document is ready for review.');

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

  // Comments Navigation & Deletion Handlers
  const handlePrevComment = () => {
    const all = TauriDocxService.getAllComments(activeTabId);
    if (all.length === 0) {
      showMessageBox({
        title: 'Comments',
        message: 'No comments found in this document.',
        type: 'info',
      });
      return;
    }
    const curId = activeCommentId || currentCommentId;
    const curIdx = all.findIndex((c) => c.id === curId);
    const nextIdx = curIdx <= 0 ? all.length - 1 : curIdx - 1;
    const target = all[nextIdx];
    setCurrentCommentId(target.id);
    setActiveCommentId(target.id);
    if (!isCommentsVisible) {
      toggleCommentsVisible();
    }
    window.dispatchEvent(new CustomEvent('focus-comment', { detail: { id: target.id, commentId: target.id } }));
  };

  const handleNextComment = () => {
    const all = TauriDocxService.getAllComments(activeTabId);
    if (all.length === 0) {
      showMessageBox({
        title: 'Comments',
        message: 'No comments found in this document.',
        type: 'info',
      });
      return;
    }
    const curId = activeCommentId || currentCommentId;
    const curIdx = all.findIndex((c) => c.id === curId);
    const nextIdx = curIdx === -1 || curIdx >= all.length - 1 ? 0 : curIdx + 1;
    const target = all[nextIdx];
    setCurrentCommentId(target.id);
    setActiveCommentId(target.id);
    if (!isCommentsVisible) {
      toggleCommentsVisible();
    }
    window.dispatchEvent(new CustomEvent('focus-comment', { detail: { id: target.id, commentId: target.id } }));
  };

  const handleDeleteCurrentComment = () => {
    const all = TauriDocxService.getAllComments(activeTabId);
    if (all.length === 0) {
      showMessageBox({
        title: 'Delete Comment',
        message: 'No comments exist in this document to delete.',
        type: 'info',
      });
      return;
    }
    const targetId = activeCommentId || currentCommentId || all[0]?.id;
    if (targetId) {
      useDocumentStore.getState().deleteComment(targetId);
      setCurrentCommentId(null);
      setActiveCommentId(null);
    }
  };

  const handleDeleteAllComments = () => {
    const all = TauriDocxService.getAllComments(activeTabId);
    if (all.length === 0) return;
    useDocumentStore.getState().deleteAllComments();
    setCurrentCommentId(null);
    setActiveCommentId(null);
  };

  // Revisions Navigation & Accept / Reject Handlers
  const handlePrevRevision = () => {
    if (trackedRevisions.length === 0) {
      showMessageBox({
        title: 'Revisions',
        message: 'There are no pending tracked changes in this document.',
        type: 'info',
      });
      return;
    }
    const curIdx = trackedRevisions.findIndex((r) => r.id === activeRevisionId);
    const nextIdx = curIdx <= 0 ? trackedRevisions.length - 1 : curIdx - 1;
    const target = trackedRevisions[nextIdx];
    setActiveRevisionId(target.id);
    if (!isReviewingPaneOpen) {
      setReviewingPaneOpen(true);
    }
    window.dispatchEvent(
      new CustomEvent('focus-revision', { detail: { id: target.id, text: target.text, revision: target } })
    );
  };

  const handleNextRevision = () => {
    if (trackedRevisions.length === 0) {
      showMessageBox({
        title: 'Revisions',
        message: 'There are no pending tracked changes in this document.',
        type: 'info',
      });
      return;
    }
    const curIdx = trackedRevisions.findIndex((r) => r.id === activeRevisionId);
    const nextIdx = curIdx === -1 || curIdx >= trackedRevisions.length - 1 ? 0 : curIdx + 1;
    const target = trackedRevisions[nextIdx];
    setActiveRevisionId(target.id);
    if (!isReviewingPaneOpen) {
      setReviewingPaneOpen(true);
    }
    window.dispatchEvent(
      new CustomEvent('focus-revision', { detail: { id: target.id, text: target.text, revision: target } })
    );
  };

  const handleAcceptCurrent = () => {
    if (trackedRevisions.length === 0) {
      showMessageBox({
        title: 'Revisions',
        message: 'There are no pending tracked changes in this document.',
        type: 'info',
      });
      return;
    }
    const targetId = activeRevisionId || trackedRevisions[0]?.id;
    if (targetId) {
      acceptRevision(targetId);
    }
  };

  const handleRejectCurrent = () => {
    if (trackedRevisions.length === 0) {
      showMessageBox({
        title: 'Revisions',
        message: 'There are no pending tracked changes in this document.',
        type: 'info',
      });
      return;
    }
    const targetId = activeRevisionId || trackedRevisions[0]?.id;
    if (targetId) {
      rejectRevision(targetId);
    }
  };

  const handleAcceptNext = () => {
    if (trackedRevisions.length === 0) {
      showMessageBox({
        title: 'Revisions',
        message: 'There are no pending tracked changes in this document.',
        type: 'info',
      });
      return;
    }
    const curIdx = trackedRevisions.findIndex((r) => r.id === activeRevisionId);
    const target = curIdx !== -1 ? trackedRevisions[curIdx] : trackedRevisions[0];
    acceptRevision(target.id);
    const remaining = trackedRevisions.filter((r) => r.id !== target.id);
    if (remaining.length > 0) {
      const nextIdx = curIdx >= 0 && curIdx < remaining.length ? curIdx : 0;
      const nextTarget = remaining[nextIdx];
      setActiveRevisionId(nextTarget.id);
      window.dispatchEvent(
        new CustomEvent('focus-revision', { detail: { id: nextTarget.id, text: nextTarget.text, revision: nextTarget } })
      );
    } else {
      useDocumentStore.getState().clearActiveRevision();
    }
  };

  const handleRejectNext = () => {
    if (trackedRevisions.length === 0) {
      showMessageBox({
        title: 'Revisions',
        message: 'There are no pending tracked changes in this document.',
        type: 'info',
      });
      return;
    }
    const curIdx = trackedRevisions.findIndex((r) => r.id === activeRevisionId);
    const target = curIdx !== -1 ? trackedRevisions[curIdx] : trackedRevisions[0];
    rejectRevision(target.id);
    const remaining = trackedRevisions.filter((r) => r.id !== target.id);
    if (remaining.length > 0) {
      const nextIdx = curIdx >= 0 && curIdx < remaining.length ? curIdx : 0;
      const nextTarget = remaining[nextIdx];
      setActiveRevisionId(nextTarget.id);
      window.dispatchEvent(
        new CustomEvent('focus-revision', { detail: { id: nextTarget.id, text: nextTarget.text, revision: nextTarget } })
      );
    } else {
      useDocumentStore.getState().clearActiveRevision();
    }
  };

  return (
    <div className="flex items-center gap-1.5 h-full relative select-none text-xs">
      {/* ==================== 1. PROOFING GROUP ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Spelling & Grammar Editor */}
          <button
            onClick={() => setSpellingDialogOpen(true)}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition relative group min-w-[50px] cursor-pointer"
            title="Spelling & Grammar (F7): Check entire document for spelling mistakes"
          >
            <div className="relative">
              <CheckCircle2 className={`w-5 h-5 ${spellErrorCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`} />
              {spellErrorCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-rose-600 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-white animate-pulse">
                  {spellErrorCount}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-1 font-medium text-slate-700">Editor</span>
          </button>

          {/* TURN ON / OFF PROOFING BUTTON */}
          <button
            onClick={toggleSpellCheck}
            className={`flex flex-col items-center justify-center p-1.5 rounded transition min-w-[54px] cursor-pointer border ${
              isSpellCheckEnabled
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 font-semibold shadow-2xs'
                : 'hover:bg-slate-200 text-slate-600 border-transparent'
            }`}
            title={
              isSpellCheckEnabled
                ? 'Proofing is ON: Red wavy lines highlight spelling errors as you type. Click to turn OFF.'
                : 'Proofing is OFF: Spelling errors are not highlighted. Click to turn ON.'
            }
          >
            <div className="relative">
              <CheckCheck className={`w-5 h-5 ${isSpellCheckEnabled ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span
                className={`absolute -top-1 -right-2 text-[8px] font-black uppercase px-1 py-0 rounded-full ${
                  isSpellCheckEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-400 text-white'
                }`}
              >
                {isSpellCheckEnabled ? 'ON' : 'OFF'}
              </span>
            </div>
            <span className="text-[10px] mt-1 text-center leading-tight">
              Proofing<br />
              <strong className="text-[9px]">{isSpellCheckEnabled ? 'Active' : 'Muted'}</strong>
            </span>
          </button>

          {/* Thesaurus */}
          <button
            onClick={() => setThesaurusDialogOpen(true, selectedText)}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[50px] cursor-pointer"
            title="Thesaurus: Look up synonyms and antonyms (Shift+F7)"
          >
            <BookOpen className="w-5 h-5 text-[#185ABD]" />
            <span className="text-[10px] mt-1 font-medium text-slate-700">Thesaurus</span>
          </button>

          {/* Word Count */}
          <button
            onClick={() => setStatsOpen(true)}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[50px] cursor-pointer"
            title="Word Count: Document statistics, paragraph count, and reading metrics"
          >
            <FileText className="w-5 h-5 text-[#185ABD]" />
            <span className="text-[10px] mt-1 font-medium text-slate-700">Word Count</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Proofing</span>
      </div>

      {/* ==================== 2. SPEECH GROUP ==================== */}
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

      {/* ==================== 3. ACCESSIBILITY GROUP ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          <button
            onClick={() => setAccessibilityDialogOpen(true)}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[52px] cursor-pointer text-slate-700"
            title="Check Accessibility: Full WCAG 2.1 AA audit of images, tables, headings, and readability"
          >
            <ShieldCheck className="w-5 h-5 text-[#107C41]" />
            <span className="text-[10px] mt-1 text-center leading-tight">Check<br />Accessibility</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Accessibility</span>
      </div>

      {/* ==================== 4. LANGUAGE GROUP ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0 relative">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Translate Dropdown */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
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
                      useCopilotStore.getState().startGenerating(`Translating to ${l.name}...`, undefined, selectedText);
                      try {
                        const res = await translateWithGoogleTranslate(selectedText, l.code);
                        if (onExecuteCommand) {
                          onExecuteCommand('insertText', res);
                        }
                      } catch {
                        setTranslatorPaneOpen(true, 'selection');
                      } finally {
                        useCopilotStore.getState().stopGenerating();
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
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              data-testid="review-proofing-language-btn"
              onClick={() => {
                setIsProofingLangMenuOpen(!isProofingLangMenuOpen);
                setIsTranslateMenuOpen(false);
              }}
              className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[54px] cursor-pointer text-slate-700"
              title={`Proofing Language: ${activeLangDef.name}`}
            >
              <Languages className="w-5 h-5 text-slate-600" />
              <div className="flex items-center gap-0.5 text-[10px] mt-1">
                <span>{activeLangDef.shortCode}</span>
                <ChevronDown className="w-2.5 h-2.5" />
              </div>
            </button>

            {isProofingLangMenuOpen && (
              <div
                data-testid="review-proofing-language-menu"
                className="absolute top-16 left-0 bg-white border border-slate-300 rounded-lg shadow-xl p-1.5 z-50 w-[340px] max-h-[410px] overflow-y-auto text-xs text-slate-800"
              >
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Proofing Languages & Dictionaries
                  </span>
                  <span className="text-[9px] text-amber-600 flex items-center gap-0.5 font-medium">
                    <Lock className="w-2.5 h-2.5" /> Undownloaded locked
                  </span>
                </div>

                <div className="space-y-0.5 mt-0.5">
                  {PROOFING_LANGUAGES.map((lang) => {
                    const unlocked = isProofingLanguageUnlocked(lang.id, installedPlugins);
                    const downloaded = isDictionaryPluginDownloaded(lang.id, installedPlugins);
                    const isPluginDisabled =
                      downloaded && !installedPlugins[lang.pluginId]?.enabled;
                    const isSelected = proofingLanguage === lang.id;
                    const dl = downloadingPlugins[lang.pluginId];

                    return (
                      <div
                        key={lang.id}
                        data-testid={`review-lang-row-${lang.id}`}
                        className={`flex items-center justify-between gap-1.5 px-1.5 py-1 rounded ${
                          isSelected
                            ? 'bg-blue-50 text-[#185ABD]'
                            : unlocked
                            ? 'hover:bg-slate-100'
                            : 'bg-slate-50/70'
                        }`}
                      >
                        <button
                          type="button"
                          data-testid={`review-lang-select-${lang.id}`}
                          data-locked={unlocked ? 'false' : 'true'}
                          disabled={!unlocked}
                          onClick={() => {
                            if (!unlocked) return;
                            setProofingLanguage(lang.id);
                            setIsProofingLangMenuOpen(false);
                          }}
                          className={`flex-1 min-w-0 text-left flex items-center gap-1.5 py-0.5 ${
                            unlocked
                              ? 'cursor-pointer'
                              : 'cursor-not-allowed opacity-65'
                          }`}
                          title={
                            unlocked
                              ? `Proof in ${lang.name} (${lang.sourceName})`
                              : `${lang.name} is locked. Download the dictionary plugin (${lang.sizeLabel}) to unlock.`
                          }
                        >
                          {unlocked ? (
                            isSelected ? (
                              <Check className="w-3.5 h-3.5 text-[#185ABD] shrink-0" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            )
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div
                              className={`truncate text-[11px] leading-tight ${
                                isSelected ? 'font-semibold' : 'font-medium text-slate-800'
                              }`}
                            >
                              {lang.name}
                            </div>
                            <div className="truncate text-[9px] text-slate-400">
                              {lang.nativeName} ·{' '}
                              {lang.builtIn && !downloaded
                                ? 'Built-in active'
                                : unlocked
                                ? lang.sourceName
                                : `Locked · ${lang.sizeLabel}`}
                            </div>
                          </div>
                        </button>

                        {dl ? (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-100 text-[#185ABD] text-[10px] font-medium">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            {Math.round(dl.progress)}%
                          </span>
                        ) : !downloaded ? (
                          <button
                            type="button"
                            data-testid={`review-lang-download-${lang.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              void installPlugin(lang.pluginId);
                            }}
                            className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#185ABD]/30 bg-white hover:bg-[#185ABD] hover:text-white text-[#185ABD] text-[10px] font-medium transition cursor-pointer"
                            title={`Download ${lang.name} dictionary plugin (${lang.sourceName}, ${lang.license}, ${lang.sizeLabel})`}
                          >
                            <Download className="w-3 h-3" />
                            <span>{lang.builtIn ? 'Upgrade' : 'Download'}</span>
                          </button>
                        ) : isPluginDisabled ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void togglePluginEnabled(lang.pluginId);
                            }}
                            className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 text-[10px] font-medium cursor-pointer"
                          >
                            Enable
                          </button>
                        ) : (
                          <span className="shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-medium">
                            Plugin
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="my-1 border-t border-slate-200" />
                <label className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-100 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSpellCheckEnabled}
                    onChange={toggleSpellCheck}
                    className="w-3.5 h-3.5 text-[#185ABD] rounded accent-[#185ABD]"
                  />
                  <span className="text-[11px] font-medium text-slate-700">Check spelling as you type</span>
                </label>
              </div>
            )}
          </div>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Language</span>
      </div>

      {/* ==================== 5. COMMENTS GROUP ==================== */}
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

          {/* Delete Comment Split Button */}
          <div className="relative flex flex-col justify-center" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center">
              <button
                onClick={handleDeleteCurrentComment}
                className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-slate-200 rounded-l text-[11px] text-slate-700 cursor-pointer"
                title="Delete Selected Comment"
              >
                <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Delete</span>
              </button>
              <button
                onClick={() => setIsDeleteCommentMenuOpen(!isDeleteCommentMenuOpen)}
                className="px-0.5 py-0.5 hover:bg-slate-200 rounded-r text-slate-500 cursor-pointer"
                title="Delete Comment Options"
              >
                <ChevronDown className="w-2.5 h-2.5" />
              </button>
            </div>

            {isDeleteCommentMenuOpen && (
              <div className="absolute top-full left-0 mt-1 bg-white border border-slate-300 rounded-md shadow-xl py-1 z-50 w-48 text-xs text-slate-800">
                <button
                  onClick={() => {
                    handleDeleteCurrentComment();
                    setIsDeleteCommentMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Delete Selected Comment</span>
                </button>
                <button
                  onClick={() => {
                    handleDeleteAllComments();
                    setIsDeleteCommentMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete All Comments</span>
                </button>
              </div>
            )}

            {/* Previous & Next Comment Navigation */}
            <div className="flex items-center gap-1 mt-0.5">
              <button
                onClick={handlePrevComment}
                className="flex items-center gap-0.5 px-1 py-0.5 hover:bg-slate-200 rounded text-[10px] text-slate-600 cursor-pointer"
                title="Previous Comment: Jump to preceding comment"
              >
                <ChevronLeft className="w-3 h-3" />
                <span>Prev</span>
              </button>
              <button
                onClick={handleNextComment}
                className="flex items-center gap-0.5 px-1 py-0.5 hover:bg-slate-200 rounded text-[10px] text-slate-600 cursor-pointer"
                title="Next Comment: Jump to succeeding comment"
              >
                <span>Next</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Toggle Show Comments */}
          <button
            onClick={toggleCommentsVisible}
            className={`flex flex-col items-center justify-center p-1 rounded transition min-w-[42px] cursor-pointer ${
              isCommentsVisible ? 'hover:bg-slate-200 text-slate-700' : 'bg-slate-200 text-slate-500'
            }`}
            title={isCommentsVisible ? 'Hide Comments Balloons on Document Canvas' : 'Show Comments Balloons'}
          >
            {isCommentsVisible ? <Eye className="w-4 h-4 text-[#185ABD]" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
            <span className="text-[9px] mt-0.5">{isCommentsVisible ? 'Show' : 'Hidden'}</span>
          </button>

          {/* Toggle Threaded Comments Panel (Right Sidebar) */}
          <button
            type="button"
            data-testid="review-comments-panel-btn"
            onClick={toggleCommentsPanel}
            className={`relative flex flex-col items-center justify-center p-1.5 rounded transition min-w-[54px] cursor-pointer ${
              isCommentsPanelOpen
                ? 'bg-blue-100 text-[#185ABD] border border-blue-300 font-semibold'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
            title="Comments Panel: Open threaded comments sidebar to reply, resolve, and filter by author"
          >
            <div className="relative">
              <MessageSquare className={`w-4 h-4 ${isCommentsPanelOpen ? 'text-[#185ABD]' : 'text-amber-600'}`} />
              {comments.length > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-amber-500 text-white text-[8px] font-bold px-1 rounded-full leading-tight">
                  {comments.length}
                </span>
              )}
            </div>
            <span className="text-[9px] mt-0.5 text-center leading-tight">Comments<br />Panel</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Comments</span>
      </div>

      {/* ==================== 6. TRACKING GROUP ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Track Changes Toggle */}
          <button
            onClick={toggleTrackChanges}
            className={`flex flex-col items-center justify-center p-1.5 rounded transition min-w-[52px] cursor-pointer ${
              isTrackChangesActive
                ? isTrackChangesPaused
                  ? 'bg-amber-50 text-amber-900 border border-amber-300 font-semibold shadow-2xs'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-400 font-semibold shadow-2xs'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
            title="Track Changes: Log and highlight all insertions and deletions made to this document"
          >
            <div className="relative">
              <History className={`w-5 h-5 ${isTrackChangesActive ? (isTrackChangesPaused ? 'text-amber-700' : 'text-emerald-700') : 'text-slate-600'}`} />
              {isTrackChangesActive && (
                <span className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${isTrackChangesPaused ? 'bg-amber-500' : 'bg-emerald-500 animate-ping'}`} />
              )}
            </div>
            <span className="text-[10px] mt-1 text-center leading-tight">
              Track<br />Changes
            </span>
          </button>

          {/* Pause / Resume Tracking Button */}
          <button
            onClick={() => {
              if (!isTrackChangesActive) {
                showMessageBox({
                  title: 'Track Changes',
                  message: 'Please turn on Track Changes first before pausing or resuming tracking.',
                  type: 'info',
                });
                return;
              }
              togglePauseTrackChanges();
            }}
            disabled={!isTrackChangesActive}
            className={`flex flex-col items-center justify-center p-1.5 rounded transition min-w-[52px] cursor-pointer ${
              !isTrackChangesActive
                ? 'opacity-40 cursor-not-allowed text-slate-400'
                : isTrackChangesPaused
                ? 'bg-amber-100 text-amber-900 border border-amber-400 font-bold shadow-2xs'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
            title={
              !isTrackChangesActive
                ? 'Turn on Track Changes first to enable pause/resume'
                : isTrackChangesPaused
                ? 'Track Changes is PAUSED: Edits are not being tracked. Click to Resume Tracking.'
                : 'Track Changes is ACTIVE: Click to Pause Tracking (make temporary untracked edits).'
            }
          >
            <div className="relative">
              {isTrackChangesPaused ? (
                <Play className="w-5 h-5 text-amber-700 fill-amber-700" />
              ) : (
                <Pause className="w-5 h-5 text-slate-700" />
              )}
              {isTrackChangesActive && isTrackChangesPaused && (
                <span className="absolute -top-1 -right-2 bg-amber-600 text-white text-[8px] font-black uppercase px-1 py-0 rounded-full">
                  PAUSE
                </span>
              )}
            </div>
            <span className="text-[10px] mt-1 text-center leading-tight">
              {isTrackChangesPaused ? 'Resume' : 'Pause'}<br />Tracking
            </span>
          </button>

          {/* Reviewing Pane Toggle */}
          <button
            onClick={toggleReviewingPane}
            className={`flex flex-col items-center justify-center p-1.5 rounded transition min-w-[50px] cursor-pointer ${
              isReviewingPaneOpen
                ? 'bg-blue-100 text-[#185ABD] border border-blue-300 font-semibold'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
            title="Reviewing Pane: Open side panel summarizing all revisions, comments, and edits"
          >
            <Eye className="w-5 h-5 text-slate-600" />
            <span className="text-[10px] mt-1 text-center leading-tight">Reviewing<br />Pane</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Tracking</span>
      </div>

      {/* ==================== 7. CHANGES (Accept / Reject) ==================== */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-2 shrink-0">
        <div className="flex items-center gap-1 h-[68px]">
          {/* Previous & Next Revision Navigation */}
          <div className="flex flex-col gap-1 items-center justify-center mr-0.5">
            <button
              onClick={handlePrevRevision}
              className="flex items-center gap-0.5 px-1.5 py-0.5 hover:bg-slate-200 rounded text-[10px] text-slate-700 cursor-pointer"
              title="Previous Change: Navigate to preceding tracked change"
            >
              <ChevronLeft className="w-3 h-3" />
              <span>Prev</span>
            </button>
            <button
              onClick={handleNextRevision}
              className="flex items-center gap-0.5 px-1.5 py-0.5 hover:bg-slate-200 rounded text-[10px] text-slate-700 cursor-pointer"
              title="Next Change: Navigate to next tracked change"
            >
              <span>Next</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {/* Accept Split Button */}
          <div className="relative flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={handleAcceptNext}
              className="flex flex-col items-center justify-center p-1 hover:bg-emerald-50 rounded transition min-w-[42px] cursor-pointer text-slate-700"
              title="Accept Change and Move to Next"
            >
              <Check className="w-5 h-5 text-emerald-600" />
              <div className="flex items-center gap-0.5 text-[10px] mt-0.5">
                <span>Accept</span>
                <ChevronDown
                  className="w-2.5 h-2.5 text-slate-400 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsAcceptMenuOpen(!isAcceptMenuOpen);
                    setIsRejectMenuOpen(false);
                  }}
                />
              </div>
            </button>

            {isAcceptMenuOpen && (
              <div className="absolute top-full left-0 mt-1 bg-white border border-slate-300 rounded-md shadow-xl py-1 z-50 w-52 text-xs text-slate-800">
                <button
                  onClick={() => {
                    handleAcceptCurrent();
                    setIsAcceptMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Accept This Change</span>
                </button>
                <button
                  onClick={() => {
                    handleAcceptNext();
                    setIsAcceptMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Accept and Move to Next</span>
                </button>
                <div className="my-1 border-t border-slate-200" />
                <button
                  onClick={() => {
                    acceptAllRevisions();
                    setIsAcceptMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-emerald-50 text-emerald-700 flex items-center gap-2 cursor-pointer font-medium"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Accept All Changes</span>
                </button>
              </div>
            )}
          </div>

          {/* Reject Split Button */}
          <div className="relative flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={handleRejectNext}
              className="flex flex-col items-center justify-center p-1 hover:bg-rose-50 rounded transition min-w-[42px] cursor-pointer text-slate-700"
              title="Reject Change and Move to Next"
            >
              <X className="w-5 h-5 text-rose-600" />
              <div className="flex items-center gap-0.5 text-[10px] mt-0.5">
                <span>Reject</span>
                <ChevronDown
                  className="w-2.5 h-2.5 text-slate-400 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsRejectMenuOpen(!isRejectMenuOpen);
                    setIsAcceptMenuOpen(false);
                  }}
                />
              </div>
            </button>

            {isRejectMenuOpen && (
              <div className="absolute top-full left-0 mt-1 bg-white border border-slate-300 rounded-md shadow-xl py-1 z-50 w-52 text-xs text-slate-800">
                <button
                  onClick={() => {
                    handleRejectCurrent();
                    setIsRejectMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 text-rose-600" />
                  <span>Reject This Change</span>
                </button>
                <button
                  onClick={() => {
                    handleRejectNext();
                    setIsRejectMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 text-rose-600" />
                  <span>Reject and Move to Next</span>
                </button>
                <div className="my-1 border-t border-slate-200" />
                <button
                  onClick={() => {
                    rejectAllRevisions();
                    setIsRejectMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-700 flex items-center gap-2 cursor-pointer font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reject All Changes</span>
                </button>
              </div>
            )}
          </div>

          {/* Active Change Word Inspector Pill */}
          {trackedRevisions.length > 0 && (() => {
            const curIdx = trackedRevisions.findIndex((r) => r.id === activeRevisionId);
            const activeRev = curIdx !== -1 ? trackedRevisions[curIdx] : trackedRevisions[0];
            const summary = reviewService.formatRevisionSummary(activeRev);
            const pageNum = (activeRev.rect?.pageIndex ?? activeRev.pageIndex ?? 0) + 1;
            const displayWord = activeRev.fullWord || activeRev.originalText || activeRev.text;

            return (
              <div
                onClick={() => {
                  setActiveRevisionId(activeRev.id);
                  window.dispatchEvent(
                    new CustomEvent('focus-revision', {
                      detail: { id: activeRev.id, text: activeRev.text, revision: activeRev },
                    })
                  );
                }}
                className={`ml-1 px-2 py-1 rounded border flex flex-col justify-center min-w-[130px] max-w-[210px] cursor-pointer transition select-none shadow-2xs ${
                  activeRev.type === 'delete'
                    ? 'border-rose-200 bg-rose-50/70 hover:bg-rose-100/70 text-rose-900'
                    : activeRev.type === 'format'
                    ? 'border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 text-blue-900'
                    : 'border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-900'
                }`}
                title={`Click to jump to change: ${summary.title} (${summary.description})`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-semibold">
                  <span className="flex items-center gap-1 truncate">
                    {activeRev.type === 'delete' ? (
                      <span className="text-rose-600 font-bold shrink-0">✗ Deleted:</span>
                    ) : activeRev.type === 'format' ? (
                      <span className="text-blue-600 font-bold shrink-0">✎ Formatted:</span>
                    ) : (
                      <span className="text-emerald-600 font-bold shrink-0">✓ Inserted:</span>
                    )}
                    <span className="font-bold truncate max-w-[95px] font-mono whitespace-pre" title={displayWord}>
                      "{displayWord}"
                    </span>
                  </span>
                  <span className="text-[9px] opacity-70 shrink-0 font-mono">
                    {curIdx !== -1 ? curIdx + 1 : 1}/{trackedRevisions.length}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[9px] opacity-75 mt-0.5">
                  <span
                    className="truncate max-w-[130px] font-mono font-medium whitespace-pre"
                    title={
                      activeRev.type === 'format'
                        ? `Word Changed: "${displayWord}" (${activeRev.formatDetails?.summary || activeRev.text})`
                        : `Word Changed: "${displayWord}"`
                    }
                  >
                    {activeRev.type === 'format'
                      ? `Word Changed: "${displayWord}" (${activeRev.formatDetails?.summary || activeRev.text})`
                      : `Word Changed: "${displayWord}"`}
                  </span>
                  <span className="shrink-0 font-medium ml-1">P.{pageNum}</span>
                </div>
              </div>
            );
          })()}
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Changes</span>
      </div>

      {/* ==================== 8. COMPARE & PROTECT ==================== */}
      <div className="flex flex-col items-center justify-between h-full pr-1 shrink-0">
        <div className="flex items-center gap-1.5 h-[68px]">
          {/* Compare */}
          <button
            onClick={() => setCompareDialogOpen(true)}
            className="flex flex-col items-center justify-center p-1.5 hover:bg-slate-200 rounded transition min-w-[46px] cursor-pointer text-slate-700"
            title="Compare two versions of a document (legal blackline difference)"
          >
            <GitCompare className="w-5 h-5 text-[#185ABD]" />
            <span className="text-[10px] mt-1">Compare</span>
          </button>

          {/* Restrict Editing */}
          <button
            onClick={() => setRestrictEditingDialogOpen(true)}
            className={`flex flex-col items-center justify-center p-1.5 rounded transition min-w-[46px] cursor-pointer ${
              isDocumentProtected
                ? 'bg-amber-100 text-amber-800 border border-amber-300 font-semibold shadow-2xs'
                : 'hover:bg-slate-200 text-slate-700'
            }`}
            title="Restrict Editing: Enforce Read-Only mode or password protection on this document"
          >
            {isDocumentProtected ? (
              <Lock className="w-5 h-5 text-amber-600 animate-pulse" />
            ) : (
              <Unlock className="w-5 h-5 text-slate-600" />
            )}
            <span className="text-[10px] mt-1 text-center leading-tight">
              {isDocumentProtected ? 'Locked' : 'Restrict'}<br />Editing
            </span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Protect</span>
      </div>
    </div>
  );
});

ReviewTab.displayName = 'ReviewTab';
