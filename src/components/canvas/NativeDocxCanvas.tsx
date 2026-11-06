import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { useDocumentStore } from '../../store/documentStore';
import {
  TauriDocxService,
  PageDisplayList,
  CaretRect,
  ActiveFormattingDto,
  TextItem,
} from '../../services/tauriDocxService';
import { DocumentCanvasHandle, SpellPopoverState, drawPageBorderOnCanvas } from './canvasUtils';
import { SmartArtItem } from '../../types/document';
import { ImageOverlay } from './overlays/ImageOverlay';
import { SmartArtOverlay } from './overlays/SmartArtOverlay';
import { SpellingPopover } from './SpellingPopover';
import { useSpellCheck } from '../../hooks/useSpellCheck';

interface WordBoundingBox {
  word: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export const NativeDocxCanvas = forwardRef<DocumentCanvasHandle>((_, ref) => {
  const {
    metadata,
    isDarkCanvas,
    setActiveFormatting,
    setCurrentPage,
    setTotalPages,
    isSpellCheckEnabled,
    setSpellErrorCount,
    replaceDocumentWord,
    content,
    setContent,
    isPreviewResultsActive,
    isMergeFieldHighlighted,
    recipients,
    currentRecipientIndex,
  } = useDocumentStore();

  const [pages, setPages] = useState<PageDisplayList[]>([]);
  const [caret, setCaret] = useState<CaretRect>({
    page_index: 0,
    x: 96,
    y: 120,
    height: 20,
    visible: true,
  });
  const [isCaretVisible, setIsCaretVisible] = useState(true);

  // Overlays
  const [imageOverlay, setImageOverlay] = useState<any>(null);
  const [smartArtOverlay, setSmartArtOverlay] = useState<any>(null);
  const [spellPopover, setSpellPopover] = useState<SpellPopoverState>({
    isOpen: false,
    word: '',
    suggestions: [],
    x: 0,
    y: 0,
  });

  // Spell Checker Integration
  const {
    checkWord,
    getSuggestions,
    addToDictionary,
    ignoreOnce,
    ignoreAll,
    errorCount,
  } = useSpellCheck(content, { enabled: isSpellCheckEnabled });

  // Update Status Bar spell error count
  useEffect(() => {
    setSpellErrorCount(errorCount);
  }, [errorCount, setSpellErrorCount]);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const spellPopoverRef = useRef<HTMLDivElement>(null);
  const misspelledBoxesRef = useRef<Map<number, WordBoundingBox[]>>(new Map());

  const zoomFactor = (metadata.zoom || 100) / 100;

  // Sync formatting to Zustand store
  const syncFormatting = useCallback((fmt: ActiveFormattingDto) => {
    setActiveFormatting({
      fontName: fmt.font_name,
      fontSize: fmt.font_size,
      bold: fmt.bold,
      italic: fmt.italic,
      underline: fmt.underline,
      strikethrough: fmt.strikethrough,
      subscript: fmt.subscript,
      superscript: fmt.superscript,
      color: fmt.color,
      highlight: fmt.highlight,
      align: (fmt.align as any) || 'left',
      isBulletList: fmt.is_bullet_list,
      isOrderedList: fmt.is_ordered_list,
      lineSpacing: fmt.line_spacing,
      heading: fmt.heading,
    });
  }, [setActiveFormatting]);

  // Synchronize document text for word count and proofing
  const syncContentFromPages = useCallback((pageList: PageDisplayList[]) => {
    const textBlocks: string[] = [];
    for (const page of pageList) {
      const pageTexts = page.items
        .filter((it): it is ({ type: 'Text' } & TextItem) => it.type === 'Text')
        .map((t) => t.text);
      if (pageTexts.length > 0) {
        textBlocks.push(pageTexts.join(' '));
      }
    }
    const newContent = textBlocks.join('\n\n');
    if (newContent) {
      setContent(newContent, false);
    }
  }, [setContent]);

  // Initial Load & layout refresh
  const refreshPages = useCallback(async () => {
    try {
      const pageList = await TauriDocxService.getPages();
      setPages(pageList);
      setTotalPages(pageList.length);
      syncContentFromPages(pageList);

      const activeCaret = await TauriDocxService.getCaret();
      setCaret(activeCaret);
      setCurrentPage(activeCaret.page_index + 1);

      const fmt = await TauriDocxService.getFormatting();
      syncFormatting(fmt);
    } catch (err) {
      console.warn('Native DOCX engine fetch:', err);
    }
  }, [setCurrentPage, setTotalPages, syncFormatting, syncContentFromPages]);

  useEffect(() => {
    refreshPages();
  }, [refreshPages]);

  // Caret blink interval
  const syncTableState = useCallback(() => {
    const inTable = TauriDocxService.getEngine().isCaretInTable();
    const store = useDocumentStore.getState();
    if (store.isTableActive !== inTable) {
      store.setIsTableActive(inTable);
      if (inTable) {
        store.setActiveTab('table_design');
      } else if (store.activeTab === 'table_design') {
        store.setActiveTab('home');
      }
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setIsCaretVisible((prev) => !prev);
    }, 530);
    return () => clearInterval(timer);
  }, []);

  // Helper: Draw classic Office red wavy squiggle under misspelled words
  const drawWavySquiggle = (
    ctx: CanvasRenderingContext2D,
    startX: number,
    startY: number,
    width: number,
    color: string = '#DC2626'
  ) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const step = 2.5;
    let cx = startX;
    let up = true;
    ctx.moveTo(cx, startY);
    while (cx < startX + width) {
      cx += step;
      ctx.lineTo(Math.min(cx, startX + width), up ? startY - 1.5 : startY + 1.5);
      up = !up;
    }
    ctx.stroke();
    ctx.restore();
  };

  // High-DPI Canvas Rendering
  const renderPageCanvas = useCallback(
    (page: PageDisplayList, canvas: HTMLCanvasElement) => {
      const dpr = window.devicePixelRatio || 1;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = page.width_px;
      const h = page.height_px;

      // Set physical buffer size
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      // Set CSS display size
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Clear & Background
      ctx.fillStyle = page.bg_color || '#FFFFFF';
      ctx.fillRect(0, 0, w, h);

      // Watermark
      if (page.watermark) {
        ctx.save();
        ctx.translate(page.watermark.x, page.watermark.y);
        ctx.rotate(page.watermark.angle_rad);
        ctx.font = `bold ${page.watermark.font_size_px}px "${page.watermark.font}", Calibri, sans-serif`;
        ctx.fillStyle = page.watermark.color;
        ctx.globalAlpha = page.watermark.opacity;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(page.watermark.text, 0, 0);
        ctx.restore();
      }

      // Page Border with Edge Controls, Art Borders, 3-D and Styles
      if (page.page_border) {
        drawPageBorderOnCanvas(ctx, page.page_border, isDarkCanvas);
      }

      // Header Text
      if (page.header_text) {
        ctx.save();
        ctx.font = '11px Calibri, sans-serif';
        ctx.fillStyle = '#64748B';
        ctx.fillText(page.header_text, 96, 48);
        ctx.restore();
      }

      // Footer Text & Page Number
      if (page.footer_text || page.page_number_text) {
        ctx.save();
        ctx.font = '11px Calibri, sans-serif';
        ctx.fillStyle = '#64748B';
        if (page.footer_text) {
          ctx.fillText(page.footer_text, 96, h - 36);
        }
        if (page.page_number_text) {
          ctx.textAlign = 'right';
          ctx.fillText(page.page_number_text, page.page_number_x || w - 96, page.page_number_y || h - 36);
        }
        ctx.restore();
      }

      const pageMisspelledBoxes: WordBoundingBox[] = [];

      // Items (Text, Rect, Line, Bullet, Image)
      for (const item of page.items) {
        if (item.type === 'Text') {
          ctx.save();
          const boldStr = item.bold ? 'bold ' : '';
          const italicStr = item.italic ? 'italic ' : '';
          ctx.font = `${boldStr}${italicStr}${item.font_size_px}px "${item.font_family}", Calibri, sans-serif`;

          // Mail Merge text substitution if Preview Results is active
          let renderedText = item.text;
          const currentRec = recipients[currentRecipientIndex] || recipients[0];
          if (isPreviewResultsActive && currentRec && renderedText.includes('«')) {
            if (renderedText.includes('«AddressBlock»')) {
              const addr = `${currentRec.firstName || ''} ${currentRec.lastName || ''}, ${currentRec.address1 || ''}, ${currentRec.city || ''}`;
              renderedText = renderedText.replace(/«AddressBlock»/g, addr);
            }
            if (renderedText.includes('«GreetingLine»')) {
              const greet = `Dear ${currentRec.title ? currentRec.title + ' ' : ''}${currentRec.firstName || ''} ${currentRec.lastName || ''},`;
              renderedText = renderedText.replace(/«GreetingLine»/g, greet);
            }
            renderedText = renderedText.replace(/«([^»]+)»/g, (_, fieldName) => {
              const key = fieldName.toLowerCase().replace(/[^a-z0-9]/g, '');
              const matchedKey = Object.keys(currentRec).find(
                (k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === key
              );
              if (matchedKey && currentRec[matchedKey] !== undefined) {
                return String(currentRec[matchedKey]);
              }
              return `«${fieldName}»`;
            });
          }

          const renderedWidth = renderedText !== item.text ? ctx.measureText(renderedText).width : item.width_px;

          // Merge Field Highlight (Office Word standard shaded field highlight)
          if (isMergeFieldHighlighted && (item.text.includes('«') || (isPreviewResultsActive && renderedText !== item.text))) {
            ctx.fillStyle = 'rgba(199, 224, 244, 0.75)';
            ctx.fillRect(item.x - 2, item.y - item.font_size_px, renderedWidth + 4, item.font_size_px * 1.25);
          }

          if (item.highlight && item.highlight !== 'transparent') {
            ctx.fillStyle = item.highlight;
            ctx.fillRect(item.x, item.y - item.font_size_px, renderedWidth, item.font_size_px * 1.25);
          }

          ctx.fillStyle = item.color;
          ctx.fillText(renderedText, item.x, item.y);

          if (item.underline) {
            ctx.strokeStyle = item.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(item.x, item.y + 2);
            ctx.lineTo(item.x + renderedWidth, item.y + 2);
            ctx.stroke();
          }

          if (item.strikethrough) {
            ctx.strokeStyle = item.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            const strikeY = item.y - item.font_size_px * 0.35;
            ctx.moveTo(item.x, strikeY);
            ctx.lineTo(item.x + renderedWidth, strikeY);
            ctx.stroke();
          }

          // Real-time Spellcheck Analysis & Wavy Squiggle Rendering
          if (isSpellCheckEnabled && checkWord && renderedText && !renderedText.includes('«')) {
            const wordRegex = /\b([a-zA-Z]{2,})\b/g;
            let match: RegExpExecArray | null;

            while ((match = wordRegex.exec(renderedText)) !== null) {
              const matchedWord = match[1];
              if (!checkWord(matchedWord)) {
                const prefix = renderedText.substring(0, match.index);
                const prefixWidth = ctx.measureText(prefix).width;
                const wordWidth = ctx.measureText(matchedWord).width;
                const wordX = item.x + prefixWidth;
                const wordBaselineY = item.y;

                drawWavySquiggle(ctx, wordX, wordBaselineY + 2.5, wordWidth, '#DC2626');

                pageMisspelledBoxes.push({
                  word: matchedWord,
                  x: wordX,
                  y: wordBaselineY - item.font_size_px,
                  width: wordWidth,
                  height: item.font_size_px * 1.3,
                });
              }
            }
          }

          ctx.restore();
        } else if (item.type === 'Rect') {
          ctx.save();
          if (item.fill_color) {
            ctx.fillStyle = item.fill_color;
            ctx.fillRect(item.x, item.y, item.width, item.height);
          }
          if (item.stroke_color) {
            ctx.strokeStyle = item.stroke_color;
            ctx.lineWidth = item.stroke_width;
            ctx.strokeRect(item.x, item.y, item.width, item.height);
          }
          ctx.restore();
        } else if (item.type === 'Bullet') {
          ctx.save();
          ctx.font = `bold ${item.font_size_px}px sans-serif`;
          ctx.fillStyle = item.color;
          ctx.fillText(item.text, item.x, item.y);
          ctx.restore();
        }
      }

      misspelledBoxesRef.current.set(page.page_index, pageMisspelledBoxes);
      ctx.restore();
    },
    [
      checkWord,
      isSpellCheckEnabled,
      isPreviewResultsActive,
      isMergeFieldHighlighted,
      recipients,
      currentRecipientIndex,
    ]
  );

  // Redraw all canvases whenever pages or spelling updates
  useEffect(() => {
    pages.forEach((page, idx) => {
      const canvas = canvasRefs.current[idx];
      if (canvas) {
        renderPageCanvas(page, canvas);
      }
    });
  }, [pages, renderPageCanvas]);

  // Click to place caret or open spelling suggestions
  const handlePageClick = async (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / zoomFactor;
    const clickY = (e.clientY - rect.top) / zoomFactor;

    // Check if clicked directly on a misspelled word
    const pageBoxes = misspelledBoxesRef.current.get(pageIdx) || [];
    const clickedBox = pageBoxes.find(
      (b) => clickX >= b.x && clickX <= b.x + b.width && clickY >= b.y && clickY <= b.y + b.height
    );

    if (clickedBox && isSpellCheckEnabled) {
      const suggestions = getSuggestions(clickedBox.word);
      setSpellPopover({
        isOpen: true,
        word: clickedBox.word,
        suggestions: suggestions.slice(0, 5),
        x: e.clientX,
        y: e.clientY,
      });
    } else {
      setSpellPopover((p) => ({ ...p, isOpen: false }));
    }

    try {
      const newCaret = await TauriDocxService.hitTest(pageIdx, clickX, clickY);
      setCaret(newCaret);
      syncTableState();
      setPages([...TauriDocxService.getEngine().pages]);
      setCurrentPage(pageIdx + 1);
      setIsCaretVisible(true);

      const fmt = await TauriDocxService.getFormatting();
      syncFormatting(fmt);

      inputRef.current?.focus();
    } catch (err) {
      console.warn('Hit test failed:', err);
    }
  };

  // Right-click context menu on misspelled word
  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / zoomFactor;
    const clickY = (e.clientY - rect.top) / zoomFactor;

    const pageBoxes = misspelledBoxesRef.current.get(pageIdx) || [];
    const clickedBox = pageBoxes.find(
      (b) => clickX >= b.x && clickX <= b.x + b.width && clickY >= b.y && clickY <= b.y + b.height
    );

    if (clickedBox && isSpellCheckEnabled) {
      e.preventDefault();
      const suggestions = getSuggestions(clickedBox.word);
      setSpellPopover({
        isOpen: true,
        word: clickedBox.word,
        suggestions: suggestions.slice(0, 5),
        x: e.clientX,
        y: e.clientY,
      });
    }
  };

  // Keyboard Input Handler (Typing, Backspace, Enter, Arrows, Shortcuts)
  const handleKeyDown = async (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Shortcuts: Ctrl+B, Ctrl+I, Ctrl+U, Ctrl+Z, Ctrl+Y, Ctrl+C, Ctrl+V, Ctrl+X
    if (e.ctrlKey || e.metaKey) {
      const key = e.key.toLowerCase();
      if (key === 'z') {
        e.preventDefault();
        const res = await (e.shiftKey ? TauriDocxService.redo() : TauriDocxService.undo());
        setCaret(res.caret);
        syncTableState();
        setPages(res.pages);
        syncContentFromPages(res.pages);
        const fmt = await TauriDocxService.getFormatting();
        syncFormatting(fmt);
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        return;
      }
      if (key === 'y') {
        e.preventDefault();
        const res = await TauriDocxService.redo();
        setCaret(res.caret);
        syncTableState();
        setPages(res.pages);
        syncContentFromPages(res.pages);
        const fmt = await TauriDocxService.getFormatting();
        syncFormatting(fmt);
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        return;
      }
      if (key === 'b') {
        e.preventDefault();
        const res = await TauriDocxService.applyFormat('bold');
        setPages(res.pages);
        syncFormatting(res.formatting);
        return;
      }
      if (key === 'i') {
        e.preventDefault();
        const res = await TauriDocxService.applyFormat('italic');
        setPages(res.pages);
        syncFormatting(res.formatting);
        return;
      }
      if (key === 'u') {
        e.preventDefault();
        const res = await TauriDocxService.applyFormat('underline');
        setPages(res.pages);
        syncFormatting(res.formatting);
        return;
      }
      if (key === 'c') {
        return; // default copy
      }
      if (key === 'v') {
        e.preventDefault();
        try {
          const clipText = await navigator.clipboard.readText();
          if (clipText) {
            const res = await TauriDocxService.insertText(clipText);
            setCaret(res.caret);
            setPages(res.pages);
            syncContentFromPages(res.pages);
          }
        } catch {}
        return;
      }
    }

    // Arrow Key Navigation
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const res = TauriDocxService.moveCaret('left');
      setCaret(res);
      syncTableState();
      setPages([...TauriDocxService.getEngine().pages]);
      setIsCaretVisible(true);
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const res = TauriDocxService.moveCaret('right');
      setCaret(res);
      syncTableState();
      setPages([...TauriDocxService.getEngine().pages]);
      setIsCaretVisible(true);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const res = TauriDocxService.moveCaret('up');
      setCaret(res);
      syncTableState();
      setPages([...TauriDocxService.getEngine().pages]);
      setIsCaretVisible(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const res = TauriDocxService.moveCaret('down');
      setCaret(res);
      syncTableState();
      setPages([...TauriDocxService.getEngine().pages]);
      setIsCaretVisible(true);
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      if (TauriDocxService.getEngine().isCaretInTable()) {
        const res = TauriDocxService.deselectTable();
        setCaret(res);
        syncTableState();
        setPages([...TauriDocxService.getEngine().pages]);
        setIsCaretVisible(true);
        return;
      }
    }

    if (e.key === 'Home') {
      e.preventDefault();
      const res = TauriDocxService.moveCaret('home');
      setCaret(res);
      syncTableState();
      setIsCaretVisible(true);
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      const res = TauriDocxService.moveCaret('end');
      setCaret(res);
      syncTableState();
      setIsCaretVisible(true);
      return;
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      const res = await TauriDocxService.backspace();
      setCaret(res.caret);
      setPages(res.pages);
      syncContentFromPages(res.pages);
      setIsCaretVisible(true);
    } else if (e.key === 'Delete') {
      e.preventDefault();
      const res = await TauriDocxService.deleteForward();
      setCaret(res.caret);
      setPages(res.pages);
      syncContentFromPages(res.pages);
      setIsCaretVisible(true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const res = await TauriDocxService.enter();
      setCaret(res.caret);
      setPages(res.pages);
      syncContentFromPages(res.pages);
      setIsCaretVisible(true);
    }
  };

  const handleInput = async (e: React.FormEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    const val = target.value;
    if (val) {
      target.value = '';
      const res = await TauriDocxService.insertText(val);
      setCaret(res.caret);
      setPages(res.pages);
      syncContentFromPages(res.pages);
      setIsCaretVisible(true);
    }
  };

  // Complete DocumentCanvasHandle Implementation
  useImperativeHandle(ref, () => ({
    executeCommand: async (command: string, value?: string) => {
      try {
        if (command === 'insertText' && value) {
          const res = await TauriDocxService.insertText(value);
          setCaret(res.caret);
          setPages(res.pages);
          syncContentFromPages(res.pages);
          setIsCaretVisible(true);
          return;
        }
        const res = await TauriDocxService.applyFormat(command, value || '');
        setPages(res.pages);
        syncFormatting(res.formatting);
      } catch (err) {
        console.warn(`executeCommand (${command}):`, err);
      }
    },

    insertHtml: async (html: string) => {
      try {
        const updatedPages = await TauriDocxService.insertHtml(html);
        setPages(updatedPages);
        syncContentFromPages(updatedPages);
      } catch (err) {
        console.warn('insertHtml:', err);
      }
    },

    insertTable: async (rows: number, cols: number) => {
      try {
        const updatedPages = await TauriDocxService.insertTable(rows, cols);
        setPages(updatedPages);
        syncContentFromPages(updatedPages);
      } catch (err) {
        console.warn('insertTable:', err);
      }
    },

    formatTable: async (_stylePreset: string) => {},
    updateTableStyleOptions: async () => {},
    setTableThemeColor: async () => {},
    insertTableRow: async () => {},
    insertTableColumn: async () => {},
    deleteTableRow: async () => {},
    deleteTableColumn: async () => {},
    deleteTable: async () => {},
    setTableCellShading: async () => {},
    setTableCellAlignment: async () => {},
    setTableBorders: async () => {},

    insertImage: async (src: string, width?: number, height?: number) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        setImageOverlay({
          pageIndex: caret.page_index,
          top: caret.y,
          left: caret.x,
          width: Math.min(400, img.width || 300),
          height: Math.min(300, img.height || 225),
          src,
        });
        useDocumentStore.getState().setIsPictureActive(true);
        useDocumentStore.getState().setActiveTab('picture_format');
      };
    },

    getSelectedText: () => '',
    changeCase: async (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => {
      const res = await TauriDocxService.applyFormat('changeCase', type);
      setPages(res.pages);
    },
    clearFormatting: async () => {
      const res = await TauriDocxService.applyFormat('clearFormatting');
      setPages(res.pages);
      syncFormatting(res.formatting);
    },
    sortParagraphs: async () => {},
    applyStyle: async (styleName: string) => {
      const res = await TauriDocxService.applyFormat('heading', styleName);
      setPages(res.pages);
      syncFormatting(res.formatting);
    },
    setUnderlineStyle: async (_style: string, color?: string) => {
      if (color) {
        await TauriDocxService.applyFormat('foreColor', color);
      }
      const res = await TauriDocxService.applyFormat('underline');
      setPages(res.pages);
    },
    setParagraphShading: async (color: string) => {
      const res = await TauriDocxService.applyFormat('hiliteColor', color);
      setPages(res.pages);
    },
    setParagraphBorder: async () => {},
    setTextEffect: async () => {},
    copyFormatting: () => {},
    selectCurrentBlock: () => {},

    cut: () => {
      navigator.clipboard.writeText(content).catch(() => {});
    },
    copy: () => {
      navigator.clipboard.writeText(content).catch(() => {});
    },
    paste: async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          const res = await TauriDocxService.insertText(text);
          setCaret(res.caret);
          setPages(res.pages);
          syncContentFromPages(res.pages);
        }
      } catch {}
    },

    previewFont: (fontFamily: string) => {
      TauriDocxService.applyFormat('fontName', fontFamily).then((res) => {
        setPages(res.pages);
      });
    },
    previewFontSize: (fontSize: string) => {
      TauriDocxService.applyFormat('fontSize', fontSize).then((res) => {
        setPages(res.pages);
      });
    },
    previewStyle: (styleName: string) => {
      TauriDocxService.applyFormat('heading', styleName).then((res) => {
        setPages(res.pages);
      });
    },
    previewWordArt: () => {},
    revertPreview: () => {
      refreshPages();
    },

    insertBlankPage: async () => {
      const updated = await TauriDocxService.insertBlankPage();
      setPages(updated);
      syncContentFromPages(updated);
    },
    insertPageBreak: async (style?: 'dotted' | 'solid') => {
      const updated = await TauriDocxService.insertPageBreak(style || 'dotted');
      setPages(updated);
      syncContentFromPages(updated);
    },
    insertColumnBreak: async () => {},
    insertTextBox: async () => {},
    insertWordArt: async () => {},

    setParagraphIndent: async (type: 'left' | 'right', val: number) => {
      if (type === 'left') {
        const cmd = val > 0 ? 'indent' : 'outdent';
        const res = await TauriDocxService.applyFormat(cmd);
        setPages(res.pages);
      }
    },
    setParagraphSpacing: async () => {},
    rotateElement: () => {},
    alignElement: () => {},
    wrapTextElement: () => {},
    positionElement: () => {},
    bringForwardElement: () => {},
    sendBackwardElement: () => {},
    groupElements: () => {},

    // SmartArt, Chart & Icons
    insertSmartArt: (_layout?: string, _theme?: string) => {
      setSmartArtOverlay({
        pageIndex: caret.page_index,
        top: caret.y,
        left: 96,
        width: 500,
        height: 250,
      });
      useDocumentStore.getState().setIsSmartArtActive(true);
      useDocumentStore.getState().setActiveTab('smartart_design');
    },
    insertChart: (_type?: string) => {
      useDocumentStore.getState().setIsChartActive(true);
      useDocumentStore.getState().setActiveTab('chart_design');
    },
    insertIcon: (_svgHtml: string) => {},
    updateActiveSmartArt: (_layout?: string, _theme?: string) => {},
    updateSmartArtItems: (_items: SmartArtItem[]) => {},
    updateActiveChart: () => {},
    addSmartArtShape: () => {},
    promoteSmartArtItem: () => {},
    demoteSmartArtItem: () => {},
    resetSmartArt: () => {},

    // Picture Format
    applyPictureStyle: () => {},
    applyPictureBorder: () => {},
    applyPictureEffect: () => {},
    applyPictureCorrection: () => {},
    applyPictureColor: () => {},
    applyPictureArtisticEffect: () => {},
    resetPicture: () => {},
    changePicture: () => {},
    setPictureAltText: () => {},
    setPictureDimensions: () => {},
    applyPictureCrop: () => {},
  }));

  // Watch for Page Setup metadata changes (Margins, PageSize, Columns)
  useEffect(() => {
    const topTwips = Math.round((metadata.margins?.top ?? 1) * 1440);
    const bottomTwips = Math.round((metadata.margins?.bottom ?? 1) * 1440);
    const leftTwips = Math.round((metadata.margins?.left ?? 1) * 1440);
    const rightTwips = Math.round((metadata.margins?.right ?? 1) * 1440);

    TauriDocxService.setPageSetup(
      metadata.pageSize || 'a4',
      metadata.orientation || 'portrait',
      topTwips,
      bottomTwips,
      leftTwips,
      rightTwips,
      metadata.columns || 1
    ).then((updated) => {
      setPages(updated);
      syncContentFromPages(updated);
    });
  }, [metadata.pageSize, metadata.orientation, metadata.margins, metadata.columns, syncContentFromPages]);

  // Watch for Watermark changes
  useEffect(() => {
    if (metadata.watermark) {
      TauriDocxService.setWatermark({
        enabled: metadata.watermark.enabled,
        text: metadata.watermark.text || '',
        font: metadata.watermark.font || 'Calibri',
        fontSize: metadata.watermark.fontSize || 72,
        color: metadata.watermark.color || '#CBD5E1',
        layout: metadata.watermark.layout || 'diagonal',
        opacity: metadata.watermark.opacity ?? 0.15,
      }).then((updated) => setPages(updated));
    }
  }, [metadata.watermark]);

  // Synchronize with external Undo/Redo actions
  useEffect(() => {
    const handleUndoRedo = async () => {
      const pageList = await TauriDocxService.getPages();
      setPages([...pageList]);
      syncContentFromPages(pageList);
      const activeCaret = await TauriDocxService.getCaret();
      setCaret(activeCaret);
      syncTableState();
      const fmt = await TauriDocxService.getFormatting();
      syncFormatting(fmt);
    };
    window.addEventListener('native-docx-undo-redo', handleUndoRedo);
    return () => window.removeEventListener('native-docx-undo-redo', handleUndoRedo);
  }, [syncContentFromPages, syncFormatting, syncTableState]);

  // Watch for Page Border changes
  useEffect(() => {
    if (metadata.pageBorder) {
      TauriDocxService.setPageBorder({
        ...metadata.pageBorder,
      }).then((updated) => setPages(updated));
    }
  }, [metadata.pageBorder]);

  // Watch for Theme and Document Formatting changes
  useEffect(() => {
    if (metadata.theme) {
      TauriDocxService.setTheme(metadata.theme).then((updated) => setPages([...updated]));
    }
  }, [metadata.theme]);

  useEffect(() => {
    if (metadata.styleSet) {
      TauriDocxService.setStyleSet(metadata.styleSet).then((updated) => setPages([...updated]));
    }
  }, [metadata.styleSet]);

  useEffect(() => {
    if (metadata.colorPalette) {
      TauriDocxService.setColorPalette(metadata.colorPalette).then((updated) => setPages([...updated]));
    }
  }, [metadata.colorPalette]);

  useEffect(() => {
    if (metadata.fontPairing) {
      TauriDocxService.setFontPairing(metadata.fontPairing).then((updated) => setPages([...updated]));
    }
  }, [metadata.fontPairing]);

  useEffect(() => {
    if (metadata.paragraphSpacing) {
      TauriDocxService.setDocParagraphSpacing(metadata.paragraphSpacing).then((updated) => setPages([...updated]));
    }
  }, [metadata.paragraphSpacing]);

  useEffect(() => {
    if (metadata.pageColor) {
      TauriDocxService.setPageColor(metadata.pageColor).then((updated) => setPages([...updated]));
    }
  }, [metadata.pageColor]);

  return (
    <div
      ref={containerRef}
      className={`flex-1 overflow-auto relative flex flex-col items-center py-8 select-none transition-colors duration-200 ${
        isDarkCanvas ? 'bg-[#1E1E1E]' : 'bg-[#EBF0F5]'
      }`}
      style={{
        minHeight: '100%',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (TauriDocxService.getEngine().isCaretInTable()) {
            const res = TauriDocxService.deselectTable();
            setCaret(res);
            syncTableState();
            setPages([...TauriDocxService.getEngine().pages]);
            setIsCaretVisible(true);
          }
        }
        inputRef.current?.focus();
      }}
    >
      {/* Hidden Textarea Input Bridge */}
      <textarea
        ref={inputRef}
        className="opacity-0 fixed -top-96 left-0 w-1 h-1 pointer-events-none z-0"
        autoFocus
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
      />

      {/* Virtualized Page Sheets */}
      <div
        className="flex flex-col items-center gap-8"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            if (TauriDocxService.getEngine().isCaretInTable()) {
              const res = TauriDocxService.deselectTable();
              setCaret(res);
              syncTableState();
              setPages([...TauriDocxService.getEngine().pages]);
              setIsCaretVisible(true);
            }
          }
        }}
        style={{
          transform: `scale(${zoomFactor})`,
          transformOrigin: 'top center',
          transition: 'transform 0.1s ease-out',
        }}
      >
        {pages.map((page, idx) => (
          <div
            key={page.page_index}
            className="relative shadow-[0_4px_20px_rgba(0,0,0,0.15)] bg-white cursor-text transition-shadow duration-150"
            style={{
              width: `${page.width_px}px`,
              height: `${page.height_px}px`,
            }}
            onClick={(e) => handlePageClick(e, page.page_index)}
            onContextMenu={(e) => handleContextMenu(e, page.page_index)}
          >
            {/* Native Hardware-Accelerated 2D Canvas */}
            <canvas
              ref={(el) => {
                canvasRefs.current[idx] = el;
              }}
              className="absolute inset-0 block pointer-events-none"
            />

            {/* Blinking Native Caret */}
            {caret.page_index === page.page_index && isCaretVisible && (
              <div
                className="absolute bg-[#185ABD] pointer-events-none z-10"
                style={{
                  left: `${caret.x}px`,
                  top: `${caret.y}px`,
                  width: '2px',
                  height: `${caret.height}px`,
                }}
              />
            )}

            {/* SmartArt Interactive Overlay */}
            {smartArtOverlay && smartArtOverlay.pageIndex === idx && (
              <SmartArtOverlay
                overlay={smartArtOverlay}
                onResizeStart={() => {}}
                onToggleTextPane={() => useDocumentStore.getState().setSmartArtTextPaneOpen(true)}
                onOpenLayoutsGallery={() => useDocumentStore.getState().setSmartArtGalleryOpen(true)}
                onDelete={() => setSmartArtOverlay(null)}
              />
            )}

            {/* Image Format Interactive Overlay */}
            {imageOverlay && imageOverlay.pageIndex === idx && (
              <ImageOverlay
                overlay={imageOverlay}
                onResizeStart={() => {}}
                onDragStart={() => {}}
                onOpenCrop={() => useDocumentStore.getState().setCropDialogOpen(true)}
                onOpenPictureFormat={() => useDocumentStore.getState().setActiveTab('picture_format')}
                onDelete={() => setImageOverlay(null)}
              />
            )}
          </div>
        ))}
      </div>

      {/* Fixed Word-style Proofing & Dictionary Panel */}
      <SpellingPopover
        spellPopover={spellPopover}
        spellPopoverRef={spellPopoverRef}
        onClose={() => setSpellPopover((p) => ({ ...p, isOpen: false }))}
        onReplaceWord={(word, replacement, all) => {
          replaceDocumentWord(word, replacement, all);
          setSpellPopover((p) => ({ ...p, isOpen: false }));
        }}
        onIgnoreOnce={(word) => {
          ignoreOnce(word);
          setSpellPopover((p) => ({ ...p, isOpen: false }));
        }}
        onIgnoreAll={(word) => {
          ignoreAll(word);
          setSpellPopover((p) => ({ ...p, isOpen: false }));
        }}
        onAddToDictionary={(word) => {
          addToDictionary(word);
          setSpellPopover((p) => ({ ...p, isOpen: false }));
        }}
        onOpenSpellingDialog={() => {
          setSpellPopover((p) => ({ ...p, isOpen: false }));
          useDocumentStore.getState().setSpellingDialogOpen(true);
        }}
      />
    </div>
  );
});

NativeDocxCanvas.displayName = 'NativeDocxCanvas';
