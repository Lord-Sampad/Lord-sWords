/**
 * pdfExport.ts
 * Pure client-side, high-fidelity PDF 1.4 binary generator for Signet Word.
 * Renders pages using universal high-DPI canvas rendering engine (with tables,
 * WordArt, shapes, images, crop filters, shadows, watermarks, headers & footers)
 * and packages them into standard ISO-compliant PDF 1.4 files.
 */

import saveAs from 'file-saver';
import { promptSaveFileDialog } from '../services/fileDialogService';
import { TauriDocxService, PageDisplayList } from '../services/tauriDocxService';
import {
  PageFilterMode,
  parsePageRange,
  renderDocumentPage,
  imageElementCache,
} from '../services/printService';
import { DocxReferenceEngine } from '../services/docx/engine/docxReferenceEngine';

export interface PdfExportOptions {
  quality?: 'standard' | 'minimum';
  pageRange?: 'all' | 'current' | 'custom';
  customRange?: string; // e.g. "1-3, 6"
  pageFilter?: PageFilterMode;
  currentPage?: number;
  author?: string;
  subject?: string;
  keywords?: string;
  download?: boolean;
  pagesOverride?: PageDisplayList[];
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
 * Renders pre-built PageDisplayList arrays into an ISO-compliant PDF 1.4 Blob.
 */
export async function renderPagesToPdfBlob(
  title: string,
  sourcePages: PageDisplayList[],
  options: PdfExportOptions = {}
): Promise<Blob> {
  let allPages = sourcePages;
  if (!allPages || allPages.length === 0) {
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

  const targetIndices = parsePageRange(
    options.pageRange || 'all',
    options.customRange || '',
    allPages.length,
    options.currentPage || 1,
    options.pageFilter || 'all'
  );

  const selectedPages = targetIndices.map((idx) => allPages[idx]).filter(Boolean);
  await preloadImagesForPages(selectedPages);
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {}
  }

  // Quality settings
  const isMinSize = options.quality === 'minimum';
  const dpr = isMinSize ? 1.333 : 2.0;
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

    const dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
    const base64Data = dataUrl.split(',')[1];
    const binaryStr = atob(base64Data);
    const jpegBytes = new Uint8Array(binaryStr.length);
    for (let b = 0; b < binaryStr.length; b++) {
      jpegBytes[b] = binaryStr.charCodeAt(b);
    }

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

  addText('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  addObject(1, '<< /Type /Catalog /Pages 2 0 R >>');

  const N = renderedPages.length;
  const kids: string[] = [];
  for (let i = 0; i < N; i++) {
    kids.push(`${4 + i * 3} 0 R`);
  }
  addObject(2, `<< /Type /Pages /Kids [ ${kids.join(' ')} ] /Count ${N} >>`);

  const docTitle = escapePdfText(title || 'Document');
  const now = new Date();
  const dateStr = formatPdfDate(now);
  addObject(
    3,
    `<< /Title (${docTitle}) /Creator (Signet Word Processor) /Producer (Signet Word PDF Engine 2.0) /CreationDate (${dateStr}) /ModDate (${dateStr}) >>`
  );

  for (let i = 0; i < N; i++) {
    const p = renderedPages[i];
    const pageObjId = 4 + i * 3;
    const contentObjId = 4 + i * 3 + 1;
    const imageObjId = 4 + i * 3 + 2;

    const contentStreamStr = `q\n${p.widthPt.toFixed(2)} 0 0 ${p.heightPt.toFixed(2)} 0 0 cm\n/Im${i + 1} Do\nQ\n`;
    const contentStreamBytes = encoder.encode(contentStreamStr);

    addObject(
      pageObjId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 ${p.widthPt.toFixed(2)} ${p.heightPt.toFixed(2)} ] /Resources << /XObject << /Im${i + 1} ${imageObjId} 0 R >> /ProcSet [ /PDF /Text /ImageB /ImageC /ImageI ] >> /Contents ${contentObjId} 0 R >>`
    );
    addObject(contentObjId, `<< /Length ${contentStreamBytes.length} >>`, contentStreamBytes);
    addObject(
      imageObjId,
      `<< /Type /XObject /Subtype /Image /Width ${p.pixelWidth} /Height ${p.pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpegBytes.length} >>`,
      p.jpegBytes
    );
  }

  const totalObjs = 3 + N * 3;
  const xrefOffset = currentOffset;
  let xrefStr = `xref\n0 ${totalObjs + 1}\n0000000000 65535 f \r\n`;
  for (let i = 1; i <= totalObjs; i++) {
    const off = offsets[i] || 0;
    xrefStr += `${off.toString().padStart(10, '0')} 00000 n \r\n`;
  }
  xrefStr += `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  addText(xrefStr);

  return new Blob(chunks as any, { type: 'application/pdf' });
}

/**
 * Generates a PDF Blob from arbitrary HTML content using an isolated DocxReferenceEngine
 * without modifying the active editor document.
 */
export async function renderHtmlToPdfBlob(
  title: string,
  htmlContent: string,
  options: PdfExportOptions & {
    sectionMeta?: { pageSize?: string; orientation?: string; margins?: any };
  } = {}
): Promise<Blob> {
  const tempEngine = new DocxReferenceEngine();
  const pages = tempEngine.loadHtml(htmlContent || '<p></p>', title, options.sectionMeta as any);
  return renderPagesToPdfBlob(title, pages, { ...options, download: false });
}

/**
 * Main exportToPdf implementation.
 * Renders document pages onto canvas and outputs an ISO PDF 1.4 file.
 */
export async function exportToPdf(
  title: string,
  options: PdfExportOptions = {}
): Promise<Blob> {
  const allPages: PageDisplayList[] =
    options.pagesOverride || (await TauriDocxService.getPages());
  const finalBlob = await renderPagesToPdfBlob(title, allPages, options);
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
