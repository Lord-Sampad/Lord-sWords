import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Printer,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileText,
  Loader2,
  Check,
  AlertCircle,
  Copy,
  Layers,
  Palette,
  Sliders,
  Settings,
  Split,
  MessageSquare,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { TauriDocxService, IllustrationItem, PageDisplayList } from '../../../services/tauriDocxService';
import {
  PageFilterMode,
  parsePageRange,
  printDocument,
  preloadPagesImages,
  renderDocumentPage,
  validateCustomPageRange,
} from '../../../services/printService';
import { PageSize, PageOrientation } from '../../../types/document';

const PreviewPageTile: React.FC<{
  page: PageDisplayList;
  width: number;
  height: number;
  pageNumberPosition?: 'left' | 'center' | 'right';
  labelBadge?: string;
}> = ({ page, width, height, pageNumberPosition = 'right', labelBadge }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    preloadPagesImages([page]).then(() => {
      if (cancelled || !canvasRef.current) return;
      renderDocumentPage(page, canvasRef.current, {
        dpr: window.devicePixelRatio || 1,
        fitParent: true,
        isDarkCanvas: false,
        isGridlinesVisible: false,
        isSpellCheckEnabled: false,
        isMergeFieldHighlighted: false,
        skipOverlays: true,
        skipSelection: true,
        pageNumberPosition,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [page, pageNumberPosition]);

  const illustrations = (page.items || []).filter(
    (it): it is IllustrationItem => it.type === 'Illustration'
  );
  const scale = width / (page.width_px || 816);

  return (
    <div
      data-testid={`print-preview-tile-${page.page_index + 1}`}
      className="bg-white shadow-sm relative border border-slate-300 overflow-hidden shrink-0"
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
        className="pointer-events-none"
      />
      {illustrations.map((ill) => (
        <div
          key={ill.id}
          className="absolute pointer-events-none overflow-hidden flex items-center justify-center [&_.docx-smartart-container]:!w-full [&_.docx-smartart-container]:!h-full [&_.docx-smartart-container]:!max-w-full [&_.docx-chart-container]:!w-full [&_.docx-chart-container]:!h-full [&_.docx-chart-container]:!max-w-full [&_svg]:!w-full [&_svg]:!h-full"
          style={{
            left: `${ill.x * scale}px`,
            top: `${ill.y * scale}px`,
            width: `${ill.width * scale}px`,
            height: `${ill.height * scale}px`,
            transform:
              [
                ill.rotation ? `rotate(${ill.rotation}deg)` : '',
                ill.flipH ? 'scaleX(-1)' : '',
                ill.flipV ? 'scaleY(-1)' : '',
              ]
                .filter(Boolean)
                .join(' ') || undefined,
            zIndex: ill.zIndex ?? 10,
          }}
          dangerouslySetInnerHTML={{ __html: ill.html }}
        />
      ))}
      {labelBadge && (
        <span className="absolute bottom-1 right-1.5 px-1.5 py-0.2 rounded bg-slate-900/70 text-white text-[9px] font-mono pointer-events-none">
          {labelBadge}
        </span>
      )}
    </div>
  );
};

interface PrintSectionProps {
  printCopies: number;
  setPrintCopies: (copies: number) => void;
  selectedPrinter: string;
  setSelectedPrinter: (printer: string) => void;
  printPageRange: string;
  setPrintPageRange: (range: string) => void;
  onPrint?: () => void;
}

export const PrintSection: React.FC<PrintSectionProps> = ({
  printCopies,
  setPrintCopies,
  selectedPrinter,
  setSelectedPrinter,
  printPageRange,
  setPrintPageRange,
  onPrint,
}) => {
  const {
    metadata,
    content,
    setOrientation,
    setPageSize,
    setMargins,
    setPageSetupDialogOpen,
    currentPage: storeCurrentPage,
  } = useDocumentStore();

  // Internal enhanced print states
  const [customRange, setCustomRange] = useState('');
  const [pageFilter, setPageFilter] = useState<PageFilterMode>('all');
  const [printCollation, setPrintCollation] = useState<'collated' | 'uncollated'>('collated');
  const [pagesPerSheet, setPagesPerSheet] = useState<1 | 2 | 4 | 6>(1);
  const [colorMode, setColorMode] = useState<'color' | 'grayscale'>('color');
  const [printDuplex, setPrintDuplex] = useState<'one-sided' | 'both-sides'>('one-sided');
  const [includeComments, setIncludeComments] = useState(false);

  // Sheet-based preview state so 1-up, 2-up, 4-up, and 6-up render accurately
  const [previewSheetIndex, setPreviewSheetIndex] = useState(0);
  const [previewZoom, setPreviewZoom] = useState(100);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printSuccess, setPrintSuccess] = useState(false);
  const [pageInputVal, setPageInputVal] = useState('1');

  const previewContainerRef = useRef<HTMLDivElement>(null);

  // Get current engine pages
  const engine = TauriDocxService.getEngine();
  const pages = engine.pages && engine.pages.length > 0 ? engine.pages : [];
  const totalPages = Math.max(1, pages.length);

  // Validate custom page range
  const customRangeValidation = useMemo(() => {
    if (printPageRange !== 'custom') {
      return { isValid: true, indices: [] as number[], outOfBounds: [] as number[], warning: null };
    }
    return validateCustomPageRange(customRange, totalPages);
  }, [printPageRange, customRange, totalPages]);

  const selectedPageIndices = useMemo(() => {
    if (printPageRange === 'custom' && customRange.trim() && !customRangeValidation.isValid) {
      return [];
    }
    const anchorPage = Math.max(1, Math.min(totalPages, storeCurrentPage || 1));
    return parsePageRange(
      (printPageRange as any) || 'all',
      customRange,
      totalPages,
      anchorPage,
      pageFilter,
      true
    );
  }, [printPageRange, customRange, customRangeValidation.isValid, totalPages, storeCurrentPage, pageFilter]);

  const previewSheets = useMemo(() => {
    const sheets: number[][] = [];
    if (selectedPageIndices.length === 0) return sheets;
    const perSheet = pagesPerSheet || 1;
    for (let i = 0; i < selectedPageIndices.length; i += perSheet) {
      sheets.push(selectedPageIndices.slice(i, i + perSheet));
    }
    return sheets;
  }, [selectedPageIndices, pagesPerSheet]);

  const totalSheets = Math.max(1, previewSheets.length);

  useEffect(() => {
    if (previewSheetIndex >= totalSheets) {
      setPreviewSheetIndex(Math.max(0, totalSheets - 1));
    }
  }, [totalSheets, previewSheetIndex]);

  useEffect(() => {
    setPageInputVal(String(previewSheetIndex + 1));
  }, [previewSheetIndex]);

  const activeSheetPageIndices = previewSheets[previewSheetIndex] || [];
  const primaryPageIdx = activeSheetPageIndices[0] ?? 0;
  const activePage = pages[primaryPageIdx] || pages[0];
  const hasEmptyFilteredOutput = selectedPageIndices.length === 0;

  const handlePrintClick = async () => {
    if (isPrinting || hasEmptyFilteredOutput || !customRangeValidation.isValid) return;
    setIsPrinting(true);
    try {
      await printDocument({
        title: metadata.title || 'Document',
        pageSize: metadata.pageSize || 'letter',
        orientation: metadata.orientation || 'portrait',
        pageRange: (printPageRange as any) || 'all',
        customRange,
        pageFilter,
        currentPage: primaryPageIdx + 1,
        copies: printCopies,
        pageNumberPosition: metadata.pageNumberPosition || 'right',
        collation: printCollation,
        pagesPerSheet,
        colorMode,
        includeComments,
      });
      setPrintSuccess(true);
      setTimeout(() => setPrintSuccess(false), 2500);
      onPrint?.();
    } catch (err) {
      console.error('Print failed:', err);
    } finally {
      setIsPrinting(false);
    }
  };

  const handlePageInputSubmit = () => {
    const val = parseInt(pageInputVal, 10);
    if (!isNaN(val) && val >= 1 && val <= totalSheets) {
      setPreviewSheetIndex(val - 1);
    } else {
      setPageInputVal(String(previewSheetIndex + 1));
    }
  };

  const isLandscape = metadata.orientation === 'landscape';

  // Calculate preview paper dimensions preserving exact document page aspect ratio
  const pageWidth = activePage?.width_px || (isLandscape ? 1056 : 816);
  const pageHeight = activePage?.height_px || (isLandscape ? 816 : 1056);
  const pageAspect = pageWidth / pageHeight;

  // Base preview height fit in preview stage; zoom adjusts proportionally
  const basePreviewHeight = isLandscape ? 330 : 450;
  const zoomScale = previewZoom / 100;
  const scaledHeight = Math.round(basePreviewHeight * zoomScale);
  const scaledWidth = Math.round(scaledHeight * pageAspect);

  // Fit to Page & Fit to Width helper
  const fitToPage = () => {
    if (previewContainerRef.current) {
      const containerHeight = previewContainerRef.current.clientHeight - 40;
      const calcZoom = Math.round((containerHeight / basePreviewHeight) * 100);
      setPreviewZoom(Math.max(50, Math.min(160, calcZoom)));
    }
  };

  const fitToWidth = () => {
    if (previewContainerRef.current) {
      const containerWidth = previewContainerRef.current.clientWidth - 40;
      const calcZoom = Math.round(((containerWidth / pageAspect) / basePreviewHeight) * 100);
      setPreviewZoom(Math.max(50, Math.min(160, calcZoom)));
    }
  };

  // Dimensions formatted for current size
  const getPaperDimensionsDesc = (size: PageSize, orientation: PageOrientation) => {
    const dimMap: Record<PageSize, { w: number; h: number; mmW: number; mmH: number; name: string }> = {
      letter: { w: 8.5, h: 11, mmW: 215.9, mmH: 279.4, name: 'Letter' },
      a4: { w: 8.27, h: 11.69, mmW: 210, mmH: 297, name: 'A4' },
      legal: { w: 8.5, h: 14, mmW: 215.9, mmH: 355.6, name: 'Legal' },
      executive: { w: 7.25, h: 10.5, mmW: 184.1, mmH: 266.7, name: 'Executive' },
      a3: { w: 11.69, h: 16.54, mmW: 297, mmH: 420, name: 'A3' },
      b5: { w: 7.17, h: 10.12, mmW: 182, mmH: 257, name: 'B5' },
      a5: { w: 5.83, h: 8.27, mmW: 148, mmH: 210, name: 'A5' },
    };
    const cur = dimMap[size] || dimMap.letter;
    if (orientation === 'landscape') {
      return `${cur.name} (${cur.h}" × ${cur.w}" / ${cur.mmH} × ${cur.mmW} mm)`;
    }
    return `${cur.name} (${cur.w}" × ${cur.h}" / ${cur.mmW} × ${cur.mmH} mm)`;
  };

  return (
    <div className="max-w-6xl space-y-6 pb-12 select-none">
      <div className="border-b border-surface-border pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-text">Print</h1>
          <p className="text-xs text-surface-text-muted mt-0.5">
            Configure layout, paper properties, collation, and preview your document before printing.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-surface-text-muted">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-secondary border border-surface-border font-mono text-[11px]">
            {metadata.pageSize || 'letter'} • {metadata.orientation || 'portrait'} • {totalPages} {totalPages === 1 ? 'page' : 'pages'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Print Controls & Settings (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Top Action Card: Big Print Button & Copies Stepper */}
          <div className="flex items-center gap-4 p-4 bg-backstage-card-bg border border-backstage-border rounded-xl shadow-xs">
            <button
              type="button"
              data-testid="print-execute-btn"
              onClick={handlePrintClick}
              disabled={isPrinting || !customRangeValidation.isValid || hasEmptyFilteredOutput}
              className={`flex flex-col items-center justify-center w-24 h-20 rounded-lg shadow-md transition cursor-pointer group shrink-0 ${
                printSuccess
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : !customRangeValidation.isValid || hasEmptyFilteredOutput
                  ? 'bg-surface-border text-surface-text-muted cursor-not-allowed opacity-60'
                  : 'bg-brand-primary hover:bg-brand-primary-hover text-white active:scale-[0.98]'
              }`}
              title="Print Document (Clean high-resolution pages without ribbons or chrome)"
            >
              {isPrinting ? (
                <Loader2 className="w-7 h-7 mb-1 animate-spin" />
              ) : printSuccess ? (
                <Check className="w-7 h-7 mb-1 animate-in zoom-in-50" />
              ) : (
                <Printer className="w-7 h-7 mb-1 group-hover:scale-110 transition-transform" />
              )}
              <span className="text-xs font-bold">
                {isPrinting ? 'Preparing...' : printSuccess ? 'Printed!' : 'Print'}
              </span>
            </button>

            <div className="flex-1 space-y-1.5 pl-2 border-l border-surface-border">
              <label className="text-xs font-semibold text-surface-text block">Copies</label>
              <div className="flex items-center border border-input-border rounded bg-input-bg w-28">
                <button
                  type="button"
                  onClick={() => setPrintCopies(Math.max(1, printCopies - 1))}
                  className="px-2.5 py-1 hover:bg-surface-hover text-surface-text font-bold text-xs cursor-pointer select-none"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={printCopies}
                  onChange={(e) => setPrintCopies(Math.max(1, Math.min(99, parseInt(e.target.value) || 1)))}
                  className="w-full text-center outline-none text-xs font-semibold text-input-text bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => setPrintCopies(Math.min(99, printCopies + 1))}
                  className="px-2.5 py-1 hover:bg-surface-hover text-surface-text font-bold text-xs cursor-pointer select-none"
                >
                  +
                </button>
              </div>
              <p className="text-[10px] text-surface-text-muted">
                {printCopies === 1 ? '1 copy' : `${printCopies} copies to print`}
              </p>
            </div>
          </div>

          {/* Printer Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-surface-text">Printer</label>
            <div className="relative">
              <select
                value={selectedPrinter}
                onChange={(e) => setSelectedPrinter(e.target.value)}
                className="w-full bg-input-bg border border-input-border rounded-lg px-3 py-2 text-xs text-input-text outline-none focus:border-brand-primary cursor-pointer transition shadow-xs"
              >
                <option value="Save as PDF">Save as PDF</option>
                <option value="System Default Printer">System Default Printer</option>
                <option value="High-DPI Output">High-DPI Print Output</option>
              </select>
            </div>
            <p className="text-[10px] text-surface-text-muted flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-500 inline shrink-0" />
              <span>Ready • Clean vector-like canvas rasterization at 300 DPI</span>
            </p>
          </div>

          {/* Print Settings Section */}
          <div className="space-y-4 pt-3 border-t border-surface-border">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-surface-text uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-brand-primary" />
                <span>Document Settings</span>
              </h3>
            </div>

            {/* Page Range & Odd/Even Selector */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-surface-text-muted block">Page Range</label>
                  <select
                    data-testid="print-range-select"
                    value={printPageRange}
                    onChange={(e) => {
                      setPrintPageRange(e.target.value);
                      setPreviewSheetIndex(0);
                    }}
                    className="w-full bg-input-bg border border-input-border rounded px-2 py-1.5 text-xs text-input-text cursor-pointer outline-none focus:border-brand-primary"
                  >
                    <option value="all">All Pages ({totalPages})</option>
                    <option value="current">Current Page ({primaryPageIdx + 1})</option>
                    <option value="custom">Custom Range...</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-surface-text-muted block">Odd / Even Pages</label>
                  <select
                    data-testid="print-odd-even-select"
                    value={pageFilter}
                    onChange={(e) => {
                      setPageFilter(e.target.value as PageFilterMode);
                      setPreviewSheetIndex(0);
                    }}
                    className="w-full bg-input-bg border border-input-border rounded px-2 py-1.5 text-xs text-input-text cursor-pointer outline-none focus:border-brand-primary"
                  >
                    <option value="all">All in Selection</option>
                    <option value="odd">Odd Pages Only (1, 3...)</option>
                    <option value="even">Even Pages Only (2, 4...)</option>
                  </select>
                </div>
              </div>

              {printPageRange === 'custom' && (
                <div className="space-y-1.5 bg-surface-secondary/60 p-2.5 rounded-lg border border-surface-border animate-in fade-in duration-150">
                  <input
                    type="text"
                    data-testid="print-custom-range-input"
                    value={customRange}
                    onChange={(e) => {
                      setCustomRange(e.target.value);
                      setPreviewSheetIndex(0);
                    }}
                    placeholder="e.g. 1-3, 6"
                    className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text outline-none focus:border-brand-primary font-mono"
                  />
                  {customRangeValidation.warning ? (
                    <p className="text-[10px] text-amber-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{customRangeValidation.warning}</span>
                    </p>
                  ) : (
                    <p className="text-[10px] text-surface-text-muted">
                      Ranges and pages separated by commas (e.g. <code>1-3, 6</code>).
                    </p>
                  )}
                </div>
              )}

              {hasEmptyFilteredOutput && (
                <p
                  data-testid="print-empty-range-warning"
                  className="text-[10.5px] text-amber-600 dark:text-amber-400 flex items-center gap-1 font-medium"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>No document pages match the current range and odd/even filter.</span>
                </p>
              )}
            </div>

            {/* Print Sides (Duplex) */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-surface-text-muted block">Print Sides</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPrintDuplex('one-sided')}
                  className={`py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    printDuplex === 'one-sided'
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                      : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>One-Sided</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintDuplex('both-sides')}
                  className={`py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    printDuplex === 'both-sides'
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                      : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Both Sides (Duplex)</span>
                </button>
              </div>
            </div>

            {/* Collation Option (when copies > 1 or default) */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-surface-text-muted block">Collation</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPrintCollation('collated')}
                  className={`py-1.5 px-2 rounded text-xs border text-left transition cursor-pointer ${
                    printCollation === 'collated'
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                      : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  <div className="font-semibold text-[11px]">Collated</div>
                  <div className="text-[10px] text-surface-text-muted font-mono">1, 2, 3   1, 2, 3</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintCollation('uncollated')}
                  className={`py-1.5 px-2 rounded text-xs border text-left transition cursor-pointer ${
                    printCollation === 'uncollated'
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                      : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  <div className="font-semibold text-[11px]">Uncollated</div>
                  <div className="text-[10px] text-surface-text-muted font-mono">1, 1, 1   2, 2, 2</div>
                </button>
              </div>
            </div>

            {/* Orientation */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-surface-text-muted block">Orientation</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOrientation('portrait')}
                  className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                    metadata.orientation === 'portrait'
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                      : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  Portrait (Vertical)
                </button>
                <button
                  type="button"
                  onClick={() => setOrientation('landscape')}
                  className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                    metadata.orientation === 'landscape'
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                      : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  Landscape (Horizontal)
                </button>
              </div>
            </div>

            {/* Paper Size */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium text-surface-text-muted block">Paper Size</label>
                <span className="text-[10px] text-surface-text-muted font-mono">
                  {getPaperDimensionsDesc(metadata.pageSize || 'letter', metadata.orientation || 'portrait')}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['letter', 'a4', 'legal', 'executive', 'a3', 'b5'] as PageSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setPageSize(sz)}
                    className={`py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer uppercase ${
                      metadata.pageSize === sz
                        ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                        : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Margins Presets */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium text-surface-text-muted block">Margins</label>
                <button
                  type="button"
                  onClick={() => setPageSetupDialogOpen(true, 'margins')}
                  className="text-[10px] text-brand-primary hover:underline font-medium cursor-pointer"
                >
                  Custom Margins...
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => setMargins({ top: 1, bottom: 1, left: 1, right: 1 })}
                  className="py-1 px-1.5 bg-backstage-card-bg hover:bg-surface-hover border border-backstage-border rounded text-[11px] text-surface-text cursor-pointer transition text-center"
                  title="Normal: Top 1in, Bottom 1in, Left 1in, Right 1in"
                >
                  Normal (1")
                </button>
                <button
                  type="button"
                  onClick={() => setMargins({ top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 })}
                  className="py-1 px-1.5 bg-backstage-card-bg hover:bg-surface-hover border border-backstage-border rounded text-[11px] text-surface-text cursor-pointer transition text-center"
                  title="Narrow: Top 0.5in, Bottom 0.5in, Left 0.5in, Right 0.5in"
                >
                  Narrow (0.5")
                </button>
                <button
                  type="button"
                  onClick={() => setMargins({ top: 1, bottom: 1, left: 0.75, right: 0.75 })}
                  className="py-1 px-1.5 bg-backstage-card-bg hover:bg-surface-hover border border-backstage-border rounded text-[11px] text-surface-text cursor-pointer transition text-center"
                  title="Moderate: Top 1in, Bottom 1in, Left 0.75in, Right 0.75in"
                >
                  Moderate
                </button>
                <button
                  type="button"
                  onClick={() => setMargins({ top: 1, bottom: 1, left: 1.5, right: 1.5 })}
                  className="py-1 px-1.5 bg-backstage-card-bg hover:bg-surface-hover border border-backstage-border rounded text-[11px] text-surface-text cursor-pointer transition text-center"
                  title="Wide: Top 1in, Bottom 1in, Left 1.5in, Right 1.5in"
                >
                  Wide (1.5")
                </button>
              </div>
            </div>

            {/* Pages Per Sheet (N-Up) & Color Mode */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              {/* Pages Per Sheet */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-surface-text-muted block">Pages Per Sheet</label>
                <select
                  data-testid="print-pages-per-sheet-select"
                  value={pagesPerSheet}
                  onChange={(e) => {
                    setPagesPerSheet(parseInt(e.target.value, 10) as any);
                    setPreviewSheetIndex(0);
                  }}
                  className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text cursor-pointer outline-none focus:border-brand-primary"
                >
                  <option value={1}>1 Page Per Sheet</option>
                  <option value={2}>2 Pages Per Sheet (2-Up)</option>
                  <option value={4}>4 Pages Per Sheet (4-Up)</option>
                  <option value={6}>6 Pages Per Sheet</option>
                </select>
              </div>

              {/* Color Mode */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-surface-text-muted block">Color Mode</label>
                <select
                  value={colorMode}
                  onChange={(e) => setColorMode(e.target.value as any)}
                  className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text cursor-pointer outline-none focus:border-brand-primary"
                >
                  <option value="color">Full Color (RGB)</option>
                  <option value="grayscale">Grayscale / Black & White</option>
                </select>
              </div>
            </div>

            {/* Markup and Annotations Toggle */}
            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-surface-text select-none">
                <input
                  type="checkbox"
                  checked={includeComments}
                  onChange={(e) => setIncludeComments(e.target.checked)}
                  className="rounded border-input-border text-brand-primary focus:ring-0 cursor-pointer"
                />
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-surface-text-muted" />
                  <span>Print with Comments & Review Markup</span>
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Live Interactive Print Preview Stage (7 cols) */}
        <div
          ref={previewContainerRef}
          data-testid="print-preview-stage"
          className="lg:col-span-7 bg-surface-secondary/70 p-6 rounded-xl border border-surface-border flex flex-col items-center justify-between min-h-[580px] shadow-inner"
        >
          {/* Header Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 w-full mb-3 text-xs text-surface-text-muted border-b border-surface-border/60 pb-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold uppercase tracking-wider text-[11px] text-surface-text">
                Print Preview
              </span>
              <span
                data-testid="print-preview-sheet-badge"
                className="px-2 py-0.5 rounded-full bg-surface-primary border border-surface-border text-[10px] font-mono"
              >
                {hasEmptyFilteredOutput
                  ? '0 sheets'
                  : pagesPerSheet === 1
                  ? `Page ${primaryPageIdx + 1} (${previewSheetIndex + 1}/${totalSheets} selected)`
                  : `Sheet ${previewSheetIndex + 1} of ${totalSheets} · Pages ${activeSheetPageIndices
                      .map((p) => p + 1)
                      .join(', ')}`}
              </span>
              {pagesPerSheet > 1 && (
                <span
                  data-testid="print-preview-nup-badge"
                  className="px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary border border-brand-primary/20 text-[10px] font-semibold"
                >
                  {pagesPerSheet}-Up Layout
                </span>
              )}
              {pageFilter !== 'all' && (
                <span
                  data-testid="print-preview-filter-badge"
                  className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25 text-[10px] font-semibold uppercase"
                >
                  {pageFilter} pages
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <span className="capitalize">{metadata.pageSize || 'letter'}</span>
              <span>•</span>
              <span className="capitalize">{metadata.orientation || 'portrait'}</span>
              {colorMode === 'grayscale' && (
                <>
                  <span>•</span>
                  <span className="text-amber-500 font-sans font-semibold text-[10px]">B&W</span>
                </>
              )}
            </div>
          </div>

          {/* Interactive Document Page / N-Up Sheet Stage */}
          <div className="flex-1 flex items-center justify-center w-full py-4 overflow-auto min-h-[430px]">
            {hasEmptyFilteredOutput ? (
              <div className="text-center text-xs text-surface-text-muted space-y-1.5">
                <FileText className="w-8 h-8 mx-auto opacity-30" />
                <p className="font-medium text-surface-text">No pages selected to preview</p>
                <p className="text-[11px]">Adjust your page range or odd/even filter.</p>
              </div>
            ) : pagesPerSheet === 1 && activePage ? (
              <div
                className="shadow-2xl rounded-xs transition-all duration-150"
                style={{
                  filter: colorMode === 'grayscale' ? 'grayscale(100%) contrast(105%)' : undefined,
                }}
              >
                <PreviewPageTile
                  page={activePage}
                  width={scaledWidth}
                  height={scaledHeight}
                  pageNumberPosition={metadata.pageNumberPosition || 'right'}
                />
              </div>
            ) : (
              /* 2-Up / 4-Up / 6-Up Outer Sheet Paper */
              <div
                data-testid={`print-preview-nup-sheet-${pagesPerSheet}`}
                className="bg-white shadow-2xl rounded-xs border border-slate-300 p-3 grid gap-2.5 items-center justify-items-center transition-all duration-150"
                style={{
                  width: `${Math.round((isLandscape ? 520 : 420) * zoomScale)}px`,
                  height: `${Math.round((isLandscape ? 380 : 490) * zoomScale)}px`,
                  gridTemplateColumns:
                    pagesPerSheet === 2
                      ? isLandscape
                        ? '1fr 1fr'
                        : '1fr'
                      : pagesPerSheet === 6
                      ? '1fr 1fr 1fr'
                      : '1fr 1fr',
                  gridTemplateRows:
                    pagesPerSheet === 2
                      ? isLandscape
                        ? '1fr'
                        : '1fr 1fr'
                      : '1fr 1fr',
                  filter: colorMode === 'grayscale' ? 'grayscale(100%) contrast(105%)' : undefined,
                }}
              >
                {activeSheetPageIndices.map((pIdx) => {
                  const pObj = pages[pIdx];
                  if (!pObj) return null;
                  const sheetW = (isLandscape ? 520 : 420) * zoomScale;
                  const sheetH = (isLandscape ? 380 : 490) * zoomScale;
                  const cols = pagesPerSheet === 2 ? (isLandscape ? 2 : 1) : pagesPerSheet === 6 ? 3 : 2;
                  const rows = pagesPerSheet === 2 ? (isLandscape ? 1 : 2) : 2;
                  const cellW = (sheetW - 36) / cols;
                  const cellH = (sheetH - 36) / rows;
                  const tileAspect = (pObj.width_px || 816) / (pObj.height_px || 1056);
                  let tileW = cellW;
                  let tileH = tileW / tileAspect;
                  if (tileH > cellH) {
                    tileH = cellH;
                    tileW = tileH * tileAspect;
                  }
                  return (
                    <PreviewPageTile
                      key={`nup-${previewSheetIndex}-${pIdx}`}
                      page={pObj}
                      width={Math.max(40, Math.round(tileW))}
                      height={Math.max(40, Math.round(tileH))}
                      pageNumberPosition={metadata.pageNumberPosition || 'right'}
                      labelBadge={`P.${pIdx + 1}`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Interactive Sheet / Page Strip for Quick Jumping */}
          {previewSheets.length > 1 && (
            <div className="w-full flex items-center gap-1.5 overflow-x-auto pb-2 pt-1 justify-center">
              {previewSheets.map((sheetPages, sIdx) => (
                <button
                  key={`sheet-pill-${sIdx}`}
                  type="button"
                  data-testid={`print-sheet-pill-${sIdx + 1}`}
                  onClick={() => setPreviewSheetIndex(sIdx)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border shrink-0 transition cursor-pointer ${
                    previewSheetIndex === sIdx
                      ? 'bg-brand-primary text-white border-brand-primary font-semibold'
                      : 'bg-surface-primary text-surface-text-muted border-surface-border hover:text-surface-text'
                  }`}
                >
                  {pagesPerSheet === 1
                    ? `P.${sheetPages[0] + 1}`
                    : `S${sIdx + 1} (${sheetPages.map((p) => p + 1).join(',')})`}
                </button>
              ))}
            </div>
          )}

          {/* Bottom Navigation & Zoom Bar */}
          <div className="flex flex-wrap items-center justify-between w-full pt-3 border-t border-surface-border text-xs gap-3">
            {/* Multi-Page/Sheet Navigation with Quick Stepper & Jump-To Input */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewSheetIndex(0)}
                disabled={previewSheetIndex <= 0}
                className={`p-1.5 rounded transition cursor-pointer border border-surface-border ${
                  previewSheetIndex <= 0
                    ? 'opacity-30 cursor-not-allowed text-surface-text-muted'
                    : 'hover:bg-surface-hover text-surface-text'
                }`}
                title="First"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setPreviewSheetIndex((p) => Math.max(0, p - 1))}
                disabled={previewSheetIndex <= 0}
                className={`p-1.5 rounded transition cursor-pointer border border-surface-border ${
                  previewSheetIndex <= 0
                    ? 'opacity-30 cursor-not-allowed text-surface-text-muted'
                    : 'hover:bg-surface-hover text-surface-text'
                }`}
                title="Previous"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-center gap-1 px-1 font-mono text-xs text-surface-text">
                <span>{pagesPerSheet > 1 ? 'Sheet' : 'Item'}</span>
                <input
                  type="text"
                  value={pageInputVal}
                  onChange={(e) => setPageInputVal(e.target.value)}
                  onBlur={handlePageInputSubmit}
                  onKeyDown={(e) => e.key === 'Enter' && handlePageInputSubmit()}
                  className="w-10 text-center bg-input-bg border border-input-border rounded py-0.5 text-xs text-input-text font-semibold outline-none focus:border-brand-primary"
                />
                <span>of {totalSheets}</span>
              </div>

              <button
                type="button"
                onClick={() => setPreviewSheetIndex((p) => Math.min(totalSheets - 1, p + 1))}
                disabled={previewSheetIndex >= totalSheets - 1}
                className={`p-1.5 rounded transition cursor-pointer border border-surface-border ${
                  previewSheetIndex >= totalSheets - 1
                    ? 'opacity-30 cursor-not-allowed text-surface-text-muted'
                    : 'hover:bg-surface-hover text-surface-text'
                }`}
                title="Next"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setPreviewSheetIndex(totalSheets - 1)}
                disabled={previewSheetIndex >= totalSheets - 1}
                className={`p-1.5 rounded transition cursor-pointer border border-surface-border ${
                  previewSheetIndex >= totalSheets - 1
                    ? 'opacity-30 cursor-not-allowed text-surface-text-muted'
                    : 'hover:bg-surface-hover text-surface-text'
                }`}
                title="Last"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Preview Zoom Controls & Presets */}
            <div className="flex items-center gap-1.5 bg-surface-primary border border-surface-border px-2 py-1 rounded-lg">
              <button
                type="button"
                onClick={() => setPreviewZoom((z) => Math.max(50, z - 10))}
                className="p-1 hover:bg-surface-hover text-surface-text rounded transition cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min="50"
                max="160"
                step="5"
                value={previewZoom}
                onChange={(e) => setPreviewZoom(parseInt(e.target.value, 10))}
                className="w-16 h-1 bg-surface-border rounded-lg appearance-none cursor-pointer accent-brand-primary"
              />
              <span className="text-[11px] font-mono w-10 text-center text-surface-text">
                {previewZoom}%
              </span>
              <button
                type="button"
                onClick={() => setPreviewZoom((z) => Math.min(160, z + 10))}
                className="p-1 hover:bg-surface-hover text-surface-text rounded transition cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <div className="w-px h-3.5 bg-surface-border mx-0.5" />
              <button
                type="button"
                onClick={fitToPage}
                className="px-1.5 py-0.5 hover:bg-surface-hover text-surface-text text-[10px] font-medium rounded transition cursor-pointer"
                title="Fit to Page Height"
              >
                Fit Page
              </button>
              <button
                type="button"
                onClick={fitToWidth}
                className="px-1.5 py-0.5 hover:bg-surface-hover text-surface-text text-[10px] font-medium rounded transition cursor-pointer"
                title="Fit to Page Width"
              >
                Fit Width
              </button>
              <button
                type="button"
                onClick={() => setPreviewZoom(100)}
                className="p-1 hover:bg-surface-hover text-surface-text rounded transition cursor-pointer"
                title="Reset to 100%"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
