import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Sun,
  Moon,
  Coffee,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Columns,
  FileText,
} from 'lucide-react';

interface ReadModeViewProps {
  content: string;
  onExitReadMode: () => void;
}

/**
 * Robust HTML sanitizer and entity decoder for Read Mode.
 * Ensures that NO raw HTML strings (like `<p>`, `<span>`, `<div>`) are rendered as plain text.
 */
function prepareReadModeHtml(raw: string): string {
  if (!raw || !raw.trim()) {
    return '';
  }

  let html = raw;

  // 1. If HTML tags are escaped (&lt;p, &lt;div, &lt;span, etc.), iteratively decode them
  let prev = '';
  let iterations = 0;
  while (
    html !== prev &&
    iterations < 3 &&
    /&lt;(p|div|span|h[1-6]|strong|em|u|s|sub|sup|table|tr|td|th|ul|ol|li|br|img|blockquote|hr)\b/i.test(html)
  ) {
    prev = html;
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    html = txt.value;
    iterations++;
  }

  // 2. Remove OpenXML / Word XML artifacts (<w:t>, <w:p>, </w:r>, <m:oMath>, etc.)
  html = html.replace(/<\/?w:[^>]*>/gi, '');
  html = html.replace(/<\/?m:[^>]*>/gi, '');
  html = html.replace(/<\/?v:[^>]*>/gi, '');
  html = html.replace(/<\/?o:[^>]*>/gi, '');

  return html;
}

/**
 * Splits document HTML into discrete page strings for Read Mode pagination.
 * 1. Honors explicit page break elements (<div class="docx-page-break">, etc.).
 * 2. If no page breaks or very long content, groups top-level blocks into readable pages.
 */
export function splitHtmlIntoReadPages(html: string): string[] {
  if (!html || !html.trim()) {
    return ['<p class="text-slate-400 italic text-center py-12">This document is currently blank.</p>'];
  }

  // Check for explicit page break markers first
  const pageBreakRegex = /<div[^>]*class="[^"]*(?:docx-page-break|read-mode-page-break|page-break)[^"]*"[^>]*>[\s\S]*?<\/div>|<hr[^>]*class="[^"]*page-break[^"]*"[^>]*\/?>/gi;

  if (pageBreakRegex.test(html)) {
    const rawPages = html.split(pageBreakRegex);
    const validPages = rawPages
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    if (validPages.length > 0) {
      return validPages;
    }
  }

  // Group by DOM block elements so no tags are broken
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<body>${html}</body>`, 'text/html');
    const nodes = Array.from(doc.body.children);

    if (nodes.length <= 1 && (!nodes[0] || (nodes[0].textContent || '').length < 1800)) {
      return [html];
    }

    const pages: string[] = [];
    let currentPageHtml = '';
    let currentLen = 0;
    const TARGET_PAGE_CHARS = 1600;

    nodes.forEach((node) => {
      const isBreak =
        node.classList.contains('docx-page-break') ||
        node.classList.contains('page-break') ||
        node.getAttribute('data-page-break') === 'true';

      if (isBreak) {
        if (currentPageHtml.trim()) {
          pages.push(currentPageHtml);
          currentPageHtml = '';
          currentLen = 0;
        }
        return;
      }

      const textLen = (node.textContent || '').length;
      if (currentLen > 0 && currentLen + textLen > TARGET_PAGE_CHARS) {
        pages.push(currentPageHtml);
        currentPageHtml = node.outerHTML;
        currentLen = textLen;
      } else {
        currentPageHtml += node.outerHTML;
        currentLen += textLen;
      }
    });

    if (currentPageHtml.trim()) {
      pages.push(currentPageHtml);
    }

    return pages.length > 0 ? pages : [html];
  } catch {
    return [html];
  }
}

export const ReadModeView: React.FC<ReadModeViewProps> = ({
  content,
  onExitReadMode,
}) => {
  const [pageColor, setPageColor] = useState<'default' | 'sepia' | 'dark'>('default');
  // Default to single column paper layout (Word 365 default)
  const [columnLayout, setColumnLayout] = useState<'single' | 'two-column'>('single');
  const [fontSizePx, setFontSizePx] = useState<number>(16);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const leftSheetRef = useRef<HTMLDivElement>(null);
  const rightSheetRef = useRef<HTMLDivElement>(null);

  // Clean prepared HTML
  const sanitizedHtml = useMemo(() => prepareReadModeHtml(content), [content]);

  // Paginated content
  const pages = useMemo(() => splitHtmlIntoReadPages(sanitizedHtml), [sanitizedHtml]);
  const totalPages = Math.max(1, pages.length);

  // Keep currentPage valid when totalPages changes
  useEffect(() => {
    setCurrentPage((p) => Math.min(Math.max(1, p), totalPages));
  }, [totalPages]);

  // Scroll to top when page changes
  useEffect(() => {
    leftSheetRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    rightSheetRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  // Handle Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  // Discrete Page Navigation
  const step = columnLayout === 'two-column' ? 2 : 1;

  const handleNextPage = useCallback(() => {
    setCurrentPage((cur) => {
      if (cur >= totalPages) return cur;
      return Math.min(totalPages, cur + step);
    });
  }, [totalPages, step]);

  const handlePrevPage = useCallback(() => {
    setCurrentPage((cur) => {
      if (cur <= 1) return 1;
      return Math.max(1, cur - step);
    });
  }, [step]);

  // Handle Keyboard Shortcuts (Escape to exit, Arrow keys for discrete page turning)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExitReadMode();
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
        e.preventDefault();
        handleNextPage();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
        e.preventDefault();
        handlePrevPage();
      } else if (e.key === 'Home') {
        e.preventDefault();
        setCurrentPage(1);
      } else if (e.key === 'End') {
        e.preventDefault();
        setCurrentPage(totalPages);
      } else if (e.key === '=' || e.key === '+') {
        if (e.ctrlKey) {
          e.preventDefault();
          setFontSizePx((f) => Math.min(26, f + 1));
        }
      } else if (e.key === '-') {
        if (e.ctrlKey) {
          e.preventDefault();
          setFontSizePx((f) => Math.max(12, f - 1));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onExitReadMode, handleNextPage, handlePrevPage, totalPages]);

  // Palette Styling
  const bgContainer =
    pageColor === 'dark'
      ? 'bg-[#141416]'
      : pageColor === 'sepia'
      ? 'bg-[#EFE7D5]'
      : 'bg-[#505050]';

  const sheetBg =
    pageColor === 'dark'
      ? 'bg-[#222225] text-[#E0E0E0] border-[#333338]'
      : pageColor === 'sepia'
      ? 'bg-[#FBF0D9] text-[#3D3028] border-[#DFD5BE]'
      : 'bg-white text-[#222222] border-slate-200/80';

  const canGoPrev = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  const activeLeftPageHtml = pages[currentPage - 1] || '';
  const hasRightPage = columnLayout === 'two-column' && currentPage < totalPages;
  const activeRightPageHtml = hasRightPage ? pages[currentPage] : '';

  return (
    <div className={`flex-1 flex flex-col h-full overflow-hidden select-none transition-colors duration-200 ${bgContainer} relative`}>
      {/* 1. Word 365 Read Mode Top Command Bar */}
      <div className="h-10 bg-titlebar-bg text-titlebar-text px-4 flex items-center justify-between text-xs shrink-0 shadow-md border-b border-titlebar-border z-30 no-print">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 font-semibold text-titlebar-text">
            <BookOpen className="w-4 h-4 text-brand-primary" />
            <span className="tracking-wide">Wordcraft Read Mode</span>
          </div>

          <div className="h-4 w-[1px] bg-titlebar-border" />

          {/* Page Color Switcher */}
          <div className="flex items-center gap-1 bg-surface-primary border border-surface-border px-1.5 py-0.5 rounded">
            <button
              onClick={() => setPageColor('default')}
              className={`p-1 rounded transition cursor-pointer flex items-center gap-1 ${
                pageColor === 'default' ? 'bg-brand-primary text-white font-semibold' : 'text-surface-text/70 hover:bg-surface-hover hover:text-surface-text'
              }`}
              title="Page Color: White (Default)"
            >
              <Sun className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">White</span>
            </button>
            <button
              onClick={() => setPageColor('sepia')}
              className={`p-1 rounded transition cursor-pointer flex items-center gap-1 ${
                pageColor === 'sepia' ? 'bg-brand-primary text-white font-semibold' : 'text-surface-text/70 hover:bg-surface-hover hover:text-surface-text'
              }`}
              title="Page Color: Sepia (Parchment)"
            >
              <Coffee className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">Sepia</span>
            </button>
            <button
              onClick={() => setPageColor('dark')}
              className={`p-1 rounded transition cursor-pointer flex items-center gap-1 ${
                pageColor === 'dark' ? 'bg-brand-primary text-white font-semibold' : 'text-surface-text/70 hover:bg-surface-hover hover:text-surface-text'
              }`}
              title="Page Color: Inverse (Dark)"
            >
              <Moon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">Dark</span>
            </button>
          </div>

          <div className="h-4 w-[1px] bg-titlebar-border" />

          {/* Column Layout */}
          <div className="flex items-center gap-1 bg-surface-primary border border-surface-border px-1.5 py-0.5 rounded">
            <button
              onClick={() => setColumnLayout('single')}
              className={`px-2 py-0.5 rounded text-[11px] flex items-center gap-1 transition cursor-pointer ${
                columnLayout === 'single' ? 'bg-brand-primary text-white font-semibold' : 'text-surface-text/70 hover:bg-surface-hover hover:text-surface-text'
              }`}
              title="Paper Layout (Single Page)"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Paper</span>
            </button>
            <button
              onClick={() => setColumnLayout('two-column')}
              className={`px-2 py-0.5 rounded text-[11px] flex items-center gap-1 transition cursor-pointer ${
                columnLayout === 'two-column' ? 'bg-brand-primary text-white font-semibold' : 'text-surface-text/70 hover:bg-surface-hover hover:text-surface-text'
              }`}
              title="Book Spread (Facing Pages)"
            >
              <Columns className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">2 Columns</span>
            </button>
          </div>

          <div className="h-4 w-[1px] bg-titlebar-border hidden md:block" />

          {/* Font Size Adjusters */}
          <div className="hidden md:flex items-center gap-1 bg-surface-primary border border-surface-border px-1.5 py-0.5 rounded">
            <button
              onClick={() => setFontSizePx((f) => Math.max(12, f - 1))}
              className="p-1 hover:bg-surface-hover text-surface-text/70 hover:text-surface-text rounded transition cursor-pointer"
              title="Decrease Font Size (Ctrl + -)"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono px-1 text-surface-text">{fontSizePx}px</span>
            <button
              onClick={() => setFontSizePx((f) => Math.min(26, f + 1))}
              className="p-1 hover:bg-surface-hover text-surface-text/70 hover:text-surface-text rounded transition cursor-pointer"
              title="Increase Font Size (Ctrl + +)"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Tools: Fullscreen & Exit */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleFullscreen}
            className="p-1.5 hover:bg-surface-hover text-surface-text/70 hover:text-surface-text rounded transition cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onExitReadMode}
            className="flex items-center gap-1.5 px-3 py-1 bg-brand-primary hover:bg-brand-hover text-white rounded text-xs font-medium cursor-pointer transition shadow-2xs"
            title="Exit to Print Layout (Esc)"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Exit (Esc)</span>
          </button>
        </div>
      </div>

      {/* 2. Floating Carousel Page-Turning Chevron Buttons */}
      <button
        onClick={handlePrevPage}
        disabled={!canGoPrev}
        className={`fixed left-4 top-1/2 -translate-y-1/2 z-40 p-3.5 bg-black/55 hover:bg-black/80 text-white rounded-full backdrop-blur-md shadow-2xl transition duration-150 no-print ${
          canGoPrev
            ? 'cursor-pointer hover:scale-110 active:scale-95 opacity-100'
            : 'opacity-20 cursor-not-allowed pointer-events-none'
        }`}
        title="Previous Page (Arrow Left / Page Up)"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button
        onClick={handleNextPage}
        disabled={!canGoNext}
        className={`fixed right-4 top-1/2 -translate-y-1/2 z-40 p-3.5 bg-black/55 hover:bg-black/80 text-white rounded-full backdrop-blur-md shadow-2xl transition duration-150 no-print ${
          canGoNext
            ? 'cursor-pointer hover:scale-110 active:scale-95 opacity-100'
            : 'opacity-20 cursor-not-allowed pointer-events-none'
        }`}
        title="Next Page (Arrow Right / Page Down)"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* 3. Reading Stage */}
      <div className="flex-1 overflow-hidden p-4 md:p-8 flex items-center justify-center">
        {columnLayout === 'two-column' ? (
          /* Book Spread: Two facing pages side-by-side */
          <div className="w-full max-w-6xl h-full flex items-stretch justify-center gap-6 md:gap-8">
            {/* Left Page */}
            <div
              ref={leftSheetRef}
              className={`flex-1 p-6 md:p-12 shadow-2xl rounded-sm border overflow-y-auto max-h-full transition-colors duration-200 ${sheetBg}`}
            >
              <div
                className="read-mode-content doc-html-content select-text leading-relaxed font-sans md:font-serif"
                style={{ fontSize: `${fontSizePx}px` }}
                dangerouslySetInnerHTML={{ __html: activeLeftPageHtml }}
              />
            </div>

            {/* Right Page */}
            {hasRightPage ? (
              <div
                ref={rightSheetRef}
                className={`flex-1 p-6 md:p-12 shadow-2xl rounded-sm border overflow-y-auto max-h-full transition-colors duration-200 ${sheetBg}`}
              >
                <div
                  className="read-mode-content doc-html-content select-text leading-relaxed font-sans md:font-serif"
                  style={{ fontSize: `${fontSizePx}px` }}
                  dangerouslySetInnerHTML={{ __html: activeRightPageHtml }}
                />
              </div>
            ) : (
              <div
                className={`flex-1 p-6 md:p-12 shadow-2xl rounded-sm border opacity-20 hidden md:flex items-center justify-center italic text-sm ${sheetBg}`}
              >
                End of Document
              </div>
            )}
          </div>
        ) : (
          /* Single Page Paper Layout (Centered) */
          <div className="w-full max-w-4xl h-full flex items-stretch justify-center">
            <div
              ref={leftSheetRef}
              className={`w-full p-8 md:p-16 shadow-2xl rounded-sm border overflow-y-auto max-h-full transition-colors duration-200 ${sheetBg}`}
            >
              <div
                className="read-mode-content doc-html-content select-text leading-relaxed font-sans md:font-serif"
                style={{ fontSize: `${fontSizePx}px` }}
                dangerouslySetInnerHTML={{ __html: activeLeftPageHtml }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Bottom Floating Carousel Progress Pill */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 bg-black/75 backdrop-blur-md text-white px-5 py-2 rounded-full shadow-2xl border border-white/20 text-xs font-mono no-print">
        <button
          onClick={handlePrevPage}
          disabled={!canGoPrev}
          className={`p-1 rounded-full transition ${
            canGoPrev ? 'hover:bg-white/20 text-white cursor-pointer' : 'text-white/30 cursor-not-allowed'
          }`}
          title="Previous Page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="select-none font-semibold px-2">
          Page {currentPage}
          {columnLayout === 'two-column' && currentPage < totalPages ? `-${currentPage + 1}` : ''} of {totalPages}
        </span>

        <button
          onClick={handleNextPage}
          disabled={!canGoNext}
          className={`p-1 rounded-full transition ${
            canGoNext ? 'hover:bg-white/20 text-white cursor-pointer' : 'text-white/30 cursor-not-allowed'
          }`}
          title="Next Page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

ReadModeView.displayName = 'ReadModeView';
