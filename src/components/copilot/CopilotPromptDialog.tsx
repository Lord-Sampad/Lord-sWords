import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Wand2,
  CheckCircle2,
  FileText,
  Replace,
  ArrowDownToLine,
  SidebarClose,
  Zap,
} from 'lucide-react';
import { useCopilotStore, CopilotOutputMode } from '../../store/copilotStore';
import { useDocumentStore } from '../../store/documentStore';
import { generateCopilotContent, isNoDataResponse } from '../../services/aiService';
import { TauriDocxService } from '../../services/tauriDocxService';

interface CopilotPromptDialogProps {
  onInsertHtml?: (html: string) => void;
  onReplaceSelection?: (html: string) => void;
  selectedText?: string;
}

export const CopilotPromptDialog: React.FC<CopilotPromptDialogProps> = ({
  onInsertHtml,
  onReplaceSelection,
  selectedText = '',
}) => {
  const setCopilotOpen = useDocumentStore((s) => s.setCopilotOpen);
  const {
    isPromptDialogOpen,
    closePromptDialog,
    promptDialogConfig,
    settings,
    activeTone,
    setActiveTone,
    persona,
    outputMode: storeOutputMode,
    setOutputMode,
    addMessage,
  } = useCopilotStore();

  const [promptText, setPromptText] = useState('');
  const [selectedTone, setSelectedTone] = useState(activeTone || 'Professional');
  const [targetOutputMode, setTargetOutputMode] = useState<CopilotOutputMode>(storeOutputMode || 'replace');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isPromptDialogOpen) {
      setPromptText(promptDialogConfig?.initialPrompt || '');
      setSelectedTone(activeTone || 'Professional');
      setTargetOutputMode(storeOutputMode || (selectedText ? 'replace' : 'insert'));
      setErrorMessage('');
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isPromptDialogOpen, promptDialogConfig, activeTone, storeOutputMode, selectedText]);

  if (!isPromptDialogOpen) return null;

  const title = promptDialogConfig?.title || (selectedText ? 'Transform Selection with Copilot' : 'Draft with Copilot');
  const actionType = promptDialogConfig?.actionType || (selectedText ? 'rewrite' : 'draft');
  const wordsCount = selectedText.trim() ? selectedText.trim().split(/\s+/).length : 0;

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!promptText.trim() && !selectedText) {
      setErrorMessage('Please enter an instruction or prompt for Copilot.');
      return;
    }

    setIsGenerating(true);
    setErrorMessage('');

    try {
      if (promptDialogConfig?.onExecute) {
        promptDialogConfig.onExecute(promptText, selectedTone, targetOutputMode);
        closePromptDialog();
        return;
      }

      const targetSelected = (selectedText && selectedText.trim()) || (typeof TauriDocxService !== 'undefined' ? TauriDocxService.getSelectedText()?.trim() : '') || '';
      const fullDocText = typeof TauriDocxService !== 'undefined' ? TauriDocxService.getFullDocumentText() : '';

      useCopilotStore.getState().startGenerating(`Generating ${actionType}...`, undefined, targetSelected);

      const res = await generateCopilotContent({
        settings,
        action: actionType,
        prompt: promptText,
        selectedText: targetSelected,
        fullDocumentText: fullDocText,
        tone: selectedTone,
        persona,
      });

      if (isNoDataResponse(res.rawText) || isNoDataResponse(res.html)) {
        useDocumentStore.getState().showMessageBox({
          title: 'No Data Provided',
          message: 'No proper data was provided or the document is empty. Please add or select text in your document before using this feature.',
          type: 'warning',
        });
        setErrorMessage('Warning: No proper data was provided or the document is empty.');
        return;
      }

      // Apply output according to chosen output mode
      if (targetOutputMode === 'sidepane') {
        addMessage({
          role: 'user',
          content: `${actionType.toUpperCase()}: ${promptText || 'Selected Text'}`,
          action: actionType,
        });
        addMessage({
          role: 'assistant',
          content: res.html,
          rawText: res.rawText,
          modelUsed: res.modelUsed,
          action: actionType,
        });
        setCopilotOpen(true);
      } else if (targetOutputMode === 'replace' && onReplaceSelection && selectedText) {
        onReplaceSelection(res.html);
      } else if (onInsertHtml) {
        onInsertHtml(res.html);
      }

      closePromptDialog();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to generate output.');
    } finally {
      setIsGenerating(false);
      useCopilotStore.getState().stopGenerating();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const QUICK_SUGGESTIONS = selectedText
    ? [
        'Make concise and punchy',
        'Elaborate with professional context',
        'Rewrite for executive presentation',
        'Convert to bulleted takeaways',
        'Simplify technical jargon',
      ]
    : [
        'Draft an Executive Summary',
        'Create a Project Objectives section',
        'Draft a 3-pillar Methodology overview',
        'Generate a Product Comparison table',
        'Write Meeting Minutes and next steps',
      ];

  const modelLabel =
    settings.provider === 'gemini'
      ? `Gemini ${settings.model.replace('gemini-', '')}`
      : settings.provider === 'openai'
      ? `OpenAI ${settings.model}`
      : `Ollama (${settings.model || 'llama3.2'})`;

  return (
    <div
      className="fixed inset-0 bg-black/45 backdrop-blur-2xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-100 select-none"
      onClick={closePromptDialog}
    >
      <div
        className="bg-dialog-bg text-dialog-text border border-dialog-border shadow-2xl rounded-xl w-full max-w-xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-dialog-border bg-dialog-header">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-primary/10 flex items-center justify-center text-brand-primary">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-dialog-text flex items-center gap-2">
                <span>{title}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  {modelLabel}
                </span>
              </h2>
              {selectedText && (
                <div className="text-[11px] text-dialog-text-muted">
                  Active Selection: <span className="font-semibold text-brand-primary">{wordsCount} words</span>
                </div>
              )}
            </div>
          </div>
          <button
            onClick={closePromptDialog}
            className="p-1.5 rounded-md hover:bg-dialog-hover text-dialog-text-muted hover:text-dialog-text transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleGenerate} className="p-5 flex flex-col gap-4">
          {/* Selected Text Preview Box */}
          {selectedText && (
            <div className="p-3 bg-surface-secondary/50 border border-surface-border rounded-lg text-xs max-h-24 overflow-y-auto">
              <div className="text-[10px] uppercase font-bold text-dialog-text-muted tracking-wider mb-1">
                Context Selection Preview:
              </div>
              <p className="text-dialog-text/90 italic line-clamp-3">
                "{selectedText.trim()}"
              </p>
            </div>
          )}

          {/* Prompt Textarea */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-dialog-text flex items-center justify-between">
              <span>Instruction or Prompt:</span>
              <span className="text-[10px] text-dialog-text-muted font-normal">
                Press Ctrl+Enter to generate
              </span>
            </label>
            <textarea
              ref={inputRef}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={3}
              placeholder={
                selectedText
                  ? 'e.g. Rewrite with high impact, summarize key metrics, or translate to French...'
                  : 'e.g. Draft a comprehensive project charter with deliverables, timeline, and risk mitigations...'
              }
              className="w-full px-3 py-2 text-xs bg-dialog-input-bg border border-dialog-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent text-dialog-text resize-none"
            />
          </div>

          {/* Quick Suggestion Pills */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_SUGGESTIONS.map((sugg) => (
              <button
                key={sugg}
                type="button"
                onClick={() => setPromptText(sugg)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-dialog-hover hover:bg-brand-primary/10 hover:text-brand-primary border border-dialog-border transition cursor-pointer text-dialog-text"
              >
                {sugg}
              </button>
            ))}
          </div>

          {/* Configuration Controls: Tone & Output Mode */}
          <div className="grid grid-cols-2 gap-3 pt-1 border-t border-dialog-border/60">
            {/* Tone Selector */}
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium text-dialog-text-muted">
                Writing Tone:
              </label>
              <select
                value={selectedTone}
                onChange={(e) => {
                  setSelectedTone(e.target.value);
                  setActiveTone(e.target.value);
                }}
                className="px-2.5 py-1.5 text-xs bg-dialog-input-bg border border-dialog-border rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-primary text-dialog-text"
              >
                {['Professional', 'Executive', 'Academic', 'Creative', 'Casual', 'Direct', 'Persuasive'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Output Destination Mode */}
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-medium text-dialog-text-muted">
                Action Destination:
              </label>
              <select
                value={targetOutputMode}
                onChange={(e) => {
                  const m = e.target.value as CopilotOutputMode;
                  setTargetOutputMode(m);
                  setOutputMode(m);
                }}
                className="px-2.5 py-1.5 text-xs bg-dialog-input-bg border border-dialog-border rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-primary text-dialog-text"
              >
                {selectedText && (
                  <option value="replace">Replace Selected Text</option>
                )}
                <option value="insert">Insert at Cursor Position</option>
                <option value="sidepane">Preview in Copilot Side Pane</option>
              </select>
            </div>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-lg p-2.5">
              {errorMessage}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-dialog-border">
            <div className="text-[10px] text-dialog-text-muted flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Instant AI processing with fallback resilience</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closePromptDialog}
                disabled={isGenerating}
                className="px-3.5 py-1.5 text-xs rounded-lg hover:bg-dialog-hover border border-dialog-border transition cursor-pointer text-dialog-text"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isGenerating}
                className="px-4 py-1.5 text-xs rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white font-medium flex items-center gap-1.5 transition shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Generate</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
