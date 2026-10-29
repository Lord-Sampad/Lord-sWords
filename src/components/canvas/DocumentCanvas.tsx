import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { useDocumentStore } from '../../store/documentStore';
import { useSpellCheck } from '../../hooks/useSpellCheck';
import {
  TauriDocxService,
  PageDisplayList,
  CaretRect,
  ActiveFormattingDto,
  TextItem,
} from '../../services/tauriDocxService';
import {
  DocumentCanvasHandle,
  SpellPopoverState,
  WORDART_STYLES,
  CANONICAL_PAGE_BREAK,
  PAGE_BREAK_REGEX,
  splitContentIntoPages,
  applyTableStylingToElement,
  hexToRgb,
  hexToRgba,
  drawPageBorderOnCanvas,
} from './canvasUtils';
import { SmartArtItem } from '../../types/document';
import { ImageOverlay } from './overlays/ImageOverlay';
import { SmartArtOverlay } from './overlays/SmartArtOverlay';
import { SpellingPopover } from './SpellingPopover';
import { WebLayoutToolbar } from './WebLayoutToolbar';
import { BookOpen } from 'lucide-react';

export type { DocumentCanvasHandle } from './canvasUtils';
export {
  WORDART_STYLES,
  CANONICAL_PAGE_BREAK,
  PAGE_BREAK_REGEX,
  splitContentIntoPages,
  applyTableStylingToElement,
  hexToRgb,
  hexToRgba,
  drawPageBorderOnCanvas,
} from './canvasUtils';

interface WordBoundingBox {
  word: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DocumentCanvasProps {
  onSelectionChange?: (selectedText: string) => void;
}

export const DocumentCanvas = forwardRef<DocumentCanvasHandle, DocumentCanvasProps>(({ onSelectionChange }, ref) => {
  const notifySelectionChange = useCallback(() => {
    if (onSelectionChange) {
      onSelectionChange(TauriDocxService.getEngine().getSelectedText());
    }
  }, [onSelectionChange]);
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
    viewMode,
    webViewport,
    setWebViewport,
    isReadMode,
    setReadMode,
    isPreviewResultsActive,
    isMergeFieldHighlighted,
    recipients,
    currentRecipientIndex,
  } = useDocumentStore();

  const [pages, setPages] = useState<PageDisplayList[]>([]);
  const [caret, setCaret] = useState<CaretRect>({
    page_index: 0,
    x: 96,
    y: 96,
    height: 18,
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
  const copiedFormattingRef = useRef<any>(null);

  // Spell Checker Integration
  const {
    checkWord,
    getSuggestions,
    addToDictionary,
    ignoreOnce,
    ignoreAll,
    errorCount,
  } = useSpellCheck(content, { enabled: isSpellCheckEnabled });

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
  const syncFormatting = useCallback(
    (fmt: ActiveFormattingDto) => {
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
        textEffect: fmt.text_effect,
        style: fmt.style,
      });
    },
    [setActiveFormatting]
  );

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

  // Synchronize document text for word count and proofing
  const syncContentFromPages = useCallback(
    (pageList: PageDisplayList[]) => {
      const textBlocks: string[] = [];
      for (const page of pageList) {
        const pageTexts = page.items
          .filter((it): it is ({ type: 'Text' } & TextItem) => it.type === 'Text' && Boolean(it.text))
          .map((t) => t.text);
        if (pageTexts.length > 0) {
          textBlocks.push(pageTexts.join(' '));
        }
      }
      const newContent = textBlocks.join('\n\n');
      setContent(newContent, false);
    },
    [setContent]
  );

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
      console.warn('Native DOCX engine fetch failed:', err);
    }
  }, [setCurrentPage, setTotalPages, syncFormatting, syncContentFromPages]);

  useEffect(() => {
    refreshPages();
  }, [refreshPages]);

  // Caret blink interval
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
      const bgColor = isDarkCanvas ? '#2D2D2D' : page.bg_color || '#FFFFFF';
      ctx.fillStyle = bgColor;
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
        ctx.fillStyle = isDarkCanvas ? '#94A3B8' : '#64748B';
        ctx.fillText(page.header_text, 96, 48);
        ctx.restore();
      }

      // Footer Text & Page Number
      if (page.footer_text || page.page_number_text) {
        ctx.save();
        ctx.font = '11px Calibri, sans-serif';
        ctx.fillStyle = isDarkCanvas ? '#94A3B8' : '#64748B';
        if (page.footer_text) {
          ctx.textAlign = 'left';
          ctx.fillText(page.footer_text, 96, h - 36);
        }
        if (page.page_number_text) {
          const numPos = metadata.pageNumberPosition || 'right';
          ctx.textAlign = numPos === 'center' ? 'center' : numPos === 'left' ? 'left' : 'right';
          const defaultX = numPos === 'center' ? w / 2 : numPos === 'left' ? 96 : w - 96;
          ctx.fillText(page.page_number_text, page.page_number_x || defaultX, page.page_number_y || h - 36);
        }
        ctx.restore();
      }

      // Active Selection Rectangles
      const selectionRects = TauriDocxService.getEngine().getSelectionRects();
      for (const selRect of selectionRects) {
        if (selRect.page_index === page.page_index) {
          ctx.save();
          ctx.fillStyle = isDarkCanvas ? 'rgba(59, 130, 246, 0.45)' : 'rgba(186, 215, 248, 0.7)';
          ctx.fillRect(selRect.x, selRect.y, selRect.width, selRect.height);
          ctx.restore();
        }
      }

      const pageMisspelledBoxes: WordBoundingBox[] = [];

      // Items (Text, Rect, Line, Bullet, Image)
      for (const item of page.items) {
        if (item.type === 'Text') {
          if (!item.text) continue; // Skip empty placeholder glyphs
          ctx.save();
          const boldStr = item.bold ? 'bold ' : '';
          const italicStr = item.italic ? 'italic ' : '';
          const cleanFamily = (item.font_family || 'Calibri').replace(/\s*\([^)]*\)/g, '').trim() || 'Calibri';
          ctx.font = `${boldStr}${italicStr}${item.font_size_px}px "${cleanFamily}", Calibri, sans-serif`;
          ctx.textBaseline = 'alphabetic';

          // Mail Merge text substitution if Preview Results is active
          let renderedText = item.text;
          const currentRec = recipients[currentRecipientIndex] || recipients[0];
          if (isPreviewResultsActive && currentRec && renderedText.includes('Â«')) {
            if (renderedText.includes('Â«AddressBlockÂ»')) {
              const addr = `${currentRec.firstName || ''} ${currentRec.lastName || ''}, ${currentRec.address1 || ''}, ${currentRec.city || ''}`;
              renderedText = renderedText.replace(/Â«AddressBlockÂ»/g, addr);
            }
            if (renderedText.includes('Â«GreetingLineÂ»')) {
              const greet = `Dear ${currentRec.title ? currentRec.title + ' ' : ''}${currentRec.firstName || ''} ${currentRec.lastName || ''},`;
              renderedText = renderedText.replace(/Â«GreetingLineÂ»/g, greet);
            }
            renderedText = renderedText.replace(/Â«([^Â»]+)Â»/g, (_, fieldName) => {
              const key = fieldName.toLowerCase().replace(/[^a-z0-9]/g, '');
              const matchedKey = Object.keys(currentRec).find(
                (k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === key
              );
              if (matchedKey && currentRec[matchedKey] !== undefined) {
                return String(currentRec[matchedKey]);
              }
              return `Â«${fieldName}Â»`;
            });
          }

          const renderedWidth =
            renderedText !== item.text ? ctx.measureText(renderedText).width : item.width_px;

          // Merge Field Highlight
          if (
            isMergeFieldHighlighted &&
            (item.text.includes('Â«') || (isPreviewResultsActive && renderedText !== item.text))
          ) {
            ctx.fillStyle = 'rgba(199, 224, 244, 0.75)';
            ctx.fillRect(item.x - 2, item.y - item.font_size_px * 0.85, renderedWidth + 4, item.font_size_px * 1.15);
          }

          if (item.highlight && item.highlight !== 'transparent') {
            ctx.fillStyle = item.highlight;
            ctx.fillRect(item.x, item.y - item.font_size_px * 0.85, renderedWidth, item.font_size_px * 1.15);
          }

          const textColor = isDarkCanvas && item.color === '#000000' ? '#E2E8F0' : item.color;
          ctx.fillStyle = textColor;

          const textEffect = item.text_effect;
          if (textEffect === 'shadow') {
            ctx.save();
            ctx.shadowColor = isDarkCanvas ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.45)';
            ctx.shadowOffsetX = 2.5;
            ctx.shadowOffsetY = 2.5;
            ctx.shadowBlur = 3;
            ctx.fillText(renderedText, item.x, item.y);
            ctx.restore();
          } else if (textEffect === 'glow') {
            ctx.save();
            ctx.shadowColor = '#3B82F6';
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
            ctx.shadowBlur = 9;
            ctx.fillText(renderedText, item.x, item.y);
            ctx.restore();
          } else if (textEffect === 'outline') {
            ctx.save();
            ctx.strokeStyle = textColor;
            ctx.lineWidth = Math.max(1, item.font_size_px * 0.06);
            ctx.strokeText(renderedText, item.x, item.y);
            ctx.fillStyle = isDarkCanvas ? '#1E293B' : '#FFFFFF';
            ctx.fillText(renderedText, item.x, item.y);
            ctx.restore();
          } else if (textEffect === 'reflection') {
            ctx.fillText(renderedText, item.x, item.y);
            ctx.save();
            ctx.scale(1, -0.4);
            ctx.globalAlpha = 0.25;
            ctx.fillText(renderedText, item.x, -item.y - 2);
            ctx.restore();
          } else {
            ctx.fillText(renderedText, item.x, item.y);
          }

          if (item.underline) {
            ctx.strokeStyle = textColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(item.x, item.y + 2);
            ctx.lineTo(item.x + renderedWidth, item.y + 2);
            ctx.stroke();
          }

          if (item.strikethrough) {
            ctx.strokeStyle = textColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            const strikeY = item.y - item.font_size_px * 0.32;
            ctx.moveTo(item.x, strikeY);
            ctx.lineTo(item.x + renderedWidth, strikeY);
            ctx.stroke();
          }

          // Real-time Spellcheck Analysis & Wavy Squiggle Rendering
          if (isSpellCheckEnabled && checkWord && renderedText && !renderedText.includes('Â«')) {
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
        } else if (item.type === 'Line') {
          ctx.save();
          ctx.strokeStyle = item.stroke_color || (isDarkCanvas ? '#E2E8F0' : '#334155');
          ctx.lineWidth = item.stroke_width || 1;
          if (item.dashed) {
            ctx.setLineDash([6, 3]);
          } else {
            ctx.setLineDash([]);
          }
          ctx.beginPath();
          ctx.moveTo(item.x1, item.y1);
          ctx.lineTo(item.x2, item.y2);
          ctx.stroke();
          ctx.restore();
        } else if (item.type === 'Bullet') {
          ctx.save();
          ctx.font = `bold ${item.font_size_px}px sans-serif`;
          ctx.fillStyle = isDarkCanvas ? '#E2E8F0' : item.color;
          ctx.fillText(item.text, item.x, item.y);
          ctx.restore();
        } else if (item.type === 'Image') {
          ctx.save();
          const imgEl = new Image();
          imgEl.src = item.src;
          if (imgEl.complete && imgEl.naturalWidth > 0) {
            ctx.drawImage(imgEl, item.x, item.y, item.width, item.height);
          } else {
            imgEl.onload = () => {
              renderPageCanvas(page, canvas);
            };
          }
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
      isDarkCanvas,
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

  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const dragStartPosRef = useRef<any>(null);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    if (e.button !== 0) return;
    e.preventDefault();
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / zoomFactor;
    const clickY = (e.clientY - rect.top) / zoomFactor;

    const hit = TauriDocxService.getEngine().hitTest(pageIdx, clickX, clickY);

    if (e.detail === 2) {
      // Double-click: Select word at caret
      isDraggingRef.current = false;
      hasDraggedRef.current = true;
      TauriDocxService.getEngine().selectWordAtCaret();
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      setIsCaretVisible(true);
      notifySelectionChange();
      pages.forEach((page, idx) => {
        const canvas = canvasRefs.current[idx];
        if (canvas) renderPageCanvas(page, canvas);
      });
      return;
    }

    if (e.detail >= 3) {
      // Triple-click: Select entire paragraph / cell
      isDraggingRef.current = false;
      hasDraggedRef.current = true;
      TauriDocxService.getEngine().selectCurrentBlock();
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      setIsCaretVisible(true);
      notifySelectionChange();
      pages.forEach((page, idx) => {
        const canvas = canvasRefs.current[idx];
        if (canvas) renderPageCanvas(page, canvas);
      });
      return;
    }

    dragStartPosRef.current = { ...TauriDocxService.getEngine().caret };
    TauriDocxService.getEngine().clearSelection();

    setCaret(hit);
    syncTableState();
    const enginePages = TauriDocxService.getEngine().pages;
    setPages([...enginePages]);
    setCurrentPage(pageIdx + 1);
    setIsCaretVisible(true);
    notifySelectionChange();
    inputRef.current?.focus();

    requestAnimationFrame(() => {
      enginePages.forEach((page, idx) => {
        const canvas = canvasRefs.current[idx];
        if (canvas) renderPageCanvas(page, canvas);
      });
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    if (!isDraggingRef.current || !dragStartPosRef.current) return;
    hasDraggedRef.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / zoomFactor;
    const clickY = (e.clientY - rect.top) / zoomFactor;

    const hit = TauriDocxService.getEngine().hitTest(pageIdx, clickX, clickY);
    const currentPos = { ...TauriDocxService.getEngine().caret };

    TauriDocxService.getEngine().setSelection(dragStartPosRef.current, currentPos);
    setCaret(hit);
    syncTableState();

    pages.forEach((page, idx) => {
      const canvas = canvasRefs.current[idx];
      if (canvas) renderPageCanvas(page, canvas);
    });
  };

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current || !dragStartPosRef.current) return;
      hasDraggedRef.current = true;

      let targetPageIdx = caret.page_index;
      let clickX = 0;
      let clickY = 0;
      let foundPage = false;

      for (let i = 0; i < pages.length; i++) {
        const canvas = canvasRefs.current[i];
        if (!canvas) continue;
        const rect = canvas.getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom + 20) {
          targetPageIdx = i;
          clickX = (e.clientX - rect.left) / zoomFactor;
          clickY = (e.clientY - rect.top) / zoomFactor;
          foundPage = true;
          break;
        }
      }

      if (!foundPage && pages.length > 0) {
        const canvas = canvasRefs.current[targetPageIdx] || canvasRefs.current[0];
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          clickX = (e.clientX - rect.left) / zoomFactor;
          clickY = (e.clientY - rect.top) / zoomFactor;
        }
      }

      const hit = TauriDocxService.getEngine().hitTest(targetPageIdx, clickX, clickY);
      const currentPos = { ...TauriDocxService.getEngine().caret };

      TauriDocxService.getEngine().setSelection(dragStartPosRef.current, currentPos);
      setCaret(hit);

      pages.forEach((page, idx) => {
        const canvas = canvasRefs.current[idx];
        if (canvas) renderPageCanvas(page, canvas);
      });
    };

    const handleGlobalMouseUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        notifySelectionChange();
      }
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [pages, zoomFactor, caret.page_index, renderPageCanvas]);

  // Click to place caret or open spelling suggestions
  const handlePageClick = async (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      return;
    }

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
      TauriDocxService.getEngine().clearSelection();
      const newCaret = await TauriDocxService.hitTest(pageIdx, clickX, clickY);
      setCaret(newCaret);
      syncTableState();
      const enginePages = TauriDocxService.getEngine().pages;
      setPages([...enginePages]);
      setCurrentPage(pageIdx + 1);
      setIsCaretVisible(true);

      const fmt = await TauriDocxService.getFormatting();
      syncFormatting(fmt);

      inputRef.current?.focus();

      requestAnimationFrame(() => {
        enginePages.forEach((page, idx) => {
          const canvas = canvasRefs.current[idx];
          if (canvas) renderPageCanvas(page, canvas);
        });
      });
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
    if (e.ctrlKey || e.metaKey) {
      const key = e.key.toLowerCase();
      if (key === 'z') {
        e.preventDefault();
        const res = await (e.shiftKey ? TauriDocxService.redo() : TauriDocxService.undo());
        setCaret(res.caret);
        syncTableState();
        setPages([...res.pages]);
        syncContentFromPages(res.pages);
        const fmt = await TauriDocxService.getFormatting();
        syncFormatting(fmt);
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        return;
      }
      if (key === 'y') {
        e.preventDefault();
        const res = await TauriDocxService.redo();
        setCaret(res.caret);
        syncTableState();
        setPages([...res.pages]);
        syncContentFromPages(res.pages);
        const fmt = await TauriDocxService.getFormatting();
        syncFormatting(fmt);
        window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        return;
      }
      if (key === 'b') {
        e.preventDefault();
        const res = await TauriDocxService.applyFormat('bold');
        setPages([...res.pages]);
        syncFormatting(res.formatting);
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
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
      if (key === 'a') {
        e.preventDefault();
        TauriDocxService.getEngine().selectAll();
        pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
        return;
      }
      if (key === 'c') {
        const selText = TauriDocxService.getEngine().getSelectedText();
        if (selText) {
          e.preventDefault();
          navigator.clipboard.writeText(selText).catch(() => {});
        }
        return;
      }
      if (key === 'x') {
        const selText = TauriDocxService.getEngine().getSelectedText();
        if (selText) {
          e.preventDefault();
          navigator.clipboard.writeText(selText).catch(() => {});
          const res = TauriDocxService.getEngine().deleteSelection();
          setCaret(res.caret);
          syncTableState();
          setPages(res.pages);
          syncContentFromPages(res.pages);
          pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        }
        return;
      }
      if (key === 'v') {
        e.preventDefault();
        try {
          const clipText = await navigator.clipboard.readText();
          if (clipText) {
            const res = await TauriDocxService.insertText(clipText);
            setCaret(res.caret);
            syncTableState();
            setPages(res.pages);
            syncContentFromPages(res.pages);
          }
        } catch {}
        return;
      }
    }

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
      syncTableState();
      setPages([...res.pages]);
      syncContentFromPages(res.pages);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    } else if (e.key === 'Delete') {
      e.preventDefault();
      const res = await TauriDocxService.deleteForward();
      setCaret(res.caret);
      syncTableState();
      setPages([...res.pages]);
      syncContentFromPages(res.pages);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const res = await TauriDocxService.enter();
      setCaret(res.caret);
      syncTableState();
      setPages([...res.pages]);
      syncContentFromPages(res.pages);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (TauriDocxService.getEngine().isCaretInTable()) {
        const nextCaret = TauriDocxService.getEngine().navigateTableCell(e.shiftKey ? 'prev' : 'next');
        setCaret(nextCaret);
        syncTableState();
        setPages([...TauriDocxService.getEngine().pages]);
        setIsCaretVisible(true);
        requestAnimationFrame(() => {
          TauriDocxService.getEngine().pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        return;
      }
      const cmd = e.shiftKey ? 'outdent' : 'indent';
      const res = await TauriDocxService.applyFormat(cmd);
      setPages(res.pages);
      syncFormatting(res.formatting);
    }
  };

  const handleInput = async (e: React.FormEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    const val = target.value;
    if (val) {
      target.value = '';
      const res = await TauriDocxService.insertText(val);
      setCaret(res.caret);
      syncTableState();
      setPages([...res.pages]);
      syncContentFromPages(res.pages);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    }
  };

  // Complete 100% DocumentCanvasHandle Implementation
  useImperativeHandle(ref, () => ({
    executeCommand: async (command: string, value?: string) => {
      try {
        if (command === 'insertText' && value) {
          const res = await TauriDocxService.insertText(value);
          setCaret(res.caret);
          setPages(res.pages);
          syncContentFromPages(res.pages);
          setIsCaretVisible(true);
          requestAnimationFrame(() => {
            res.pages.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
          return;
        }

        if (command === 'selectAll') {
          TauriDocxService.getEngine().selectAll();
          const pages = TauriDocxService.getEngine().pages;
          requestAnimationFrame(() => {
            pages.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
          return;
        }

        if (command === 'cut') {
          const selText = TauriDocxService.getEngine().getSelectedText();
          if (selText) {
            navigator.clipboard.writeText(selText).catch(() => {});
            const res = TauriDocxService.getEngine().deleteSelection();
            setCaret(res.caret);
            syncTableState();
            setPages(res.pages);
            syncContentFromPages(res.pages);
            requestAnimationFrame(() => {
              res.pages.forEach((p, idx) => {
                const c = canvasRefs.current[idx];
                if (c) renderPageCanvas(p, c);
              });
            });
          }
          return;
        }

        if (command === 'copy') {
          const selText = TauriDocxService.getEngine().getSelectedText();
          if (selText) {
            navigator.clipboard.writeText(selText).catch(() => {});
          }
          return;
        }

        if (command === 'paste') {
          try {
            const clipText = await navigator.clipboard.readText();
            if (clipText) {
              const res = await TauriDocxService.insertText(clipText);
              setCaret(res.caret);
              syncTableState();
              setPages(res.pages);
              syncContentFromPages(res.pages);
              requestAnimationFrame(() => {
                res.pages.forEach((p, idx) => {
                  const c = canvasRefs.current[idx];
                  if (c) renderPageCanvas(p, c);
                });
              });
            }
          } catch {}
          return;
        }

        if (command === 'insertHTML' && value) {
          const updatedPages = await TauriDocxService.insertHtml(value);
          setPages(updatedPages);
          syncContentFromPages(updatedPages);
          requestAnimationFrame(() => {
            updatedPages.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
          return;
        }

        const res = await TauriDocxService.applyFormat(command, value || '');
        setPages([...res.pages]);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncFormatting(res.formatting);
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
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

    insertTable: async (rows: number, cols: number, stylePreset?: string) => {
      try {
        const updatedPages = await TauriDocxService.insertTable(rows, cols, stylePreset);
        setPages(updatedPages);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncContentFromPages(updatedPages);
        useDocumentStore.getState().setIsTableActive(true);
        useDocumentStore.getState().setActiveTab('table_design');
        requestAnimationFrame(() => {
          updatedPages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      } catch (err) {
        console.warn('insertTable:', err);
      }
    },

    formatTable: async (stylePreset: string, themeColor?: string) => {
      const updated = await TauriDocxService.formatTable(stylePreset, themeColor);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    updateTableStyleOptions: async (options: any, themeColor?: string) => {
      const updated = await TauriDocxService.updateTableStyleOptions(options, themeColor);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setTableThemeColor: async (color: string) => {
      const updated = await TauriDocxService.setTableThemeColor(color);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    insertTableRow: async (position?: 'above' | 'below') => {
      const updated = await TauriDocxService.insertTableRow(position);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    insertTableColumn: async (position?: 'left' | 'right') => {
      const updated = await TauriDocxService.insertTableColumn(position);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    deleteTableRow: async () => {
      const updated = await TauriDocxService.deleteTableRow();
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    deleteTableColumn: async () => {
      const updated = await TauriDocxService.deleteTableColumn();
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    deleteTable: async () => {
      const updated = await TauriDocxService.deleteTable();
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      const store = useDocumentStore.getState();
      store.setIsTableActive(false);
      if (store.activeTab === 'table_design') {
        store.setActiveTab('home');
      }
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setTableCellShading: async (color: string) => {
      const updated = await TauriDocxService.setTableCellShading(color);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setTableCellAlignment: async (align: string) => {
      const updated = await TauriDocxService.setTableCellAlignment(align as any);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setTableBorders: async (borderType: string) => {
      const updated = await TauriDocxService.setTableBorders(borderType);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncTableState();
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    insertImage: async (src: string) => {
      const updated = await TauriDocxService.insertImage(src);
      setPages(updated);
      setImageOverlay({
        pageIndex: caret.page_index,
        top: caret.y,
        left: caret.x,
        width: 350,
        height: 220,
        src,
      });
      useDocumentStore.getState().setIsPictureActive(true);
      useDocumentStore.getState().setActiveTab('picture_format');
    },

    getSelectedText: () => TauriDocxService.getEngine().getSelectedText(),

    changeCase: async (type: 'sentence' | 'lowercase' | 'uppercase' | 'capitalize' | 'toggle') => {
      const res = await TauriDocxService.applyFormat('changeCase', type);
      setPages(res.pages);
      syncContentFromPages(res.pages);
    },

    clearFormatting: async () => {
      const res = await TauriDocxService.applyFormat('clearFormatting');
      setPages(res.pages);
      syncFormatting(res.formatting);
    },

    sortParagraphs: async (ascending: boolean = true) => {
      const updated = await TauriDocxService.sortParagraphs(ascending);
      setPages(updated);
      syncContentFromPages(updated);
    },

    applyStyle: async (styleName: string) => {
      const res = await TauriDocxService.applyStyle(styleName);
      setPages([...res.pages]);
      syncFormatting(res.formatting);
      syncContentFromPages(res.pages);
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setUnderlineStyle: async (style: string, color?: string) => {
      const updated = await TauriDocxService.setUnderlineStyle(style, color);
      setPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setParagraphShading: async (color: string) => {
      const updated = await TauriDocxService.setParagraphShading(color);
      setPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setParagraphBorder: async (borderType: string) => {
      const updated = await TauriDocxService.setParagraphBorder(borderType);
      setPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setTextEffect: async (effectType: string) => {
      const updated = TauriDocxService.setTextEffect(effectType);
      setPages([...updated]);
      syncFormatting(TauriDocxService.getEngine().getActiveFormatting());
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    copyFormatting: () => {
      const fmt = TauriDocxService.getEngine().getActiveFormatting();
      copiedFormattingRef.current = fmt;
    },

    selectCurrentBlock: () => {
      TauriDocxService.getEngine().selectCurrentBlock();
      setCaret(TauriDocxService.getEngine().getCaretRect());
      notifySelectionChange();
      pages.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvas(p, c);
      });
    },

    cut: () => {
      const selText = TauriDocxService.getEngine().getSelectedText();
      if (selText) {
        navigator.clipboard.writeText(selText).catch(() => {});
        const res = TauriDocxService.getEngine().deleteSelection();
        setCaret(res.caret);
        syncTableState();
        setPages(res.pages);
        syncContentFromPages(res.pages);
        notifySelectionChange();
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      }
    },

    copy: () => {
      const selText = TauriDocxService.getEngine().getSelectedText();
      if (selText) {
        navigator.clipboard.writeText(selText).catch(() => {});
      }
    },

    paste: async (mode?: 'source' | 'merge' | 'text') => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          const res = await TauriDocxService.insertText(text);
          setCaret(res.caret);
          syncTableState();
          setPages(res.pages);
          syncContentFromPages(res.pages);
          notifySelectionChange();
          requestAnimationFrame(() => {
            res.pages.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
        }
      } catch {}
    },

    findText: (query: string, matchCase: boolean = false, forward: boolean = true) => {
      const res = TauriDocxService.findText(query, matchCase, forward);
      if (res.found && res.caret) {
        setCaret(res.caret);
        setCurrentPage(res.caret.page_index + 1);
        setIsCaretVisible(true);
        notifySelectionChange();
        requestAnimationFrame(() => {
          TauriDocxService.getEngine().pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      }
      return res.found;
    },

    replaceText: (findText: string, replaceText: string, replaceAll: boolean = false, matchCase: boolean = false) => {
      const res = TauriDocxService.replaceText(findText, replaceText, replaceAll, matchCase);
      setPages(res.pages);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(res.pages);
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      return res.count;
    },

    replaceWord: (oldWord: string, newWord: string, replaceAll: boolean = false) => {
      const updated = TauriDocxService.replaceWord(oldWord, newWord, replaceAll);
      setPages(updated);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyFontSettings: async (settings: any) => {
      TauriDocxService.getEngine().pushUndoSnapshot();
      if (settings.fontFamily) await TauriDocxService.applyFormat('fontName', settings.fontFamily);
      if (settings.fontSize) await TauriDocxService.applyFormat('fontSize', settings.fontSize);
      if (settings.bold !== undefined) await TauriDocxService.applyFormat('bold', settings.bold ? 'true' : 'false');
      if (settings.italic !== undefined) await TauriDocxService.applyFormat('italic', settings.italic ? 'true' : 'false');
      if (settings.underline && settings.underline !== 'none') await TauriDocxService.applyFormat('underline', settings.underline);
      if (settings.strikethrough) await TauriDocxService.applyFormat('strikethrough');
      if (settings.color) await TauriDocxService.applyFormat('foreColor', settings.color);
      const pages = TauriDocxService.getEngine().pages;
      setPages([...pages]);
      syncFormatting(TauriDocxService.getEngine().getActiveFormatting());
      requestAnimationFrame(() => {
        pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyParagraphSettings: async (settings: any) => {
      TauriDocxService.getEngine().pushUndoSnapshot();
      if (settings.align === 'left') await TauriDocxService.applyFormat('justifyLeft');
      else if (settings.align === 'center') await TauriDocxService.applyFormat('justifyCenter');
      else if (settings.align === 'right') await TauriDocxService.applyFormat('justifyRight');
      else if (settings.align === 'justify') await TauriDocxService.applyFormat('justifyFull');
      if (settings.lineSpacing) await TauriDocxService.applyFormat('lineSpacing', settings.lineSpacing);
      if (settings.spaceBefore !== undefined) await TauriDocxService.setParagraphSpacing('before', settings.spaceBefore);
      if (settings.spaceAfter !== undefined) await TauriDocxService.setParagraphSpacing('after', settings.spaceAfter);
      const pages = TauriDocxService.getEngine().pages;
      setPages([...pages]);
      requestAnimationFrame(() => {
        pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    previewFont: (fontFamily: string) => {
      TauriDocxService.previewFont(fontFamily).then((updated) => {
        setPages([...updated]);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    },
    previewFontSize: (fontSize: string) => {
      TauriDocxService.previewFontSize(fontSize).then((updated) => {
        setPages([...updated]);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    },
    previewStyle: (styleName: string) => {
      TauriDocxService.previewStyle(styleName).then((updated) => {
        setPages([...updated]);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    },
    previewWordArt: () => {},
    revertPreview: () => {
      TauriDocxService.revertPreview().then((res) => {
        if (!res) return;
        setPages([...res.pages]);
        syncFormatting(res.formatting);
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    },

    insertBlankPage: async () => {
      const updated = await TauriDocxService.insertBlankPage();
      setPages(updated);
      syncContentFromPages(updated);
    },

    insertPageBreak: async () => {
      const updated = await TauriDocxService.insertPageBreak();
      setPages(updated);
      syncContentFromPages(updated);
    },

    insertColumnBreak: async () => {
      const updated = await TauriDocxService.insertColumnBreak();
      setPages(updated);
    },

    insertTextBox: async () => {
      const res = await TauriDocxService.insertText('[Text Box]');
      setCaret(res.caret);
      setPages(res.pages);
    },

    insertWordArt: async (stylePreset: string = 'wordart_1') => {
      const res = await TauriDocxService.insertText('WordArt Text');
      setCaret(res.caret);
      setPages(res.pages);
    },

    setParagraphIndent: async (type: 'left' | 'right', val: number) => {
      const updated = await TauriDocxService.setParagraphIndent(type, val);
      setPages(updated);
    },

    setParagraphSpacing: async (type: 'before' | 'after', val: number) => {
      const updated = await TauriDocxService.setParagraphSpacing(type, val);
      setPages(updated);
    },

    rotateElement: () => {},
    alignElement: () => {},
    wrapTextElement: () => {},
    positionElement: () => {},
    bringForwardElement: () => {},
    sendBackwardElement: () => {},
    groupElements: () => {},

    // SmartArt, Chart & Icons
    insertSmartArt: async (layout?: string, theme?: string) => {
      const updated = await TauriDocxService.insertSmartArt(layout, theme);
      setPages(updated);
      setSmartArtOverlay({
        pageIndex: caret.page_index,
        top: caret.y,
        left: 96,
        width: 500,
        height: 200,
      });
      useDocumentStore.getState().setIsSmartArtActive(true);
      useDocumentStore.getState().setActiveTab('smartart_design');
    },

    insertChart: async (type?: string) => {
      const updated = await TauriDocxService.insertChart(type);
      setPages(updated);
      useDocumentStore.getState().setIsChartActive(true);
      useDocumentStore.getState().setActiveTab('chart_design');
    },

    insertIcon: async () => {},

    updateActiveSmartArt: async (layout?: string, theme?: string) => {
      const updated = await TauriDocxService.updateActiveSmartArt(layout, theme);
      setPages(updated);
    },

    updateSmartArtItems: async (items: SmartArtItem[]) => {
      const updated = await TauriDocxService.updateSmartArtItems(items);
      setPages(updated);
    },

    updateActiveChart: async (
      type?: string,
      title?: string,
      showLegend?: boolean,
      legendPos?: string,
      showDataLabels?: boolean,
      widthPt?: number,
      heightPt?: number,
      data?: any
    ) => {
      const updated = await TauriDocxService.updateActiveChart(
        type,
        title,
        showLegend,
        legendPos,
        showDataLabels,
        widthPt,
        heightPt,
        data
      );
      setPages(updated);
    },

    addSmartArtShape: async () => {
      const updated = await TauriDocxService.addSmartArtShape();
      setPages(updated);
    },

    promoteSmartArtItem: async () => {
      const updated = await TauriDocxService.promoteSmartArtItem();
      setPages(updated);
    },

    demoteSmartArtItem: async () => {
      const updated = await TauriDocxService.demoteSmartArtItem();
      setPages(updated);
    },

    resetSmartArt: async () => {
      const updated = await TauriDocxService.resetSmartArt();
      setPages(updated);
    },

    // Picture Format
    applyPictureStyle: async (styleId: string) => {
      const updated = await TauriDocxService.applyPictureStyle(styleId);
      setPages(updated);
    },

    applyPictureBorder: async (color: string, width?: number, style?: string) => {
      const updated = await TauriDocxService.applyPictureBorder(color, width, style);
      setPages(updated);
    },

    applyPictureEffect: async (effectId: string) => {
      const updated = await TauriDocxService.applyPictureEffect(effectId);
      setPages(updated);
    },

    applyPictureCorrection: async (brightness: number, contrast: number) => {
      const updated = await TauriDocxService.applyPictureCorrection(brightness, contrast);
      setPages(updated);
    },

    applyPictureColor: async (preset: string) => {
      const updated = await TauriDocxService.applyPictureColor(preset);
      setPages(updated);
    },

    applyPictureArtisticEffect: async (effectId: string) => {
      const updated = await TauriDocxService.applyPictureArtisticEffect(effectId);
      setPages(updated);
    },

    resetPicture: async () => {
      const updated = await TauriDocxService.resetPicture();
      setPages(updated);
    },

    changePicture: async (newSrc: string) => {
      const updated = await TauriDocxService.changePicture(newSrc);
      setPages(updated);
      setImageOverlay((prev: any) => (prev ? { ...prev, src: newSrc } : null));
    },

    setPictureAltText: async (alt: string) => {
      await TauriDocxService.setPictureAltText(alt);
    },

    setPictureDimensions: async (width?: number, height?: number) => {
      const updated = await TauriDocxService.setPictureDimensions(width, height);
      setPages(updated);
    },

    applyPictureCrop: async (type: string, value?: any) => {
      const updated = await TauriDocxService.applyPictureCrop(type, value);
      setPages(updated);
    },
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
  }, [
    metadata.pageSize,
    metadata.orientation,
    metadata.margins,
    metadata.columns,
    syncContentFromPages,
  ]);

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

  // Watch for Page Border changes
  useEffect(() => {
    if (metadata.pageBorder) {
      TauriDocxService.setPageBorder({
        ...metadata.pageBorder,
      }).then((updated) => {
        setPages([...updated]);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    }
  }, [metadata.pageBorder, renderPageCanvas]);

  // Watch for Page Number format and position changes
  useEffect(() => {
    if (metadata.pageNumberFormat) {
      const updated = TauriDocxService.setPageNumber(
        metadata.pageNumberFormat,
        metadata.pageNumberPosition || 'right'
      );
      setPages([...updated]);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    }
  }, [metadata.pageNumberFormat, metadata.pageNumberPosition, renderPageCanvas]);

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
      requestAnimationFrame(() => {
        pageList.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    };
    window.addEventListener('native-docx-undo-redo', handleUndoRedo);
    return () => window.removeEventListener('native-docx-undo-redo', handleUndoRedo);
  }, [syncContentFromPages, syncFormatting, renderPageCanvas]);

  // Watch for Theme changes
  useEffect(() => {
    if (metadata.theme) {
      TauriDocxService.setTheme(metadata.theme).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    }
  }, [metadata.theme, syncContentFromPages, renderPageCanvas]);

  // Watch for Style Set changes
  useEffect(() => {
    if (metadata.styleSet) {
      TauriDocxService.setStyleSet(metadata.styleSet).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    }
  }, [metadata.styleSet, syncContentFromPages, renderPageCanvas]);

  // Watch for Color Palette changes
  useEffect(() => {
    if (metadata.colorPalette) {
      TauriDocxService.setColorPalette(metadata.colorPalette).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    }
  }, [metadata.colorPalette, syncContentFromPages, renderPageCanvas]);

  // Watch for Font Pairing changes
  useEffect(() => {
    if (metadata.fontPairing) {
      TauriDocxService.setFontPairing(metadata.fontPairing).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    }
  }, [metadata.fontPairing, syncContentFromPages, renderPageCanvas]);

  // Watch for Document Paragraph Spacing changes
  useEffect(() => {
    if (metadata.paragraphSpacing) {
      TauriDocxService.setDocParagraphSpacing(metadata.paragraphSpacing).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    }
  }, [metadata.paragraphSpacing, syncContentFromPages, renderPageCanvas]);

  // Watch for Page Color changes
  useEffect(() => {
    if (metadata.pageColor) {
      TauriDocxService.setPageColor(metadata.pageColor).then((updated) => {
        setPages([...updated]);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    }
  }, [metadata.pageColor, renderPageCanvas]);

  // Read Mode View Layout
  if (isReadMode) {
    return (
      <div className="flex-1 overflow-auto bg-[#1A1A1A] flex flex-col items-center justify-center p-8 select-none">
        <div className="max-w-4xl w-full bg-[#FAF9F6] text-[#222222] p-12 shadow-2xl rounded-sm min-h-[600px] flex flex-col justify-between">
          <div className="prose max-w-none font-serif text-lg leading-relaxed whitespace-pre-wrap">
            {content || 'Document is currently blank.'}
          </div>
          <div className="mt-8 pt-4 border-t border-slate-200 text-xs text-slate-400 flex justify-between items-center">
            <span>Read Mode - Distraction Free</span>
            <button
              onClick={() => setReadMode(false)}
              className="text-[#185ABD] hover:underline font-sans cursor-pointer"
            >
              Exit to Print Layout
            </button>
          </div>
        </div>
      </div>
    );
  }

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
        // If clicking on the canvas background outside page sheets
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
      {/* Web Layout Viewport Toolbar */}
      {viewMode === 'web' && (
        <WebLayoutToolbar
          webViewport={webViewport}
          setWebViewport={setWebViewport}
          onReturnToPrintView={() => useDocumentStore.getState().setViewMode('print')}
        />
      )}

      {/* Virtualized High-DPI Page Sheets */}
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
          width: viewMode === 'web' ? (webViewport === 'mobile' ? '375px' : webViewport === 'tablet' ? '768px' : '100%') : undefined,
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
            onMouseDown={(e) => handleMouseDown(e, page.page_index)}
            onMouseMove={(e) => handleMouseMove(e, page.page_index)}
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

            {/* Caret-Tethered Invisible Input Bridge */}
            {caret.page_index === page.page_index && (
              <textarea
                ref={inputRef}
                className="absolute opacity-0 resize-none p-0 m-0 border-0 outline-none z-20 cursor-text"
                style={{
                  left: `${caret.x}px`,
                  top: `${caret.y}px`,
                  width: '2px',
                  height: `${caret.height}px`,
                }}
                autoFocus
                tabIndex={0}
                onKeyDown={handleKeyDown}
                onInput={handleInput}
              />
            )}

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
          TauriDocxService.replaceWord(word, replacement, all);
          replaceDocumentWord(word, replacement, all);
          const updated = TauriDocxService.getEngine().pages;
          setPages([...updated]);
          syncContentFromPages(updated);
          setSpellPopover((p) => ({ ...p, isOpen: false }));
          requestAnimationFrame(() => {
            updated.forEach((p, idx) => {
              const c = canvasRefs.current[idx];
              if (c) renderPageCanvas(p, c);
            });
          });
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

DocumentCanvas.displayName = 'DocumentCanvas';
