import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  FileEdit,
  X,
  Columns,
  Eye,
  EyeOff,
  Type,
  Hash,
  AlignLeft,
  BookOpen,
  Layout,
  Maximize2,
  Check,
} from 'lucide-react';
import { TauriDocxService } from '../../services/tauriDocxService';
import { useDocumentStore } from '../../store/documentStore';
import { useCopilotStore } from '../../store/copilotStore';
import { docxToHtml } from '../../services/docx/docxHtmlConverter';

interface DraftViewProps {
  onClose: () => void;
  onRefresh?: () => void;
}

export const DraftView: React.FC<DraftViewProps> = ({ onClose, onRefresh }) => {
  const { metadata, setContent, setTotalPages } = useDocumentStore();
  const isAiLoading = useCopilotStore((s) => s.isLoading);

  const [columnWidth, setColumnWidth] = useState<'standard' | 'comfortable' | 'full'>('standard');
  const [showStyleArea, setShowStyleArea] = useState<boolean>(true);
  const [showPageBreaks, setShowPageBreaks] = useState<boolean>(true);
  const [wordCount, setWordCount] = useState<number>(0);
  const [charCount, setCharCount] = useState<number>(0);

  const editorRef = useRef<HTMLDivElement>(null);

  // Generate initial HTML from engine
  const initialHtml = useMemo(() => {
    const eng = TauriDocxService.getEngine();
    let raw = eng.toHtml();

    if (!raw || !raw.trim() || !raw.replace(/<[^>]+>/g, '').trim()) {
      raw = '<p>Type here in Draft View...</p>';
    }

    // Decode escaped HTML tags if present
    let prev = '';
    let iterations = 0;
    while (
      raw !== prev &&
      iterations < 3 &&
      /&lt;(p|div|span|h[1-6]|strong|em|u|s|sub|sup|table|tr|td|th|ul|ol|li|br|img|blockquote|hr)\b/i.test(raw)
    ) {
      prev = raw;
      const txt = document.createElement('textarea');
      txt.innerHTML = raw;
      raw = txt.value;
      iterations++;
    }

    // Clean Word XML artifacts
    raw = raw.replace(/<\/?w:[^>]*>/gi, '');
    raw = raw.replace(/<\/?m:[^>]*>/gi, '');
    raw = raw.replace(/<\/?v:[^>]*>/gi, '');
    raw = raw.replace(/<\/?o:[^>]*>/gi, '');

    return raw;
  }, []);

  // Update live word & character count
  const updateCounts = useCallback(() => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || '';
    setCharCount(text.length);
    const words = text.trim().split(/\s+/).filter(Boolean);
    setWordCount(text.trim().length > 0 ? words.length : 0);
  }, []);

  useEffect(() => {
    updateCounts();
  }, [updateCounts, initialHtml]);

  // Sync edits back to docx engine
  const syncToEngine = useCallback(() => {
    if (!editorRef.current) return;
    const newHtml = editorRef.current.innerHTML;
    setContent(newHtml, true);
    const updated = TauriDocxService.getEngine().loadHtml(newHtml, metadata.title || 'Document');
    setTotalPages(updated.length);
    window.dispatchEvent(new CustomEvent('lordswords:canvas-updated'));
    if (onRefresh) onRefresh();
  }, [setContent, metadata.title, setTotalPages, onRefresh]);

  const handleInput = useCallback(() => {
    updateCounts();
    if (!editorRef.current) return;
    setContent(editorRef.current.innerHTML, false);
  }, [updateCounts, setContent]);

  const handleBlur = useCallback(() => {
    syncToEngine();
  }, [syncToEngine]);

  // Extract block style items for the MS Word Draft Style Column
  const styleItems = useMemo(() => {
    const eng = TauriDocxService.getEngine();
    const blocks = eng?.document?.body || [];
    return blocks.map((b, idx) => {
      let label = 'Normal';
      let tagClass = 'text-slate-500 dark:text-slate-400';
      if (b.type === 'paragraph') {
        if (b.data.heading_level) {
          label = `Heading ${b.data.heading_level}`;
          tagClass = 'text-brand-primary font-bold';
        } else if (b.data.is_code_block) {
          label = 'Code Block';
          tagClass = 'text-emerald-600 dark:text-emerald-400 font-mono font-semibold';
        } else if (b.data.list_type === 'bullet') {
          label = 'List Bullet';
          tagClass = 'text-sky-600 dark:text-sky-400 font-medium';
        } else if (b.data.list_type === 'number') {
          label = 'List Number';
          tagClass = 'text-sky-600 dark:text-sky-400 font-medium';
        } else if (b.data.is_textbox) {
          label = 'Callout Box';
          tagClass = 'text-amber-600 font-medium';
        }
      } else if (b.type === 'table') {
        label = `Table (${b.data.rows.length}r)`;
        tagClass = 'text-indigo-600 font-semibold';
      } else if (b.type === 'page_break') {
        label = 'Page Break';
        tagClass = 'text-slate-400 italic';
      } else if (b.type === 'image' || b.type === 'illustration') {
        label = b.type === 'image' ? 'Picture' : 'Illustration';
        tagClass = 'text-purple-600 font-medium';
      }

      return {
        id: `style-${idx}`,
        index: idx,
        label,
        tagClass,
      };
    });
  }, [metadata.title, wordCount]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-surface-primary text-surface-text transition-colors duration-200">
      {/* ==================== DRAFT VIEW HEADER TOOLBAR ==================== */}
      <div className="w-full bg-surface-secondary border-b border-surface-border px-4 py-2 flex flex-wrap items-center justify-between text-xs text-surface-text shrink-0 shadow-xs z-20 no-print gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Title */}
          <div className="flex items-center gap-1.5 font-bold text-brand-primary">
            <FileEdit className="w-4 h-4" />
            <span>Draft View</span>
          </div>

          <span className="text-[11px] text-surface-text-muted hidden md:inline">
            — Continuous distraction-free drafting without page gaps
          </span>

          <div className="h-4 w-[1px] bg-surface-border hidden sm:block" />

          {/* Column Width Selector */}
          <div className="flex items-center gap-1 bg-surface-primary border border-surface-border rounded p-0.5 shadow-2xs">
            <span className="text-[11px] text-surface-text-muted px-1.5 hidden lg:inline">Width:</span>
            <button
              onClick={() => setColumnWidth('standard')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer ${
                columnWidth === 'standard'
                  ? 'bg-brand-primary text-white font-semibold shadow-2xs'
                  : 'hover:bg-surface-hover text-surface-text'
              }`}
              title="Standard Page Width (816px)"
            >
              Standard (816px)
            </button>
            <button
              onClick={() => setColumnWidth('comfortable')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer ${
                columnWidth === 'comfortable'
                  ? 'bg-brand-primary text-white font-semibold shadow-2xs'
                  : 'hover:bg-surface-hover text-surface-text'
              }`}
              title="Comfortable Reading/Writing Width (720px)"
            >
              Comfortable
            </button>
            <button
              onClick={() => setColumnWidth('full')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer ${
                columnWidth === 'full'
                  ? 'bg-brand-primary text-white font-semibold shadow-2xs'
                  : 'hover:bg-surface-hover text-surface-text'
              }`}
              title="Full Window Width"
            >
              Full Width
            </button>
          </div>

          {/* Style Column Toggle */}
          <button
            onClick={() => setShowStyleArea((prev) => !prev)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded border text-[11px] font-medium transition cursor-pointer ${
              showStyleArea
                ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                : 'bg-surface-primary border-surface-border hover:bg-surface-hover text-surface-text'
            }`}
            title="Toggle Word-style Paragraph Style Column on the left margin"
          >
            <AlignLeft className="w-3.5 h-3.5" />
            <span>Style Column {showStyleArea ? 'ON' : 'OFF'}</span>
          </button>

          {/* Page Breaks Toggle */}
          <button
            onClick={() => setShowPageBreaks((prev) => !prev)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded border text-[11px] font-medium transition cursor-pointer ${
              showPageBreaks
                ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                : 'bg-surface-primary border-surface-border hover:bg-surface-hover text-surface-text'
            }`}
            title="Toggle Dotted Page Break Dividers"
          >
            {showPageBreaks ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Page Breaks {showPageBreaks ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Right Section: Word Count & Exit Button */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[11px] text-surface-text-muted bg-surface-primary border border-surface-border px-2.5 py-1 rounded-full shadow-2xs">
            <span>{wordCount.toLocaleString()} words</span>
            <span>•</span>
            <span>{charCount.toLocaleString()} chars</span>
          </div>

          <button
            onClick={onClose}
            className="flex items-center gap-1 px-3 py-1 bg-brand-primary hover:bg-brand-primary-hover text-white rounded text-xs font-semibold shadow-xs cursor-pointer transition"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit Draft</span>
          </button>
        </div>
      </div>

      {/* ==================== CONTINUOUS DRAFT CANVAS ==================== */}
      <div className="flex-1 overflow-y-auto bg-surface-primary relative">
        <div className="flex justify-center min-h-full">
          <div
            className={`w-full transition-all duration-200 bg-surface-primary text-surface-text flex min-h-full pb-32 ${
              columnWidth === 'comfortable'
                ? 'max-w-[720px]'
                : columnWidth === 'standard'
                ? 'max-w-[850px]'
                : 'max-w-full'
            }`}
          >
            {/* Word-style Left Style Area Column */}
            {showStyleArea && (
              <div className="w-28 shrink-0 bg-surface-secondary/70 border-r border-surface-border select-none p-4 py-8 text-[11px] space-y-3 font-mono min-h-full">
                <div className="text-[10px] uppercase font-bold tracking-wider text-surface-text-muted pb-1 border-b border-surface-border">
                  Style Area
                </div>
                {styleItems.map((st) => (
                  <div
                    key={st.id}
                    className={`truncate leading-snug py-0.5 ${st.tagClass}`}
                    title={st.label}
                  >
                    {st.label}
                  </div>
                ))}
              </div>
            )}

            {/* Main Continuous Document Body */}
            <div className="flex-1 p-8 sm:p-14 min-h-full">
            <div
              ref={editorRef}
              contentEditable={!isAiLoading}
              suppressContentEditableWarning
              onInput={handleInput}
              onBlur={handleBlur}
              className={`draft-layout-content doc-html-content focus:outline-none min-h-[500px] text-[15px] leading-relaxed select-text ${
                !showPageBreaks ? '[&_.docx-page-break-divider]:hidden [&_.page-break]:hidden' : ''
              } ${isAiLoading ? 'pointer-events-none opacity-85' : ''}`}
              dangerouslySetInnerHTML={{ __html: initialHtml }}
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};
