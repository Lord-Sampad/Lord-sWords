import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Copy,
  Check,
  CornerDownLeft,
  WifiOff,
  Wand2,
  Table as TableIcon,
  FileText,
  CheckCircle,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface CopilotDrawerProps {
  onInsertHtml: (html: string) => void;
  selectedText: string;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({ onInsertHtml, selectedText }) => {
  const { isCopilotOpen, setCopilotOpen, content } = useDocumentStore();
  const [prompt, setPrompt] = useState('');
  const [tone, setTone] = useState('Professional');
  const [isLoading, setIsLoading] = useState(false);
  const [resultText, setResultText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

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

  if (!isCopilotOpen) return null;

  const handleGenerate = async (action = 'draft', customPrompt = '') => {
    const finalPrompt = customPrompt || prompt;
    if (!finalPrompt.trim() && action === 'draft') return;

    if (!isOnline) {
      setErrorMsg('You are currently offline. Copilot AI requires an active internet connection.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setResultText('');

    try {
      const res = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          prompt: finalPrompt,
          selectedText,
          fullDocumentText: content.replace(/<[^>]*>?/gm, ' ').slice(0, 4000),
          tone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Generation failed');
      }

      setResultText(data.text);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to connect to Copilot AI');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(resultText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInsert = () => {
    if (resultText) {
      onInsertHtml(resultText);
    }
  };

  return (
    <div className="w-80 sm:w-96 bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 border-l border-[#D2D0CE] dark:border-[#2D2D2D] flex flex-col h-full shadow-lg z-30 shrink-0 select-none no-print animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="h-12 bg-gradient-to-r from-blue-700 via-[#185ABD] to-indigo-800 dark:from-[#252526] dark:via-[#1F1F1F] dark:to-[#2B2B2B] text-white px-4 flex items-center justify-between shrink-0 dark:border-b dark:border-[#333333]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
          <span className="font-semibold text-xs tracking-wide">Word 365 Copilot AI</span>
        </div>
        <button
          onClick={() => setCopilotOpen(false)}
          className="p-1 hover:bg-white/20 rounded transition text-white/80 hover:text-white"
          title="Close Copilot"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Connectivity Banner */}
      {!isOnline && (
        <div className="bg-amber-50 border-b border-amber-200 px-3 py-2 flex items-center gap-2 text-xs text-amber-800">
          <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Offline: Document editor is 100% functional. Copilot reconnects when online.</span>
        </div>
      )}

      {/* Tone & Prompt Controls */}
      <div className="p-4 border-b border-slate-100 dark:border-[#2D2D2D] flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Tone Preset:</span>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1 outline-none text-slate-700 font-medium"
          >
            <option value="Professional">Professional</option>
            <option value="Executive">Executive</option>
            <option value="Academic">Academic</option>
            <option value="Creative">Creative</option>
            <option value="Direct">Direct & Concise</option>
          </select>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          <button
            onClick={() => handleGenerate('proofread')}
            className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full font-medium transition flex items-center gap-1"
          >
            <CheckCircle className="w-3 h-3 text-emerald-600" />
            <span>Proofread</span>
          </button>
          <button
            onClick={() => handleGenerate('summarize')}
            className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full font-medium transition flex items-center gap-1"
          >
            <FileText className="w-3 h-3 text-blue-600" />
            <span>Executive Summary</span>
          </button>
          <button
            onClick={() => handleGenerate('table', 'Product Comparison Matrix with 4 metrics')}
            className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full font-medium transition flex items-center gap-1"
          >
            <TableIcon className="w-3 h-3 text-purple-600" />
            <span>Data Table</span>
          </button>
          <button
            onClick={() => handleGenerate('formalize')}
            className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full font-medium transition flex items-center gap-1"
          >
            <Wand2 className="w-3 h-3 text-indigo-600" />
            <span>Formalize</span>
          </button>
        </div>

        {/* Custom Prompt Input */}
        <div className="relative mt-1">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask Copilot to write, elaborate, restructure, or format..."
            rows={3}
            className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-[#185ABD] focus:bg-white transition resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleGenerate('draft');
              }
            }}
          />
          <button
            onClick={() => handleGenerate('draft')}
            disabled={isLoading || !prompt.trim() || !isOnline}
            className={`absolute bottom-2.5 right-2.5 p-1.5 rounded-md transition ${
              isLoading || !prompt.trim() || !isOnline
                ? 'text-slate-400 bg-slate-200 cursor-not-allowed'
                : 'text-white bg-[#185ABD] hover:bg-[#104A9B]'
            }`}
            title="Generate (Enter)"
          >
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Result Display Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3">
        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded text-xs leading-relaxed">
            {errorMsg}
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#185ABD]" />
            <span className="text-xs font-medium">Copilot is drafting...</span>
          </div>
        )}

        {resultText && (
          <div className="space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center justify-between text-xs text-slate-500 border-b pb-1.5">
              <span className="font-semibold text-slate-700">Copilot Output</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-[11px] text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded transition"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Formatted Preview */}
            <div
              className="bg-slate-50 border border-slate-200 rounded p-3 text-xs text-slate-800 leading-relaxed document-editor-content max-h-72 overflow-y-auto"
              dangerouslySetInnerHTML={{ __html: resultText }}
            />

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleInsert}
                className="flex-1 bg-[#185ABD] hover:bg-[#104A9B] text-white py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <CornerDownLeft className="w-3.5 h-3.5" />
                <span>Insert into Document</span>
              </button>
            </div>
          </div>
        )}

        {!isLoading && !resultText && !errorMsg && (
          <div className="text-center py-10 px-4 text-slate-400">
            <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-medium text-slate-600 mb-1">Microsoft Word Copilot</p>
            <p className="text-[11px] text-slate-400">
              Select text in your document to rewrite, or type a topic prompt above to draft formatted content.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
