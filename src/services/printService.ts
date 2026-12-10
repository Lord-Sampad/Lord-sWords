import {
  TauriDocxService,
  PageDisplayList,
  ImageItem,
  IllustrationItem,
  TextItem,
} from './tauriDocxService';
import {
  WORDART_CONFIGS,
  drawPageBorderOnCanvas,
  imageElementCache,
} from '../components/canvas/canvasUtils';
import { useDocumentStore } from '../store/documentStore';
import { PageSize, PageOrientation } from '../types/document';

export { imageElementCache };

export interface WordBoundingBox {
  word: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PageRenderOptions {
  dpr?: number;
  fitParent?: boolean;
  isDarkCanvas?: boolean;
  isGridlinesVisible?: boolean;
  isImmersiveLearningActive?: boolean;
  immersivePageColor?: string;
  immersiveSyllables?: boolean;
  immersiveTextSpacing?: boolean;
  viewMode?: string;
  isSpellCheckEnabled?: boolean;
  checkWord?: (word: string) => boolean;
  isPreviewResultsActive?: boolean;
  isMergeFieldHighlighted?: boolean;
  recipients?: any[];
  currentRecipientIndex?: number;
  skipOverlays?: boolean;
  skipSelection?: boolean;
  pageNumberPosition?: 'left' | 'center' | 'right';
  activeImageOverlayId?: string;
  onMisspelledBoxes?: (pageIdx: number, boxes: WordBoundingBox[]) => void;
  onImageLoad?: (pageIdx: number) => void;
}

/**
 * Phonetic syllable syllabifier for Immersive Reader Learning Tools.
 * Inserts subtle middle dots (·) between word syllables for enhanced reading fluency.
 */
function syllabifyWord(word: string): string {
  if (word.length <= 3) return word;
  return word
    .replace(/([aeiouy]+)([^aeiouy]{2,})([aeiouy]+)/gi, '$1·$2$3')
    .replace(/([aeiouy]+)([^aeiouy])([aeiouy]+)/gi, '$1·$2$3');
}

function syllabifyText(text: string): string {
  if (!text) return '';
  return text.replace(/\b([a-zA-Z]{4,})\b/g, (match) => syllabifyWord(match));
}

export type PageFilterMode = 'all' | 'odd' | 'even';

export interface PrintOptions {
  title?: string;
  pageSize?: PageSize;
  orientation?: PageOrientation;
  pageRange?: 'all' | 'current' | 'custom';
  customRange?: string; // e.g. "1-3, 6"
  pageFilter?: PageFilterMode;
  currentPage?: number;
  copies?: number;
  pageNumberPosition?: 'left' | 'center' | 'right';
  collation?: 'collated' | 'uncollated';
  pagesPerSheet?: 1 | 2 | 4 | 6;
  colorMode?: 'color' | 'grayscale';
  includeComments?: boolean;
}

function drawWavySquiggle(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  width: number,
  color: string = '#DC2626'
) {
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
}

/**
 * Universal document page canvas renderer.
 * Renders a PageDisplayList to an HTMLCanvasElement with full high-DPI fidelity,
 * matching 100% of DocumentCanvas capabilities: typography, tables, WordArt,
 * text effects, image filters, image crops, shapes, shadows, borders, watermarks,
 * and page borders.
 */
export function renderDocumentPage(
  page: PageDisplayList,
  canvas: HTMLCanvasElement,
  options: PageRenderOptions = {}
): void {
  const dpr = options.dpr || window.devicePixelRatio || 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = page.width_px;
  const h = page.height_px;

  // Set physical pixel buffer size
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);

  // Set CSS display size
  if (options.fitParent) {
    canvas.style.width = '100%';
    canvas.style.height = '100%';
  } else {
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if ('textRendering' in ctx) {
    (ctx as any).textRendering = 'optimizeLegibility';
  }

  // Clear & Background
  const isDarkCanvas = options.isDarkCanvas ?? false;
  let bgColor = isDarkCanvas ? '#2D2D2D' : page.bg_color || '#FFFFFF';
  if (options.isImmersiveLearningActive) {
    if (options.immersivePageColor === 'sepia') bgColor = '#FBF0D9';
    else if (options.immersivePageColor === 'dark') bgColor = '#1A1A1A';
    else if (options.immersivePageColor === 'mint') bgColor = '#E2F0D9';
  }
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  // Gridlines (optional, skipped during clean print)
  if (options.isGridlinesVisible) {
    ctx.save();
    ctx.strokeStyle =
      isDarkCanvas || (options.isImmersiveLearningActive && options.immersivePageColor === 'dark')
        ? 'rgba(255, 255, 255, 0.09)'
        : 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 0.75;
    const gridStep = 24;
    const marginL = 96;
    const marginR = w - 96;
    const marginT = 96;
    const marginB = h - 96;
    ctx.beginPath();
    for (let x = marginL; x <= marginR; x += gridStep) {
      ctx.moveTo(x, marginT);
      ctx.lineTo(x, marginB);
    }
    for (let y = marginT; y <= marginB; y += gridStep) {
      ctx.moveTo(marginL, y);
      ctx.lineTo(marginR, y);
    }
    ctx.stroke();
    ctx.restore();
  }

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

  // Page Border
  if (page.page_border && options.viewMode !== 'draft') {
    drawPageBorderOnCanvas(ctx, page.page_border, isDarkCanvas);
  }

  // Header Text
  if (page.header_text && options.viewMode !== 'draft') {
    ctx.save();
    ctx.font = '11px Calibri, sans-serif';
    ctx.fillStyle = isDarkCanvas ? '#94A3B8' : '#64748B';
    ctx.fillText(page.header_text, 96, 48);
    ctx.restore();
  }

  // Footer Text & Page Number
  if ((page.footer_text || page.page_number_text) && options.viewMode !== 'draft') {
    ctx.save();
    ctx.font = '11px Calibri, sans-serif';
    ctx.fillStyle = isDarkCanvas ? '#94A3B8' : '#64748B';
    if (page.footer_text) {
      ctx.textAlign = 'left';
      ctx.fillText(page.footer_text, 96, h - 36);
    }
    if (page.page_number_text) {
      const numPos = options.pageNumberPosition || 'right';
      ctx.textAlign = numPos === 'center' ? 'center' : numPos === 'left' ? 'left' : 'right';
      const defaultX = numPos === 'center' ? w / 2 : numPos === 'left' ? 96 : w - 96;
      ctx.fillText(page.page_number_text, page.page_number_x || defaultX, page.page_number_y || h - 36);
    }
    ctx.restore();
  }

  const pageMisspelledBoxes: WordBoundingBox[] = [];

  // PASS 1: Rectangles, lines, borders, and images (Layer 1)
  for (const item of page.items || []) {
    if (item.type === 'Rect') {
      ctx.save();
      if (item.shadow) {
        ctx.shadowColor = isDarkCanvas ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.08)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 2;
      }
      if (item.radius && !item.border_edges && typeof (ctx as any).roundRect === 'function') {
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
      // While selected in ImageOverlay, let overlay render live during drag/resize
      if (options.activeImageOverlayId && item.id === options.activeImageOverlayId) {
        continue;
      }
      ctx.save();
      let cached = imageElementCache.get(item.src);
      if (!cached) {
        cached = new Image();
        cached.crossOrigin = 'anonymous';
        cached.src = item.src;
        imageElementCache.set(item.src, cached);
        cached.onload = () => {
          options.onImageLoad?.(page.page_index);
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

        // Apply CSS-like Filters (brightness, contrast, saturation, grayscale, sepia, blur, artistic effects)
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
        else if (item.colorPreset === 'saturated') filters.push('saturate(200%)');
        else if (item.colorPreset === 'desaturated') filters.push('saturate(40%)');

        // Artistic Effects mapping
        if (item.artisticEffect === 'blur') filters.push('blur(4px)');
        else if (item.artisticEffect === 'sharpen') filters.push('contrast(175%) saturate(125%) brightness(105%)');
        else if (item.artisticEffect === 'pencil') filters.push('grayscale(100%) contrast(300%) brightness(125%)');
        else if (item.artisticEffect === 'vintage') filters.push('sepia(85%) contrast(125%) brightness(90%) hue-rotate(-15deg)');
        else if (item.artisticEffect === 'xray') filters.push('invert(100%) grayscale(100%) contrast(160%)');
        else if (item.artisticEffect === 'watercolor') filters.push('contrast(140%) saturate(190%) blur(1px)');
        else if (item.artisticEffect === 'glow_diffuse') filters.push('brightness(130%) contrast(90%) blur(1px)');
        else if (item.artisticEffect === 'cement') filters.push('grayscale(100%) contrast(200%) brightness(85%)');
        else if (item.artisticEffect === 'photocopier') filters.push('grayscale(100%) contrast(600%) brightness(95%)');

        if (filters.length > 0) {
          ctx.filter = filters.join(' ');
        }

        // Apply Shadows / Effects
        if (item.effectId === 'shadow_soft') {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
          ctx.shadowBlur = 16;
          ctx.shadowOffsetX = 2;
          ctx.shadowOffsetY = 8;
        } else if (item.effectId === 'shadow_hard') {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
          ctx.shadowBlur = 4;
          ctx.shadowOffsetX = 5;
          ctx.shadowOffsetY = 6;
        } else if (item.effectId === 'glow_blue') {
          ctx.shadowColor = '#2563EB';
          ctx.shadowBlur = 20;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        } else if (item.effectId === 'glow_amber') {
          ctx.shadowColor = '#F59E0B';
          ctx.shadowBlur = 20;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        } else if (item.effectId === 'glow_emerald') {
          ctx.shadowColor = '#10B981';
          ctx.shadowBlur = 20;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        } else if (item.effectId === 'shadow' || item.styleId === 'drop_shadow_rect' || item.styleId === 'matte_frame') {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
          ctx.shadowBlur = item.styleId === 'drop_shadow_rect' ? 14 : 8;
          ctx.shadowOffsetY = item.styleId === 'drop_shadow_rect' ? 6 : 3;
        } else if (item.effectId === 'glow' || item.styleId === 'glow_accent') {
          ctx.shadowColor = '#185ABD';
          ctx.shadowBlur = 14;
        }

        // Shape Clipping (Circle, Oval, Rounded, Diamond, Hexagon)
        const isOval = item.styleId === 'beveled_oval' || item.styleId === 'circle_photo' || item.effectId === 'rounded_full' || item.crop?.type === 'shape_circle';
        const isRounded = item.styleId === 'soft_edge_rect' || item.styleId === 'rounded_diagonal' || item.effectId === 'rounded_lg' || item.crop?.type === 'shape_rounded';
        const isDiamond = item.crop?.type === 'shape_diamond';
        const isHexagon = item.crop?.type === 'shape_hexagon';

        if (isOval) {
          ctx.beginPath();
          ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
          ctx.clip();
        } else if (isRounded && typeof (ctx as any).roundRect === 'function') {
          ctx.beginPath();
          (ctx as any).roundRect(item.x, item.y, item.width, item.height, 16);
          ctx.clip();
        } else if (isDiamond) {
          ctx.beginPath();
          ctx.moveTo(item.x + item.width / 2, item.y);
          ctx.lineTo(item.x + item.width, item.y + item.height / 2);
          ctx.lineTo(item.x + item.width / 2, item.y + item.height);
          ctx.lineTo(item.x, item.y + item.height / 2);
          ctx.closePath();
          ctx.clip();
        } else if (isHexagon) {
          ctx.beginPath();
          const qw = item.width * 0.25;
          ctx.moveTo(item.x + qw, item.y);
          ctx.lineTo(item.x + item.width - qw, item.y);
          ctx.lineTo(item.x + item.width, item.y + item.height / 2);
          ctx.lineTo(item.x + item.width - qw, item.y + item.height);
          ctx.lineTo(item.x + qw, item.y + item.height);
          ctx.lineTo(item.x, item.y + item.height / 2);
          ctx.closePath();
          ctx.clip();
        }

        // Source rectangle for crop calculation
        const nw = cached.naturalWidth;
        const nh = cached.naturalHeight;
        let sx = 0;
        let sy = 0;
        let sWidth = nw;
        let sHeight = nh;

        if (item.crop) {
          const crop = item.crop;
          if (crop.type === 'inset' && crop.value) {
            const topPct = Math.max(0, Math.min(90, crop.value.top || 0)) / 100;
            const bottomPct = Math.max(0, Math.min(90, crop.value.bottom || 0)) / 100;
            const leftPct = Math.max(0, Math.min(90, crop.value.left || 0)) / 100;
            const rightPct = Math.max(0, Math.min(90, crop.value.right || 0)) / 100;

            sx = nw * leftPct;
            sy = nh * topPct;
            sWidth = Math.max(1, nw * (1 - leftPct - rightPct));
            sHeight = Math.max(1, nh * (1 - topPct - bottomPct));
          } else if (typeof crop.type === 'string' && crop.type.startsWith('ratio_')) {
            let targetRatio = 1;
            if (crop.type === 'ratio_1_1') targetRatio = 1;
            else if (crop.type === 'ratio_4_3') targetRatio = 4 / 3;
            else if (crop.type === 'ratio_16_9') targetRatio = 16 / 9;
            else if (crop.type === 'ratio_3_2') targetRatio = 3 / 2;
            else if (crop.type === 'ratio_2_3') targetRatio = 2 / 3;

            const currentRatio = nw / nh;
            if (currentRatio > targetRatio) {
              sHeight = nh;
              sWidth = nh * targetRatio;
              sx = (nw - sWidth) / 2;
              sy = 0;
            } else {
              sWidth = nw;
              sHeight = nw / targetRatio;
              sx = 0;
              sy = (nh - sHeight) / 2;
            }
          }
        }

        // Draw image with source crop
        ctx.drawImage(cached, sx, sy, sWidth, sHeight, item.x, item.y, item.width, item.height);

        // Reflection effect
        if (item.effectId === 'reflection' || item.styleId === 'reflected_rounded') {
          ctx.save();
          const reflHeight = Math.min(item.height * 0.45, 55);
          const reflY = item.y + item.height + 2;
          ctx.translate(0, reflY * 2 + reflHeight);
          ctx.scale(1, -1);
          ctx.globalAlpha = 0.35;
          ctx.drawImage(cached, sx, sy, sWidth, sHeight, item.x, reflY, item.width, reflHeight);
          ctx.restore();
        }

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
            (ctx as any).roundRect(item.x, item.y, item.width, item.height, 16);
            ctx.stroke();
          } else if (isDiamond) {
            ctx.beginPath();
            ctx.moveTo(item.x + item.width / 2, item.y);
            ctx.lineTo(item.x + item.width, item.y + item.height / 2);
            ctx.lineTo(item.x + item.width / 2, item.y + item.height);
            ctx.lineTo(item.x, item.y + item.height / 2);
            ctx.closePath();
            ctx.stroke();
          } else if (isHexagon) {
            ctx.beginPath();
            const qw = item.width * 0.25;
            ctx.moveTo(item.x + qw, item.y);
            ctx.lineTo(item.x + item.width - qw, item.y);
            ctx.lineTo(item.x + item.width, item.y + item.height / 2);
            ctx.lineTo(item.x + item.width - qw, item.y + item.height);
            ctx.lineTo(item.x + qw, item.y + item.height);
            ctx.lineTo(item.x, item.y + item.height / 2);
            ctx.closePath();
            ctx.stroke();
          } else {
            ctx.strokeRect(item.x, item.y, item.width, item.height);
          }
        }
      }
      ctx.restore();
    }
  }

  // Active Selection & Search Highlights (Skipped during clean print)
  if (!options.skipSelection) {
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
  }

  if (!options.skipOverlays) {
    const searchHighlights = TauriDocxService.getSearchHighlights();
    for (const h of searchHighlights) {
      if (h.page_index === page.page_index) {
        ctx.save();
        if (h.is_active) {
          ctx.fillStyle = isDarkCanvas ? 'rgba(245, 158, 11, 0.65)' : 'rgba(255, 179, 0, 0.75)';
          ctx.fillRect(h.x, h.y, h.width, h.height);
          ctx.strokeStyle = isDarkCanvas ? '#FBBF24' : '#D97706';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(h.x, h.y, h.width, h.height);
        } else {
          ctx.fillStyle = isDarkCanvas ? 'rgba(245, 158, 11, 0.3)' : 'rgba(255, 235, 59, 0.55)';
          ctx.fillRect(h.x, h.y, h.width, h.height);
        }
        ctx.restore();
      }
    }

    // Unified Background Spans for Bookmarks and Links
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

    const textItemsWithContent = page.items.filter(
      (it): it is ({ type: 'Text' } & TextItem) =>
        it.type === 'Text' && Boolean(it.text && it.text.length > 0)
    );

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
        const itemW = it.width_px || 30;
        if (
          curCluster &&
          Math.abs(it.y - curCluster.y) <= Math.max(it.font_size_px, curCluster.fontSizePx, 14) * 0.85
        ) {
          curCluster.minX = Math.min(curCluster.minX, it.x);
          curCluster.maxX = Math.max(curCluster.maxX, it.x + itemW);
          curCluster.fontSizePx = Math.max(curCluster.fontSizePx, it.font_size_px);
        } else {
          curCluster = {
            type: 'bookmark',
            key,
            minX: it.x,
            maxX: it.x + itemW,
            y: it.y,
            fontSizePx: it.font_size_px,
          };
          bookmarkSpans.push(curCluster);
        }
      }
    }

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
        const itemW = it.width_px || 30;
        if (
          curCluster &&
          Math.abs(it.y - curCluster.y) <= Math.max(it.font_size_px, curCluster.fontSizePx, 14) * 0.85 &&
          it.x <= curCluster.maxX + 48
        ) {
          curCluster.minX = Math.min(curCluster.minX, it.x);
          curCluster.maxX = Math.max(curCluster.maxX, it.x + itemW);
          curCluster.fontSizePx = Math.max(curCluster.fontSizePx, it.font_size_px);
        } else {
          curCluster = {
            type: 'link',
            key: it.link_url!,
            minX: it.x,
            maxX: it.x + itemW,
            y: it.y,
            fontSizePx: it.font_size_px,
          };
          linkSpans.push(curCluster);
        }
      }
    }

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
  }

  // PASS 2: Foreground bullets, text, WordArt (Layer 2)
  for (let itemIdx = 0; itemIdx < (page.items || []).length; itemIdx++) {
    const item = page.items[itemIdx];
    if (item.type === 'Bullet') {
      ctx.save();
      ctx.font = `bold ${item.font_size_px}px Calibri, "Segoe UI Symbol", "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.fillStyle = isDarkCanvas ? '#E2E8F0' : item.color;
      ctx.fillText(item.text, item.x, item.y);
      ctx.restore();
    } else if (item.type === 'Text') {
      if (!item.text) {
        if (item.placeholder && !options.skipOverlays) {
          ctx.save();
          ctx.font = `italic ${item.font_size_px}px Calibri, "Segoe UI Emoji", "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", "Cambria Math", "Segoe UI", sans-serif`;
          ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = isDarkCanvas ? '#64748B' : '#94A3B8';
          ctx.fillText(item.placeholder, item.x, item.y);
          ctx.restore();
        }
        continue;
      }
      ctx.save();
      const boldStr = item.bold ? 'bold ' : '';
      const italicStr = item.italic ? 'italic ' : '';
      const cleanFamily = (item.font_family || 'Calibri').replace(/\s*\([^)]*\)/g, '').trim() || 'Calibri';
      ctx.font = `${boldStr}${italicStr}${item.font_size_px}px "${cleanFamily}", Calibri, "Noto Sans Bengali", "Nirmala UI", "Vrinda", "Segoe UI Emoji", "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", "Cambria Math", "Segoe UI", sans-serif`;
      ctx.textBaseline = 'alphabetic';

      let renderedText = item.text;
      const currentRec = options.recipients?.[options.currentRecipientIndex || 0] || options.recipients?.[0];
      if (options.isPreviewResultsActive && currentRec && renderedText.includes('«')) {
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
        options.isMergeFieldHighlighted &&
        (item.text.includes('«') || (options.isPreviewResultsActive && renderedText !== item.text))
      ) {
        ctx.fillStyle = 'rgba(199, 224, 244, 0.75)';
        ctx.fillRect(item.x - 2, item.y - item.font_size_px * 0.85, renderedWidth + 4, item.font_size_px * 1.15);
      }

      if (item.comment_id && !options.skipOverlays) {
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

      // Container contrast check: keep text dark inside light boxes
      const hasLightBackground = page.items.some(
        (it) => it.type === 'Rect' && it.block_idx === item.block_idx && it.fill_color && it.fill_color !== 'transparent'
      );
      let textColor = item.color;
      if (item.comment_id && !options.skipOverlays) {
        textColor = '#78350F';
      } else if (item.bookmark_name && !options.skipOverlays) {
        textColor = isDarkCanvas ? '#93C5FD' : '#1D4ED8';
      } else if (item.link_url && !options.skipOverlays) {
        textColor = isDarkCanvas ? '#60A5FA' : '#185ABD';
      } else if (isDarkCanvas && (item.color === '#000000' || item.color === '#1E293B') && !hasLightBackground) {
        textColor = '#E2E8F0';
      }

      // Immersive Learning Tools color overrides
      if (options.isImmersiveLearningActive) {
        if (options.immersivePageColor === 'dark' && (item.color === '#000000' || item.color === '#1E293B')) {
          textColor = '#E2E8F0';
        } else if (options.immersivePageColor === 'sepia' && (item.color === '#000000' || item.color === '#1E293B')) {
          textColor = '#3E2723';
        } else if (options.immersivePageColor === 'mint' && (item.color === '#000000' || item.color === '#1E293B')) {
          textColor = '#1A3326';
        }
      }

      // Immersive Learning Syllables split
      if (options.isImmersiveLearningActive && options.immersiveSyllables) {
        renderedText = syllabifyText(renderedText);
      }

      // WordArt rendering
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
        const applySpacing = Boolean(options.isImmersiveLearningActive && options.immersiveTextSpacing);
        if (applySpacing && 'letterSpacing' in ctx) {
          (ctx as any).letterSpacing = '1.5px';
          (ctx as any).wordSpacing = '3px';
        }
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
        if (applySpacing && 'letterSpacing' in ctx) {
          (ctx as any).letterSpacing = '0px';
          (ctx as any).wordSpacing = '0px';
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

      // Spellcheck squiggles
      if (
        options.isSpellCheckEnabled &&
        options.checkWord &&
        !options.skipOverlays &&
        renderedText &&
        !renderedText.includes('«')
      ) {
        const wordRegex = /\b([a-zA-Z]{2,})\b/g;
        let match: RegExpExecArray | null;
        while ((match = wordRegex.exec(renderedText)) !== null) {
          const matchedWord = match[1];
          if (!options.checkWord(matchedWord)) {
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

  if (options.onMisspelledBoxes) {
    options.onMisspelledBoxes(page.page_index, pageMisspelledBoxes);
  }

  ctx.restore();
}

/**
 * Asynchronously preloads all images across the target pages to ensure
 * they are completely ready in memory before canvas rendering.
 */
export async function preloadPagesImages(pages: PageDisplayList[]): Promise<void> {
  const imagesToLoad = new Set<string>();
  for (const page of pages) {
    for (const item of page.items || []) {
      if (item.type === 'Image' && item.src) {
        imagesToLoad.add(item.src);
      }
    }
  }

  if (imagesToLoad.size === 0) return;

  await Promise.all(
    Array.from(imagesToLoad).map(
      (src) =>
        new Promise<void>((resolve) => {
          let img = imageElementCache.get(src);
          if (!img) {
            img = new Image();
            img.crossOrigin = 'anonymous';
            img.src = src;
            imageElementCache.set(src, img);
          }
          if (img.complete && img.naturalWidth > 0) {
            resolve();
          } else {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          }
        })
    )
  );
}

export interface CustomRangeValidation {
  isValid: boolean;
  indices: number[];
  outOfBounds: number[];
  warning: string | null;
}

export function validateCustomPageRange(
  customRange: string,
  totalPages: number
): CustomRangeValidation {
  if (!customRange || !customRange.trim()) {
    return {
      isValid: true,
      indices: Array.from({ length: totalPages }, (_, i) => i),
      outOfBounds: [],
      warning: null,
    };
  }

  const parts = customRange.split(/[,;\s]+/).map((p) => p.trim()).filter(Boolean);
  const selected = new Set<number>();
  const outOfBounds: number[] = [];
  let hasSyntaxToken = false;

  for (const part of parts) {
    if (/^\d+\s*-\s*\d+$/.test(part)) {
      hasSyntaxToken = true;
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end)) {
        const min = Math.min(start, end);
        const max = Math.max(start, end);
        for (let p = min; p <= max; p++) {
          if (p >= 1 && p <= totalPages) {
            selected.add(p - 1);
          } else {
            outOfBounds.push(p);
          }
        }
      }
    } else if (/^\d+$/.test(part)) {
      hasSyntaxToken = true;
      const p = parseInt(part, 10);
      if (p >= 1 && p <= totalPages) {
        selected.add(p - 1);
      } else {
        outOfBounds.push(p);
      }
    }
  }

  const indices = Array.from(selected).sort((a, b) => a - b);
  if (!hasSyntaxToken || indices.length === 0) {
    return {
      isValid: false,
      indices: [],
      outOfBounds,
      warning:
        outOfBounds.length > 0
          ? `Page ${outOfBounds.slice(0, 3).join(', ')} exceeds total pages (${totalPages}).`
          : 'Enter valid page numbers or ranges (e.g. 1-3, 6).',
    };
  }

  return {
    isValid: true,
    indices,
    outOfBounds,
    warning:
      outOfBounds.length > 0
        ? `Page ${outOfBounds.slice(0, 3).join(', ')}${outOfBounds.length > 3 ? '...' : ''} exceeds total pages (${totalPages}).`
        : null,
  };
}

/**
 * Parses page range string (e.g. "1-3, 6", "current", "all") and applies Odd/Even filter
 * into sorted 0-indexed page indices.
 */
export function parsePageRange(
  rangeType: 'all' | 'current' | 'custom' = 'all',
  customRange: string = '',
  totalPages: number = 1,
  currentPage: number = 1,
  pageFilter: PageFilterMode = 'all',
  allowEmpty = false
): number[] {
  let baseIndices: number[];

  if (rangeType === 'current') {
    const idx = Math.max(0, Math.min(totalPages - 1, currentPage - 1));
    baseIndices = [idx];
  } else if (rangeType === 'custom' && customRange.trim()) {
    const validation = validateCustomPageRange(customRange, totalPages);
    baseIndices = validation.indices;
  } else {
    baseIndices = Array.from({ length: totalPages }, (_, i) => i);
  }

  const filtered =
    pageFilter === 'odd'
      ? baseIndices.filter((idx) => (idx + 1) % 2 === 1)
      : pageFilter === 'even'
      ? baseIndices.filter((idx) => (idx + 1) % 2 === 0)
      : baseIndices;

  if (filtered.length > 0 || allowEmpty) {
    return filtered;
  }
  return Array.from({ length: totalPages }, (_, i) => i);
}

/**
 * High-fidelity isolated document printing service.
 * Eliminates ribbon, titlebar, sidebars, and UI chrome from print output,
 * producing 100% clean, authentic Word document pages that match the canvas exactly.
 */
export async function printDocument(options: PrintOptions = {}): Promise<boolean> {
  const store = useDocumentStore.getState();
  const engine = TauriDocxService.getEngine();
  let pages = engine.pages;

  if (!pages || pages.length === 0) {
    if (store.content) {
      pages = engine.loadHtml(store.content, store.metadata.title || 'Document');
    }
  }

  if (!pages || pages.length === 0) {
    console.warn('No document pages available to print.');
    return false;
  }

  const metadata = store.metadata;
  const title = options.title || metadata.title || 'Document';
  const orientation = options.orientation || metadata.orientation || 'portrait';
  const pageSize = options.pageSize || metadata.pageSize || 'letter';
  const pageRange = options.pageRange || 'all';
  const customRange = options.customRange || '';
  const pageFilter = options.pageFilter || 'all';
  const currentPage = options.currentPage || store.currentPage || 1;

  const targetIndices = parsePageRange(pageRange, customRange, pages.length, currentPage, pageFilter, true);
  if (targetIndices.length === 0) return false;

  const targetPages = targetIndices.map((idx) => pages[idx]).filter(Boolean);

  // 1. Ensure all images and web fonts (e.g. @fontsource Bangla) are loaded before rasterizing
  await preloadPagesImages(targetPages);
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {}
  }

  // 2. Render high-DPI canvases for each requested page
  const sheets: string[] = [];
  for (let i = 0; i < targetPages.length; i++) {
    const page = targetPages[i];
    const pageIdx = targetIndices[i];

    const offscreen = document.createElement('canvas');
    renderDocumentPage(page, offscreen, {
      dpr: 2, // 2x sharp vector-like print buffer
      isDarkCanvas: false,
      isGridlinesVisible: false,
      isSpellCheckEnabled: false,
      isMergeFieldHighlighted: false,
      skipOverlays: true,
      skipSelection: true,
      pageNumberPosition: metadata.pageNumberPosition || 'right',
    });

    let dataUrl = '';
    try {
      dataUrl = offscreen.toDataURL('image/png', 1.0);
    } catch (e) {
      console.warn('Offscreen canvas toDataURL fallback:', e);
    }

    const illustrations = (page.items || []).filter(
      (it): it is IllustrationItem => it.type === 'Illustration'
    );
    const illustrationsHtml = illustrations
      .map((ill) => {
        const trans = [
          ill.rotation ? `rotate(${ill.rotation}deg)` : '',
          ill.flipH ? 'scaleX(-1)' : '',
          ill.flipV ? 'scaleY(-1)' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const leftPct = (ill.x / page.width_px) * 100;
        const topPct = (ill.y / page.height_px) * 100;
        const widthPct = (ill.width / page.width_px) * 100;
        const heightPct = (ill.height / page.height_px) * 100;
        return `<div class="print-illustration" style="position:absolute;left:${leftPct}%;top:${topPct}%;width:${widthPct}%;height:${heightPct}%;${
          trans ? `transform:${trans};` : ''
        }z-index:${ill.zIndex ?? 10};pointer-events:none;"><div class="print-ill-inner">${ill.html}</div></div>`;
      })
      .join('');

    sheets.push(`
      <div class="print-page-sheet" style="position:relative;width:${page.width_px}px;height:${page.height_px}px;aspect-ratio:${page.width_px}/${page.height_px};margin:0 auto;overflow:hidden;background:#FFFFFF;page-break-after:always;break-after:page;page-break-inside:avoid;break-inside:avoid;">
        ${dataUrl ? `<img src="${dataUrl}" class="print-bg-img" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;" alt="Page ${pageIdx + 1}" />` : ''}
        ${illustrationsHtml}
      </div>
    `);
  }

  // Handle N-up (pages per sheet) composition
  const pagesPerSheet = options.pagesPerSheet || 1;
  let finalSheets: string[] = [];

  if (pagesPerSheet === 2) {
    for (let s = 0; s < sheets.length; s += 2) {
      const pageA = sheets[s];
      const pageB = sheets[s + 1] || '';
      finalSheets.push(`
        <div class="print-page-sheet print-nup-2" style="position:relative;width:100%;height:100vh;display:flex;flex-direction:${orientation === 'landscape' ? 'row' : 'column'};align-items:center;justify-content:center;gap:12px;padding:16px;box-sizing:border-box;page-break-after:always;break-after:page;page-break-inside:avoid;overflow:hidden;">
          <div style="flex:1;max-width:100%;max-height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;">
            ${pageA}
          </div>
          ${pageB ? `
          <div style="flex:1;max-width:100%;max-height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;">
            ${pageB}
          </div>` : '<div style="flex:1;"></div>'}
        </div>
      `);
    }
  } else if (pagesPerSheet === 4) {
    for (let s = 0; s < sheets.length; s += 4) {
      const chunk = sheets.slice(s, s + 4);
      finalSheets.push(`
        <div class="print-page-sheet print-nup-4" style="position:relative;width:100%;height:100vh;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:8px;padding:12px;box-sizing:border-box;page-break-after:always;break-after:page;page-break-inside:avoid;overflow:hidden;">
          ${chunk.map((item) => `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;">${item}</div>`).join('')}
          ${Array.from({ length: Math.max(0, 4 - chunk.length) }).map(() => '<div></div>').join('')}
        </div>
      `);
    }
  } else {
    finalSheets = sheets;
  }

  // Handle copies and collation
  const copiesCount = Math.max(1, Math.min(99, options.copies || 1));
  let allSheets: string[] = [];
  if (copiesCount > 1) {
    if (options.collation === 'uncollated') {
      // Uncollated: Repeat each sheet copiesCount times
      for (const sheet of finalSheets) {
        for (let c = 0; c < copiesCount; c++) {
          allSheets.push(sheet);
        }
      }
    } else {
      // Collated (default): Repeat entire document sequence copiesCount times
      for (let c = 0; c < copiesCount; c++) {
        allSheets.push(...finalSheets);
      }
    }
  } else {
    allSheets = finalSheets;
  }

  // Create isolated hidden iframe
  const existingFrame = document.getElementById('docx-print-frame');
  if (existingFrame) existingFrame.remove();

  const iframe = document.createElement('iframe');
  iframe.id = 'docx-print-frame';
  iframe.style.cssText =
    'position:fixed;top:-10000px;left:-10000px;width:1000px;height:1000px;opacity:0;pointer-events:none;border:none;z-index:-1;';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return false;
  }

  const pageSizeRule =
    pageSize === 'a4'
      ? 'a4'
      : pageSize === 'legal'
      ? 'legal'
      : pageSize === 'executive'
      ? '7.25in 10.5in'
      : pageSize === 'a3'
      ? 'a3'
      : pageSize === 'b5'
      ? 'b5'
      : pageSize === 'a5'
      ? 'a5'
      : 'letter';

  const isGrayscale = options.colorMode === 'grayscale';

  // Inherit all active style tags and KaTeX/font links from main window
  const headStyles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((el) => el.outerHTML)
    .join('\n');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</title>
  ${headStyles}
  <style>
    @page {
      size: ${pageSizeRule} ${orientation};
      margin: 0;
    }
    @media print {
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
        height: 100% !important;
        background: #FFFFFF !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .print-page-sheet {
        width: 100vw !important;
        height: 100vh !important;
        max-width: 100% !important;
        max-height: 100% !important;
        page-break-after: always !important;
        break-after: page !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        margin: 0 auto !important;
        box-shadow: none !important;
        border: none !important;
        box-sizing: border-box !important;
        position: relative !important;
        overflow: hidden !important;
        ${isGrayscale ? '-webkit-filter: grayscale(100%) contrast(105%) !important; filter: grayscale(100%) contrast(105%) !important;' : ''}
      }
      .print-page-sheet:last-child {
        page-break-after: avoid !important;
        break-after: avoid !important;
      }
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      font-family: Calibri, "Noto Sans Bengali", "Nirmala UI", "Vrinda", "Segoe UI", Arial, sans-serif;
    }
    .print-page-sheet {
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      ${isGrayscale ? '-webkit-filter: grayscale(100%) contrast(105%); filter: grayscale(100%) contrast(105%);' : ''}
    }
    .print-page-sheet:last-child {
      page-break-after: avoid;
      break-after: avoid;
    }
    .print-illustration {
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .print-ill-inner,
    .print-ill-inner svg,
    .print-ill-inner .docx-smartart-container,
    .print-ill-inner .docx-chart-container {
      width: 100% !important;
      height: 100% !important;
      max-width: 100% !important;
      max-height: 100% !important;
      display: block;
    }
  </style>
</head>
<body>
  ${allSheets.join('')}
</body>
</html>`;

  doc.open();
  doc.write(html);
  doc.close();

  // Wait for images to load in the isolated document
  const images = Array.from(doc.querySelectorAll('img'));
  await Promise.all(
    images.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((res) => {
            img.onload = res;
            img.onerror = res;
          })
    )
  );

  if (doc.fonts?.ready) {
    try {
      await doc.fonts.ready;
    } catch {}
  }

  const win = iframe.contentWindow;
  if (!win) {
    document.body.removeChild(iframe);
    return false;
  }

  win.focus();
  win.print();

  setTimeout(() => {
    try {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    } catch {}
  }, 3000);

  return true;
}
