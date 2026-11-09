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
  ListTodo,
  Key,
  Globe,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { useCopilotStore } from '../../store/copilotStore';
import { generateCopilotContent } from '../../services/aiService';

export interface CopilotDrawerProps {
  onInsertHtml: (html: string) => void;
  onReplaceSelection?: (html: string) => void;
  selectedText?: string;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  onInsertHtml,
  onReplaceSelection,
  selectedText = '',
}) => {
  const { isCopilotOpen, setCopilotOpen, content } = useDocumentStore();
  const {
    settings,
    setSettingsOpen,
    paneWidth,
    setPaneWidth,
    activeTone,
    setActiveTone,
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

  // Core execution handler (strictly requires API connection)
  const handleExecute = useCallback(
    async (actionType = 'draft', customPrompt = '', targetTone?: string) => {
      const execPrompt = customPrompt || prompt;
      if (!execPrompt.trim() && actionType === 'draft') return;

      if (!isOnline) {
        setErrorMsg('Copilot AI requires an active internet connection.');
        return;
      }

      const isTranslateAction = actionType === 'translate';
      const hasKey = settings.provider === 'custom'
        ? Boolean(settings.customEndpoint?.trim())
        : Boolean(settings.apiKey && settings.apiKey.trim());

      if (!isTranslateAction && !hasKey) {
        const providerName = settings.provider === 'gemini' ? 'Google Gemini' : 'OpenAI';
        setErrorMsg(`${providerName} API Key required. Please click "AI Settings" to configure your API key.`);
        setSettingsOpen(true);
        return;
      }

      const fullDocText = content ? content.replace(/<[^>]*>?/gm, ' ').slice(0, 5000) : '';
      const chosenTone = targetTone || activeTone;

      setErrorMsg('');
      setIsLoading(true);

      // Add user message to history
      const userDisplayLabel =
        actionType === 'draft'
          ? execPrompt
          : actionType === 'translate'
          ? `Google Translate to ${execPrompt || 'Spanish'}: ${selectedText ? 'Selected Text' : 'Document'}`
          : `${actionType.toUpperCase().replace('_', ' ')}: ${execPrompt || (selectedText ? 'Selected Text' : 'Document')}`;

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
          selectedText,
          fullDocumentText: fullDocText,
          tone: chosenTone,
          history: messages,
        });

        addMessage({
          role: 'assistant',
          content: result.html,
          rawText: result.rawText,
          modelUsed: result.modelUsed,
          action: actionType,
        });
      } catch (err: any) {
        const msg = err?.message || 'Failed to generate Copilot response from API';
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
    [prompt, isOnline, content, activeTone, selectedText, addMessage, settings, messages, setIsLoading, setSettingsOpen]
  );

  // React to pending actions triggered from Ribbon (always executes real AI API prompt)
  useEffect(() => {
    if (!pendingAction) return;

    const { action, prompt: pPrompt, targetTone } = pendingAction;
    clearPendingAction();

    handleExecute(action, pPrompt, targetTone);
  }, [pendingAction, clearPendingAction, handleExecute]);

  if (!isCopilotOpen) return null;

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleInsert = (html: string) => {
    onInsertHtml(html);
  };

  const handleReplace = (html: string) => {
    if (onReplaceSelection) {
      onReplaceSelection(html);
    } else {
      onInsertHtml(html);
    }
  };

  const selectedWordCount = selectedText.trim() ? selectedText.trim().split(/\s+/).length : 0;
  const fullDocWordCount = content.replace(/<[^>]*>?/gm, ' ').trim()
    ? content.replace(/<[^>]*>?/gm, ' ').trim().split(/\s+/).length
    : 0;

  const isActionDisabled = isLoading || !isOnline || (!hasApiKey && settings.provider !== 'custom');

  return (
    <div
      style={{ width: `${paneWidth}px` }}
      className="bg-pane-bg text-dialog-text border-l border-border-subtle flex flex-col h-full shadow-xl z-30 shrink-0 select-none no-print relative transition-[width] duration-75 ease-out animate-in slide-in-from-right duration-200"
    >
      {/* Left resize handle */}
      <div
        onMouseDown={handleMouseDownResize}
        className="absolute top-0 bottom-0 left-0 w-1.5 hover:w-2 hover:bg-brand-primary/50 cursor-ew-resize transition-all z-40 group"
        title="Drag to resize Copilot pane"
      >
        <div className="w-0.5 h-8 bg-border-subtle group-hover:bg-brand-primary rounded-full absolute top-1/2 left-0.5 -translate-y-1/2" />
      </div>

      {/* 1. Header Bar */}
      <div className="h-12 bg-dialog-header-bg border-b border-border-subtle px-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-xs tracking-tight text-dialog-text">
              Word 365 Copilot
            </span>
            <button
              onClick={() => setSettingsOpen(true)}
              className="text-[10px] text-dialog-text-muted hover:text-brand-primary flex items-center gap-1 text-left transition"
              title="Change model or API key"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  hasApiKey || settings.provider === 'custom' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span className="truncate max-w-[140px]">
                {settings.provider === 'gemini'
                  ? settings.model || 'Gemini 3.8 Flash'
                  : settings.provider === 'openai'
                  ? settings.model || 'GPT-4o Mini'
                  : 'Custom Endpoint'}
              </span>
            </button>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-1 text-dialog-text-muted">
          <button
            onClick={() => clearMessages()}
            className="p-1.5 hover:bg-dialog-hover hover:text-dialog-text rounded-md transition cursor-pointer"
            title="Start New Topic"
          >
            <PlusCircle className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-1.5 hover:bg-dialog-hover hover:text-dialog-text rounded-md transition cursor-pointer"
            title="Copilot Settings (BYOK)"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setCopilotOpen(false)}
            className="p-1.5 hover:bg-dialog-hover hover:text-dialog-text rounded-md transition cursor-pointer"
            title="Close Copilot (Ctrl+Shift+C)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Offline Warning Banner */}
      {!isOnline && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-800/50 px-3 py-1.5 flex items-center gap-2 text-[11px] text-rose-800 dark:text-rose-300">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>You are offline. Copilot AI requires an active internet connection to contact your API.</span>
        </div>
      )}

      {/* 3. API Key Required Notice Banner */}
      {!hasApiKey && settings.provider !== 'custom' && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800/50 px-3 py-2 flex items-center justify-between text-[11px] text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <Key className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>API Key required: Configure your API key to use Copilot AI</span>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="text-[11px] font-semibold text-brand-primary hover:underline px-2 py-0.5 rounded transition cursor-pointer"
          >
            Enter Key
          </button>
        </div>
      )}

      {/* 4. Active Document / Selection Context Bar */}
      <div className="px-3.5 py-2 bg-input-bg/50 border-b border-border-subtle flex items-center justify-between text-[11px]">
        {selectedWordCount > 0 ? (
          <div className="flex items-center gap-2 text-brand-primary font-medium truncate">
            <span className="w-2 h-2 rounded-full bg-brand-primary animate-ping" />
            <span className="truncate">
              Selected Text: <strong>{selectedWordCount} words</strong>
            </span>
          </div>
        ) : (
          <span className="text-dialog-text-muted">
            Context: Full Document ({fullDocWordCount} words)
          </span>
        )}

        {/* Tone Selector */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10.5px] text-dialog-text-muted">Tone:</span>
          <select
            value={activeTone}
            onChange={(e) => setActiveTone(e.target.value)}
            className="text-[11px] bg-input-bg border border-input-border rounded px-1.5 py-0.5 outline-none text-dialog-text font-medium cursor-pointer"
          >
            <option value="Professional">Professional</option>
            <option value="Executive">Executive</option>
            <option value="Academic">Academic</option>
            <option value="Creative">Creative</option>
            <option value="Casual">Casual</option>
            <option value="Direct">Direct & Concise</option>
          </select>
        </div>
      </div>

      {/* 5. Quick Action Chips */}
      <div className="px-3 py-2 border-b border-border-subtle flex flex-wrap gap-1.5 bg-pane-bg shrink-0">
        <button
          onClick={() => handleExecute('proofread')}
          disabled={isActionDisabled}
          className="text-[10.5px] bg-input-bg hover:bg-dialog-hover border border-border-subtle text-dialog-text px-2 py-0.5 rounded-full font-medium transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
          <span>Proofread</span>
        </button>

        <button
          onClick={() => handleExecute('summarize')}
          disabled={isActionDisabled}
          className="text-[10.5px] bg-input-bg hover:bg-dialog-hover border border-border-subtle text-dialog-text px-2 py-0.5 rounded-full font-medium transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <FileText className="w-3 h-3 text-blue-600 dark:text-blue-400" />
          <span>Summarize</span>
        </button>

        <button
          onClick={() => handleExecute('action_items')}
          disabled={isActionDisabled}
          className="text-[10.5px] bg-input-bg hover:bg-dialog-hover border border-border-subtle text-dialog-text px-2 py-0.5 rounded-full font-medium transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <ListTodo className="w-3 h-3 text-amber-600 dark:text-amber-400" />
          <span>Action Items</span>
        </button>

        <button
          onClick={() => handleExecute('table', 'Product Comparison Matrix with key criteria')}
          disabled={isActionDisabled}
          className="text-[10.5px] bg-input-bg hover:bg-dialog-hover border border-border-subtle text-dialog-text px-2 py-0.5 rounded-full font-medium transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <TableIcon className="w-3 h-3 text-purple-600 dark:text-purple-400" />
          <span>Data Table</span>
        </button>

        <button
          onClick={() => handleExecute('rewrite')}
          disabled={isActionDisabled}
          className="text-[10.5px] bg-input-bg hover:bg-dialog-hover border border-border-subtle text-dialog-text px-2 py-0.5 rounded-full font-medium transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          <Wand2 className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
          <span>Rewrite</span>
        </button>

        <button
          onClick={() => handleExecute('translate', 'Spanish')}
          disabled={!isOnline || isLoading}
          className="text-[10.5px] bg-input-bg hover:bg-dialog-hover border border-border-subtle text-dialog-text px-2 py-0.5 rounded-full font-medium transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
          title="Google Translate selection or document to Spanish"
        >
          <Globe className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
          <span>Translate</span>
        </button>
      </div>

      {/* 6. Conversation Feed Area */}
      <div className="flex-1 p-3.5 overflow-y-auto space-y-4">
        {/* Welcome Empty State */}
        {messages.length === 0 && !isLoading && (
          <div className="py-6 px-2 text-center text-dialog-text-muted space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-blue-600/20 to-purple-600/20 flex items-center justify-center text-brand-primary">
              <Sparkles className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <p className="text-xs font-semibold text-dialog-text">Microsoft Word Copilot</p>
              <p className="text-[11px] text-dialog-text-muted mt-0.5">
                Connect directly to your AI API (Google Gemini, OpenAI, or local endpoint) to draft, polish, analyze, and generate document content.
              </p>
            </div>

            {/* Starter Suggestion Chips */}
            <div className="pt-2 flex flex-col gap-1.5 text-left">
              <p className="text-[10.5px] font-semibold text-dialog-text-muted uppercase tracking-wider px-1">
                Suggested Prompts
              </p>
              <button
                onClick={() =>
                  handleExecute('draft', 'Draft an executive summary outlining strategic objectives and milestones')
                }
                disabled={isActionDisabled}
                className="text-[11px] p-2 rounded-lg border border-border-subtle bg-input-bg hover:bg-dialog-hover text-dialog-text text-left transition cursor-pointer disabled:opacity-50"
              >
                📝 <strong>Draft Executive Summary:</strong> Strategic objectives and deliverables
              </button>
              <button
                onClick={() => handleExecute('action_items')}
                disabled={isActionDisabled}
                className="text-[11px] p-2 rounded-lg border border-border-subtle bg-input-bg hover:bg-dialog-hover text-dialog-text text-left transition cursor-pointer disabled:opacity-50"
              >
                📋 <strong>Extract Action Items:</strong> Turn notes into an organized task table
              </button>
              <button
                onClick={() =>
                  handleExecute('table', 'Comparison Matrix of pricing, features, and target audience')
                }
                disabled={isActionDisabled}
                className="text-[11px] p-2 rounded-lg border border-border-subtle bg-input-bg hover:bg-dialog-hover text-dialog-text text-left transition cursor-pointer disabled:opacity-50"
              >
                📊 <strong>Generate Data Table:</strong> Evaluation matrix with formatted columns
              </button>
            </div>
          </div>
        )}

        {/* Message Bubbles */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`space-y-1.5 animate-in fade-in duration-150 ${
              msg.role === 'user' ? 'text-right' : 'text-left'
            }`}
          >
            {msg.role === 'user' ? (
              <div className="inline-block max-w-[85%] bg-brand-primary text-white text-xs px-3.5 py-2 rounded-2xl rounded-tr-xs shadow-xs text-left leading-relaxed">
                {msg.content}
              </div>
            ) : (
              <div className="bg-input-bg border border-border-subtle rounded-xl p-3.5 text-xs text-dialog-text space-y-2.5 shadow-xs">
                {/* Assistant Bubble Header */}
                <div className="flex items-center justify-between text-[10.5px] text-dialog-text-muted border-b border-border-subtle pb-1.5">
                  <span className="font-semibold text-dialog-text flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Copilot Output</span>
                    {msg.modelUsed && (
                      <span className="text-[9.5px] font-normal opacity-75">
                        ({msg.modelUsed})
                      </span>
                    )}
                  </span>
                  <button
                    onClick={() => handleCopy(msg.id, msg.rawText || msg.content)}
                    className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-dialog-hover transition text-dialog-text-muted hover:text-dialog-text cursor-pointer"
                    title="Copy content"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                {/* Formatted HTML Content */}
                <div
                  className="document-editor-content leading-relaxed max-h-80 overflow-y-auto pr-1 text-xs select-text"
                  dangerouslySetInnerHTML={{ __html: msg.content }}
                />

                {/* Action Buttons */}
                {msg.action !== 'error' && (
                  <div className="flex items-center gap-2 pt-1 border-t border-border-subtle">
                    <button
                      onClick={() => handleInsert(msg.content)}
                      className="flex-1 bg-brand-primary hover:bg-brand-primary-hover text-white py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
                    >
                      <CornerDownLeft className="w-3.5 h-3.5" />
                      <span>Insert at Cursor</span>
                    </button>

                    {selectedWordCount > 0 && (
                      <button
                        onClick={() => handleReplace(msg.content)}
                        className="bg-input-bg hover:bg-dialog-hover border border-border-subtle text-dialog-text py-1.5 px-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
                        title="Replace current selection with this output"
                      >
                        <Replace className="w-3.5 h-3.5 text-brand-primary" />
                        <span>Replace Selection</span>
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
          <div className="flex flex-col items-center justify-center py-6 text-dialog-text-muted gap-2 animate-in fade-in">
            <Loader2 className="w-5 h-5 animate-spin text-brand-primary" />
            <span className="text-xs font-medium">Copilot is contacting AI API...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 7. Input & Prompt Controls */}
      <div className="p-3 border-t border-border-subtle bg-dialog-header-bg shrink-0">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isActionDisabled}
            placeholder={
              !isOnline
                ? 'AI is unavailable while offline...'
                : !hasApiKey && settings.provider !== 'custom'
                ? 'Configure your API key in Settings to use Copilot...'
                : selectedWordCount > 0
                ? 'Ask Copilot to rewrite, summarize, or transform selected text...'
                : 'Ask Copilot to draft an article, propose ideas, generate tables...'
            }
            rows={3}
            className="w-full text-xs p-2.5 pr-10 bg-input-bg border border-input-border rounded-xl outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition resize-none text-dialog-text disabled:opacity-50 disabled:cursor-not-allowed"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleExecute('draft');
              }
            }}
          />
          <button
            onClick={() => handleExecute('draft')}
            disabled={isActionDisabled || !prompt.trim()}
            className={`absolute bottom-2.5 right-2.5 p-1.5 rounded-lg transition ${
              isActionDisabled || !prompt.trim()
                ? 'text-dialog-text-muted bg-border-subtle/40 cursor-not-allowed'
                : 'text-white bg-brand-primary hover:bg-brand-primary-hover shadow-xs cursor-pointer'
            }`}
            title="Generate via API (Enter)"
          >
            {isLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
        <div className="flex items-center justify-between mt-1 text-[10px] text-dialog-text-muted px-1">
          <span>Enter to submit • Shift+Enter for new line</span>
          <span>Direct BYOK API</span>
        </div>
      </div>
    </div>
  );
};
