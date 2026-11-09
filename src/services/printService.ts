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
} from '../components/canvas/canvasUtils';
import { useDocumentStore } from '../store/documentStore';
import { PageSize, PageOrientation } from '../types/document';

export const printImageCache = new Map<string, HTMLImageElement>();

export interface PageRenderOptions {
  dpr?: number;
  isDarkCanvas?: boolean;
  isGridlinesVisible?: boolean;
  isImmersiveLearningActive?: boolean;
  immersivePageColor?: string;
  isSpellCheckEnabled?: boolean;
  checkWord?: (word: string) => boolean;
  isPreviewResultsActive?: boolean;
  isMergeFieldHighlighted?: boolean;
  recipients?: any[];
  currentRecipientIndex?: number;
  skipOverlays?: boolean;
  skipSelection?: boolean;
  pageNumberPosition?: 'left' | 'center' | 'right';
  onMisspelledBoxes?: (pageIdx: number, boxes: any[]) => void;
  onImageLoad?: (pageIdx: number) => void;
}

export interface PrintOptions {
  title?: string;
  pageSize?: PageSize;
  orientation?: PageOrientation;
  pageRange?: 'all' | 'current' | 'custom';
  customRange?: string; // e.g. "1, 3-5"
  currentPage?: number;
  copies?: number;
  pageNumberPosition?: 'left' | 'center' | 'right';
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
 * WordArt, shapes, images, watermarks, page borders, and typographic layout.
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

  // Set physical buffer size
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);

  // Set CSS display size
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;

  ctx.save();
  ctx.scale(dpr, dpr);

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

  // Gridlines (optional, skipped during print)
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
      const numPos = options.pageNumberPosition || 'right';
      ctx.textAlign = numPos === 'center' ? 'center' : numPos === 'left' ? 'left' : 'right';
      const defaultX = numPos === 'center' ? w / 2 : numPos === 'left' ? 96 : w - 96;
      ctx.fillText(page.page_number_text, page.page_number_x || defaultX, page.page_number_y || h - 36);
    }
    ctx.restore();
  }

  const pageMisspelledBoxes: any[] = [];

  // PASS 1: Rectangles, lines, borders, and images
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
      ctx.save();
      let cached = printImageCache.get(item.src);
      if (!cached) {
        cached = new Image();
        cached.crossOrigin = 'anonymous';
        cached.src = item.src;
        printImageCache.set(item.src, cached);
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
          }
        }

        ctx.drawImage(cached, sx, sy, sWidth, sHeight, item.x, item.y, item.width, item.height);
      }
      ctx.restore();
    }
  }

  // Active Selection & Search Highlights (Skipped during print/preview)
  if (!options.skipSelection) {
    const selectionRects = TauriDocxService.getEngine().getSelectionRects();
    for (const selRect of selectionRects) {
      if (selRect.page_index === page.page_index) {
        ctx.save();
        ctx.fillStyle = isDarkCanvas ? 'rgba(59, 130, 246, 0.45)' : 'rgba(186, 215, 248, 0.7)';
        ctx.fillRect(selRect.x, selRect.y, selRect.width, selRect.height);
        ctx.restore();
      }
    }
  }

  // PASS 2: Foreground bullets, text, WordArt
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
          ctx.font = `italic ${item.font_size_px}px Calibri, sans-serif`;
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
      ctx.font = `${boldStr}${italicStr}${item.font_size_px}px "${cleanFamily}", Calibri, "Segoe UI Emoji", "Segoe UI Symbol", "Apple Color Emoji", sans-serif`;
      ctx.textBaseline = 'alphabetic';

      let renderedText = item.text;
      const currentRec = options.recipients?.[options.currentRecipientIndex || 0] || options.recipients?.[0];
      if (options.isPreviewResultsActive && currentRec && renderedText.includes('«')) {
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

      if (item.highlight && item.highlight !== 'transparent') {
        ctx.fillStyle = item.highlight;
        ctx.fillRect(item.x, item.y - item.font_size_px * 0.85, renderedWidth, item.font_size_px * 1.15);
      }

      let textColor = item.color;
      if (item.comment_id && !options.skipOverlays) {
        textColor = '#78350F';
      } else if (item.bookmark_name && !options.skipOverlays) {
        textColor = isDarkCanvas ? '#93C5FD' : '#1D4ED8';
      } else if (item.link_url && !options.skipOverlays) {
        textColor = isDarkCanvas ? '#60A5FA' : '#185ABD';
      } else if (isDarkCanvas && (item.color === '#000000' || item.color === '#1E293B')) {
        textColor = '#E2E8F0';
      }

      // WordArt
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
        ctx.fillText(renderedText, item.x, item.y);
        ctx.restore();
      } else {
        ctx.fillStyle = textColor;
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

      // Spellcheck squiggles (Only on screen editing, skipped for print)
      if (
        options.isSpellCheckEnabled &&
        options.checkWord &&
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
 * Parses page range string (e.g. "1, 3-5", "current", "all") into 0-indexed page indices.
 */
export function parsePageRange(
  rangeType: 'all' | 'current' | 'custom' = 'all',
  customRange: string = '',
  totalPages: number = 1,
  currentPage: number = 1
): number[] {
  if (rangeType === 'current') {
    const idx = Math.max(0, Math.min(totalPages - 1, currentPage - 1));
    return [idx];
  }
  if (rangeType === 'all' || !customRange.trim()) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }

  const selected = new Set<number>();
  const parts = customRange.split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-');
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end)) {
        const min = Math.min(start, end);
        const max = Math.max(start, end);
        for (let p = min; p <= max; p++) {
          if (p >= 1 && p <= totalPages) selected.add(p - 1);
        }
      }
    } else {
      const p = parseInt(part, 10);
      if (!isNaN(p) && p >= 1 && p <= totalPages) {
        selected.add(p - 1);
      }
    }
  }

  const result = Array.from(selected).sort((a, b) => a - b);
  return result.length > 0 ? result : Array.from({ length: totalPages }, (_, i) => i);
}

/**
 * High-fidelity isolated document printing service.
 * Eliminates ribbon, titlebar, sidebars, and UI chrome from print output,
 * producing 100% clean, authentic Word document pages.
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
  const currentPage = options.currentPage || store.currentPage || 1;

  const targetIndices = parsePageRange(pageRange, customRange, pages.length, currentPage);
  if (targetIndices.length === 0) return false;

  // Render high-DPI canvases for each requested page
  const sheets: string[] = [];
  for (const pageIdx of targetIndices) {
    const page = pages[pageIdx];
    if (!page) continue;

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
        return `<div class="print-illustration" style="position:absolute;left:${ill.x}px;top:${ill.y}px;width:${ill.width}px;height:${ill.height}px;${
          trans ? `transform:${trans};` : ''
        }z-index:${ill.zIndex ?? 10};pointer-events:none;">${ill.html}</div>`;
      })
      .join('');

    sheets.push(`
      <div class="print-page-sheet" style="position:relative;width:${page.width_px}px;height:${page.height_px}px;margin:0 auto;overflow:hidden;background:#FFFFFF;page-break-after:always;break-after:page;page-break-inside:avoid;break-inside:avoid;">
        ${dataUrl ? `<img src="${dataUrl}" style="position:absolute;inset:0;width:100%;height:100%;display:block;" alt="Page ${pageIdx + 1}" />` : ''}
        ${illustrationsHtml}
      </div>
    `);
  }

  const copiesCount = Math.max(1, Math.min(99, options.copies || 1));
  let allSheets = sheets;
  if (copiesCount > 1) {
    allSheets = [];
    for (let c = 0; c < copiesCount; c++) {
      allSheets.push(...sheets);
    }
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

  const pageSizeRule = pageSize === 'a4' ? 'a4' : pageSize === 'legal' ? 'legal' : 'letter';

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</title>
  <style>
    @page {
      size: ${pageSizeRule} ${orientation};
      margin: 0;
    }
    @media print {
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        background: #FFFFFF !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .print-page-sheet {
        page-break-after: always !important;
        break-after: page !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        margin: 0 auto !important;
        box-shadow: none !important;
        border: none !important;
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
      font-family: Calibri, "Segoe UI", Arial, sans-serif;
    }
    .print-page-sheet {
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .print-page-sheet:last-child {
      page-break-after: avoid;
      break-after: avoid;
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
