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
  ImageItem,
  IllustrationItem,
} from '../../services/tauriDocxService';
import {
  DocumentCanvasHandle,
  SpellPopoverState,
  WORDART_STYLES,
  WORDART_CONFIGS,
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
import { BookOpen, Trash2, Move, RotateCw, MessageSquare, X } from 'lucide-react';

export type { DocumentCanvasHandle } from './canvasUtils';
export {
  WORDART_STYLES,
  WORDART_CONFIGS,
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
  onOpenBookmarkModal?: (name?: string) => void;
  onOpenLinkModal?: (url?: string) => void;
}

const imageElementCache = new Map<string, HTMLImageElement>();

export const DocumentCanvas = forwardRef<DocumentCanvasHandle, DocumentCanvasProps>(({ onSelectionChange, onOpenBookmarkModal, onOpenLinkModal }, ref) => {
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
    activeIllustrationId,
    setActiveIllustrationId,
    isDrawingActive,
    setIsDrawingActive,
    drawingFillColor,
    setDrawingFillColor,
    drawingStrokeColor,
    setDrawingStrokeColor,
    drawingStrokeWidth,
    setDrawingStrokeWidth,
    drawingEffect,
    setDrawingEffect,
    setActiveTab,
    setIsSmartArtActive,
    setSmartArtLayout,
    setSmartArtColorTheme,
    setSmartArtItems,
    selectedSmartArtItemId,
    setIsChartActive,
    setChartType,
    setChartTitle,
    setChartShowLegend,
    setChartLegendPosition,
    setChartShowDataLabels,
    setChartData,
    setIsPictureActive,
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
  const [openCommentId, setOpenCommentId] = useState<string | null>(null);
  const imageOverlayRef = useRef(imageOverlay);
  imageOverlayRef.current = imageOverlay;
  const [smartArtOverlay, setSmartArtOverlay] = useState<any>(null);
  const [resizingIllustration, setResizingIllustration] = useState<{
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    handle: string;
  } | null>(null);
  const [rotatingState, setRotatingState] = useState<{
    id: string;
    angle: number;
    isSnapped: boolean;
  } | null>(null);

  const snapToMultiplesOf90 = (angleDeg: number, isShift: boolean): { angle: number; isSnapped: boolean } => {
    let norm = ((Math.round(angleDeg) % 360) + 360) % 360;
    if (isShift) {
      const snapped15 = (Math.round(norm / 15) * 15) % 360;
      return { angle: snapped15, isSnapped: snapped15 % 90 === 0 };
    }
    const snapThreshold = 7;
    const rem = norm % 90;
    if (rem <= snapThreshold) {
      return { angle: (norm - rem) % 360, isSnapped: true };
    } else if (rem >= 90 - snapThreshold) {
      return { angle: (norm + (90 - rem)) % 360, isSnapped: true };
    }
    return { angle: norm, isSnapped: false };
  };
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
    if (inTable) {
      const activeTable = TauriDocxService.getEngine().getActiveTableBlock();
      if (activeTable) {
        if (activeTable.block.data.style_options) {
          store.setTableStyleOptions(activeTable.block.data.style_options);
        }
        if (activeTable.block.data.theme_color) {
          store.setTableThemeColor(activeTable.block.data.theme_color);
        }
        if (activeTable.block.data.style_preset) {
          store.setTableStylePreset(activeTable.block.data.style_preset);
        }
      }
    }
  }, []);

  // Synchronize document text for word count and proofing
  const syncContentFromPages = useCallback(
    (_pageList: PageDisplayList[]) => {
      const fullHtml = TauriDocxService.getEngine().toHtml();
      setContent(fullHtml, false);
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

      const pageMisspelledBoxes: WordBoundingBox[] = [];

      // PASS 1: Backgrounds, containers, lines, borders, and images (Layer 1)
      for (const item of page.items) {
        if (item.type === 'Rect') {
          ctx.save();
          if (item.shadow) {
            ctx.shadowColor = isDarkCanvas ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.08)';
            ctx.shadowBlur = 8;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 2;
          }
          if (item.radius && typeof (ctx as any).roundRect === 'function') {
            ctx.beginPath();
            (ctx as any).roundRect(item.x, item.y, item.width, item.height, item.radius);
            if (item.fill_color && item.fill_color !== 'transparent') {
              ctx.fillStyle = item.fill_color;
              ctx.fill();
            }
            if (item.stroke_color && item.stroke_color !== 'transparent' && item.stroke_width > 0) {
              ctx.strokeStyle = item.stroke_color;
              ctx.lineWidth = item.stroke_width;
              ctx.stroke();
            }
          } else {
            if (item.fill_color && item.fill_color !== 'transparent') {
              ctx.fillStyle = item.fill_color;
              ctx.fillRect(item.x, item.y, item.width, item.height);
            }
            if (item.stroke_color && item.stroke_color !== 'transparent' && item.stroke_width > 0) {
              ctx.strokeStyle = item.stroke_color;
              ctx.lineWidth = item.stroke_width;
              if (item.border_edges) {
                ctx.beginPath();
                if (item.border_edges.top) {
                  ctx.moveTo(item.x, item.y);
                  ctx.lineTo(item.x + item.width, item.y);
                }
                if (item.border_edges.bottom) {
                  ctx.moveTo(item.x, item.y + item.height);
                  ctx.lineTo(item.x + item.width, item.y + item.height);
                }
                if (item.border_edges.left) {
                  ctx.moveTo(item.x, item.y);
                  ctx.lineTo(item.x, item.y + item.height);
                }
                if (item.border_edges.right) {
                  ctx.moveTo(item.x + item.width, item.y);
                  ctx.lineTo(item.x + item.width, item.y + item.height);
                }
                ctx.stroke();
              } else {
                ctx.strokeRect(item.x, item.y, item.width, item.height);
              }
            }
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
        } else if (item.type === 'Image') {
          ctx.save();
          let cached = imageElementCache.get(item.src);
          if (!cached) {
            cached = new Image();
            cached.src = item.src;
            imageElementCache.set(item.src, cached);
            cached.onload = () => {
              const currentCanvas = canvasRefs.current[page.page_index];
              if (currentCanvas) {
                renderPageCanvas(page, currentCanvas);
              }
            };
          } else if (cached.complete && cached.naturalWidth > 0) {
            if (item.opacity !== undefined && item.opacity >= 0 && item.opacity <= 1) {
              ctx.globalAlpha = item.opacity;
            }
            const imgCenterX = item.x + item.width / 2;
            const imgCenterY = item.y + item.height / 2;
            const hasTransform = (item.rotation && item.rotation !== 0) || item.flipH || item.flipV;
            if (hasTransform) {
              ctx.translate(imgCenterX, imgCenterY);
              if (item.rotation) ctx.rotate((item.rotation * Math.PI) / 180);
              if (item.flipH || item.flipV) ctx.scale(item.flipH ? -1 : 1, item.flipV ? -1 : 1);
              ctx.translate(-imgCenterX, -imgCenterY);
            }

            // Apply CSS-like Filters (brightness, contrast, saturation, grayscale, sepia, blur)
            const filters: string[] = [];
            if (item.brightness !== undefined && item.brightness !== 0) {
              filters.push(`brightness(${Math.round(100 + item.brightness)}%)`);
            }
            if (item.contrast !== undefined && item.contrast !== 0) {
              filters.push(`contrast(${Math.round(100 + item.contrast)}%)`);
            }
            if (item.colorPreset === 'grayscale') filters.push('grayscale(100%)');
            else if (item.colorPreset === 'sepia') filters.push('sepia(100%)');
            else if (item.colorPreset === 'invert') filters.push('invert(100%)');
            else if (item.colorPreset === 'warm') filters.push('sepia(30%) saturate(140%)');
            else if (item.colorPreset === 'cool') filters.push('hue-rotate(180deg) saturate(90%)');
            if (item.artisticEffect === 'blur') filters.push('blur(3px)');
            if (filters.length > 0) {
              ctx.filter = filters.join(' ');
            }

            // Apply Shadows / Effects
            if (item.effectId === 'shadow' || item.styleId === 'drop_shadow_rect' || item.styleId === 'matte_frame') {
              ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
              ctx.shadowBlur = item.styleId === 'drop_shadow_rect' ? 14 : 8;
              ctx.shadowOffsetY = item.styleId === 'drop_shadow_rect' ? 6 : 3;
            } else if (item.effectId === 'glow' || item.styleId === 'glow_accent') {
              ctx.shadowColor = '#185ABD';
              ctx.shadowBlur = 12;
            }

            // Shape Clipping (Circle, Oval, Rounded)
            const isOval = item.styleId === 'beveled_oval' || item.styleId === 'circle_photo';
            const isRounded = item.styleId === 'soft_edge_rect' || item.styleId === 'rounded_diagonal';

            if (isOval) {
              ctx.beginPath();
              ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
              ctx.clip();
            } else if (isRounded && typeof (ctx as any).roundRect === 'function') {
              ctx.beginPath();
              (ctx as any).roundRect(item.x, item.y, item.width, item.height, 12);
              ctx.clip();
            }

            // Draw image
            ctx.drawImage(cached, item.x, item.y, item.width, item.height);

            // Reset filter & shadow before drawing borders
            ctx.filter = 'none';
            ctx.shadowColor = 'transparent';

            // Apply Borders
            const bWidth = item.borderWidth ?? (item.styleId?.includes('frame') ? 4 : item.styleId === 'simple_white' ? 2 : 0);
            const bColor = item.borderColor || (item.styleId === 'simple_white' ? '#FFFFFF' : item.styleId === 'matte_frame' ? '#E2E8F0' : item.styleId === 'compound_black' ? '#0F172A' : '#185ABD');
            if (bWidth > 0) {
              ctx.lineWidth = bWidth;
              ctx.strokeStyle = bColor;
              if (item.borderStyle === 'dashed') ctx.setLineDash([6, 4]);
              else if (item.borderStyle === 'dotted') ctx.setLineDash([2, 2]);
              else ctx.setLineDash([]);

              if (isOval) {
                ctx.beginPath();
                ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
                ctx.stroke();
              } else if (isRounded && typeof (ctx as any).roundRect === 'function') {
                ctx.beginPath();
                (ctx as any).roundRect(item.x, item.y, item.width, item.height, 12);
                ctx.stroke();
              } else {
                ctx.strokeRect(item.x, item.y, item.width, item.height);
              }
            }
          }
          ctx.restore();
        }
      }

      // Active Selection Rectangles (Drawn above table backgrounds & shapes, below foreground text)
      const selectionRects = TauriDocxService.getEngine().getSelectionRects();
      for (const selRect of selectionRects) {
        if (selRect.page_index === page.page_index) {
          ctx.save();
          if (selRect.isTableCell) {
            ctx.fillStyle = isDarkCanvas ? 'rgba(59, 130, 246, 0.35)' : 'rgba(186, 215, 248, 0.65)';
            ctx.fillRect(selRect.x, selRect.y, selRect.width, selRect.height);
            ctx.strokeStyle = '#2563EB';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(selRect.x, selRect.y, selRect.width, selRect.height);
          } else {
            ctx.fillStyle = isDarkCanvas ? 'rgba(59, 130, 246, 0.45)' : 'rgba(186, 215, 248, 0.7)';
            ctx.fillRect(selRect.x, selRect.y, selRect.width, selRect.height);
          }
          ctx.restore();
        }
      }

      // PASS 1.5: Pre-computed Unified Background Spans for Bookmarks and Links
      interface CanvasSpan {
        type: 'bookmark' | 'link';
        key: string;
        minX: number;
        maxX: number;
        y: number;
        fontSizePx: number;
      }

      let bookmarkSpans: CanvasSpan[] = [];
      let linkSpans: CanvasSpan[] = [];

      const textItemsWithContent = page.items
        .filter((it): it is ({ type: 'Text' } & TextItem) => it.type === 'Text' && Boolean(it.text && it.text.length > 0));

      // 1. Unified Bookmark Spans: Group by bookmark_name and cluster by line
      const bmItems = textItemsWithContent.filter((it) => Boolean(it.bookmark_name));
      const bmByGroup = new Map<string, typeof bmItems>();
      for (const it of bmItems) {
        const key = it.bookmark_name!;
        let group = bmByGroup.get(key);
        if (!group) {
          group = [];
          bmByGroup.set(key, group);
        }
        group.push(it);
      }

      for (const [key, group] of bmByGroup) {
        group.sort((a, b) => a.y - b.y || a.x - b.x);
        let curCluster: CanvasSpan | null = null;
        for (const it of group) {
          const w = it.width_px || 30;
          if (curCluster && Math.abs(it.y - curCluster.y) <= Math.max(it.font_size_px, curCluster.fontSizePx, 14) * 0.85) {
            curCluster.minX = Math.min(curCluster.minX, it.x);
            curCluster.maxX = Math.max(curCluster.maxX, it.x + w);
            curCluster.fontSizePx = Math.max(curCluster.fontSizePx, it.font_size_px);
          } else {
            curCluster = {
              type: 'bookmark',
              key,
              minX: it.x,
              maxX: it.x + w,
              y: it.y,
              fontSizePx: it.font_size_px,
            };
            bookmarkSpans.push(curCluster);
          }
        }
      }

      // 2. Unified Link Spans: Group by (block_idx + link_url) and cluster consecutive words on the same line
      const linkItems = textItemsWithContent.filter((it) => Boolean(it.link_url));
      const linkByGroup = new Map<string, typeof linkItems>();
      for (const it of linkItems) {
        const key = `${it.block_idx ?? 0}__${it.link_url}`;
        let group = linkByGroup.get(key);
        if (!group) {
          group = [];
          linkByGroup.set(key, group);
        }
        group.push(it);
      }

      for (const [, group] of linkByGroup) {
        group.sort((a, b) => a.y - b.y || a.x - b.x);
        let curCluster: CanvasSpan | null = null;
        for (const it of group) {
          const w = it.width_px || 30;
          if (
            curCluster &&
            Math.abs(it.y - curCluster.y) <= Math.max(it.font_size_px, curCluster.fontSizePx, 14) * 0.85 &&
            it.x <= curCluster.maxX + 48
          ) {
            curCluster.minX = Math.min(curCluster.minX, it.x);
            curCluster.maxX = Math.max(curCluster.maxX, it.x + w);
            curCluster.fontSizePx = Math.max(curCluster.fontSizePx, it.font_size_px);
          } else {
            curCluster = {
              type: 'link',
              key: it.link_url!,
              minX: it.x,
              maxX: it.x + w,
              y: it.y,
              fontSizePx: it.font_size_px,
            };
            linkSpans.push(curCluster);
          }
        }
      }

      // 3. Post-coalesce: Merge any spans of the same type & same key on the same line that touch or overlap
      const coalesceSpans = (spans: CanvasSpan[], padTolerance: number): CanvasSpan[] => {
        if (spans.length <= 1) return spans;
        spans.sort((a, b) => a.y - b.y || a.minX - b.minX);
        const merged: CanvasSpan[] = [];
        for (const span of spans) {
          const prev = merged[merged.length - 1];
          if (
            prev &&
            prev.key === span.key &&
            Math.abs(prev.y - span.y) <= Math.max(prev.fontSizePx, span.fontSizePx, 14) * 0.85 &&
            span.minX <= prev.maxX + padTolerance
          ) {
            prev.maxX = Math.max(prev.maxX, span.maxX);
            prev.fontSizePx = Math.max(prev.fontSizePx, span.fontSizePx);
          } else {
            merged.push({ ...span });
          }
        }
        return merged;
      };

      bookmarkSpans = coalesceSpans(bookmarkSpans, 24);
      linkSpans = coalesceSpans(linkSpans, 24);

      // Render Bookmark Tag Boxes (single unified box with border like a tag)
      for (const span of bookmarkSpans) {
        const tagPadX = 6;
        const tagX = Math.round(span.minX - tagPadX);
        const tagY = Math.round(span.y - span.fontSizePx * 0.88 - 2);
        const tagW = Math.round(span.maxX - span.minX + tagPadX * 2);
        const tagH = Math.round(span.fontSizePx * 1.15 + 4);

        ctx.save();
        ctx.fillStyle = isDarkCanvas ? '#1E293B' : '#EFF6FF';
        ctx.strokeStyle = isDarkCanvas ? '#60A5FA' : '#2563EB';
        ctx.lineWidth = 1.2;

        if (typeof (ctx as any).roundRect === 'function') {
          ctx.beginPath();
          (ctx as any).roundRect(tagX, tagY, tagW, tagH, 4);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillRect(tagX, tagY, tagW, tagH);
          ctx.strokeRect(tagX, tagY, tagW, tagH);
        }
        ctx.restore();
      }

      // Render Link Representation Boxes (single unified pill/badge with subtle border)
      for (const span of linkSpans) {
        const linkPadX = 4;
        const linkX = Math.round(span.minX - linkPadX);
        const linkY = Math.round(span.y - span.fontSizePx * 0.88 - 1);
        const linkW = Math.round(span.maxX - span.minX + linkPadX * 2);
        const linkH = Math.round(span.fontSizePx * 1.15 + 2);

        ctx.save();
        ctx.fillStyle = isDarkCanvas ? 'rgba(59, 130, 246, 0.18)' : 'rgba(24, 90, 189, 0.08)';
        ctx.strokeStyle = isDarkCanvas ? 'rgba(96, 165, 250, 0.5)' : 'rgba(24, 90, 189, 0.4)';
        ctx.lineWidth = 1;

        if (typeof (ctx as any).roundRect === 'function') {
          ctx.beginPath();
          (ctx as any).roundRect(linkX, linkY, linkW, linkH, 3);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillRect(linkX, linkY, linkW, linkH);
          ctx.strokeRect(linkX, linkY, linkW, linkH);
        }
        ctx.restore();
      }

      // PASS 2: Foreground bullets, text, WordArt, and proofing squiggles (Layer 2)
      for (let itemIdx = 0; itemIdx < page.items.length; itemIdx++) {
        const item = page.items[itemIdx];
        if (item.type === 'Bullet') {
          ctx.save();
          ctx.font = `bold ${item.font_size_px}px Calibri, "Segoe UI Symbol", "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
          ctx.fillStyle = isDarkCanvas ? '#E2E8F0' : item.color;
          ctx.fillText(item.text, item.x, item.y);
          ctx.restore();
        } else if (item.type === 'Text') {
          if (!item.text) {
            if (item.placeholder) {
              ctx.save();
              ctx.font = `italic ${item.font_size_px}px Calibri, "Segoe UI Emoji", "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", "Cambria Math", "Segoe UI", sans-serif`;
              ctx.textBaseline = 'alphabetic';
              ctx.fillStyle = isDarkCanvas ? '#64748B' : '#94A3B8';
              ctx.fillText(item.placeholder, item.x, item.y);
              ctx.restore();
            }
            continue; // Skip empty placeholder glyphs
          }
          ctx.save();
          const boldStr = item.bold ? 'bold ' : '';
          const italicStr = item.italic ? 'italic ' : '';
          const cleanFamily = (item.font_family || 'Calibri').replace(/\s*\([^)]*\)/g, '').trim() || 'Calibri';
          ctx.font = `${boldStr}${italicStr}${item.font_size_px}px "${cleanFamily}", Calibri, "Segoe UI Emoji", "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", "Cambria Math", "Segoe UI", sans-serif`;
          ctx.textBaseline = 'alphabetic';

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

          const renderedWidth =
            renderedText !== item.text ? ctx.measureText(renderedText).width : item.width_px;

          // Merge Field Highlight
          if (
            isMergeFieldHighlighted &&
            (item.text.includes('«') || (isPreviewResultsActive && renderedText !== item.text))
          ) {
            ctx.fillStyle = 'rgba(199, 224, 244, 0.75)';
            ctx.fillRect(item.x - 2, item.y - item.font_size_px * 0.85, renderedWidth + 4, item.font_size_px * 1.15);
          }

          if (item.comment_id) {
            ctx.save();
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(item.x - 1, item.y - item.font_size_px * 0.85, renderedWidth + 2, item.font_size_px * 1.15);
            ctx.fillStyle = '#EAB308';
            ctx.fillRect(item.x - 1, item.y + item.font_size_px * 0.28, renderedWidth + 2, 1.5);
            ctx.restore();
          } else if (item.highlight && item.highlight !== 'transparent') {
            ctx.fillStyle = item.highlight;
            ctx.fillRect(item.x, item.y - item.font_size_px * 0.85, renderedWidth, item.font_size_px * 1.15);
          }

          // Container contrast check: keep text dark inside light boxes even in dark canvas mode
          const hasLightBackground = page.items.some(
            (it) => it.type === 'Rect' && it.block_idx === item.block_idx && it.fill_color && it.fill_color !== 'transparent'
          );
          let textColor = item.color;
          if (item.comment_id) {
            textColor = '#78350F';
          } else if (item.bookmark_name) {
            textColor = isDarkCanvas ? '#93C5FD' : '#1D4ED8';
          } else if (item.link_url) {
            textColor = isDarkCanvas ? '#60A5FA' : '#185ABD';
          } else if (isDarkCanvas && (item.color === '#000000' || item.color === '#1E293B') && !hasLightBackground) {
            textColor = '#E2E8F0';
          }

          // WordArt rendering with vibrant linear gradients and specialized effects
          if (item.wordart_preset && WORDART_CONFIGS[item.wordart_preset]) {
            const wa = WORDART_CONFIGS[item.wordart_preset];
            ctx.save();
            if (wa.gradientColors) {
              const grad = ctx.createLinearGradient(
                item.x,
                item.y - item.font_size_px,
                item.x + renderedWidth,
                item.y
              );
              grad.addColorStop(0, wa.gradientColors[0]);
              grad.addColorStop(1, wa.gradientColors[1]);
              ctx.fillStyle = grad;
            } else {
              ctx.fillStyle = wa.color;
            }

            if (wa.effect === 'shadow') {
              ctx.shadowColor = wa.shadowColor || 'rgba(0, 0, 0, 0.45)';
              ctx.shadowOffsetX = 2.5;
              ctx.shadowOffsetY = 2.5;
              ctx.shadowBlur = 4;
              ctx.fillText(renderedText, item.x, item.y);
            } else if (wa.effect === 'glow') {
              ctx.shadowColor = wa.glowColor || '#3B82F6';
              ctx.shadowOffsetX = 0;
              ctx.shadowOffsetY = 0;
              ctx.shadowBlur = 10;
              ctx.fillText(renderedText, item.x, item.y);
            } else if (wa.effect === 'outline') {
              ctx.strokeStyle = wa.color;
              ctx.lineWidth = Math.max(1.5, item.font_size_px * 0.08);
              ctx.strokeText(renderedText, item.x, item.y);
              ctx.fillStyle = isDarkCanvas ? '#1E293B' : '#FFFFFF';
              ctx.fillText(renderedText, item.x, item.y);
            } else {
              ctx.fillText(renderedText, item.x, item.y);
            }
            ctx.restore();
          } else {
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

  // Populate native engine when document ID changes (loaded from file or template)
  const lastLoadedDocIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (metadata.id && metadata.id !== lastLoadedDocIdRef.current && content) {
      lastLoadedDocIdRef.current = metadata.id;
      TauriDocxService.loadHtml(content, metadata.title || 'Document').then((updated) => {
        setPages([...updated]);
        setTotalPages(updated.length);
        const currentCaret = TauriDocxService.getEngine().getCaretRect();
        setCaret(currentCaret);
        setCurrentPage(currentCaret.page_index + 1);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const canvas = canvasRefs.current[idx];
            if (canvas) renderPageCanvas(p, canvas);
          });
        });
      });
    }
  }, [metadata.id, content, metadata.title, renderPageCanvas, setCurrentPage, setTotalPages]);

  const handleSelectIllustration = useCallback((ill: IllustrationItem) => {
    setActiveIllustrationId(ill.id);
    if (ill.illustrationType === 'smartart') {
      setIsSmartArtActive(true);
      setIsChartActive(false);
      setIsDrawingActive(false);
      setIsPictureActive(false);
      setActiveTab('smartart_design');
      let layout = ill.data?.layout;
      if (!layout && ill.html) {
        const layoutMatch = ill.html.match(/data-layout="([^"]+)"/);
        if (layoutMatch) layout = layoutMatch[1] as any;
      }
      let theme = ill.data?.theme;
      if (!theme && ill.html) {
        const themeMatch = ill.html.match(/data-theme="([^"]+)"/);
        if (themeMatch) theme = themeMatch[1];
      }
      setSmartArtLayout(layout || 'basic_list');
      setSmartArtColorTheme(theme || 'colorful');
      if (ill.data?.items) setSmartArtItems(ill.data.items);
    } else if (ill.illustrationType === 'chart') {
      setIsChartActive(true);
      setIsSmartArtActive(false);
      setIsDrawingActive(false);
      setIsPictureActive(false);
      setActiveTab('chart_design');
      if (ill.data?.chartType) setChartType(ill.data.chartType);
      if (ill.data?.title) setChartTitle(ill.data.title);
      if (ill.data?.showLegend !== undefined) setChartShowLegend(ill.data.showLegend);
      if (ill.data?.legendPosition) setChartLegendPosition(ill.data.legendPosition);
      if (ill.data?.showDataLabels !== undefined) setChartShowDataLabels(ill.data.showDataLabels);
      if (ill.data?.chartData) setChartData(ill.data.chartData);
    } else if (ill.illustrationType === 'drawing') {
      setIsDrawingActive(true);
      setIsSmartArtActive(false);
      setIsChartActive(false);
      setIsPictureActive(false);
      setActiveTab('drawing_tools');
      if (ill.data?.fill) setDrawingFillColor(ill.data.fill);
      if (ill.data?.stroke) setDrawingStrokeColor(ill.data.stroke);
      if (ill.data?.strokeWidth) setDrawingStrokeWidth(ill.data.strokeWidth);
      if (ill.data?.effect) setDrawingEffect(ill.data.effect);
    } else if (ill.illustrationType === ('equation' as any)) {
      setIsSmartArtActive(false);
      setIsChartActive(false);
      setIsDrawingActive(false);
      setIsPictureActive(false);
    }
  }, [
    setActiveIllustrationId,
    setIsSmartArtActive,
    setIsChartActive,
    setIsDrawingActive,
    setIsPictureActive,
    setActiveTab,
    setSmartArtLayout,
    setSmartArtColorTheme,
    setSmartArtItems,
    setChartType,
    setChartTitle,
    setChartShowLegend,
    setChartLegendPosition,
    setChartShowDataLabels,
    setChartData,
    setDrawingFillColor,
    setDrawingStrokeColor,
    setDrawingStrokeWidth,
    setDrawingEffect,
  ]);

  const handleDeleteIllustration = useCallback(async (id: string) => {
    const updated = await TauriDocxService.deleteIllustration(id);
    setActiveIllustrationId(null);
    setIsSmartArtActive(false);
    setIsChartActive(false);
    setIsDrawingActive(false);
    setPages([...updated]);
    syncContentFromPages(updated);
    requestAnimationFrame(() => {
      updated.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvas(p, c);
      });
    });
  }, [setActiveIllustrationId, setIsSmartArtActive, setIsChartActive, setIsDrawingActive, syncContentFromPages, renderPageCanvas]);

  const handleDeselectIllustration = useCallback(() => {
    if (activeIllustrationId) {
      setActiveIllustrationId(null);
      setIsSmartArtActive(false);
      setIsChartActive(false);
      setIsDrawingActive(false);
      const curTab = useDocumentStore.getState().activeTab;
      if (curTab === 'smartart_design' || curTab === 'chart_design' || curTab === 'drawing_tools') {
        setActiveTab('insert');
      }
    }
  }, [activeIllustrationId, setActiveIllustrationId, setIsSmartArtActive, setIsChartActive, setIsDrawingActive, setActiveTab]);

  const handleDeleteImage = useCallback(async (id?: string) => {
    const targetId = id || imageOverlayRef.current?.id;
    const updated = await TauriDocxService.deleteImage(targetId);
    setImageOverlay(null);
    useDocumentStore.getState().setIsPictureActive(false);
    const curTab = useDocumentStore.getState().activeTab;
    if (curTab === 'picture_format') {
      setActiveTab('home');
    }
    setPages([...updated]);
    syncContentFromPages(updated);
    useDocumentStore.getState().refreshHistory();
    requestAnimationFrame(() => {
      updated.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvas(p, c);
      });
    });
  }, [syncContentFromPages, renderPageCanvas, setActiveTab]);

  const handleDeselectImage = useCallback(() => {
    if (imageOverlayRef.current) {
      setImageOverlay(null);
      useDocumentStore.getState().setIsPictureActive(false);
      const curTab = useDocumentStore.getState().activeTab;
      if (curTab === 'picture_format') {
        setActiveTab('home');
      }
    }
  }, [setActiveTab]);

  const handleIllustrationResize = (
    e: React.MouseEvent,
    ill: IllustrationItem,
    handle: string
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startXPos = ill.x;
    const startYPos = ill.y;
    const startW = ill.width;
    const startH = ill.height;

    setResizingIllustration({
      id: ill.id,
      x: startXPos,
      y: startYPos,
      width: startW,
      height: startH,
      handle,
    });

    let lastX = startXPos;
    let lastY = startYPos;
    let lastW = startW;
    let lastH = startH;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startClientX) / zoomFactor;
      const dy = (moveEvent.clientY - startClientY) / zoomFactor;

      let newW = startW;
      let newH = startH;
      let newX = startXPos;
      let newY = startYPos;

      // Free 8-way resizing
      if (handle.includes('e')) {
        newW = Math.max(60, startW + dx);
      }
      if (handle.includes('w')) {
        const maxDx = startW - 60;
        const clampedDx = Math.min(maxDx, dx);
        newW = startW - clampedDx;
        newX = startXPos + clampedDx;
      }
      if (handle.includes('s')) {
        newH = Math.max(40, startH + dy);
      }
      if (handle.includes('n')) {
        const maxDy = startH - 40;
        const clampedDy = Math.min(maxDy, dy);
        newH = startH - clampedDy;
        newY = startYPos + clampedDy;
      }

      // Proportional resize ONLY if user holds Shift
      if (moveEvent.shiftKey && handle.length === 2) {
        const ratio = startW / (startH || 1);
        if (Math.abs(dx) > Math.abs(dy)) {
          newH = Math.max(40, Math.round(newW / ratio));
          if (handle.includes('n')) {
            newY = startYPos + (startH - newH);
          }
        } else {
          newW = Math.max(60, Math.round(newH * ratio));
          if (handle.includes('w')) {
            newX = startXPos + (startW - newW);
          }
        }
      }

      lastX = Math.round(newX);
      lastY = Math.round(newY);
      lastW = Math.round(newW);
      lastH = Math.round(newH);

      setResizingIllustration({
        id: ill.id,
        x: lastX,
        y: lastY,
        width: lastW,
        height: lastH,
        handle,
      });
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      setResizingIllustration(null);

      const updated = TauriDocxService.getEngine().updateIllustration(ill.id, {
        width_px: lastW,
        height_px: lastH,
        position: { x: lastX, y: lastY },
      });
      setPages([...updated]);
      syncContentFromPages(updated);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleIllustrationDragStart = (e: React.MouseEvent, ill: IllustrationItem) => {
    e.stopPropagation();
    e.preventDefault();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startLeft = ill.x;
    const startTop = ill.y;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startClientX) / zoomFactor;
      const dy = (moveEvent.clientY - startClientY) / zoomFactor;
      const newX = Math.round(startLeft + dx);
      const newY = Math.round(startTop + dy);

      setPages((prevPages) =>
        prevPages.map((pg) => ({
          ...pg,
          items: pg.items.map((it) =>
            it.type === 'Illustration' && it.id === ill.id
              ? { ...it, x: newX, y: newY }
              : it
          ),
        }))
      );
    };

    const onMouseUp = (upEvent: MouseEvent) => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      const dx = (upEvent.clientX - startClientX) / zoomFactor;
      const dy = (upEvent.clientY - startClientY) / zoomFactor;
      const finalX = Math.round(startLeft + dx);
      const finalY = Math.round(startTop + dy);

      TauriDocxService.positionElement({ x: finalX, y: finalY }, ill.id).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
      });
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleIllustrationRotateStart = (e: React.MouseEvent, ill: IllustrationItem, pageIndex: number) => {
    e.stopPropagation();
    e.preventDefault();

    const centerX = ill.x + ill.width / 2;
    const centerY = ill.y + ill.height / 2;
    let latestAngle = ill.rotation || 0;
    setRotatingState({ id: ill.id, angle: latestAngle, isSnapped: latestAngle % 90 === 0 });

    const onMouseMove = (moveEvent: MouseEvent) => {
      const canvasEl = canvasRefs.current[pageIndex];
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      const mouseCanvasX = (moveEvent.clientX - rect.left) / zoomFactor;
      const mouseCanvasY = (moveEvent.clientY - rect.top) / zoomFactor;

      const angleRad = Math.atan2(mouseCanvasY - centerY, mouseCanvasX - centerX);
      let rawAngle = Math.round((angleRad * 180) / Math.PI + 90);
      const { angle, isSnapped } = snapToMultiplesOf90(rawAngle, moveEvent.shiftKey);
      latestAngle = angle;

      setRotatingState({ id: ill.id, angle, isSnapped });

      setPages((prevPages) =>
        prevPages.map((pg) => ({
          ...pg,
          items: pg.items.map((it) =>
            it.type === 'Illustration' && it.id === ill.id
              ? { ...it, rotation: angle }
              : it
          ),
        }))
      );
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      setRotatingState(null);
      TauriDocxService.rotateElement(latestAngle, undefined, ill.id, true).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
      });
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (imageOverlayRef.current && (e.key === 'Delete' || e.key === 'Backspace')) {
        e.preventDefault();
        handleDeleteImage();
        return;
      }
      if (imageOverlayRef.current && e.key === 'Escape') {
        e.preventDefault();
        handleDeselectImage();
        return;
      }
      if (!activeIllustrationId) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteIllustration(activeIllustrationId);
      } else if (e.key === 'Escape') {
        handleDeselectIllustration();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [activeIllustrationId, handleDeleteIllustration, handleDeselectIllustration, handleDeleteImage, handleDeselectImage]);

  const handleImageResizeStart = (e: React.MouseEvent, handle: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!imageOverlay) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startW = imageOverlay.width;
    const startH = imageOverlay.height;
    const startLeft = imageOverlay.left;
    const startTop = imageOverlay.top;
    const lockAspect = useDocumentStore.getState().isPictureAspectRatioLocked;
    const ratio = startW / (startH || 1);

    let lastW = startW;
    let lastH = startH;
    let lastLeft = startLeft;
    let lastTop = startTop;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startX) / zoomFactor;
      const dy = (moveEvent.clientY - startY) / zoomFactor;
      let newW = startW;
      let newH = startH;
      let newLeft = startLeft;
      let newTop = startTop;

      if (handle.includes('e')) newW = Math.max(40, startW + dx);
      if (handle.includes('w')) {
        const maxDx = startW - 40;
        const clampedDx = Math.min(maxDx, dx);
        newW = startW - clampedDx;
        newLeft = startLeft + clampedDx;
      }
      if (handle.includes('s')) newH = Math.max(30, startH + dy);
      if (handle.includes('n')) {
        const maxDy = startH - 30;
        const clampedDy = Math.min(maxDy, dy);
        newH = startH - clampedDy;
        newTop = startTop + clampedDy;
      }

      if (lockAspect && handle.length === 2) {
        newH = Math.round(newW / ratio);
        if (handle.includes('n')) {
          newTop = startTop + (startH - newH);
        }
      }

      lastW = Math.round(newW);
      lastH = Math.round(newH);
      lastLeft = Math.round(newLeft);
      lastTop = Math.round(newTop);

      setImageOverlay((prev: any) =>
        prev ? { ...prev, left: lastLeft, top: lastTop, width: lastW, height: lastH } : null
      );
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      const cur = imageOverlayRef.current;
      if (cur) {
        const updated = TauriDocxService.getEngine().setPictureDimensions(
          lastW,
          lastH,
          imageOverlay.id,
          { x: lastLeft, y: lastTop }
        );
        setPages([...updated]);
        syncContentFromPages(updated);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleImageDragStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!imageOverlay) return;

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startLeft = imageOverlay.left;
    const startTop = imageOverlay.top;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startClientX) / zoomFactor;
      const dy = (moveEvent.clientY - startClientY) / zoomFactor;
      const newX = Math.round(startLeft + dx);
      const newY = Math.round(startTop + dy);

      setImageOverlay((prev: any) => (prev ? { ...prev, left: newX, top: newY } : null));
    };

    const onMouseUp = (upEvent: MouseEvent) => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      const dx = (upEvent.clientX - startClientX) / zoomFactor;
      const dy = (upEvent.clientY - startClientY) / zoomFactor;
      const finalX = Math.round(startLeft + dx);
      const finalY = Math.round(startTop + dy);

      TauriDocxService.positionElement({ x: finalX, y: finalY }, imageOverlay.id).then((updated) => {
        setPages([...updated]);
        syncContentFromPages(updated);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
      });
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleImageRotateStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!imageOverlay) return;

    const centerX = imageOverlay.left + imageOverlay.width / 2;
    const centerY = imageOverlay.top + imageOverlay.height / 2;
    let latestAngle = imageOverlay.rotation || 0;
    setRotatingState({ id: imageOverlay.id, angle: latestAngle, isSnapped: latestAngle % 90 === 0 });

    const onMouseMove = (moveEvent: MouseEvent) => {
      const canvasEl = canvasRefs.current[imageOverlay.pageIndex || 0];
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      const mouseCanvasX = (moveEvent.clientX - rect.left) / zoomFactor;
      const mouseCanvasY = (moveEvent.clientY - rect.top) / zoomFactor;

      const angleRad = Math.atan2(mouseCanvasY - centerY, mouseCanvasX - centerX);
      let rawAngle = Math.round((angleRad * 180) / Math.PI + 90);
      const { angle, isSnapped } = snapToMultiplesOf90(rawAngle, moveEvent.shiftKey);
      latestAngle = angle;

      setRotatingState({ id: imageOverlay.id, angle, isSnapped });
      setImageOverlay((prev: any) => (prev ? { ...prev, rotation: angle } : null));
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      setRotatingState(null);
      const cur = imageOverlayRef.current;
      if (cur) {
        TauriDocxService.rotateElement(latestAngle, undefined, imageOverlay.id, true).then((updated) => {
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
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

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

    // Check if an image item was clicked
    const clickedImage = pages[pageIdx]?.items.find(
      (it): it is ({ type: 'Image' } & ImageItem) =>
        it.type === 'Image' &&
        clickX >= it.x &&
        clickX <= it.x + it.width &&
        clickY >= it.y &&
        clickY <= it.y + it.height
    );
    if (clickedImage) {
      setImageOverlay({
        id: clickedImage.id,
        pageIndex: pageIdx,
        top: clickedImage.y,
        left: clickedImage.x,
        width: clickedImage.width,
        height: clickedImage.height,
        src: clickedImage.src,
      });
      useDocumentStore.getState().setIsPictureActive(true);
      useDocumentStore.getState().setActiveTab('picture_format');
    } else if (imageOverlay) {
      setImageOverlay(null);
      useDocumentStore.getState().setIsPictureActive(false);
      const curTab = useDocumentStore.getState().activeTab;
      if (curTab === 'picture_format') {
        setActiveTab('home');
      }
    }

    const hit = TauriDocxService.getEngine().hitTest(pageIdx, clickX, clickY);

    // Clicking on commented text opens the floating comment note
    const clickedCommentText = pages[pageIdx]?.items.find(
      (it): it is ({ type: 'Text' } & TextItem) =>
        it.type === 'Text' &&
        Boolean(it.comment_id) &&
        clickX >= it.x - 4 &&
        clickX <= it.x + it.width_px + 4 &&
        clickY >= it.y - it.font_size_px * 0.95 &&
        clickY <= it.y + it.font_size_px * 0.35
    );
    if (clickedCommentText?.comment_id) {
      setOpenCommentId(clickedCommentText.comment_id);
    }

    // Ctrl+Click on Link to follow
    if (e.ctrlKey || e.metaKey) {
      const clickedLink = pages[pageIdx]?.items.find(
        (it): it is ({ type: 'Text' } & TextItem) =>
          it.type === 'Text' &&
          Boolean(it.link_url) &&
          clickX >= it.x - 6 &&
          clickX <= it.x + it.width_px + 6 &&
          clickY >= it.y - it.font_size_px * 0.95 &&
          clickY <= it.y + it.font_size_px * 0.35
      );
      if (clickedLink?.link_url) {
        isDraggingRef.current = false;
        const linkUrl = clickedLink.link_url;
        if (linkUrl.startsWith('#')) {
          const targetBm = linkUrl.substring(1);
          const newCaret = TauriDocxService.goToBookmark(targetBm);
          setCaret(newCaret);
          setIsCaretVisible(true);
        } else {
          window.open(linkUrl, '_blank', 'noopener,noreferrer');
        }
        return;
      }
    }

    if (e.detail === 2) {
      isDraggingRef.current = false;
      hasDraggedRef.current = true;

      // Double-click: Check if clicked a bookmark tag or a hyperlink to edit!
      const clickedTextItem = pages[pageIdx]?.items.find(
        (it): it is ({ type: 'Text' } & TextItem) =>
          it.type === 'Text' &&
          (Boolean(it.bookmark_name) || Boolean(it.link_url)) &&
          clickX >= it.x - 8 &&
          clickX <= it.x + it.width_px + 8 &&
          clickY >= it.y - it.font_size_px * 0.95 &&
          clickY <= it.y + it.font_size_px * 0.35
      );

      if (clickedTextItem?.bookmark_name) {
        useDocumentStore.getState().setBookmarksModalOpen(true, clickedTextItem.bookmark_name);
        return;
      }

      if (clickedTextItem?.link_url) {
        const fullLinkText = pages[pageIdx]?.items
          .filter(
            (it): it is ({ type: 'Text' } & TextItem) =>
              it.type === 'Text' &&
              it.link_url === clickedTextItem.link_url &&
              it.block_idx === clickedTextItem.block_idx
          )
          .map((it) => it.text)
          .join('') || clickedTextItem.text;

        useDocumentStore.getState().setLinkModalOpen(true, clickedTextItem.link_url, fullLinkText);
        return;
      }

      // Double-click: Select word at caret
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
      syncTableState();

      pages.forEach((page, idx) => {
        const canvas = canvasRefs.current[idx];
        if (canvas) renderPageCanvas(page, canvas);
      });
    };

    const handleGlobalMouseUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        notifySelectionChange();
        syncTableState();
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
  const handlePageDoubleClick = (e: React.MouseEvent<HTMLDivElement>, pageIndex: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / zoomFactor;
    const clickY = (e.clientY - rect.top) / zoomFactor;

    const page = pages.find((p) => p.page_index === pageIndex);
    if (!page) return;

    const clickedItem = page.items.find((item) => {
      if (item.type !== 'Text') return false;
      const itemTop = item.y - item.font_size_px * 0.88;
      const itemBottom = item.y + item.font_size_px * 0.3;
      const itemLeft = item.x - 6;
      const itemRight = item.x + (item.width_px || 40) + 6;
      return clickX >= itemLeft && clickX <= itemRight && clickY >= itemTop && clickY <= itemBottom;
    });

    if (clickedItem && clickedItem.type === 'Text') {
      if (clickedItem.bookmark_name) {
        if (onOpenBookmarkModal) {
          onOpenBookmarkModal(clickedItem.bookmark_name);
        } else {
          useDocumentStore.getState().setBookmarksModalOpen(true, clickedItem.bookmark_name);
        }
        return;
      }
      if (clickedItem.link_url) {
        if (onOpenLinkModal) {
          onOpenLinkModal(clickedItem.link_url);
        } else {
          const fullLinkText = page.items
            .filter(
              (it): it is ({ type: 'Text' } & TextItem) =>
                it.type === 'Text' &&
                it.link_url === clickedItem.link_url &&
                it.block_idx === clickedItem.block_idx
            )
            .map((it) => it.text)
            .join('') || clickedItem.text;
          useDocumentStore.getState().setLinkModalOpen(true, clickedItem.link_url, fullLinkText);
        }
        return;
      }
    }
  };

  const handlePageClick = async (e: React.MouseEvent<HTMLDivElement>, pageIdx: number) => {
    handleDeselectIllustration();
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
    if (imageOverlayRef.current && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      handleDeleteImage();
      return;
    }
    if (imageOverlayRef.current && e.key === 'Escape') {
      e.preventDefault();
      handleDeselectImage();
      return;
    }
    if (activeIllustrationId && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      handleDeleteIllustration(activeIllustrationId);
      return;
    }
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
        useDocumentStore.getState().refreshHistory();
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
        useDocumentStore.getState().refreshHistory();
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
        useDocumentStore.getState().refreshHistory();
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
        setPages([...res.pages]);
        syncFormatting(res.formatting);
        useDocumentStore.getState().refreshHistory();
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        return;
      }
      if (key === 'u') {
        e.preventDefault();
        const res = await TauriDocxService.applyFormat('underline');
        setPages([...res.pages]);
        syncFormatting(res.formatting);
        useDocumentStore.getState().refreshHistory();
        requestAnimationFrame(() => {
          res.pages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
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
          useDocumentStore.getState().refreshHistory();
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
            useDocumentStore.getState().refreshHistory();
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
      useDocumentStore.getState().refreshHistory();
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
      useDocumentStore.getState().refreshHistory();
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
      useDocumentStore.getState().refreshHistory();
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
      useDocumentStore.getState().refreshHistory();
      setCaret(TauriDocxService.getEngine().getCaretRect());
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        res.pages.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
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
      useDocumentStore.getState().refreshHistory();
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
          useDocumentStore.getState().refreshHistory();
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
            useDocumentStore.getState().refreshHistory();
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
              useDocumentStore.getState().refreshHistory();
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
          useDocumentStore.getState().refreshHistory();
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
        useDocumentStore.getState().refreshHistory();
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
        setPages([...updatedPages]);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncContentFromPages(updatedPages);
        setIsCaretVisible(true);
        requestAnimationFrame(() => {
          updatedPages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        useDocumentStore.getState().refreshHistory();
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
        setIsCaretVisible(true);
        requestAnimationFrame(() => {
          updatedPages.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        useDocumentStore.getState().refreshHistory();
      } catch (err) {
        console.warn('insertTable:', err);
      }
    },

    formatTable: async (stylePreset: string, themeColor?: string) => {
      const activeColor = themeColor || useDocumentStore.getState().tableThemeColor;
      const updated = await TauriDocxService.formatTable(stylePreset, activeColor);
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
      const activeColor = themeColor || useDocumentStore.getState().tableThemeColor;
      const updated = await TauriDocxService.updateTableStyleOptions(options, activeColor);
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

    insertImage: async (src: string, width: number = 350, height: number = 220) => {
      const updated = await TauriDocxService.insertImage(src, width, height);
      setPages([...updated]);
      const newCaret = TauriDocxService.getEngine().getCaretRect();
      setCaret(newCaret);
      syncContentFromPages(updated);
      const imgBlock = TauriDocxService.getEngine().getImage();
      const pageIdx = newCaret.page_index || 0;
      const imgItem = updated[pageIdx]?.items.find((it): it is ({ type: 'Image' } & ImageItem) => it.type === 'Image' && it.id === imgBlock?.id) ||
        updated.flatMap((p) => p.items).find((it): it is ({ type: 'Image' } & ImageItem) => it.type === 'Image');
      setImageOverlay({
        id: imgBlock?.id || imgItem?.id || `img-${Date.now()}`,
        pageIndex: pageIdx,
        top: imgItem?.y ?? newCaret.y,
        left: imgItem?.x ?? newCaret.x,
        width: imgItem?.width ?? width,
        height: imgItem?.height ?? height,
        src,
      });
      useDocumentStore.getState().setIsPictureActive(true);
      useDocumentStore.getState().setActiveTab('picture_format');
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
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
    previewWordArt: async (preset: string) => {
      const updated = await TauriDocxService.previewWordArt(preset);
      setPages([...updated]);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },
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
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertPageBreak: async (style?: 'dotted' | 'solid') => {
      const updated = await TauriDocxService.insertPageBreak(style || 'dotted');
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertBookmark: (name: string) => {
      const updated = TauriDocxService.insertBookmark(name);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertLink: (url: string, displayText?: string) => {
      const updated = TauriDocxService.insertLink(url, displayText);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertComment: (commentText: string, author?: string) => {
      const updated = TauriDocxService.insertComment(commentText, author);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      for (const p of updated) {
        if (p.comments && p.comments.length > 0) {
          const latest = p.comments[p.comments.length - 1];
          setOpenCommentId(latest.id);
          break;
        }
      }
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertColumnBreak: async (options?: {
      style?: 'dotted' | 'solid' | 'dashed' | 'clean';
      spacing?: 'compact' | 'normal' | 'generous';
      label?: string;
    }) => {
      const updated = await TauriDocxService.insertColumnBreak(options);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertTextBox: async (style: string = 'simple') => {
      const updated = await TauriDocxService.insertTextBox(style);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertWordArt: async (stylePreset: string = 'blue_gradient') => {
      const updated = await TauriDocxService.insertWordArt(stylePreset);
      setPages([...updated]);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    setParagraphIndent: async (type: 'left' | 'right', val: number) => {
      const updated = await TauriDocxService.setParagraphIndent(type, val);
      setPages(updated);
    },

    setParagraphSpacing: async (type: 'before' | 'after', val: number) => {
      const updated = await TauriDocxService.setParagraphSpacing(type, val);
      setPages(updated);
    },

    rotateElement: async (deg: number, flip?: 'x' | 'y', isAbsolute?: boolean) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.rotateElement(deg, flip, activeId, isAbsolute);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    alignElement: async (align: string) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.alignElement(align, activeId);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    wrapTextElement: async (mode: string) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.wrapElement(mode, activeId);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    positionElement: async (pos: string) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.positionElement(pos, activeId);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    bringForwardElement: async (sendToFront?: boolean) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.arrangeElementLayer(sendToFront ? 'front' : 'forward', activeId);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    sendBackwardElement: async (sendToBack?: boolean) => {
      const activeId = imageOverlay?.id || activeIllustrationId || undefined;
      const updated = await TauriDocxService.arrangeElementLayer(sendToBack ? 'back' : 'backward', activeId);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    groupElements: () => {},

    // SmartArt, Chart & Icons
    insertSmartArt: async (layout?: string, theme?: string) => {
      const chosenTheme = theme || 'colorful';
      const chosenLayout = layout || 'basic_list';
      const updated = await TauriDocxService.insertSmartArt(chosenLayout, chosenTheme);
      setPages([...updated]);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.illustrationType === 'smartart');
      if (ill) setActiveIllustrationId(ill.id);
      setIsSmartArtActive(true);
      setIsChartActive(false);
      setIsDrawingActive(false);
      setActiveTab('smartart_design');
      setSmartArtLayout(chosenLayout as any);
      setSmartArtColorTheme(chosenTheme);
      if (ill?.data?.items) setSmartArtItems(ill.data.items);
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertChart: async (type?: string) => {
      const updated = await TauriDocxService.insertChart(type);
      setPages([...updated]);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.illustrationType === 'chart');
      if (ill) setActiveIllustrationId(ill.id);
      setIsChartActive(true);
      setIsSmartArtActive(false);
      setIsDrawingActive(false);
      setActiveTab('chart_design');
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
      useDocumentStore.getState().refreshHistory();
    },

    insertDrawing: async (dataUrl: string, width?: number, height?: number, drawingData?: any) => {
      const updated = await TauriDocxService.insertDrawing(dataUrl, width, height, drawingData);
      setPages([...updated]);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.illustrationType === 'drawing');
      if (ill) setActiveIllustrationId(ill.id);
      setIsDrawingActive(true);
      setIsSmartArtActive(false);
      setIsChartActive(false);
      setActiveTab('drawing_tools');
      setCaret(TauriDocxService.getEngine().getCaretRect());
      syncContentFromPages(updated);
      setIsCaretVisible(true);
      useDocumentStore.getState().refreshHistory();
    },

    insertIcon: async (svgHtml: string) => {
      try {
        let dataUri = '';
        if (svgHtml && svgHtml.includes('<svg')) {
          const match = svgHtml.match(/<svg[\s\S]*?<\/svg>/i);
          if (match) {
            dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(match[0])}`;
          }
        }
        if (!dataUri && svgHtml && svgHtml.startsWith('data:image')) {
          dataUri = svgHtml;
        }

        let updated: PageDisplayList[];
        if (dataUri) {
          updated = await TauriDocxService.insertImage(dataUri, 64, 64);
        } else {
          updated = await TauriDocxService.insertHtml(svgHtml || '★');
        }

        setPages([...updated]);
        setCaret(TauriDocxService.getEngine().getCaretRect());
        syncContentFromPages(updated);
        setIsCaretVisible(true);
        requestAnimationFrame(() => {
          updated.forEach((p, idx) => {
            const c = canvasRefs.current[idx];
            if (c) renderPageCanvas(p, c);
          });
        });
        useDocumentStore.getState().refreshHistory();
      } catch (err) {
        console.warn('insertIcon error:', err);
      }
    },

    updateActiveSmartArt: async (layout?: string, theme?: string) => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.updateActiveSmartArt(layout, theme, activeId);
      setPages(updated);
      if (theme) setSmartArtColorTheme(theme);
      if (layout) setSmartArtLayout(layout as any);
      syncContentFromPages(updated);
    },

    updateSmartArtItems: async (items: SmartArtItem[]) => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.updateSmartArtItems(items, activeId);
      setPages(updated);
      setSmartArtItems(items);
      syncContentFromPages(updated);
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
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.addSmartArtShape(activeId);
      setPages(updated);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.id === activeId);
      if (ill?.data?.items) setSmartArtItems(ill.data.items);
      syncContentFromPages(updated);
    },

    promoteSmartArtItem: async () => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.promoteSmartArtItem(activeId);
      setPages(updated);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.id === activeId);
      if (ill?.data?.items) setSmartArtItems(ill.data.items);
      syncContentFromPages(updated);
    },

    demoteSmartArtItem: async () => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.demoteSmartArtItem(activeId);
      setPages(updated);
      const ill = updated.flatMap((p) => p.items).find((it): it is IllustrationItem => it.type === 'Illustration' && it.id === activeId);
      if (ill?.data?.items) setSmartArtItems(ill.data.items);
      syncContentFromPages(updated);
    },

    resetSmartArt: async () => {
      const activeId = activeIllustrationId || undefined;
      const updated = await TauriDocxService.resetSmartArt(activeId);
      setPages(updated);
      setSmartArtLayout('basic_list');
      setSmartArtColorTheme('colorful');
      syncContentFromPages(updated);
    },

    updateActiveDrawing: async (updates?: any) => {
      const activeId = useDocumentStore.getState().activeIllustrationId;
      const updated = await TauriDocxService.updateActiveDrawing(updates, activeId || undefined);
      setPages([...updated]);
      syncContentFromPages(updated);
    },

    deleteActiveIllustration: async () => {
      const activeId = useDocumentStore.getState().activeIllustrationId;
      if (activeId) {
        await handleDeleteIllustration(activeId);
      }
    },

    // Picture Format
    applyPictureStyle: async (styleId: string) => {
      const updated = await TauriDocxService.applyPictureStyle(styleId, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureBorder: async (color: string, width?: number, style?: string) => {
      const updated = await TauriDocxService.applyPictureBorder(color, width, style, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureEffect: async (effectId: string) => {
      const updated = await TauriDocxService.applyPictureEffect(effectId, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureCorrection: async (brightness: number, contrast: number) => {
      const updated = await TauriDocxService.applyPictureCorrection(brightness, contrast, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureColor: async (preset: string) => {
      const updated = await TauriDocxService.applyPictureColor(preset, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureArtisticEffect: async (effectId: string) => {
      const updated = await TauriDocxService.applyPictureArtisticEffect(effectId, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    resetPicture: async () => {
      const updated = await TauriDocxService.resetPicture(imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    changePicture: async (newSrc: string) => {
      const updated = await TauriDocxService.changePicture(newSrc, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      setImageOverlay((prev: any) => (prev ? { ...prev, src: newSrc } : null));
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    setPictureAltText: async (alt: string) => {
      await TauriDocxService.setPictureAltText(alt, imageOverlay?.id);
    },

    setPictureDimensions: async (width?: number, height?: number) => {
      const updated = await TauriDocxService.setPictureDimensions(width, height, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      setImageOverlay((prev: any) => (prev ? { ...prev, width: width ?? prev.width, height: height ?? prev.height } : null));
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    applyPictureCrop: async (type: string, value?: any) => {
      const updated = await TauriDocxService.applyPictureCrop(type, value, imageOverlay?.id);
      setPages([...updated]);
      syncContentFromPages(updated);
      requestAnimationFrame(() => {
        updated.forEach((p, idx) => {
          const c = canvasRefs.current[idx];
          if (c) renderPageCanvas(p, c);
        });
      });
    },

    deleteImage: handleDeleteImage,
    deletePicture: handleDeleteImage,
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

  // Watch for Header & Footer changes
  useEffect(() => {
    const updated = TauriDocxService.setHeaderFooter(
      metadata.headerText || '',
      metadata.footerText || '',
      metadata.showHeader ?? false,
      metadata.showFooter ?? false
    );
    setPages([...updated]);
    requestAnimationFrame(() => {
      updated.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvas(p, c);
      });
    });
  }, [
    metadata.headerText,
    metadata.footerText,
    metadata.showHeader,
    metadata.showFooter,
    renderPageCanvas,
  ]);

  // Watch for Page Number changes
  useEffect(() => {
    const updated = TauriDocxService.setPageNumber(
      metadata.pageNumberFormat || 'none',
      metadata.pageNumberPosition || 'right'
    );
    setPages([...updated]);
    requestAnimationFrame(() => {
      updated.forEach((p, idx) => {
        const c = canvasRefs.current[idx];
        if (c) renderPageCanvas(p, c);
      });
    });
  }, [metadata.pageNumberFormat, metadata.pageNumberPosition, renderPageCanvas]);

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
      id="docx-canvas-scroll-container"
      className={`flex-1 overflow-auto relative flex flex-col items-center py-8 select-none transition-colors duration-200 ${
        isDarkCanvas ? 'bg-[#1E1E1E]' : 'bg-[#EBF0F5]'
      }`}
      style={{
        minHeight: '100%',
      }}
      onClick={(e) => {
        // If clicking on the canvas background outside page sheets
        if (e.target === e.currentTarget) {
          handleDeselectIllustration();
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
            handleDeselectIllustration();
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
            onDoubleClick={(e) => handlePageDoubleClick(e, page.page_index)}
            onContextMenu={(e) => handleContextMenu(e, page.page_index)}
          >
            {/* Native Hardware-Accelerated 2D Canvas */}
            <canvas
              ref={(el) => {
                canvasRefs.current[idx] = el;
              }}
              className="absolute inset-0 block pointer-events-none"
            />

            {/* Document Comments: Single yellow speech icon + toggled floating note with top-left kink and close X */}
            {page.comments && page.comments.map((comment) => {
              const isOpen = openCommentId === comment.id;
              const isNearRightEdge = comment.x + 260 > page.width_px;
              const cardLeft = isNearRightEdge ? Math.max(12, comment.x - 260) : Math.min(page.width_px - 260, comment.x + 20);
              const cardTop = Math.max(8, comment.y - 12);

              return (
                <div
                  key={comment.id}
                  className="absolute pointer-events-auto z-30"
                  style={{ left: `${comment.x}px`, top: `${comment.y}px` }}
                >
                  {/* Single Yellow Speech Icon Button */}
                  <button
                    type="button"
                    title={`Comment by ${comment.author}: ${comment.text}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenCommentId(isOpen ? null : comment.id);
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    className={`w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-md flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 ${
                      isOpen
                        ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-300 ring-offset-1 border border-amber-500'
                        : 'bg-[#FACC15] hover:bg-[#EAB308] text-amber-950 border border-amber-400'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 fill-current" />
                  </button>

                  {/* Floating Yellow Sticky Note with Top-Left Kink and Close X */}
                  {isOpen && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      onMouseDown={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="absolute w-60 bg-[#FEF9C3] dark:bg-[#713F12] border border-amber-300 dark:border-amber-600 shadow-2xl rounded-tr-md rounded-br-md rounded-bl-md p-3 z-40 text-slate-900 dark:text-amber-100 select-text cursor-default backdrop-blur-sm"
                      style={{
                        left: `${cardLeft - comment.x}px`,
                        top: `${cardTop - comment.y}px`,
                      }}
                    >
                      {/* Top-Left Kink / Folded Corner */}
                      <div className="absolute -top-[1px] -left-[1px] w-4 h-4 pointer-events-none overflow-hidden">
                        <svg className="w-4 h-4 drop-shadow-[1px_1px_1px_rgba(0,0,0,0.12)]" viewBox="0 0 16 16" fill="none">
                          <polygon points="0,0 16,0 0,16" className="fill-white dark:fill-slate-900" />
                          <polygon points="0,16 16,0 16,16" className="fill-amber-300 dark:fill-amber-500 stroke-amber-400 dark:stroke-amber-600" strokeWidth="0.8" />
                        </svg>
                      </div>

                      {/* Header: Author, Date, Close Button */}
                      <div className="flex items-center justify-between gap-1 pb-1.5 border-b border-amber-200/70 dark:border-amber-700/70 pl-3">
                        <span className="font-semibold text-xs text-amber-950 dark:text-amber-100 truncate">
                          {comment.author}
                        </span>
                        <div className="flex items-center gap-1.5 ml-auto">
                          <span className="text-[10px] text-amber-800/80 dark:text-amber-300/80">
                            {comment.date}
                          </span>
                          <button
                            type="button"
                            title="Close comment"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenCommentId(null);
                            }}
                            className="w-4 h-4 rounded hover:bg-amber-200/80 dark:hover:bg-amber-800/80 flex items-center justify-center text-amber-900 dark:text-amber-200 transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Quoted selected text if available */}
                      {comment.selectedText && (
                        <div className="mt-1.5 px-2 py-1 rounded bg-amber-200/60 dark:bg-amber-900/60 text-[11px] text-amber-950 dark:text-amber-200 italic border-l-2 border-amber-500 truncate">
                          "{comment.selectedText}"
                        </div>
                      )}

                      {/* Comment text body */}
                      <div className="mt-2 text-xs text-slate-800 dark:text-amber-100 leading-relaxed whitespace-pre-wrap">
                        {comment.text}
                      </div>

                      {/* Bottom actions: Delete button */}
                      <div className="mt-2.5 pt-1.5 border-t border-amber-200/60 dark:border-amber-700/60 flex justify-end">
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            setOpenCommentId(null);
                            const updated = await TauriDocxService.deleteComment(comment.id);
                            setPages([...updated]);
                            syncContentFromPages(updated);
                          }}
                          className="text-[10px] text-red-600 hover:text-red-700 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-2.5 h-2.5" /> Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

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

            {/* Hybrid HTML DOM Illustrations (SmartArt, Chart, Drawing) */}
            {page.items
              .filter((it): it is IllustrationItem => it.type === 'Illustration')
              .map((ill) => {
                const isSelected = activeIllustrationId === ill.id;
                const isResizingThis = resizingIllustration?.id === ill.id;
                const isRotatingThis = rotatingState?.id === ill.id;
                const displayX = isResizingThis ? resizingIllustration.x : ill.x;
                const displayY = isResizingThis ? resizingIllustration.y : ill.y;
                const displayW = isResizingThis ? resizingIllustration.width : ill.width;
                const displayH = isResizingThis ? resizingIllustration.height : ill.height;
                const currentDisplayIll = { ...ill, x: displayX, y: displayY, width: displayW, height: displayH };

                return (
                  <div
                    key={ill.id}
                    data-illustration-id={ill.id}
                    data-illustration-type={ill.illustrationType}
                    className={`absolute group select-none transition-shadow ${
                      isSelected
                        ? 'ring-2 ring-[#185ABD] ring-offset-1 shadow-lg z-30'
                        : 'hover:ring-1 hover:ring-slate-400 z-10'
                    }`}
                    style={{
                      left: `${displayX}px`,
                      top: `${displayY}px`,
                      width: `${displayW}px`,
                      height: `${displayH}px`,
                      cursor: isSelected ? 'move' : 'pointer',
                      transform: [
                        ill.rotation ? `rotate(${ill.rotation}deg)` : '',
                        ill.flipH ? 'scaleX(-1)' : '',
                        ill.flipV ? 'scaleY(-1)' : '',
                      ].filter(Boolean).join(' ') || undefined,
                      opacity: ill.opacity ?? 1,
                      zIndex: ill.zIndex ?? (isSelected ? 30 : 10),
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectIllustration(ill);
                    }}
                  >
                    {/* Render HTML Graphic */}
                    <div
                      className="w-full h-full overflow-hidden pointer-events-none flex items-center justify-center [&_.docx-smartart-container]:!w-full [&_.docx-smartart-container]:!h-full [&_.docx-smartart-container]:!max-w-full [&_.docx-chart-container]:!w-full [&_.docx-chart-container]:!h-full [&_.docx-chart-container]:!max-w-full [&_svg]:!w-full [&_svg]:!h-full"
                      dangerouslySetInnerHTML={{ __html: ill.html }}
                    />

                    {/* Live Size Pill Badge while dragging any resize handle */}
                    {isResizingThis && (
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-[11px] font-mono px-2 py-0.5 rounded shadow-lg pointer-events-none z-50 whitespace-nowrap border border-slate-700">
                        {Math.round(displayW)} × {Math.round(displayH)} px
                      </div>
                    )}

                    {/* Selected State: Drag Surface, Rotation Handle, 8 Resize Handles & Word-style Quick Action Toolbar */}
                    {isSelected && (
                      <>
                        {/* Draggable surface for moving illustration */}
                        <div
                          onMouseDown={(e) => handleIllustrationDragStart(e, currentDisplayIll)}
                          className="absolute inset-0 cursor-move pointer-events-auto z-20"
                          title="Click and drag to move illustration freely"
                        />

                        {/* Word-style Rotation Stalk & Circular Handle */}
                        <div className="pointer-events-auto">
                          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-[#185ABD] pointer-events-none z-40" />
                          <div
                            onMouseDown={(e) => handleIllustrationRotateStart(e, currentDisplayIll, idx)}
                            className={`absolute -top-7 left-1/2 -translate-x-1/2 w-5 h-5 bg-white border-2 ${
                              isRotatingThis && rotatingState?.isSnapped
                                ? 'border-emerald-500 bg-emerald-50 scale-125 ring-2 ring-emerald-300'
                                : 'border-[#185ABD] hover:border-emerald-600 hover:bg-emerald-50'
                            } rounded-full shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing pointer-events-auto z-[60] transition-all hover:scale-110`}
                            title="Click and drag to rotate illustration freely (snaps to 0°, 90°, 180°, 270°)"
                          >
                            <RotateCw className={`w-2.5 h-2.5 ${isRotatingThis && rotatingState?.isSnapped ? 'text-emerald-600' : 'text-[#185ABD]'}`} />
                          </div>

                          {/* Live Angle Pill Tooltip while actively rotating */}
                          {isRotatingThis && (
                            <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-slate-900/95 text-white text-[11px] font-mono px-2 py-0.5 rounded shadow-xl pointer-events-none z-[70] whitespace-nowrap border border-slate-700 flex items-center gap-1.5 animate-in fade-in duration-75">
                              <span className="font-semibold">{rotatingState?.angle}°</span>
                              {rotatingState?.isSnapped && (
                                <span className="text-emerald-400 font-bold text-[10px] tracking-wide bg-emerald-950/80 px-1 py-0.2 rounded border border-emerald-500/40">
                                  SNAP
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* 8 Resize Handles */}
                        <div
                          className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-nwse-resize z-40 shadow-xs pointer-events-auto"
                          onMouseDown={(e) => handleIllustrationResize(e, currentDisplayIll, 'nw')}
                        />
                        <div
                          className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-ns-resize z-40 shadow-xs pointer-events-auto"
                          onMouseDown={(e) => handleIllustrationResize(e, currentDisplayIll, 'n')}
                        />
                        <div
                          className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-nesw-resize z-40 shadow-xs pointer-events-auto"
                          onMouseDown={(e) => handleIllustrationResize(e, currentDisplayIll, 'ne')}
                        />
                        <div
                          className="absolute top-1/2 -translate-y-1/2 -right-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-ew-resize z-40 shadow-xs pointer-events-auto"
                          onMouseDown={(e) => handleIllustrationResize(e, currentDisplayIll, 'e')}
                        />
                        <div
                          className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-nwse-resize z-40 shadow-xs pointer-events-auto"
                          onMouseDown={(e) => handleIllustrationResize(e, currentDisplayIll, 'se')}
                        />
                        <div
                          className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-ns-resize z-40 shadow-xs pointer-events-auto"
                          onMouseDown={(e) => handleIllustrationResize(e, currentDisplayIll, 's')}
                        />
                        <div
                          className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-nesw-resize z-40 shadow-xs pointer-events-auto"
                          onMouseDown={(e) => handleIllustrationResize(e, currentDisplayIll, 'sw')}
                        />
                        <div
                          className="absolute top-1/2 -translate-y-1/2 -left-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-ew-resize z-40 shadow-xs pointer-events-auto"
                          onMouseDown={(e) => handleIllustrationResize(e, currentDisplayIll, 'w')}
                        />

                        {/* Floating Quick Action Toolbar - positioned collision-free from rotation handle */}
                        <div
                          className={`absolute flex items-center gap-1.5 bg-white dark:bg-[#252526] text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-md shadow-lg pointer-events-auto select-none text-[11px] border border-slate-200/90 dark:border-slate-700 whitespace-nowrap z-50 transition-opacity duration-150 ${
                            isRotatingThis || isResizingThis ? 'opacity-0 pointer-events-none' : 'opacity-100'
                          } ${displayY < 65 ? '-bottom-12 left-0' : '-top-[58px] left-0'}`}
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div
                            onMouseDown={(e) => handleIllustrationDragStart(e, currentDisplayIll)}
                            className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-[#185ABD] px-1.5 py-0.5 rounded cursor-move select-none transition"
                            title="Drag to reposition illustration freely"
                          >
                            <Move className="w-3.5 h-3.5 text-[#185ABD]" />
                            <span className="font-medium text-[10px]">Drag</span>
                          </div>
                          <span className="text-slate-300 dark:text-slate-600">|</span>
                          <span className="font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] font-medium">
                            {Math.round(displayW)} × {Math.round(displayH)} px
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">|</span>

                          {ill.illustrationType === 'smartart' && (
                            <button
                              onClick={() => {
                                useDocumentStore.getState().setActiveTab('smartart_design');
                                useDocumentStore.getState().setSmartArtTextPaneOpen(true);
                              }}
                              className="px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-[11px] text-[#185ABD] dark:text-[#60A5FA] font-medium transition cursor-pointer"
                              title="Open SmartArt Text Pane"
                            >
                              Text Pane
                            </button>
                          )}
                          {ill.illustrationType === 'chart' && (
                            <button
                              onClick={() => {
                                useDocumentStore.getState().setActiveTab('chart_design');
                                useDocumentStore.getState().setChartDataEditorOpen(true);
                              }}
                              className="px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-[11px] text-[#185ABD] dark:text-[#60A5FA] font-medium transition cursor-pointer"
                              title="Edit Chart Data in Grid"
                            >
                              Edit Data
                            </button>
                          )}
                          {ill.illustrationType === 'drawing' && (
                            <button
                              onClick={() => useDocumentStore.getState().setActiveTab('drawing_tools')}
                              className="px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-[11px] text-[#185ABD] dark:text-[#60A5FA] font-medium transition cursor-pointer"
                              title="Format Drawing Tools"
                            >
                              Drawing Tools
                            </button>
                          )}
                          {ill.illustrationType === ('equation' as any) && (
                            <span className="px-1.5 py-0.5 rounded text-[11px] text-[#185ABD] dark:text-[#60A5FA] font-medium">
                              LaTeX Math
                            </span>
                          )}

                          <span className="text-slate-300 dark:text-slate-600">|</span>
                          <button
                            type="button"
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteIllustration(ill.id);
                            }}
                            className="flex items-center gap-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950 px-1.5 py-0.5 rounded font-medium transition cursor-pointer"
                            title="Delete Illustration"
                          >
                            <Trash2 className="w-3.5 h-3.5 pointer-events-none" />
                            <span className="pointer-events-none font-medium">Delete</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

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
                isRotating={Boolean(rotatingState && rotatingState.id === imageOverlay.id)}
                rotationAngle={(rotatingState && rotatingState.id === imageOverlay.id) ? rotatingState.angle : imageOverlay.rotation}
                isSnapped={Boolean(rotatingState && rotatingState.id === imageOverlay.id && rotatingState.isSnapped)}
                onResizeStart={handleImageResizeStart}
                onDragStart={handleImageDragStart}
                onRotateStart={handleImageRotateStart}
                onOpenCrop={() => useDocumentStore.getState().setCropDialogOpen(true)}
                onOpenPictureFormat={() => useDocumentStore.getState().setActiveTab('picture_format')}
                onDelete={(id) => handleDeleteImage(id || imageOverlay?.id)}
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
