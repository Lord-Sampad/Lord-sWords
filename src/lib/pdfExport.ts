/**
 * pdfExport.ts
 * Pure client-side, high-fidelity PDF 1.4 binary generator for Lord's Words.
 * Renders pages using universal high-DPI canvas rendering engine (with tables,
 * WordArt, shapes, images, crop filters, shadows, watermarks, headers & footers)
 * and packages them into standard ISO-compliant PDF 1.4 files.
 */

import saveAs from 'file-saver';
import { promptSaveFileDialog } from '../services/fileDialogService';
import { TauriDocxService, PageDisplayList } from '../services/tauriDocxService';
import { renderDocumentPage, imageElementCache } from '../services/printService';

export interface PdfExportOptions {
  quality?: 'standard' | 'minimum';
  pageRange?: 'all' | 'current' | 'custom';
  customRange?: string; // e.g. "1, 3-5"
  currentPage?: number;
  author?: string;
  subject?: string;
  keywords?: string;
  download?: boolean;
  onProgress?: (current: number, total: number) => void;
}

/**
 * Preloads all external/blob images referenced in the page display list
 * into the memory cache before rendering to canvas.
 */
async function preloadImagesForPages(pages: PageDisplayList[]): Promise<void> {
  const promises: Promise<void>[] = [];
  for (const page of pages) {
    for (const item of page.items || []) {
      if (item.type === 'Image' && item.src) {
        const cached = imageElementCache.get(item.src);
        if (cached && cached.complete && cached.naturalWidth > 0) {
          continue;
        }
        promises.push(
          new Promise<void>((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              imageElementCache.set(item.src, img);
              resolve();
            };
            img.onerror = () => {
              resolve();
            };
            img.src = item.src;
          })
        );
      }
    }
  }
  if (promises.length > 0) {
    await Promise.all(promises);
  }
}

/**
 * Parse a custom page range string like "1, 3-5, 8" into a 0-indexed list of page numbers.
 */
function parseCustomPageRange(rangeStr: string, totalPages: number): number[] {
  if (!rangeStr || !rangeStr.trim()) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const result = new Set<number>();
  const parts = rangeStr.split(/[,;\s]+/);
  for (const part of parts) {
    const clean = part.trim();
    if (!clean) continue;
    if (clean.includes('-')) {
      const [startStr, endStr] = clean.split('-');
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end)) {
        const min = Math.max(1, Math.min(start, end));
        const max = Math.min(totalPages, Math.max(start, end));
        for (let p = min; p <= max; p++) {
          result.add(p - 1);
        }
      }
    } else {
      const p = parseInt(clean, 10);
      if (!isNaN(p) && p >= 1 && p <= totalPages) {
        result.add(p - 1);
      }
    }
  }
  const sorted = Array.from(result).sort((a, b) => a - b);
  return sorted.length > 0 ? sorted : Array.from({ length: totalPages }, (_, i) => i);
}

/**
 * Escapes characters for PDF string literals: \(, \), \\
 */
function escapePdfText(str: string): string {
  return (str || '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Formats a Date object into PDF date format: D:YYYYMMDDHHmmSSOHH'mm'
 */
function formatPdfDate(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  const y = date.getUTCFullYear();
  const m = pad(date.getUTCMonth() + 1);
  const d = pad(date.getUTCDate());
  const h = pad(date.getUTCHours());
  const min = pad(date.getUTCMinutes());
  const s = pad(date.getUTCSeconds());
  return `D:${y}${m}${d}${h}${min}${s}Z`;
}

/**
 * Main exportToPdf implementation.
 * Renders document pages onto canvas and outputs an ISO PDF 1.4 file.
 */
export async function exportToPdf(
  title: string,
  options: PdfExportOptions = {}
): Promise<Blob> {
  let allPages: PageDisplayList[] = await TauriDocxService.getPages();
  if (!allPages || allPages.length === 0) {
    // Generate a fallback single blank page
    allPages = [
      {
        page_index: 0,
        width_px: 816,
        height_px: 1056,
        bg_color: '#FFFFFF',
        items: [],
        watermark: null,
        page_border: null,
        header_text: '',
        footer_text: '',
        page_number_text: '',
        page_number_x: 720,
        page_number_y: 1020,
      },
    ];
  }

  // Determine target pages
  let targetIndices: number[] = [];
  const rangeType = options.pageRange || 'all';
  if (rangeType === 'current') {
    const cur = (options.currentPage || 1) - 1;
    targetIndices = [Math.max(0, Math.min(allPages.length - 1, cur))];
  } else if (rangeType === 'custom' && options.customRange) {
    targetIndices = parseCustomPageRange(options.customRange, allPages.length);
  } else {
    targetIndices = Array.from({ length: allPages.length }, (_, i) => i);
  }

  const selectedPages = targetIndices.map((idx) => allPages[idx]);
  await preloadImagesForPages(selectedPages);

  // Quality settings
  const isMinSize = options.quality === 'minimum';
  const dpr = isMinSize ? 1.333 : 2.0; // 2.0 = crisp ~200-300 DPI print quality
  const jpegQuality = isMinSize ? 0.75 : 0.92;

  interface RenderedPageData {
    widthPt: number;
    heightPt: number;
    pixelWidth: number;
    pixelHeight: number;
    jpegBytes: Uint8Array;
  }

  const renderedPages: RenderedPageData[] = [];

  for (let i = 0; i < selectedPages.length; i++) {
    const page = selectedPages[i];
    options.onProgress?.(i + 1, selectedPages.length);

    const canvas = document.createElement('canvas');
    renderDocumentPage(page, canvas, {
      dpr,
      isDarkCanvas: false,
      skipOverlays: true,
      skipSelection: true,
      fitParent: false,
    });

    // Extract JPEG binary data
    const dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
    const base64Data = dataUrl.split(',')[1];
    const binaryStr = atob(base64Data);
    const jpegBytes = new Uint8Array(binaryStr.length);
    for (let b = 0; b < binaryStr.length; b++) {
      jpegBytes[b] = binaryStr.charCodeAt(b);
    }

    // 1 CSS px @ 96 DPI = 0.75 pt (72 DPI)
    const widthPt = (page.width_px / 96) * 72;
    const heightPt = (page.height_px / 96) * 72;

    renderedPages.push({
      widthPt,
      heightPt,
      pixelWidth: canvas.width,
      pixelHeight: canvas.height,
      jpegBytes,
    });
  }

  // PDF Structure Generation
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let currentOffset = 0;
  const offsets: number[] = [0];

  function addChunk(bytes: Uint8Array) {
    chunks.push(bytes);
    currentOffset += bytes.length;
  }

  function addText(str: string) {
    addChunk(encoder.encode(str));
  }

  function addObject(id: number, headerAndDict: string, binaryStream: Uint8Array | null = null) {
    offsets[id] = currentOffset;
    if (!binaryStream) {
      addText(`${id} 0 obj\n${headerAndDict}\nendobj\n`);
    } else {
      addText(`${id} 0 obj\n${headerAndDict}\nstream\r\n`);
      addChunk(binaryStream);
      addText('\r\nendstream\nendobj\n');
    }
  }

  // 1. PDF Header
  addText('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  // Object 1: Catalog
  addObject(1, '<< /Type /Catalog /Pages 2 0 R >>');

  // Object 2: Pages
  const N = renderedPages.length;
  const kids: string[] = [];
  for (let i = 0; i < N; i++) {
    kids.push(`${4 + i * 3} 0 R`);
  }
  addObject(2, `<< /Type /Pages /Kids [ ${kids.join(' ')} ] /Count ${N} >>`);

  // Object 3: Info Dictionary
  const docTitle = escapePdfText(title || 'Document');
  const now = new Date();
  const dateStr = formatPdfDate(now);
  addObject(
    3,
    `<< /Title (${docTitle}) /Creator (Lord's Words Word Processor) /Producer (Lord's Words PDF Engine 2.0) /CreationDate (${dateStr}) /ModDate (${dateStr}) >>`
  );

  // Objects for each page (Page, Content Stream, Image XObject)
  for (let i = 0; i < N; i++) {
    const p = renderedPages[i];
    const pageObjId = 4 + i * 3;
    const contentObjId = 4 + i * 3 + 1;
    const imageObjId = 4 + i * 3 + 2;

    // Content stream data: translate and scale image to fit entire page
    const contentStreamStr = `q\n${p.widthPt.toFixed(2)} 0 0 ${p.heightPt.toFixed(2)} 0 0 cm\n/Im${i + 1} Do\nQ\n`;
    const contentStreamBytes = encoder.encode(contentStreamStr);

    // Page object
    addObject(
      pageObjId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 ${p.widthPt.toFixed(2)} ${p.heightPt.toFixed(2)} ] /Resources << /XObject << /Im${i + 1} ${imageObjId} 0 R >> /ProcSet [ /PDF /Text /ImageB /ImageC /ImageI ] >> /Contents ${contentObjId} 0 R >>`
    );

    // Content Stream object
    addObject(contentObjId, `<< /Length ${contentStreamBytes.length} >>`, contentStreamBytes);

    // Image XObject
    addObject(
      imageObjId,
      `<< /Type /XObject /Subtype /Image /Width ${p.pixelWidth} /Height ${p.pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpegBytes.length} >>`,
      p.jpegBytes
    );
  }

  // Cross-reference table (xref)
  const totalObjs = 3 + N * 3;
  const xrefOffset = currentOffset;
  let xrefStr = `xref\n0 ${totalObjs + 1}\n0000000000 65535 f \r\n`;
  for (let i = 1; i <= totalObjs; i++) {
    const off = offsets[i] || 0;
    xrefStr += `${off.toString().padStart(10, '0')} 00000 n \r\n`;
  }

  // Trailer
  xrefStr += `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  addText(xrefStr);

  const finalBlob = new Blob(chunks as any, { type: 'application/pdf' });
  const sanitizedTitle = (title || 'Untitled document').trim();

  if (options.download !== false) {
    await promptSaveFileDialog({
      defaultName: `${sanitizedTitle}.pdf`,
      extension: 'pdf',
      filterDescription: 'PDF Document',
      mimeType: 'application/pdf',
      data: finalBlob,
    });
  }

  return finalBlob;
}
