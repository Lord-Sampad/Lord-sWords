import React, { useState, useEffect, useRef } from 'react';
import {
  Printer,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileText,
  Loader2,
  Check,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { TauriDocxService, IllustrationItem } from '../../../services/tauriDocxService';
import { renderDocumentPage, printDocument, preloadPagesImages } from '../../../services/printService';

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
    currentPage: storeCurrentPage,
  } = useDocumentStore();

  const [customRange, setCustomRange] = useState('');
  const [previewPageIndex, setPreviewPageIndex] = useState(
    Math.max(0, (storeCurrentPage || 1) - 1)
  );
  const [previewZoom, setPreviewZoom] = useState(100);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printSuccess, setPrintSuccess] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  // Get current engine pages
  const engine = TauriDocxService.getEngine();
  const pages = engine.pages && engine.pages.length > 0 ? engine.pages : [];
  const totalPages = Math.max(1, pages.length);

  // Keep previewPageIndex valid
  useEffect(() => {
    if (previewPageIndex >= totalPages) {
      setPreviewPageIndex(Math.max(0, totalPages - 1));
    }
  }, [totalPages, previewPageIndex]);

  // Render the selected page onto the preview canvas with preloaded images and full page aspect fitting
  useEffect(() => {
    let isCancelled = false;
    const pageToDraw = pages[previewPageIndex] || pages[0];
    if (!pageToDraw) return;

    preloadPagesImages([pageToDraw]).then(() => {
      if (isCancelled) return;
      const canvas = previewCanvasRef.current;
      if (canvas) {
        renderDocumentPage(pageToDraw, canvas, {
          dpr: window.devicePixelRatio || 1,
          fitParent: true,
          isDarkCanvas: false,
          isGridlinesVisible: false,
          isSpellCheckEnabled: false,
          isMergeFieldHighlighted: false,
          skipOverlays: true,
          skipSelection: true,
          pageNumberPosition: metadata.pageNumberPosition || 'right',
        });
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [previewPageIndex, pages, metadata.orientation, metadata.pageSize, metadata.pageNumberPosition]);

  const activePage = pages[previewPageIndex] || pages[0];
  const illustrations = (activePage?.items || []).filter(
    (it): it is IllustrationItem => it.type === 'Illustration'
  );

  const handlePrintClick = async () => {
    if (isPrinting) return;
    setIsPrinting(true);
    try {
      await printDocument({
        title: metadata.title || 'Document',
        pageSize: metadata.pageSize || 'letter',
        orientation: metadata.orientation || 'portrait',
        pageRange: (printPageRange as any) || 'all',
        customRange,
        currentPage: previewPageIndex + 1,
        copies: printCopies,
        pageNumberPosition: metadata.pageNumberPosition || 'right',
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

  const isLandscape = metadata.orientation === 'landscape';

  // Calculate authentic preview paper dimensions preserving exact document page aspect ratio
  const pageWidth = activePage?.width_px || (isLandscape ? 1056 : 816);
  const pageHeight = activePage?.height_px || (isLandscape ? 816 : 1056);
  const pageAspect = pageWidth / pageHeight;

  // Base preview height comfortably fit in preview stage; zoom scale adjusts both proportionally
  const basePreviewHeight = isLandscape ? 340 : 460;
  const zoomScale = previewZoom / 100;
  const scaledHeight = Math.round(basePreviewHeight * zoomScale);
  const scaledWidth = Math.round(scaledHeight * pageAspect);

  return (
    <div className="max-w-6xl space-y-6">
      <h1 className="text-2xl font-bold text-surface-text border-b border-surface-border pb-3 flex items-center justify-between">
        <span>Print</span>
        <span className="text-xs font-normal text-surface-text-muted">
          High-Fidelity Document Printing
        </span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Settings (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Big Print Button Card */}
          <div className="flex items-center gap-4 p-4 bg-backstage-card-bg border border-backstage-border rounded-xl shadow-xs">
            <button
              onClick={handlePrintClick}
              disabled={isPrinting}
              className={`flex flex-col items-center justify-center w-20 h-20 rounded-lg shadow-md transition cursor-pointer group ${
                printSuccess
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-brand-primary hover:bg-brand-primary-hover text-white'
              }`}
              title="Print Document (Clean high-resolution pages without ribbons or chrome)"
            >
              {isPrinting ? (
                <Loader2 className="w-7 h-7 mb-1 animate-spin" />
              ) : printSuccess ? (
                <Check className="w-7 h-7 mb-1" />
              ) : (
                <Printer className="w-7 h-7 mb-1 group-hover:scale-110 transition" />
              )}
              <span className="text-xs font-bold">
                {isPrinting ? 'Preparing...' : printSuccess ? 'Printed!' : 'Print'}
              </span>
            </button>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-surface-text block">Copies</label>
              <div className="flex items-center border border-input-border rounded bg-input-bg w-24">
                <button
                  onClick={() => setPrintCopies(Math.max(1, printCopies - 1))}
                  className="px-2 py-1 hover:bg-surface-hover text-surface-text font-bold text-xs cursor-pointer"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={printCopies}
                  onChange={(e) => setPrintCopies(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full text-center outline-none text-xs font-semibold text-input-text bg-transparent"
                />
                <button
                  onClick={() => setPrintCopies(printCopies + 1)}
                  className="px-2 py-1 hover:bg-surface-hover text-surface-text font-bold text-xs cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Printer Selector */}
          <div>
            <label className="block text-xs font-semibold text-surface-text mb-1.5">Printer</label>
            <select
              value={selectedPrinter}
              onChange={(e) => setSelectedPrinter(e.target.value)}
              className="w-full bg-input-bg border border-input-border rounded px-3 py-2 text-xs text-input-text outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="Microsoft Print to PDF">Microsoft Print to PDF</option>
              <option value="System Default Printer">System Default Printer</option>
              <option value="Save as PDF">Save as PDF</option>
              <option value="OneNote Desktop">OneNote Desktop</option>
            </select>
          </div>

          {/* Print Settings */}
          <div className="space-y-3 pt-2 border-t border-surface-border">
            <h3 className="text-xs font-bold text-surface-text uppercase tracking-wider">Settings</h3>

            {/* Page Range */}
            <div>
              <label className="text-[11px] font-medium text-surface-text-muted block mb-1">Pages</label>
              <select
                value={printPageRange}
                onChange={(e) => setPrintPageRange(e.target.value)}
                className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text cursor-pointer"
              >
                <option value="all">Print All Pages ({totalPages} {totalPages === 1 ? 'page' : 'pages'})</option>
                <option value="current">Print Current Page (Page {previewPageIndex + 1})</option>
                <option value="custom">Custom Print Range...</option>
              </select>

              {printPageRange === 'custom' && (
                <div className="mt-2 space-y-1 animate-in fade-in duration-100">
                  <input
                    type="text"
                    value={customRange}
                    onChange={(e) => setCustomRange(e.target.value)}
                    placeholder="e.g. 1-3, 5"
                    className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-xs text-input-text outline-none focus:border-brand-primary"
                  />
                  <p className="text-[10px] text-surface-text-muted">
                    Type page numbers separated by commas or hyphens (e.g. 1-2, 4).
                  </p>
                </div>
              )}
            </div>

            {/* Orientation */}
            <div>
              <label className="text-[11px] font-medium text-surface-text-muted block mb-1">Orientation</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setOrientation('portrait')}
                  className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                    metadata.orientation === 'portrait'
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                      : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  Portrait Orientation
                </button>
                <button
                  onClick={() => setOrientation('landscape')}
                  className={`flex-1 py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                    metadata.orientation === 'landscape'
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                      : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  Landscape Orientation
                </button>
              </div>
            </div>

            {/* Paper Size */}
            <div>
              <label className="text-[11px] font-medium text-surface-text-muted block mb-1">Paper Size</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPageSize('letter')}
                  className={`py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                    metadata.pageSize === 'letter'
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                      : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  Letter (8.5" × 11")
                </button>
                <button
                  onClick={() => setPageSize('a4')}
                  className={`py-1.5 px-2 rounded text-xs border text-center transition cursor-pointer ${
                    metadata.pageSize === 'a4'
                      ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold'
                      : 'bg-backstage-card-bg border-backstage-border text-surface-text hover:bg-surface-hover'
                  }`}
                >
                  A4 (8.27" × 11.69")
                </button>
              </div>
            </div>

            {/* Margins Quick Presets */}
            <div>
              <label className="text-[11px] font-medium text-surface-text-muted block mb-1">Margins</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setMargins({ top: 1, bottom: 1, left: 1, right: 1 })}
                  className="py-1 px-2 bg-backstage-card-bg hover:bg-surface-hover border border-backstage-border rounded text-[11px] text-surface-text cursor-pointer transition"
                >
                  Normal (1")
                </button>
                <button
                  onClick={() => setMargins({ top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 })}
                  className="py-1 px-2 bg-backstage-card-bg hover:bg-surface-hover border border-backstage-border rounded text-[11px] text-surface-text cursor-pointer transition"
                >
                  Narrow (0.5")
                </button>
                <button
                  onClick={() => setMargins({ top: 1, bottom: 1, left: 1.25, right: 1.25 })}
                  className="py-1 px-2 bg-backstage-card-bg hover:bg-surface-hover border border-backstage-border rounded text-[11px] text-surface-text cursor-pointer transition"
                >
                  Wide (1.25")
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Live Sheet Print Preview (7 cols) */}
        <div className="lg:col-span-7 bg-surface-secondary p-6 rounded-xl border border-surface-border flex flex-col items-center justify-between min-h-[540px]">
          {/* Header pill */}
          <div className="flex items-center justify-between w-full mb-3 text-xs text-surface-text-muted">
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              Print Preview ({previewPageIndex + 1} of {totalPages})
            </span>
            <span className="capitalize font-mono text-[11px]">
              {metadata.pageSize || 'letter'} • {metadata.orientation || 'portrait'}
            </span>
          </div>

          {/* Real Document Page Preview Stage */}
          <div className="flex-1 flex items-center justify-center w-full py-4 overflow-auto min-h-[440px]">
            <div
              className="bg-white shadow-2xl rounded-xs relative border border-slate-300 transition-all duration-150 overflow-hidden shrink-0"
              style={{
                width: `${scaledWidth}px`,
                height: `${scaledHeight}px`,
              }}
            >
              {/* Scaled High-DPI Page Canvas */}
              <canvas
                ref={previewCanvasRef}
                style={{ width: '100%', height: '100%', display: 'block' }}
                className="pointer-events-none"
              />

              {/* Layered Illustrations (SmartArt, Charts, SVG equations) */}
              {illustrations.map((ill) => {
                const scale = scaledWidth / pageWidth;
                return (
                  <div
                    key={ill.id}
                    className="absolute pointer-events-none overflow-hidden flex items-center justify-center [&_.docx-smartart-container]:!w-full [&_.docx-smartart-container]:!h-full [&_.docx-smartart-container]:!max-w-full [&_.docx-chart-container]:!w-full [&_.docx-chart-container]:!h-full [&_.docx-chart-container]:!max-w-full [&_svg]:!w-full [&_svg]:!h-full"
                    style={{
                      left: `${ill.x * scale}px`,
                      top: `${ill.y * scale}px`,
                      width: `${ill.width * scale}px`,
                      height: `${ill.height * scale}px`,
                      transform: [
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
                );
              })}
            </div>
          </div>

          {/* Bottom Navigation & Zoom Bar */}
          <div className="flex items-center justify-between w-full pt-4 border-t border-surface-border text-xs">
            {/* Page navigation */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPreviewPageIndex((p) => Math.max(0, p - 1))}
                disabled={previewPageIndex <= 0}
                className={`p-1.5 rounded transition cursor-pointer border border-surface-border ${
                  previewPageIndex <= 0
                    ? 'opacity-30 cursor-not-allowed text-surface-text-muted'
                    : 'hover:bg-surface-hover text-surface-text'
                }`}
                title="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="font-mono text-xs px-2 text-surface-text">
                Page {previewPageIndex + 1} of {totalPages}
              </span>

              <button
                onClick={() => setPreviewPageIndex((p) => Math.min(totalPages - 1, p + 1))}
                disabled={previewPageIndex >= totalPages - 1}
                className={`p-1.5 rounded transition cursor-pointer border border-surface-border ${
                  previewPageIndex >= totalPages - 1
                    ? 'opacity-30 cursor-not-allowed text-surface-text-muted'
                    : 'hover:bg-surface-hover text-surface-text'
                }`}
                title="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Preview Zoom Controls */}
            <div className="flex items-center gap-1.5 bg-surface-primary border border-surface-border px-2 py-1 rounded">
              <button
                onClick={() => setPreviewZoom((z) => Math.max(60, z - 10))}
                className="p-1 hover:bg-surface-hover text-surface-text rounded transition cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono w-10 text-center text-surface-text">
                {previewZoom}%
              </span>
              <button
                onClick={() => setPreviewZoom((z) => Math.min(160, z + 10))}
                className="p-1 hover:bg-surface-hover text-surface-text rounded transition cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPreviewZoom(100)}
                className="p-1 hover:bg-surface-hover text-surface-text rounded transition cursor-pointer ml-1"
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
