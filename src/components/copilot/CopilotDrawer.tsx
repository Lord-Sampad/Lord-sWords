import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Copy,
  Check,
  CornerDownLeft,
  Replace,
  Settings,
  PlusCircle,
  WifiOff,
  Wand2,
  Table as TableIcon,
  FileText,
  CheckCircle,
  HelpCircle,
  Key,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { useCopilotStore } from '../../store/copilotStore';
import { generateCopilotContent, isNoDataResponse, extractProofreadCleanText } from '../../services/aiService';
import { TauriDocxService } from '../../services/tauriDocxService';
import {
  DesktopContextMenu,
  DesktopContextMenuItem,
  useDesktopContextMenu,
} from '../shared/DesktopContextMenu';

export interface CopilotDrawerProps {
  onInsertHtml: (html: string) => void;
  onReplaceSelection?: (html: string) => void;
  onInsertAiOutput?: (html: string, mode: 'insert' | 'replace') => void;
  selectedText?: string;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  onInsertHtml,
  onReplaceSelection,
  onInsertAiOutput,
  selectedText = '',
}) => {
  const { isCopilotOpen, setCopilotOpen, content, openOptionsToTab } = useDocumentStore();
  const {
    settings,
    setSettingsOpen,
    paneWidth,
    setPaneWidth,
    activeTone,
    setActiveTone,
    persona,
    messages,
    addMessage,
    clearMessages,
    isLoading,
    setIsLoading,
    pendingAction,
    clearPendingAction,
  } = useCopilotStore();

  const [prompt, setPrompt] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const { menuState: copilotMenu, openMenu: openCopilotMenu, closeMenu: closeCopilotMenu } =
    useDesktopContextMenu<(typeof messages)[number]>();

  // Resize handling
  const isResizingRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle resizing via left edge dragging
  const handleMouseDownResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    const startX = e.clientX;
    const startWidth = paneWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isResizingRef.current) return;
      const delta = startX - moveEvent.clientX;
      setPaneWidth(startWidth + delta);
    };

    const handleMouseUp = () => {
      isResizingRef.current = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [paneWidth, setPaneWidth]);

  const hasApiKey = Boolean(settings.apiKey && settings.apiKey.trim());

  // Core execution handler with API & Local Ollama support
  const handleExecute = useCallback(
    async (actionType = 'draft', customPrompt = '', targetTone?: string, explicitSelectedText?: string) => {
      const execPrompt = customPrompt || prompt;
      if (!execPrompt.trim() && actionType === 'draft') return;

      const targetSelected =
        (explicitSelectedText && explicitSelectedText.trim()) ||
        (selectedText && selectedText.trim()) ||
        (typeof TauriDocxService !== 'undefined'
          ? TauriDocxService.getSelectedText()?.trim() || TauriDocxService.getCurrentParagraphText()?.trim()
          : '') ||
        '';
      const fullDocText = (content ? content.replace(/<[^>]*>?/gm, ' ').slice(0, 5000) : '') || (typeof TauriDocxService !== 'undefined' ? TauriDocxService.getFullDocumentText() : '') || '';
      const chosenTone = targetTone || activeTone;

      setErrorMsg('');
      setIsLoading(true);

      // Add user message to history
      let userDisplayLabel = execPrompt;
      if (actionType === 'explain') {
        userDisplayLabel = targetSelected
          ? `Explain: "${targetSelected.length > 90 ? targetSelected.slice(0, 87) + '...' : targetSelected}"`
          : 'Explain selection';
      } else if (actionType === 'draft') {
        userDisplayLabel = execPrompt;
      } else if (actionType === 'translate') {
        userDisplayLabel = `Translate to ${execPrompt || 'Spanish'}`;
      } else {
        userDisplayLabel = `${actionType.charAt(0).toUpperCase() + actionType.slice(1).replace('_', ' ')}: ${execPrompt || (targetSelected ? 'Selection' : 'Document')}`;
      }

      addMessage({
        role: 'user',
        content: userDisplayLabel,
        action: actionType,
      });

      if (!customPrompt) {
        setPrompt('');
      }

      try {
        const result = await generateCopilotContent({
          settings,
          action: actionType,
          prompt: execPrompt,
          selectedText: targetSelected,
          fullDocumentText: fullDocText,
          tone: chosenTone,
          persona,
          history: messages,
        });

        if (isNoDataResponse(result.rawText) || isNoDataResponse(result.html)) {
          useDocumentStore.getState().showMessageBox({
            title: 'No Data Provided',
            message: 'No proper data was provided or the document is empty. Please add or select text in your document before using this feature.',
            type: 'warning',
          });
          addMessage({
            role: 'assistant',
            content: `<div class="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-lg text-amber-900 dark:text-amber-200 text-xs">
              <strong class="flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
                <svg class="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                Warning: No Data Provided
              </strong>
              <p class="mt-1">No proper data or document content was found to analyze. Please write or select text in your document before running this command.</p>
            </div>`,
            rawText: 'no data',
            modelUsed: result.modelUsed,
            action: 'warning',
          });
          return;
        }

        addMessage({
          role: 'assistant',
          content: result.html,
          rawText: result.rawText,
          modelUsed: result.modelUsed,
          action: actionType,
        });
      } catch (err: any) {
        const msg = err?.message || 'Failed to generate Copilot response';
        setErrorMsg(msg);
        addMessage({
          role: 'assistant',
          content: `<div class="text-rose-600 dark:text-rose-400 font-medium">${msg}</div>`,
          action: 'error',
        });
      } finally {
        setIsLoading(false);
      }
    },
    [prompt, content, activeTone, persona, selectedText, addMessage, settings, messages, setIsLoading]
  );

  // React to pending actions triggered from Ribbon
  useEffect(() => {
    if (!pendingAction) return;

    const { action, prompt: pPrompt, targetTone, selectedText: pSelected } = pendingAction;
    clearPendingAction();

    handleExecute(action, pPrompt, targetTone, pSelected);
  }, [pendingAction, clearPendingAction, handleExecute]);

  if (!isCopilotOpen) return null;

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleInsert = (html: string) => {
    if (onInsertAiOutput) {
      onInsertAiOutput(html, 'insert');
    } else {
      onInsertHtml(html);
    }
  };

  const handleReplace = (html: string) => {
    if (onInsertAiOutput) {
      onInsertAiOutput(html, 'replace');
    } else if (onReplaceSelection) {
      onReplaceSelection(html);
    } else {
      onInsertHtml(html);
    }
  };

  const selectedWordCount = selectedText.trim() ? selectedText.trim().split(/\s+/).length : 0;
  const isActionDisabled = isLoading;

  const isConfigured =
    settings.provider === 'custom'
      ? Boolean(settings.customEndpoint?.trim())
      : hasApiKey;

  const providerDisplayName =
    settings.provider === 'gemini'
      ? `Gemini ${settings.model?.replace('gemini-', '') || '2.5 Flash'}`
      : settings.provider === 'openai'
      ? `OpenAI ${settings.model || 'GPT-4o Mini'}`
      : `Ollama (${settings.model || 'llama3.2'})`;

  return (
    <div
      style={{ width: `${paneWidth}px` }}
      className="bg-[#F9FBFD] dark:bg-[#181818] text-slate-800 dark:text-slate-100 border-l border-slate-200 dark:border-slate-800 flex flex-col h-full shadow-2xl z-30 shrink-0 select-none no-print relative transition-[width] duration-75 ease-out anim-drawer-right font-sans"
    >
      {/* Left resize handle */}
      <div
        onMouseDown={handleMouseDownResize}
        className="absolute top-0 bottom-0 left-0 w-1.5 hover:w-2 hover:bg-[#0f6cbd]/40 cursor-ew-resize transition-all z-40 group"
        title="Drag to resize Copilot pane"
      >
        <div className="w-0.5 h-8 bg-slate-300 dark:bg-slate-700 group-hover:bg-[#0f6cbd] rounded-full absolute top-1/2 left-0.5 -translate-y-1/2 transition-colors" />
      </div>

      {/* 1. Sleek Modern Header Bar */}
      <div className="h-13 bg-white/95 dark:bg-[#1f1f1f]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-2xs">
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 tracking-tight">
              Copilot
            </span>
            <button
              onClick={() => openOptionsToTab('copilot')}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/70 dark:border-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer"
              title="Click to configure AI Model & API Key in File > Options"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isConfigured ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span className="truncate max-w-[120px]">{providerDisplayName}</span>
            </button>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-0.5 text-slate-400">
          <button
            onClick={() => clearMessages()}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
            title="New Chat Topic"
          >
            <PlusCircle className="w-4 h-4" />
          </button>
          <button
            onClick={() => openOptionsToTab('copilot')}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
            title="Copilot AI Options (File > Options)"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCopilotOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer ml-1"
            title="Close Copilot"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Offline Banner (only for cloud APIs) */}
      {!isOnline && settings.provider !== 'custom' && (
        <div className="mx-4 mt-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl px-3.5 py-2 flex items-center gap-2 text-xs text-rose-800 dark:text-rose-300 shrink-0 shadow-2xs">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>You are offline. Cloud AI requires internet. Local Ollama can be used offline.</span>
        </div>
      )}

      {/* 3. API Key Required Slim Pill (only if unconfigured) */}
      {!isConfigured && (
        <div className="mx-4 mt-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl px-3.5 py-2 flex items-center justify-between text-xs text-amber-900 dark:text-amber-200 shrink-0 shadow-2xs">
          <div className="flex items-center gap-2">
            <Key className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="font-medium text-[11px]">
              {settings.provider === 'custom' ? 'Local Ollama endpoint required' : 'API Key required to generate content'}
            </span>
          </div>
          <button
            onClick={() => openOptionsToTab('copilot')}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f6cbd] hover:underline transition cursor-pointer"
          >
            <span>Configure</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* 4. Streamlined Quick Action Pills */}
      <div className="px-4 py-2.5 border-b border-slate-200/70 dark:border-slate-800/60 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 bg-white/50 dark:bg-[#1c1c1c]/50">
        <button
          onClick={() => handleExecute('rewrite')}
          disabled={isActionDisabled}
          className="text-[11px] px-3 py-1 rounded-full bg-violet-50/90 hover:bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300 border border-violet-200/70 dark:border-violet-800/60 font-medium transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40 shadow-2xs active:scale-95"
          title="Rewrite to polish tone and clarity"
        >
          <Wand2 className="w-3 h-3 text-violet-600 dark:text-violet-400" />
          <span>Rewrite</span>
        </button>

        <button
          onClick={() => handleExecute('summarize')}
          disabled={isActionDisabled}
          className="text-[11px] px-3 py-1 rounded-full bg-sky-50/90 hover:bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/60 font-medium transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40 shadow-2xs active:scale-95"
          title="Summarize key takeaways"
        >
          <FileText className="w-3 h-3 text-sky-600 dark:text-sky-400" />
          <span>Summarize</span>
        </button>

        <button
          onClick={() => handleExecute('explain')}
          disabled={isActionDisabled}
          className="text-[11px] px-3 py-1 rounded-full bg-teal-50/90 hover:bg-teal-100 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/60 font-medium transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40 shadow-2xs active:scale-95"
          title="Explain selected text simply in plain English"
        >
          <HelpCircle className="w-3 h-3 text-teal-600 dark:text-teal-400" />
          <span>Explain</span>
        </button>

        <button
          onClick={() => handleExecute('proofread')}
          disabled={isActionDisabled}
          className="text-[11px] px-3 py-1 rounded-full bg-emerald-50/90 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 font-medium transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40 shadow-2xs active:scale-95"
          title="Proofread spelling and grammar"
        >
          <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
          <span>Proofread</span>
        </button>

        <button
          onClick={() => handleExecute('table', 'Structured comparison table')}
          disabled={isActionDisabled}
          className="text-[11px] px-3 py-1 rounded-full bg-amber-50/90 hover:bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60 font-medium transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40 shadow-2xs active:scale-95"
          title="Generate a formatted table"
        >
          <TableIcon className="w-3 h-3 text-amber-600 dark:text-amber-400" />
          <span>Table</span>
        </button>
      </div>

      {/* 5. Main Conversation Feed */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {/* Welcome Screen when no messages */}
        {messages.length === 0 && !isLoading && (
          <div className="py-6 px-1 flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600/15 via-indigo-600/15 to-purple-600/15 border border-[#0f6cbd]/20 flex items-center justify-center text-[#0f6cbd] shadow-xs">
              <Sparkles className="w-6 h-6 text-amber-500" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                How can Copilot help you today?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-[280px]">
                Draft new content, refine wording, generate structured tables, or summarize documents.
              </p>
            </div>

            {/* Prompt Starter Cards */}
            <div className="w-full pt-1 space-y-2">
              <button
                onClick={() =>
                  handleExecute('draft', 'Draft a clear, professional project summary and goals')
                }
                disabled={isActionDisabled}
                className="w-full text-left p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#232323] hover:border-[#0f6cbd]/50 hover:shadow-xs transition cursor-pointer disabled:opacity-50 group"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-[#0f6cbd]">
                  <FileText className="w-3.5 h-3.5 text-blue-500" />
                  <span>Draft a proposal or summary</span>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Generate structured headings, goals, and milestones
                </p>
              </button>

              <button
                onClick={() => handleExecute('rewrite')}
                disabled={isActionDisabled}
                className="w-full text-left p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#232323] hover:border-[#0f6cbd]/50 hover:shadow-xs transition cursor-pointer disabled:opacity-50 group"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-[#0f6cbd]">
                  <Wand2 className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Polish and enhance text</span>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Elevate vocabulary, tone, and professional clarity
                </p>
              </button>

              <button
                onClick={() =>
                  handleExecute('table', 'Product Comparison Matrix with key criteria and ratings')
                }
                disabled={isActionDisabled}
                className="w-full text-left p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#232323] hover:border-[#0f6cbd]/50 hover:shadow-xs transition cursor-pointer disabled:opacity-50 group"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-[#0f6cbd]">
                  <TableIcon className="w-3.5 h-3.5 text-purple-500" />
                  <span>Create a comparison table</span>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Build beautifully styled HTML tables with rows and headers
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`space-y-1.5 anim-message ${
              msg.role === 'user' ? 'text-right' : 'text-left'
            }`}
          >
            {msg.role === 'user' ? (
              <div className="inline-block max-w-[85%] bg-[#0f6cbd] text-white text-xs px-3.5 py-2.5 rounded-2xl rounded-tr-xs shadow-xs text-left leading-relaxed">
                {msg.content}
              </div>
            ) : (
              <div
                onContextMenu={(e) => openCopilotMenu(e, msg)}
                className="bg-white dark:bg-[#232323] border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-4 text-xs text-slate-800 dark:text-slate-100 space-y-3 shadow-xs"
              >
                {/* Header */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Copilot</span>
                    {msg.modelUsed && (
                      <span className="text-[10px] font-normal opacity-70">
                        • {msg.modelUsed}
                      </span>
                    )}
                  </span>
                  <button
                    onClick={() =>
                      handleCopy(
                        msg.id,
                        msg.action === 'proofread'
                          ? extractProofreadCleanText(msg.rawText || msg.content)
                          : msg.rawText || msg.content
                      )
                    }
                    className="flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer font-medium"
                    title={msg.action === 'proofread' ? 'Copy corrected text' : 'Copy to clipboard'}
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === msg.id ? 'Copied' : (msg.action === 'proofread' ? 'Copy Text' : 'Copy')}</span>
                  </button>
                </div>

                {/* Content */}
                <div
                  className="copilot-rendered-content leading-relaxed max-h-96 overflow-y-auto pr-1 text-xs select-text"
                  dangerouslySetInnerHTML={{ __html: msg.content }}
                />

                {/* Actions */}
                {msg.action !== 'error' && msg.action !== 'warning' && !isNoDataResponse(msg.rawText) && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() =>
                        handleInsert(
                          msg.action === 'proofread'
                            ? extractProofreadCleanText(msg.content)
                            : msg.content
                        )
                      }
                      className="flex-1 bg-[#0f6cbd] hover:bg-[#115ea3] active:scale-[0.98] text-white py-2 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs min-w-[130px]"
                      title={msg.action === 'proofread' ? 'Insert clean corrected text at cursor' : 'Insert at cursor'}
                    >
                      <CornerDownLeft className="w-3.5 h-3.5" />
                      <span>{msg.action === 'proofread' ? 'Insert Corrected Text' : 'Insert at Cursor'}</span>
                    </button>

                    {selectedWordCount > 0 && (
                      <button
                        onClick={() =>
                          handleReplace(
                            msg.action === 'proofread'
                              ? extractProofreadCleanText(msg.content)
                              : msg.content
                          )
                        }
                        className="bg-white dark:bg-[#282828] hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 py-2 px-3.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
                        title={msg.action === 'proofread' ? 'Replace selection with clean corrected text' : 'Replace current document selection'}
                      >
                        <Replace className="w-3.5 h-3.5 text-[#0f6cbd]" />
                        <span>{msg.action === 'proofread' ? 'Apply Corrected Text' : 'Replace Selection'}</span>
                      </button>
                    )}

                    {msg.action === 'proofread' && (
                      <button
                        onClick={() => handleInsert(msg.content)}
                        className="px-2.5 py-2 rounded-xl text-[10.5px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 transition cursor-pointer"
                        title="Insert entire proofread report including corrections and suggestions list"
                      >
                        Insert Full Report
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-6 text-slate-400 gap-2 animate-in fade-in">
            <Loader2 className="w-5 h-5 animate-spin text-[#0f6cbd]" />
            <span className="text-xs font-medium">Copilot is generating...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 6. Premium Floating Input Card */}
      <div className="p-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-[#F9FBFD] dark:bg-[#181818] shrink-0">
        <div className="bg-white dark:bg-[#232323] border border-slate-200/90 dark:border-slate-700/80 focus-within:border-[#0f6cbd] focus-within:ring-2 focus-within:ring-[#0f6cbd]/15 rounded-2xl shadow-xs transition-all p-3 space-y-2">
          {/* Subtle Context Indicator if text is selected */}
          {selectedWordCount > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-[#0f6cbd] dark:text-blue-400 font-semibold px-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0f6cbd]" />
              <span>Target: Selection ({selectedWordCount} words)</span>
            </div>
          )}

          <textarea
            id="copilot-drawer-textarea"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isActionDisabled}
            placeholder={
              !isOnline
                ? 'AI is unavailable while offline...'
                : !hasApiKey && settings.provider !== 'custom'
                ? 'Click Settings above to add your API key...'
                : selectedWordCount > 0
                ? 'Rewrite, summarize, or transform selected text...'
                : 'Ask Copilot to draft, summarize, or edit...'
            }
            rows={2}
            className="w-full text-xs bg-transparent outline-none resize-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400 leading-relaxed block"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleExecute('draft');
              }
            }}
          />

          {/* Footer Controls inside Input Card */}
          <div className="flex items-center justify-between pt-1">
            {/* Tone Selector Pill */}
            <div className="flex items-center gap-1">
              <div className="relative">
                <select
                  value={activeTone}
                  onChange={(e) => setActiveTone(e.target.value)}
                  className="appearance-none text-[11px] font-medium bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/70 dark:border-slate-700 rounded-full pl-2.5 pr-6 py-1 text-slate-700 dark:text-slate-300 cursor-pointer transition outline-none"
                  title="Output Tone"
                >
                  <option value="Professional">Tone: Professional</option>
                  <option value="Executive">Tone: Executive</option>
                  <option value="Academic">Tone: Academic</option>
                  <option value="Creative">Tone: Creative</option>
                  <option value="Casual">Tone: Casual</option>
                  <option value="Direct">Tone: Direct & Concise</option>
                </select>
                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Send Button */}
            <button
              onClick={() => handleExecute('draft')}
              disabled={isActionDisabled || !prompt.trim()}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                isActionDisabled || !prompt.trim()
                  ? 'text-slate-300 dark:text-slate-600 bg-slate-100 dark:bg-slate-800 cursor-not-allowed'
                  : 'text-white bg-[#0f6cbd] hover:bg-[#115ea3] active:scale-95 shadow-xs'
              }`}
              title="Send to Copilot (Enter)"
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
      <DesktopContextMenu
        isOpen={copilotMenu.isOpen}
        x={copilotMenu.x}
        y={copilotMenu.y}
        onClose={closeCopilotMenu}
        testId="copilot-context-menu"
        ariaLabel="Copilot Message Context Menu"
        items={(() => {
          const msg = copilotMenu.payload;
          if (!msg) return [];
          const cleanHtml =
            msg.action === 'proofread' ? extractProofreadCleanText(msg.content) : msg.content;
          const plainText =
            msg.action === 'proofread'
              ? extractProofreadCleanText(msg.rawText || msg.content)
              : msg.rawText || msg.content;
          const hasSelection = Boolean(selectedText && selectedText.trim().length > 0);
          const list: DesktopContextMenuItem[] = [
            { type: 'header', label: 'Copilot Response' },
            {
              type: 'item',
              id: 'copilot-copy',
              label: 'Copy Text',
              icon: <Copy className="w-3.5 h-3.5" />,
              onSelect: () => handleCopy(msg.id, plainText),
            },
          ];
          if (msg.action !== 'error' && msg.action !== 'warning' && !isNoDataResponse(msg.rawText)) {
            list.push({
              type: 'item',
              id: 'copilot-insert',
              label: 'Insert at Cursor',
              icon: <CornerDownLeft className="w-3.5 h-3.5" />,
              onSelect: () => handleInsert(cleanHtml),
            });
            if (hasSelection) {
              list.push({
                type: 'item',
                id: 'copilot-replace',
                label: 'Replace Selection',
                icon: <Replace className="w-3.5 h-3.5" />,
                onSelect: () => handleReplace(cleanHtml),
              });
            }
          }
          return list;
        })()}
      />
    </div>
  );
};
