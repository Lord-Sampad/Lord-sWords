import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Globe,
  X,
  ArrowRightLeft,
  Copy,
  Check,
  CornerDownLeft,
  Replace,
  Loader2,
  FileText,
  MousePointerClick,
  WifiOff,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import {
  translateWithGoogleTranslate,
  SUPPORTED_TRANSLATE_LANGUAGES,
  cleanAiHtml,
} from '../../services/aiService';

export interface TranslatorPaneProps {
  onInsertHtml: (html: string) => void;
  onReplaceSelection?: (html: string) => void;
  onInsertAiOutput?: (html: string, mode: 'insert' | 'replace') => void;
  selectedText?: string;
}

const WIDTH_STORAGE_KEY = 'wordcraft_translator_pane_width';

export const TranslatorPane: React.FC<TranslatorPaneProps> = ({
  onInsertHtml,
  onReplaceSelection,
  onInsertAiOutput,
  selectedText = '',
}) => {
  const {
    isTranslatorPaneOpen,
    setTranslatorPaneOpen,
    translatorInitialMode,
    content,
    setContent,
    metadata,
    showMessageBox,
  } = useDocumentStore();

  const [activeTab, setActiveTab] = useState<'selection' | 'document'>(
    translatorInitialMode || 'selection'
  );

  // Resize handling
  const [paneWidth, setPaneWidth] = useState(() => {
    try {
      const saved = localStorage.getItem(WIDTH_STORAGE_KEY);
      return saved ? Math.max(320, Math.min(parseInt(saved, 10), 650)) : 360;
    } catch {
      return 360;
    }
  });

  const isResizingRef = useRef(false);

  // Language selection
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');

  // Selection mode states
  const [sourceText, setSourceText] = useState(selectedText);
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // Document mode states
  const [isDocTranslating, setIsDocTranslating] = useState(false);
  const [translatedDocHtml, setTranslatedDocHtml] = useState('');
  const [docCopied, setDocCopied] = useState(false);

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Online / offline tracking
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

  // Sync mode when initial mode changes
  useEffect(() => {
    if (translatorInitialMode) {
      setActiveTab(translatorInitialMode);
    }
  }, [translatorInitialMode]);

  // Update source text when document selection changes in selection mode
  useEffect(() => {
    if (selectedText.trim()) {
      setSourceText(selectedText);
    }
  }, [selectedText]);

  // Handle resizing via left edge dragging
  const handleMouseDownResize = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      isResizingRef.current = true;
      const startX = e.clientX;
      const startWidth = paneWidth;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        if (!isResizingRef.current) return;
        const delta = startX - moveEvent.clientX;
        const newWidth = Math.max(320, Math.min(startWidth + delta, 650));
        setPaneWidth(newWidth);
        try {
          localStorage.setItem(WIDTH_STORAGE_KEY, newWidth.toString());
        } catch {}
      };

      const handleMouseUp = () => {
        isResizingRef.current = false;
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    },
    [paneWidth]
  );

  // Swap source and target languages
  const handleSwapLanguages = () => {
    if (sourceLang === 'auto') {
      setSourceLang(targetLang);
      setTargetLang('en');
    } else {
      const prevSource = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(prevSource);
    }
    // Swap texts if translated text exists
    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText(sourceText);
    }
  };

  // Perform translation of selected/custom text
  const handleTranslateSelection = async () => {
    const textToRun = (sourceText || selectedText).trim();
    if (!textToRun) {
      setErrorMsg('Please select text in the document or type text to translate.');
      return;
    }

    if (!isOnline) {
      setErrorMsg('Translation requires an active internet connection.');
      return;
    }

    setIsTranslating(true);
    setErrorMsg('');

    try {
      const res = await translateWithGoogleTranslate(textToRun, targetLang, sourceLang);
      setTranslatedText(res);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Translation failed. Please try again.');
    } finally {
      setIsTranslating(false);
    }
  };

  // Perform translation of whole document
  const handleTranslateDocument = async () => {
    if (!content || !content.trim()) {
      setErrorMsg('The document is empty.');
      return;
    }

    if (!isOnline) {
      setErrorMsg('Translation requires an active internet connection.');
      return;
    }

    setIsDocTranslating(true);
    setErrorMsg('');

    try {
      const res = await translateWithGoogleTranslate(content, targetLang, sourceLang);
      const formatted = cleanAiHtml(res);
      setTranslatedDocHtml(formatted);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Document translation failed. Please try again.');
    } finally {
      setIsDocTranslating(false);
    }
  };

  // Apply translated document to canvas
  const handleApplyDocumentTranslation = () => {
    if (!translatedDocHtml) return;
    setContent(translatedDocHtml, true);
    showMessageBox({
      title: 'Document Translated',
      message: 'The document content has been replaced with the translation.',
      type: 'info',
    });
  };

  const handleCopy = (text: string, isDoc = false) => {
    navigator.clipboard.writeText(text);
    if (isDoc) {
      setDocCopied(true);
      setTimeout(() => setDocCopied(false), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isTranslatorPaneOpen) return null;

  const targetLangName =
    SUPPORTED_TRANSLATE_LANGUAGES.find((l) => l.code === targetLang)?.name || 'Selected Language';

  return (
    <div
      style={{ width: `${paneWidth}px` }}
      className="bg-[#F9FBFD] dark:bg-[#181818] text-slate-800 dark:text-slate-100 border-l border-slate-200 dark:border-slate-800 flex flex-col h-full shadow-2xl z-30 shrink-0 select-none no-print relative transition-[width] duration-75 ease-out animate-in slide-in-from-right duration-200 font-sans"
    >
      {/* Left resize handle */}
      <div
        onMouseDown={handleMouseDownResize}
        className="absolute top-0 bottom-0 left-0 w-1.5 hover:w-2 hover:bg-[#0f6cbd]/40 cursor-ew-resize transition-all z-40 group"
        title="Drag to resize Translator pane"
      >
        <div className="w-0.5 h-8 bg-slate-300 dark:bg-slate-700 group-hover:bg-[#0f6cbd] rounded-full absolute top-1/2 left-0.5 -translate-y-1/2 transition-colors" />
      </div>

      {/* 1. Sleek Modern Header Bar */}
      <div className="h-13 bg-white/95 dark:bg-[#1f1f1f]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#0f6cbd] dark:text-blue-400 flex items-center justify-center shadow-2xs border border-blue-200/50 dark:border-blue-900/40">
            <Globe className="w-4 h-4 text-[#0f6cbd] dark:text-blue-400" />
          </div>
          <div>
            <h2 className="font-semibold text-sm text-slate-800 dark:text-slate-100 tracking-tight leading-none">
              Translator
            </h2>
            <p className="text-[10.5px] text-slate-400 dark:text-slate-500 font-normal mt-0.5">
              Word Document Translation
            </p>
          </div>
        </div>

        <button
          onClick={() => setTranslatorPaneOpen(false)}
          className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition cursor-pointer"
          title="Close Translator Pane"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Modern Segmented Tab Switcher */}
      <div className="p-1 mx-4 mt-3 mb-2 bg-slate-200/60 dark:bg-slate-800/80 rounded-xl flex gap-1 shrink-0 border border-slate-200/50 dark:border-slate-700/50">
        <button
          onClick={() => setActiveTab('selection')}
          className={`flex-1 py-1.5 text-xs font-semibold flex items-center justify-center gap-1.5 rounded-lg transition-all cursor-pointer ${
            activeTab === 'selection'
              ? 'bg-white dark:bg-[#282828] text-[#0f6cbd] dark:text-blue-400 shadow-xs'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <MousePointerClick className="w-3.5 h-3.5" />
          <span>Selection</span>
        </button>

        <button
          onClick={() => setActiveTab('document')}
          className={`flex-1 py-1.5 text-xs font-semibold flex items-center justify-center gap-1.5 rounded-lg transition-all cursor-pointer ${
            activeTab === 'document'
              ? 'bg-white dark:bg-[#282828] text-[#0f6cbd] dark:text-blue-400 shadow-xs'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Document</span>
        </button>
      </div>

      {/* 3. Language Selector Card */}
      <div className="mx-4 mb-3 p-3 bg-white dark:bg-[#232323] border border-slate-200/80 dark:border-slate-700/70 rounded-2xl shadow-xs flex items-center gap-2 shrink-0">
        {/* From Lang */}
        <div className="flex-1 min-w-0">
          <span className="block text-[9.5px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-1">
            From
          </span>
          <div className="relative">
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="appearance-none w-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-2.5 pr-6 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-[#0f6cbd] cursor-pointer truncate transition"
            >
              <option value="auto">Auto-detect</option>
              {SUPPORTED_TRANSLATE_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Swap Button */}
        <button
          onClick={handleSwapLanguages}
          className="mt-3.5 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all hover:rotate-180 duration-200 shadow-2xs cursor-pointer border border-slate-200/60 dark:border-slate-600/50 shrink-0"
          title="Swap languages"
        >
          <ArrowRightLeft className="w-3.5 h-3.5" />
        </button>

        {/* To Lang */}
        <div className="flex-1 min-w-0">
          <span className="block text-[9.5px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-1">
            To
          </span>
          <div className="relative">
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="appearance-none w-full bg-blue-50/50 hover:bg-blue-50 dark:bg-blue-950/40 dark:hover:bg-blue-950/60 border border-blue-200 dark:border-blue-900 rounded-lg pl-2.5 pr-6 py-1.5 text-xs font-semibold text-[#0f6cbd] dark:text-blue-400 outline-none focus:border-[#0f6cbd] cursor-pointer truncate transition"
            >
              {SUPPORTED_TRANSLATE_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-[#0f6cbd] dark:text-blue-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Offline Alert */}
      {!isOnline && (
        <div className="mx-4 mb-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl px-3.5 py-2 flex items-center gap-2 text-xs text-rose-800 dark:text-rose-300 shrink-0 shadow-2xs">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>Translator requires an active internet connection.</span>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="mx-4 mb-2 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl px-3.5 py-2 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300 shrink-0 shadow-2xs">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span className="flex-1 leading-relaxed">{errorMsg}</span>
        </div>
      )}

      {/* 4. Scrollable Content Area */}
      <div className="flex-1 px-4 pb-4 overflow-y-auto space-y-3">
        {/* ================= SELECTION TAB ================= */}
        {activeTab === 'selection' && (
          <div className="space-y-3">
            {/* Source Text Card */}
            <div className="bg-white dark:bg-[#232323] border border-slate-200/80 dark:border-slate-700/70 rounded-2xl p-3.5 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 px-0.5">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Original Text
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md text-slate-500 dark:text-slate-400">
                    {sourceText.length} chars
                  </span>
                  {sourceText && (
                    <button
                      onClick={() => {
                        setSourceText('');
                        setTranslatedText('');
                      }}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition text-[10.5px] cursor-pointer"
                      title="Clear text"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="Highlight text in your document, or type text here..."
                rows={4}
                className="w-full text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 bg-transparent outline-none resize-none leading-relaxed block"
              />
            </div>

            {/* Translate Button */}
            <button
              onClick={handleTranslateSelection}
              disabled={isTranslating || !isOnline || !sourceText.trim()}
              className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs ${
                isTranslating || !isOnline || !sourceText.trim()
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none'
                  : 'bg-gradient-to-r from-[#0f6cbd] to-[#115ea3] hover:from-[#115ea3] hover:to-[#0c5392] text-white hover:shadow-md cursor-pointer active:scale-[0.99]'
              }`}
            >
              {isTranslating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Translating...</span>
                </>
              ) : (
                <>
                  <Globe className="w-3.5 h-3.5" />
                  <span>Translate to {targetLangName}</span>
                </>
              )}
            </button>

            {/* Translated Output Card */}
            {translatedText && (
              <div className="bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-900/50 rounded-2xl p-3.5 space-y-3 shadow-xs animate-in fade-in duration-200">
                <div className="flex items-center justify-between text-[11px] px-0.5">
                  <span className="font-semibold text-[#0f6cbd] dark:text-blue-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Translation ({targetLangName})</span>
                  </span>
                  <button
                    onClick={() => handleCopy(translatedText)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-blue-100/60 dark:hover:bg-blue-900/40 text-slate-500 dark:text-slate-300 transition cursor-pointer text-[10.5px] font-medium"
                    title="Copy translation"
                  >
                    {copied ? (
                      <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="p-3 bg-white dark:bg-[#202020] border border-blue-100 dark:border-blue-900/60 rounded-xl text-xs text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto select-text shadow-2xs">
                  {translatedText}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    onClick={() => {
                      const html = cleanAiHtml(translatedText);
                      if (onInsertAiOutput) {
                        onInsertAiOutput(html, 'insert');
                      } else {
                        onInsertHtml(html);
                      }
                    }}
                    className="flex-1 py-2 px-3 bg-[#0f6cbd] hover:bg-[#115ea3] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                  >
                    <CornerDownLeft className="w-3.5 h-3.5" />
                    <span>Insert at Cursor</span>
                  </button>

                  {selectedText && (
                    <button
                      onClick={() => {
                        const html = cleanAiHtml(translatedText);
                        if (onInsertAiOutput) {
                          onInsertAiOutput(html, 'replace');
                        } else if (onReplaceSelection) {
                          onReplaceSelection(html);
                        } else {
                          onInsertHtml(html);
                        }
                      }}
                      className="py-2 px-3 bg-white dark:bg-[#252525] hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
                      title="Replace selected document text"
                    >
                      <Replace className="w-3.5 h-3.5 text-[#0f6cbd]" />
                      <span>Replace</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= DOCUMENT TAB ================= */}
        {activeTab === 'document' && (
          <div className="space-y-3.5">
            {/* Document Info Card */}
            <div className="bg-white dark:bg-[#232323] border border-slate-200/80 dark:border-slate-700/70 rounded-2xl p-4 shadow-xs space-y-2.5">
              <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-100 font-semibold text-xs">
                <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#0f6cbd] flex items-center justify-center">
                  <FileText className="w-4 h-4 text-[#0f6cbd]" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="block truncate text-xs font-semibold">
                    {metadata?.title || 'Untitled document'}
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    {content.replace(/<[^>]*>?/gm, ' ').trim().split(/\s+/).filter(Boolean).length} words
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Translate your full document into {targetLangName}. You can preview the translated text and replace your document in one click.
              </p>
            </div>

            {/* Translate Button */}
            <button
              onClick={handleTranslateDocument}
              disabled={isDocTranslating || !isOnline || !content.trim()}
              className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs ${
                isDocTranslating || !isOnline || !content.trim()
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none'
                  : 'bg-gradient-to-r from-[#0f6cbd] to-[#115ea3] hover:from-[#115ea3] hover:to-[#0c5392] text-white hover:shadow-md cursor-pointer active:scale-[0.99]'
              }`}
            >
              {isDocTranslating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Translating Document...</span>
                </>
              ) : (
                <>
                  <Globe className="w-3.5 h-3.5" />
                  <span>Translate Full Document</span>
                </>
              )}
            </button>

            {/* Translated Document Preview */}
            {translatedDocHtml && (
              <div className="bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-900/50 rounded-2xl p-3.5 space-y-3 shadow-xs animate-in fade-in duration-200">
                <div className="flex items-center justify-between text-[11px] px-0.5">
                  <span className="font-semibold text-[#0f6cbd] dark:text-blue-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Translated Document ({targetLangName})</span>
                  </span>
                  <button
                    onClick={() => handleCopy(translatedDocHtml, true)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-blue-100/60 dark:hover:bg-blue-900/40 text-slate-500 dark:text-slate-300 transition cursor-pointer text-[10.5px] font-medium"
                    title="Copy HTML"
                  >
                    {docCopied ? (
                      <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{docCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div
                  className="copilot-rendered-content p-3.5 bg-white dark:bg-[#202020] border border-blue-100 dark:border-blue-900/60 rounded-xl text-xs text-slate-800 dark:text-slate-100 max-h-72 overflow-y-auto select-text shadow-2xs leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: translatedDocHtml }}
                />

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    onClick={handleApplyDocumentTranslation}
                    className="flex-1 py-2 px-3 bg-[#0f6cbd] hover:bg-[#115ea3] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-[0.98]"
                  >
                    <Replace className="w-3.5 h-3.5" />
                    <span>Apply to Document</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
