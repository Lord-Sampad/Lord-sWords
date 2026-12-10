import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  Ruler,
  ChevronDown,
  RotateCcw,
  Sliders,
  Check,
  FileText,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';
import { TabStopItem } from '../../types/document';
import {
  DesktopContextMenu,
  useDesktopContextMenu,
} from '../shared/DesktopContextMenu';

export const HorizontalRuler: React.FC = () => {
  const {
    margins,
    pageSize,
    orientation,
    zoom,
    isRulerVisible,
    toggleRuler,
    setMargins,
    tabStops,
    setTabStops,
    setPageSetupDialogOpen,
  } = useDocumentStore(
    useShallow((s) => ({
      margins: s.metadata.margins,
      pageSize: s.metadata.pageSize,
      orientation: s.metadata.orientation,
      zoom: s.metadata.zoom,
      isRulerVisible: s.isRulerVisible,
      toggleRuler: s.toggleRuler,
      setMargins: s.setMargins,
      tabStops: s.tabStops,
      setTabStops: s.setTabStops,
      setPageSetupDialogOpen: s.setPageSetupDialogOpen,
    }))
  );
  const metadata = useMemo(() => ({ margins, pageSize, orientation, zoom }), [margins, pageSize, orientation, zoom]);

  // Unit of measurement: 'in' (inches) or 'cm' (centimeters)
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

  // Dragging mode: 'left-margin' | 'right-margin' | 'first-line' | 'hanging' | 'left-indent' | 'tab-stop' | null
  const [draggingMode, setDraggingMode] = useState<string | null>(null);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);

  // Quick Margins dropdown menu
  const [isMarginsMenuOpen, setIsMarginsMenuOpen] = useState(false);
  const marginsMenuRef = useRef<HTMLDivElement>(null);

  // Tab stop selector cycling (Left ⌐, Center ┴, Right ¬, Decimal ┴·, Bar │)
  const [selectedTabType, setSelectedTabType] = useState<'left' | 'center' | 'right' | 'decimal' | 'bar'>('left');

  // First-line indent offset (relative to left margin, in inches)
  const [firstLineIndentOffset, setFirstLineIndentOffset] = useState<number>(0);
  const [hangingIndentOffset, setHangingIndentOffset] = useState<number>(0);

  // Hover state for interactive tooltips
  const [hoveredElement, setHoveredElement] = useState<string | null>(null);

  // Scroll sync with DocumentCanvas scroll container
  const [canvasScrollLeft, setCanvasScrollLeft] = useState<number>(0);

  // Live dragging guideline X position (in client px)
  const [guidelineClientX, setGuidelineClientX] = useState<number | null>(null);
  const { menuState: rulerMenu, openMenu: openRulerMenu, closeMenu: closeRulerMenu } =
    useDesktopContextMenu();

  // Refs for drag tracking
  const rulerTrackRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    startX: number;
    startLeftMargin: number;
    startRightMargin: number;
    startFirstLine: number;
    startHanging: number;
    tabId?: string;
    startTabPos?: number;
  }>({
    startX: 0,
    startLeftMargin: 1,
    startRightMargin: 1,
    startFirstLine: 0,
    startHanging: 0,
  });

  // Read current paragraph indents from engine on caret change
  useEffect(() => {
    try {
      const indents = TauriDocxService.getCurrentParagraphIndent();
      setFirstLineIndentOffset(indents.firstLineInches || 0);
      setHangingIndentOffset(indents.hangingInches || 0);
    } catch {
      // fallback
    }
  }, []);

  // Sync horizontal scrolling with document canvas
  useEffect(() => {
    const container = document.getElementById('docx-canvas-scroll-container');
    if (!container) return;

    const handleScroll = () => {
      setCanvasScrollLeft(container.scrollLeft);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  // Click outside to close Quick Margins menu
  useEffect(() => {
    if (!isMarginsMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (marginsMenuRef.current && !marginsMenuRef.current.contains(e.target as Node)) {
        setIsMarginsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isMarginsMenuOpen]);

  // Dimensions based on page size, orientation, and zoom
  const isLandscape = metadata.orientation === 'landscape';
  const engine = TauriDocxService.getEngine();
  const activePage = engine?.pages?.[0];
  const pageWidthPx = activePage
    ? activePage.width_px
    : metadata.pageSize === 'letter'
    ? isLandscape
      ? 1056
      : 816
    : isLandscape
    ? 1123
    : 794;

  const totalInches =
    metadata.pageSize === 'letter'
      ? isLandscape
        ? 11
        : 8.5
      : isLandscape
      ? 11.69
      : 8.27;

  const leftMargin = metadata.margins?.left ?? 1.0;
  const rightMargin = metadata.margins?.right ?? 1.0;
  const printableInches = Math.max(1, totalInches - leftMargin - rightMargin);

  const scale = (metadata.zoom || 100) / 100;
  const pxPerInch = pageWidthPx / totalInches;

  // Format measurement strings
  const formatMeasurement = (inches: number) => {
    if (unit === 'cm') {
      const cm = inches * 2.54;
      return `${cm.toFixed(2)} cm`;
    }
    return `${inches.toFixed(2)}"`;
  };

  // Cycling Tab Stop Selector
  const cycleTabType = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const types: ('left' | 'center' | 'right' | 'decimal' | 'bar')[] = [
      'left',
      'center',
      'right',
      'decimal',
      'bar',
    ];
    const nextIdx = (types.indexOf(selectedTabType) + 1) % types.length;
    setSelectedTabType(types[nextIdx]);
  };

  // Quick Margin Presets
  const applyMarginPreset = (preset: 'normal' | 'narrow' | 'moderate' | 'wide') => {
    setIsMarginsMenuOpen(false);
    switch (preset) {
      case 'normal':
        setMargins({ top: 1, bottom: 1, left: 1, right: 1 });
        break;
      case 'narrow':
        setMargins({ top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 });
        break;
      case 'moderate':
        setMargins({ top: 1, bottom: 1, left: 0.75, right: 0.75 });
        break;
      case 'wide':
        setMargins({ top: 1, bottom: 1, left: 2, right: 2 });
        break;
    }
  };

  const isPresetActive = (top: number, bottom: number, left: number, right: number) => {
    const curTop = metadata.margins?.top ?? 1.0;
    const curBottom = metadata.margins?.bottom ?? 1.0;
    const curLeft = metadata.margins?.left ?? 1.0;
    const curRight = metadata.margins?.right ?? 1.0;
    return (
      Math.abs(curTop - top) < 0.01 &&
      Math.abs(curBottom - bottom) < 0.01 &&
      Math.abs(curLeft - left) < 0.01 &&
      Math.abs(curRight - right) < 0.01
    );
  };

  const handleResetIndents = () => {
    setMargins({ top: 1, bottom: 1, left: 1, right: 1 });
    setFirstLineIndentOffset(0);
    setHangingIndentOffset(0);
    TauriDocxService.setParagraphIndent('first_line', 0);
    TauriDocxService.setParagraphIndent('hanging', 0);
    TauriDocxService.setParagraphIndent('left', 0);
    TauriDocxService.setParagraphIndent('right', 0);
  };

  // Mouse Dragging Handlers
  const handleMouseDownLeftMargin = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('left-margin');
    setGuidelineClientX(e.clientX);
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: leftMargin,
      startRightMargin: rightMargin,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
    };
  };

  const handleMouseDownRightMargin = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('right-margin');
    setGuidelineClientX(e.clientX);
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: leftMargin,
      startRightMargin: rightMargin,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
    };
  };

  const handleMouseDownFirstLine = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('first-line');
    setGuidelineClientX(e.clientX);
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: leftMargin,
      startRightMargin: rightMargin,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
    };
  };

  const handleMouseDownHanging = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('hanging');
    setGuidelineClientX(e.clientX);
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: leftMargin,
      startRightMargin: rightMargin,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
    };
  };

  const handleMouseDownLeftIndentBase = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('left-indent');
    setGuidelineClientX(e.clientX);
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: leftMargin,
      startRightMargin: rightMargin,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
    };
  };

  const handleMouseDownTabStop = (e: React.MouseEvent, tab: TabStopItem) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('tab-stop');
    setActiveTabId(tab.id);
    setGuidelineClientX(e.clientX);
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: leftMargin,
      startRightMargin: rightMargin,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
      tabId: tab.id,
      startTabPos: tab.positionInches,
    };
  };

  // Place new tab stop by clicking on printable scale area
  const handleRulerClick = (e: React.MouseEvent) => {
    if (draggingMode) return;
    if (!rulerTrackRef.current) return;

    const rect = rulerTrackRef.current.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / scale;
    const clickInches = clickX / pxPerInch;

    // Check if clicked in printable zone
    if (clickInches >= leftMargin && clickInches <= totalInches - rightMargin) {
      const positionInPrintable = Math.round((clickInches - leftMargin) * 8) / 8; // snap to 0.125" (1/8")
      if (positionInPrintable > 0 && positionInPrintable < printableInches) {
        const newTab: TabStopItem = {
          id: `tab-${Date.now()}`,
          positionInches: positionInPrintable,
          type: selectedTabType as any,
        };
        setTabStops([...tabStops, newTab]);
      }
    }
  };

  // Global mousemove and mouseup listeners for dragging
  useEffect(() => {
    if (!draggingMode) return;

    const handleMouseMove = (e: MouseEvent) => {
      setGuidelineClientX(e.clientX);
      const deltaPx = (e.clientX - dragStartRef.current.startX) / scale;
      const deltaInches = deltaPx / pxPerInch;

      if (draggingMode === 'left-margin' || draggingMode === 'left-indent') {
        const maxLeft = totalInches - dragStartRef.current.startRightMargin - 1.0;
        const rawNewLeft = dragStartRef.current.startLeftMargin + deltaInches;
        const snappedLeft = Math.round(rawNewLeft * 16) / 16; // 1/16" precision
        const clamped = Math.max(0.25, Math.min(maxLeft, snappedLeft));
        setMargins({
          ...metadata.margins,
          left: parseFloat(clamped.toFixed(3)),
        });
        if (draggingMode === 'left-indent') {
          TauriDocxService.setParagraphIndent('left', Math.max(0, clamped - 1.0));
        }
      } else if (draggingMode === 'right-margin') {
        const maxRight = totalInches - dragStartRef.current.startLeftMargin - 1.0;
        const rawNewRight = dragStartRef.current.startRightMargin - deltaInches;
        const snappedRight = Math.round(rawNewRight * 16) / 16;
        const clamped = Math.max(0.25, Math.min(maxRight, snappedRight));
        setMargins({
          ...metadata.margins,
          right: parseFloat(clamped.toFixed(3)),
        });
      } else if (draggingMode === 'first-line') {
        const raw = dragStartRef.current.startFirstLine + deltaInches;
        const clamped = Math.max(-0.75, Math.min(2.5, Math.round(raw * 16) / 16));
        setFirstLineIndentOffset(clamped);
        TauriDocxService.setParagraphIndent('first_line', clamped);
      } else if (draggingMode === 'hanging') {
        const raw = dragStartRef.current.startHanging + deltaInches;
        const clamped = Math.max(-0.75, Math.min(2.5, Math.round(raw * 16) / 16));
        setHangingIndentOffset(clamped);
        TauriDocxService.setParagraphIndent('hanging', clamped);
      } else if (draggingMode === 'tab-stop' && dragStartRef.current.tabId) {
        const initial = dragStartRef.current.startTabPos || 0;
        const raw = initial + deltaInches;
        const clamped = Math.max(0, Math.min(printableInches, Math.round(raw * 16) / 16));
        setTabStops(
          tabStops.map((t) => (t.id === dragStartRef.current.tabId ? { ...t, positionInches: clamped } : t))
        );
      }
    };

    const handleMouseUp = () => {
      setDraggingMode(null);
      setActiveTabId(null);
      setGuidelineClientX(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    draggingMode,
    metadata.margins,
    scale,
    pxPerInch,
    totalInches,
    printableInches,
    setMargins,
    tabStops,
    setTabStops,
  ]);

  // Generate ticks for the printable zone:
  const ticks = [];
  if (unit === 'in') {
    // 1 tick every 1/8 inch
    const totalEighths = Math.floor(printableInches * 8);
    for (let i = 0; i <= totalEighths; i++) {
      const inchValue = i / 8;
      const isWholeInch = i % 8 === 0 && i > 0 && inchValue < printableInches;
      const isHalfInch = i % 4 === 0 && !isWholeInch;
      const isQuarterInch = i % 2 === 0 && !isWholeInch && !isHalfInch;
      ticks.push({
        index: i,
        isWholeInch,
        isHalfInch,
        isQuarterInch,
        percent: (inchValue / printableInches) * 100,
        labelNumber: isWholeInch ? Math.round(inchValue) : null,
      });
    }
  } else {
    // Centimeters mode: total centimeters
    const printableCm = printableInches * 2.54;
    const totalMms = Math.floor(printableCm * 10);
    for (let i = 0; i <= totalMms; i++) {
      const cmValue = i / 10;
      const isWholeCm = i % 10 === 0 && i > 0 && cmValue < printableCm;
      const isHalfCm = i % 5 === 0 && !isWholeCm;
      ticks.push({
        index: i,
        isWholeInch: isWholeCm,
        isHalfInch: isHalfCm,
        isQuarterInch: false,
        percent: (cmValue / printableCm) * 100,
        labelNumber: isWholeCm ? Math.round(cmValue) : null,
      });
    }
  }

  // Left & Right margin percentages of the ruler
  const leftPercent = (leftMargin / totalInches) * 100;
  const rightPercent = (rightMargin / totalInches) * 100;
  const printablePercent = ((totalInches - leftMargin - rightMargin) / totalInches) * 100;

  // Floating restore button when ruler is hidden
  if (!isRulerVisible) {
    return (
      <div className="absolute top-2 right-4 z-20 pointer-events-auto">
        <button
          onClick={toggleRuler}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-white/95 dark:bg-[#252526]/95 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-300/80 dark:border-slate-700 rounded-md shadow-md text-xs font-medium transition cursor-pointer backdrop-blur-xs"
          title="Show Document Ruler (Ctrl+Shift+R)"
        >
          <Ruler className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span className="text-[11px]">Ruler</span>
        </button>
      </div>
    );
  }

  return (
    <div
      onContextMenu={(e) => openRulerMenu(e)}
      className="w-full bg-ruler-bg border-b border-ruler-border select-none h-[26px] flex items-center relative overflow-visible shrink-0 z-20 shadow-2xs no-print"
    >
      {/* ========================================================= */}
      {/* 1. LEFT OVERLAY: BEAUTIFIED TAB STOP SELECTOR BUTTON      */}
      {/* ========================================================= */}
      <div className="absolute left-3 z-20 flex items-center h-full">
        <button
          onClick={cycleTabType}
          tabIndex={-1}
          type="button"
          className="h-5 px-2 bg-surface-primary hover:bg-surface-hover text-surface-text hover:text-brand-primary border border-surface-border rounded-xs flex items-center gap-1.5 font-bold text-[10px] transition shadow-2xs cursor-pointer active:scale-95"
          title={`Tab Stop Selector: ${selectedTabType.toUpperCase()} Tab. Click to cycle (Left ⌐, Center ┴, Right ¬, Decimal ┴·, Bar │). Click white ruler area to place tab.`}
        >
          <span className="font-mono text-xs leading-none text-blue-600 dark:text-blue-400 font-bold">
            {selectedTabType === 'left' && '⌐'}
            {selectedTabType === 'center' && '┴'}
            {selectedTabType === 'right' && '¬'}
            {selectedTabType === 'decimal' && '┴·'}
            {selectedTabType === 'bar' && '│'}
          </span>
          <span className="text-[9.5px] font-medium text-slate-500 dark:text-slate-400 capitalize hidden sm:inline">
            {selectedTabType} Tab
          </span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* 2. CENTER RULER SCALE TRACK (MS Word Color Palette Track) */}
      {/* ========================================================= */}
      <div className="w-full h-full flex items-center justify-center overflow-visible pointer-events-none">
        <div
          className="relative pointer-events-auto flex items-center justify-center"
          style={{
            width: `${pageWidthPx}px`,
            transform: `translateX(${-canvasScrollLeft}px) scale(${scale})`,
            transformOrigin: 'center center',
          }}
        >
          <div
            ref={rulerTrackRef}
            onClick={handleRulerClick}
            onDoubleClick={(e) => {
              // Double-clicking margin area opens Page Setup
              const rect = rulerTrackRef.current?.getBoundingClientRect();
              if (rect) {
                const clickX = (e.clientX - rect.left) / scale;
                const clickInches = clickX / pxPerInch;
                if (clickInches < leftMargin || clickInches > totalInches - rightMargin) {
                  setPageSetupDialogOpen(true, 'margins');
                }
              }
            }}
            style={{ width: `${pageWidthPx}px` }}
            className="relative h-[18px] bg-ruler-printable-bg border border-ruler-border rounded-xs shadow-2xs flex select-none cursor-crosshair overflow-visible shrink-0"
          >
            {/* ----------------------------------------------------- */}
            {/* A. LEFT MARGIN ZONE (Unprintable, Slate Gray + Blue)   */}
            {/* ----------------------------------------------------- */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-ruler-margin-bg border-r-2 border-blue-600 dark:border-blue-400 z-10 transition-colors"
              style={{ width: `${leftPercent}%` }}
            >
              {/* Subtle diagonal stripe styling for unprintable zone */}
              <div className="w-full h-full opacity-35 bg-[repeating-linear-gradient(45deg,#94A3B8,#94A3B8_2px,transparent_2px,transparent_6px)] dark:bg-[repeating-linear-gradient(45deg,#555555,#555555_2px,transparent_2px,transparent_6px)]" />

              {/* Left Margin Interactive Drag Handle Line */}
              <div
                onMouseDown={handleMouseDownLeftMargin}
                onMouseEnter={() => setHoveredElement('left-margin')}
                onMouseLeave={() => setHoveredElement(null)}
                tabIndex={-1}
                className="absolute -right-2 top-0 bottom-0 w-4 cursor-ew-resize z-30 flex items-center justify-center group"
                title={`Left Margin: ${formatMeasurement(leftMargin)}. Drag to adjust margin. Double-click to open Page Setup.`}
              >
                <div
                  className={`w-1.5 h-full rounded-full transition-all ${
                    draggingMode === 'left-margin' || hoveredElement === 'left-margin'
                      ? 'bg-blue-600 dark:bg-blue-400 ring-2 ring-blue-300 dark:ring-blue-700 w-2 shadow-sm'
                      : 'bg-blue-600/70 dark:bg-blue-500/70 group-hover:bg-blue-600 group-hover:w-2'
                  }`}
                />

                {/* Floating Tooltip */}
                {(draggingMode === 'left-margin' || hoveredElement === 'left-margin') && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full shadow-lg whitespace-nowrap z-30 pointer-events-none animate-in fade-in duration-75 flex items-center gap-1">
                    Left Margin: {formatMeasurement(leftMargin)}
                  </div>
                )}
              </div>

              {/* First-Line Indent Marker (Down-pointing Triangle ▼ - Amber/Gold) */}
              <div
                onMouseDown={handleMouseDownFirstLine}
                onMouseEnter={() => setHoveredElement('first-line')}
                onMouseLeave={() => setHoveredElement(null)}
                tabIndex={-1}
                className="absolute -top-2 right-0 translate-x-1/2 cursor-ew-resize z-40 p-0.5 group"
                style={{
                  marginRight: `${-firstLineIndentOffset * pxPerInch}px`,
                }}
                title={`First Line Indent: ${firstLineIndentOffset >= 0 ? '+' : ''}${formatMeasurement(firstLineIndentOffset)}. Drag to set first line indent.`}
              >
                <svg
                  width="8"
                  height="7"
                  viewBox="0 0 8 7"
                  className={`transition-all ${
                    draggingMode === 'first-line' || hoveredElement === 'first-line'
                      ? 'scale-125 fill-amber-500 stroke-amber-700'
                      : 'fill-amber-500 dark:fill-amber-400 stroke-amber-600 dark:stroke-amber-300 group-hover:scale-110'
                  }`}
                >
                  <polygon points="0,0 8,0 4,7" strokeWidth="0.8" />
                </svg>
                {(draggingMode === 'first-line' || hoveredElement === 'first-line') && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-amber-600 text-white text-[9.5px] font-medium px-2 py-0.5 rounded-full shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in duration-75">
                    First Line: {firstLineIndentOffset >= 0 ? '+' : ''}{formatMeasurement(firstLineIndentOffset)}
                  </div>
                )}
              </div>

              {/* Hanging Indent Marker (Up-pointing Triangle ▲ - Emerald Green) */}
              <div
                onMouseDown={handleMouseDownHanging}
                onMouseEnter={() => setHoveredElement('hanging')}
                onMouseLeave={() => setHoveredElement(null)}
                tabIndex={-1}
                className="absolute bottom-[2px] right-0 translate-x-1/2 cursor-ew-resize z-40 p-0.5 group"
                style={{
                  marginRight: `${-hangingIndentOffset * pxPerInch}px`,
                }}
                title={`Hanging Indent: ${hangingIndentOffset >= 0 ? '+' : ''}${formatMeasurement(hangingIndentOffset)}. Drag to adjust hanging indent.`}
              >
                <svg
                  width="8"
                  height="7"
                  viewBox="0 0 8 7"
                  className={`transition-all ${
                    draggingMode === 'hanging' || hoveredElement === 'hanging'
                      ? 'scale-125 fill-emerald-600 stroke-emerald-800'
                      : 'fill-emerald-600 dark:fill-emerald-400 stroke-emerald-700 dark:stroke-emerald-300 group-hover:scale-110'
                  }`}
                >
                  <polygon points="4,0 8,7 0,7" strokeWidth="0.8" />
                </svg>
                {(draggingMode === 'hanging' || hoveredElement === 'hanging') && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[9.5px] font-medium px-2 py-0.5 rounded-full shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in duration-75">
                    Hanging Indent: {hangingIndentOffset >= 0 ? '+' : ''}{formatMeasurement(hangingIndentOffset)}
                  </div>
                )}
              </div>

              {/* Left Indent Base Box (Small Square ■ - Slate/Navy) */}
              <div
                onMouseDown={handleMouseDownLeftIndentBase}
                onMouseEnter={() => setHoveredElement('left-indent')}
                onMouseLeave={() => setHoveredElement(null)}
                tabIndex={-1}
                className="absolute -bottom-1.5 right-0 translate-x-1/2 cursor-ew-resize z-40 p-0.5 group"
                title="Left Indent: Drag to adjust left indent together with margin."
              >
                <div
                  className={`w-[8px] h-[4px] rounded-2xs border transition-colors ${
                    draggingMode === 'left-indent' || hoveredElement === 'left-indent'
                      ? 'bg-blue-600 border-blue-700 scale-110'
                      : 'bg-slate-700 dark:bg-slate-300 border-slate-800 dark:border-slate-200 group-hover:bg-blue-600'
                  }`}
                />
                {(draggingMode === 'left-indent' || hoveredElement === 'left-indent') && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9.5px] font-medium px-2 py-0.5 rounded shadow whitespace-nowrap pointer-events-none animate-in fade-in duration-75">
                    Left Indent: {formatMeasurement(leftMargin)}
                  </div>
                )}
              </div>
            </div>

            {/* ----------------------------------------------------- */}
            {/* B. PRINTABLE ZONE (Crisp White/Dark with Authentic Ticks) */}
            {/* ----------------------------------------------------- */}
            <div
              className="relative h-full bg-ruler-printable-bg select-none overflow-hidden"
              style={{
                left: `${leftPercent}%`,
                width: `${printablePercent}%`,
              }}
            >
              {/* Ticks and Numbers */}
              {ticks.map((tick) => (
                <div
                  key={tick.index}
                  className="absolute bottom-0 flex flex-col items-center pointer-events-none"
                  style={{ left: `${tick.percent}%` }}
                >
                  {tick.labelNumber !== null && (
                    <span className="text-[8.5px] font-sans font-semibold text-slate-700 dark:text-slate-200 leading-none mb-0.5 select-none -translate-x-1/2">
                      {tick.labelNumber}
                    </span>
                  )}
                  <div
                    className={`${
                      tick.isWholeInch
                        ? 'w-[1px] h-[5px] bg-slate-800 dark:bg-slate-300'
                        : tick.isHalfInch
                        ? 'w-[1px] h-[3.5px] bg-slate-600 dark:bg-slate-400'
                        : tick.isQuarterInch
                        ? 'w-[0.5px] h-[2.5px] bg-slate-400 dark:bg-slate-500'
                        : 'w-[0.5px] h-[1.5px] bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                </div>
              ))}

              {/* Render Tab Stops (Emerald Green) */}
              {tabStops.map((tab) => {
                const tabPercent = (tab.positionInches / printableInches) * 100;
                if (tabPercent < 0 || tabPercent > 100) return null;
                const isSelected = activeTabId === tab.id;
                return (
                  <div
                    key={tab.id}
                    onMouseDown={(e) => handleMouseDownTabStop(e, tab)}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      setTabStops(tabStops.filter((t) => t.id !== tab.id));
                    }}
                    tabIndex={-1}
                    className="absolute bottom-0 -translate-x-1/2 cursor-ew-resize z-30 p-0.5 group"
                    style={{ left: `${tabPercent}%` }}
                    title={`${tab.type.toUpperCase()} Tab Stop at ${formatMeasurement(tab.positionInches)}. Drag to move, double-click to remove.`}
                  >
                    <div
                      className={`text-[10px] font-mono font-bold leading-none select-none transition ${
                        isSelected
                          ? 'text-emerald-700 dark:text-emerald-300 scale-125'
                          : 'text-[#059669] dark:text-[#10B981] hover:text-emerald-700 dark:hover:text-emerald-300'
                      }`}
                    >
                      {tab.type === 'left' && '⌐'}
                      {tab.type === 'center' && '┴'}
                      {tab.type === 'right' && '¬'}
                      {tab.type === 'decimal' && '┴·'}
                      {tab.type === 'bar' && '│'}
                    </div>
                    {isSelected && (
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-emerald-700 text-white text-[9.5px] font-medium px-2 py-0.5 rounded shadow whitespace-nowrap pointer-events-none animate-in fade-in duration-75">
                        {tab.type.toUpperCase()} Tab: {formatMeasurement(tab.positionInches)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* ----------------------------------------------------- */}
            {/* C. RIGHT MARGIN ZONE (Unprintable, Slate Gray + Rose)  */}
            {/* ----------------------------------------------------- */}
            <div
              className="absolute right-0 top-0 bottom-0 bg-ruler-margin-bg border-l-2 border-rose-600 dark:border-rose-500 z-10 transition-colors"
              style={{ width: `${rightPercent}%` }}
            >
              {/* Subtle diagonal stripe styling for unprintable zone */}
              <div className="w-full h-full opacity-35 bg-[repeating-linear-gradient(45deg,#94A3B8,#94A3B8_2px,transparent_2px,transparent_6px)] dark:bg-[repeating-linear-gradient(45deg,#555555,#555555_2px,transparent_2px,transparent_6px)]" />

              {/* Right Margin Interactive Drag Handle Line */}
              <div
                onMouseDown={handleMouseDownRightMargin}
                onMouseEnter={() => setHoveredElement('right-margin')}
                onMouseLeave={() => setHoveredElement(null)}
                tabIndex={-1}
                className="absolute -left-2 top-0 bottom-0 w-4 cursor-ew-resize z-30 flex items-center justify-center group"
                title={`Right Margin: ${formatMeasurement(rightMargin)}. Drag to adjust margin. Double-click to open Page Setup.`}
              >
                <div
                  className={`w-1.5 h-full rounded-full transition-all ${
                    draggingMode === 'right-margin' || hoveredElement === 'right-margin'
                      ? 'bg-rose-600 dark:bg-rose-500 ring-2 ring-rose-300 dark:ring-rose-800 w-2 shadow-sm'
                      : 'bg-rose-600/70 dark:bg-rose-500/70 group-hover:bg-rose-600 group-hover:w-2'
                  }`}
                />

                {(draggingMode === 'right-margin' || hoveredElement === 'right-margin') && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-rose-600 text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full shadow-lg whitespace-nowrap z-30 pointer-events-none animate-in fade-in duration-75 flex items-center gap-1">
                    Right Margin: {formatMeasurement(rightMargin)}
                  </div>
                )}
              </div>

              {/* Right Indent Marker (Up-pointing Triangle ▲ - Crimson/Rose) */}
              <div
                onMouseDown={handleMouseDownRightMargin}
                onMouseEnter={() => setHoveredElement('right-margin')}
                onMouseLeave={() => setHoveredElement(null)}
                tabIndex={-1}
                className="absolute bottom-[2px] left-0 -translate-x-1/2 cursor-ew-resize z-40 p-0.5 group"
                title={`Right Indent / Margin: ${formatMeasurement(rightMargin)}. Drag to adjust.`}
              >
                <svg
                  width="8"
                  height="7"
                  viewBox="0 0 8 7"
                  className={`transition-all ${
                    draggingMode === 'right-margin' || hoveredElement === 'right-margin'
                      ? 'scale-125 fill-rose-600 stroke-rose-800'
                      : 'fill-rose-600 dark:fill-rose-500 stroke-rose-700 dark:stroke-rose-400 group-hover:scale-110'
                  }`}
                >
                  <polygon points="4,0 8,7 0,7" strokeWidth="0.8" />
                </svg>
                {(draggingMode === 'right-margin' || hoveredElement === 'right-margin') && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-rose-600 text-white text-[9.5px] font-medium px-2 py-0.5 rounded-full shadow-lg whitespace-nowrap pointer-events-none animate-in fade-in duration-75">
                    Right Indent: {formatMeasurement(rightMargin)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. RIGHT OVERLAY BUTTONS (Units, Margins, Reset, Toggle)  */}
      {/* ========================================================= */}
      <div className="absolute right-3 z-20 flex items-center gap-2 h-full">
        {/* Unit Toggle Pill (in / cm) */}
        <div className="inline-flex p-0.5 rounded-md bg-white dark:bg-[#252526] border border-slate-300 dark:border-slate-700 shadow-2xs">
          <button
            onClick={() => setUnit('in')}
            className={`px-2 py-0.5 rounded text-[10px] transition cursor-pointer ${
              unit === 'in'
                ? 'bg-blue-600 text-white font-bold shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Inches (1/8 inch ticks)"
          >
            in
          </button>
          <button
            onClick={() => setUnit('cm')}
            className={`px-2 py-0.5 rounded text-[10px] transition cursor-pointer ${
              unit === 'cm'
                ? 'bg-blue-600 text-white font-bold shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Centimeters (millimeter ticks)"
          >
            cm
          </button>
        </div>

        {/* Quick Margins Dropdown Button & Popover */}
        <div className="relative" ref={marginsMenuRef}>
          <button
            onClick={() => setIsMarginsMenuOpen(!isMarginsMenuOpen)}
            className="h-5 px-2 bg-white dark:bg-[#252526] hover:bg-slate-100 dark:hover:bg-[#333333] border border-slate-300 dark:border-slate-700 hover:border-blue-500 rounded-md text-[10px] text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition shadow-2xs cursor-pointer active:scale-95"
            title="Quick Margins Presets & Page Setup"
          >
            <Sliders className="w-3 h-3 text-blue-600 dark:text-blue-400" />
            <span className="font-medium text-[10px] hidden sm:inline">Margins</span>
            <ChevronDown className={`w-2.5 h-2.5 text-slate-400 transition-transform duration-150 ${isMarginsMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isMarginsMenuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-[28px] z-30 bg-white dark:bg-[#252526] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-200 dark:border-slate-700 py-1.5 w-60 text-xs animate-in fade-in zoom-in-95 duration-100"
            >
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Margins Presets
              </div>

              {/* Normal */}
              <button
                onClick={() => applyMarginPreset('normal')}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between transition cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Normal</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Top: 1.0" · Bottom: 1.0" · Left: 1.0" · Right: 1.0"
                  </div>
                </div>
                {isPresetActive(1, 1, 1, 1) && (
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 ml-2" />
                )}
              </button>

              {/* Narrow */}
              <button
                onClick={() => applyMarginPreset('narrow')}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between transition cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Narrow</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Top: 0.5" · Bottom: 0.5" · Left: 0.5" · Right: 0.5"
                  </div>
                </div>
                {isPresetActive(0.5, 0.5, 0.5, 0.5) && (
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 ml-2" />
                )}
              </button>

              {/* Moderate */}
              <button
                onClick={() => applyMarginPreset('moderate')}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between transition cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Moderate</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Top: 1.0" · Bottom: 1.0" · Left: 0.75" · Right: 0.75"
                  </div>
                </div>
                {isPresetActive(1, 1, 0.75, 0.75) && (
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 ml-2" />
                )}
              </button>

              {/* Wide */}
              <button
                onClick={() => applyMarginPreset('wide')}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between transition cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">Wide</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Top: 1.0" · Bottom: 1.0" · Left: 2.0" · Right: 2.0"
                  </div>
                </div>
                {isPresetActive(1, 1, 2, 2) && (
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 ml-2" />
                )}
              </button>

              <div className="border-t border-slate-200 dark:border-slate-700 my-1" />

              {/* Custom Margins / Page Setup Modal */}
              <button
                onClick={() => {
                  setIsMarginsMenuOpen(false);
                  setPageSetupDialogOpen(true, 'margins');
                }}
                className="w-full text-left px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-950/40 font-medium text-blue-600 dark:text-blue-400 flex items-center gap-2 transition cursor-pointer rounded-b-md"
              >
                <FileText className="w-4 h-4" />
                <span>Custom Margins / Page Setup...</span>
              </button>
            </div>
          )}
        </div>

        {/* Reset Indents Button (↺) */}
        <button
          onClick={handleResetIndents}
          className="h-5 w-5 bg-white dark:bg-[#252526] hover:bg-slate-100 dark:hover:bg-[#333333] border border-slate-300 dark:border-slate-700 rounded-md flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition shadow-2xs cursor-pointer active:scale-95 group"
          title="Reset Margins (1 inch) and Indents (0 inch) to Defaults"
        >
          <RotateCcw className="w-3 h-3 group-hover:-rotate-90 transition-transform duration-200" />
        </button>

        {/* Hide Ruler Toggle Button */}
        <button
          onClick={toggleRuler}
          className="h-5 w-5 bg-white dark:bg-[#252526] hover:bg-slate-100 dark:hover:bg-[#333333] border border-slate-300 dark:border-slate-700 rounded-md flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition shadow-2xs cursor-pointer active:scale-95"
          title="Hide Ruler (Ctrl+Shift+R)"
        >
          <Ruler className="w-3 h-3" />
        </button>
      </div>

      {/* ========================================================= */}
      {/* 4. LIVE GUIDELINE DROPPING DOWN ACROSS CANVAS              */}
      {/* ========================================================= */}
      {guidelineClientX !== null && (
        <div
          className="fixed top-0 bottom-0 w-[1px] pointer-events-none z-25 border-l border-dashed shadow-sm"
          style={{
            left: `${guidelineClientX}px`,
            borderColor:
              draggingMode === 'left-margin' || draggingMode === 'left-indent'
                ? '#2563EB'
                : draggingMode === 'right-margin'
                ? '#E11D48'
                : draggingMode === 'first-line'
                ? '#D97706'
                : '#059669',
          }}
        />
      )}
      <DesktopContextMenu
        isOpen={rulerMenu.isOpen}
        x={rulerMenu.x}
        y={rulerMenu.y}
        onClose={closeRulerMenu}
        testId="ruler-context-menu"
        ariaLabel="Ruler Context Menu"
        items={[
          { type: 'header', label: 'Horizontal Ruler' },
          {
            type: 'item',
            id: 'ruler-unit-in',
            label: 'Inches (in)',
            checked: unit === 'in',
            onSelect: () => setUnit('in'),
          },
          {
            type: 'item',
            id: 'ruler-unit-cm',
            label: 'Centimeters (cm)',
            checked: unit === 'cm',
            onSelect: () => setUnit('cm'),
          },
          { type: 'divider' },
          {
            type: 'item',
            id: 'ruler-margins-normal',
            label: 'Normal Margins (1.0")',
            checked: isPresetActive(1, 1, 1, 1),
            onSelect: () => applyMarginPreset('normal'),
          },
          {
            type: 'item',
            id: 'ruler-margins-narrow',
            label: 'Narrow Margins (0.5")',
            checked: isPresetActive(0.5, 0.5, 0.5, 0.5),
            onSelect: () => applyMarginPreset('narrow'),
          },
          {
            type: 'item',
            id: 'ruler-margins-wide',
            label: 'Wide Margins (1.0" / 2.0")',
            checked: isPresetActive(1, 1, 2, 2),
            onSelect: () => applyMarginPreset('wide'),
          },
          ...(tabStops.length > 0
            ? [
                { type: 'divider' as const },
                {
                  type: 'item' as const,
                  id: 'ruler-clear-tabs',
                  label: `Clear All Tab Stops (${tabStops.length})`,
                  onSelect: () => setTabStops([]),
                },
              ]
            : []),
          { type: 'divider' },
          {
            type: 'item',
            id: 'ruler-reset',
            label: 'Reset Margins & Indents',
            icon: <RotateCcw className="w-3.5 h-3.5" />,
            onSelect: () => handleResetIndents(),
          },
          {
            type: 'item',
            id: 'ruler-page-setup',
            label: 'Page Setup...',
            icon: <Sliders className="w-3.5 h-3.5" />,
            onSelect: () => setPageSetupDialogOpen(true, 'margins'),
          },
          {
            type: 'item',
            id: 'ruler-hide',
            label: 'Hide Ruler',
            shortcut: 'Ctrl+Shift+R',
            icon: <Ruler className="w-3.5 h-3.5" />,
            onSelect: () => toggleRuler(),
          },
        ]}
      />
    </div>
  );
};
