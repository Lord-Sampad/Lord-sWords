import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useDocumentStore } from '../../store/documentStore';
import { Sliders, RotateCcw, HelpCircle, Check } from 'lucide-react';

interface TabStop {
  id: string;
  positionInches: number; // inches relative to left margin (0 is left margin)
  type: 'left' | 'center' | 'right' | 'decimal';
}

export const HorizontalRuler: React.FC = () => {
  const { metadata, isRulerVisible, setMargins } = useDocumentStore();

  // Active dragging mode: 'left-margin' | 'right-margin' | 'first-line' | 'hanging' | 'tab-stop' | null
  const [draggingMode, setDraggingMode] = useState<string | null>(null);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);

  // Tab stop selector in the top-left corner
  const [selectedTabType, setSelectedTabType] = useState<'left' | 'center' | 'right' | 'decimal'>('left');

  // Custom placed tab stops (Emerald colored)
  const [tabStops, setTabStops] = useState<TabStop[]>([
    { id: 'tab-1', positionInches: 0.5, type: 'left' },
    { id: 'tab-2', positionInches: 3.0, type: 'center' },
  ]);

  // First line and hanging indent offsets relative to left margin (in inches)
  const [firstLineIndentOffset, setFirstLineIndentOffset] = useState<number>(0);
  const [hangingIndentOffset, setHangingIndentOffset] = useState<number>(0);

  // Hover state for interactive tooltips
  const [hoveredElement, setHoveredElement] = useState<string | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; text: string; color: string } | null>(null);

  // Unit display preference: inches or cm
  const [useMetric, setUseMetric] = useState(false);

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

  if (!isRulerVisible) return null;

  // Accurate dimensions based on page size and orientation
  const isLandscape = metadata.orientation === 'landscape';
  const pageWidthPx = metadata.pageSize === 'letter' ? (isLandscape ? 1056 : 816) : isLandscape ? 1123 : 794;
  const totalInches = metadata.pageSize === 'letter' ? (isLandscape ? 11 : 8.5) : isLandscape ? 11.69 : 8.27;

  const leftMargin = metadata.margins.left;
  const rightMargin = metadata.margins.right;
  const printableInches = Math.max(1, totalInches - leftMargin - rightMargin);

  const scale = metadata.zoom / 100;
  const pxPerInch = pageWidthPx / totalInches;

  // Helper formatters
  const formatLength = (inches: number) => {
    if (useMetric) {
      return `${(inches * 2.54).toFixed(2)} cm`;
    }
    return `${inches.toFixed(2)}"`;
  };

  // Preset Margins
  const applyPreset = (preset: 'normal' | 'narrow' | 'moderate' | 'wide') => {
    switch (preset) {
      case 'normal':
        setMargins({ top: 1.0, bottom: 1.0, left: 1.0, right: 1.0 });
        break;
      case 'narrow':
        setMargins({ top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 });
        break;
      case 'moderate':
        setMargins({ top: 1.0, bottom: 1.0, left: 0.75, right: 0.75 });
        break;
      case 'wide':
        setMargins({ top: 1.0, bottom: 1.0, left: 1.5, right: 1.5 });
        break;
    }
  };

  // Cycling Tab Stop Selector Icon
  const cycleTabType = () => {
    const types: ('left' | 'center' | 'right' | 'decimal')[] = ['left', 'center', 'right', 'decimal'];
    const nextIdx = (types.indexOf(selectedTabType) + 1) % types.length;
    setSelectedTabType(types[nextIdx]);
  };

  // Start Dragging Handlers
  const handleMouseDownLeftMargin = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('left-margin');
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: metadata.margins.left,
      startRightMargin: metadata.margins.right,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
    };
  };

  const handleMouseDownRightMargin = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('right-margin');
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: metadata.margins.left,
      startRightMargin: metadata.margins.right,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
    };
  };

  const handleMouseDownFirstLine = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('first-line');
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: metadata.margins.left,
      startRightMargin: metadata.margins.right,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
    };
  };

  const handleMouseDownHanging = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('hanging');
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: metadata.margins.left,
      startRightMargin: metadata.margins.right,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
    };
  };

  const handleMouseDownTabStop = (e: React.MouseEvent, tab: TabStop) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingMode('tab-stop');
    setActiveTabId(tab.id);
    dragStartRef.current = {
      startX: e.clientX,
      startLeftMargin: metadata.margins.left,
      startRightMargin: metadata.margins.right,
      startFirstLine: firstLineIndentOffset,
      startHanging: hangingIndentOffset,
      tabId: tab.id,
      startTabPos: tab.positionInches,
    };
  };

  // Placing new tab stop by clicking on white printable area
  const handleRulerClick = (e: React.MouseEvent) => {
    if (draggingMode) return;
    if (!rulerTrackRef.current) return;

    const rect = rulerTrackRef.current.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / scale;
    const clickInches = clickX / pxPerInch;

    // Check if clicked in printable zone
    if (clickInches >= leftMargin && clickInches <= totalInches - rightMargin) {
      const positionInPrintable = Math.round((clickInches - leftMargin) * 4) / 4; // snap to 0.25 inch
      if (positionInPrintable > 0 && positionInPrintable < printableInches) {
        const newTab: TabStop = {
          id: `tab-${Date.now()}`,
          positionInches: positionInPrintable,
          type: selectedTabType,
        };
        setTabStops((prev) => [...prev, newTab]);
      }
    }
  };

  // Global mousemove and mouseup listeners for smooth dragging
  useEffect(() => {
    if (!draggingMode) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaPx = (e.clientX - dragStartRef.current.startX) / scale;
      const deltaInches = deltaPx / pxPerInch;

      if (draggingMode === 'left-margin') {
        const maxLeft = totalInches - dragStartRef.current.startRightMargin - 1.0;
        const rawNewLeft = dragStartRef.current.startLeftMargin + deltaInches;
        // Snap to 1/8 inch (0.125)
        const snappedLeft = Math.round(rawNewLeft * 8) / 8;
        const clamped = Math.max(0.25, Math.min(maxLeft, snappedLeft));
        setMargins({
          ...metadata.margins,
          left: parseFloat(clamped.toFixed(3)),
        });
      } else if (draggingMode === 'right-margin') {
        const maxRight = totalInches - dragStartRef.current.startLeftMargin - 1.0;
        const rawNewRight = dragStartRef.current.startRightMargin - deltaInches;
        const snappedRight = Math.round(rawNewRight * 8) / 8;
        const clamped = Math.max(0.25, Math.min(maxRight, snappedRight));
        setMargins({
          ...metadata.margins,
          right: parseFloat(clamped.toFixed(3)),
        });
      } else if (draggingMode === 'first-line') {
        const raw = dragStartRef.current.startFirstLine + deltaInches;
        const clamped = Math.max(-0.75, Math.min(2.5, Math.round(raw * 8) / 8));
        setFirstLineIndentOffset(clamped);
      } else if (draggingMode === 'hanging') {
        const raw = dragStartRef.current.startHanging + deltaInches;
        const clamped = Math.max(-0.75, Math.min(2.5, Math.round(raw * 8) / 8));
        setHangingIndentOffset(clamped);
      } else if (draggingMode === 'tab-stop' && dragStartRef.current.tabId) {
        const initial = dragStartRef.current.startTabPos || 0;
        const raw = initial + deltaInches;
        const clamped = Math.max(0, Math.min(printableInches, Math.round(raw * 8) / 8));
        setTabStops((prev) =>
          prev.map((t) => (t.id === dragStartRef.current.tabId ? { ...t, positionInches: clamped } : t))
        );
      }
    };

    const handleMouseUp = () => {
      setDraggingMode(null);
      setActiveTabId(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingMode, metadata.margins, scale, pxPerInch, totalInches, printableInches, setMargins]);

  // Generate tick marks for the printable zone: 1 tick every 1/8 inch
  const totalEighths = Math.floor(printableInches * 8);
  const ticks = [];
  for (let i = 0; i <= totalEighths; i++) {
    const inchValue = i / 8;
    const isWholeInch = i % 8 === 0 && i > 0 && inchValue < printableInches;
    const isHalfInch = i % 4 === 0 && !isWholeInch;
    const isQuarterInch = i % 2 === 0 && !isWholeInch && !isHalfInch;
    ticks.push({
      index: i,
      inchValue,
      isWholeInch,
      isHalfInch,
      isQuarterInch,
      percent: (inchValue / printableInches) * 100,
      labelNumber: isWholeInch ? Math.round(inchValue) : null,
    });
  }

  // Left & Right margin percentages
  const leftPercent = (leftMargin / totalInches) * 100;
  const rightPercent = (rightMargin / totalInches) * 100;
  const printablePercent = ((totalInches - leftMargin - rightMargin) / totalInches) * 100;

  return (
    <div className="w-full bg-[#F3F2F1] border-b border-[#D2D0CE] flex flex-col items-center select-none py-1.5 no-print relative">
      {/* 1. Top Color-Coded Margin Information & Quick Preset Legend */}
      <div className="w-full max-w-5xl px-3 pb-1 flex flex-wrap items-center justify-between text-xs gap-2">
        {/* Left: Tab Selector Button & Margin Info Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Tab Stop Selector Box (MS Word style) */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded px-1.5 py-0.5 shadow-2xs">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Tab:</span>
            <button
              onClick={cycleTabType}
              className="w-5 h-5 bg-slate-100 hover:bg-blue-100 hover:text-[#185ABD] text-slate-700 rounded flex items-center justify-center font-bold text-xs transition border border-slate-200"
              title={`Active Tab Stop: ${selectedTabType.toUpperCase()} Tab. Click to cycle (Left, Center, Right, Decimal)`}
            >
              {selectedTabType === 'left' && <span className="font-mono">⌐</span>}
              {selectedTabType === 'center' && <span className="font-mono">┴</span>}
              {selectedTabType === 'right' && <span className="font-mono">¬</span>}
              {selectedTabType === 'decimal' && <span className="font-mono">┴·</span>}
            </button>
            <span className="text-[11px] font-medium text-slate-600 capitalize">{selectedTabType} Tab</span>
          </div>

          {/* Color-Coded Margin Badges */}
          <div className="flex items-center gap-1.5">
            {/* Left Margin Badge (Blue) */}
            <div
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border shadow-2xs cursor-pointer transition ${
                draggingMode === 'left-margin'
                  ? 'bg-blue-600 text-white border-blue-700 ring-2 ring-blue-300'
                  : 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
              }`}
              onClick={() => handleMouseDownLeftMargin({ clientX: 0, preventDefault: () => {}, stopPropagation: () => {} } as any)}
              title="Left Margin. Drag the blue marker on ruler to adjust."
            >
              <div className="w-2 h-2 rounded-full bg-blue-600" />
              <span>Left: {formatLength(leftMargin)}</span>
            </div>

            {/* Printable Body Width (Slate) */}
            <div className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-white text-slate-700 border border-slate-200 shadow-2xs">
              <div className="w-2 h-2 rounded-full bg-slate-400" />
              <span>Body: {formatLength(printableInches)}</span>
            </div>

            {/* Right Margin Badge (Rose) */}
            <div
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border shadow-2xs cursor-pointer transition ${
                draggingMode === 'right-margin'
                  ? 'bg-rose-600 text-white border-rose-700 ring-2 ring-rose-300'
                  : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
              }`}
              title="Right Margin. Drag the rose marker on ruler to adjust."
            >
              <div className="w-2 h-2 rounded-full bg-rose-600" />
              <span>Right: {formatLength(rightMargin)}</span>
            </div>

            {/* Top & Bottom Badges */}
            <div className="hidden md:flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
              <span>Top: {formatLength(metadata.margins.top)}</span>
            </div>
            <div className="hidden md:flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span>Bottom: {formatLength(metadata.margins.bottom)}</span>
            </div>
          </div>
        </div>

        {/* Right: Quick Margin Presets & Unit Toggle */}
        <div className="flex items-center gap-2">
          {/* Quick Presets */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded p-0.5 shadow-2xs">
            <span className="text-[10px] text-slate-400 font-medium px-1">Presets:</span>
            <button
              onClick={() => applyPreset('normal')}
              className={`px-1.5 py-0.5 rounded text-[10px] transition ${
                leftMargin === 1.0 && rightMargin === 1.0
                  ? 'bg-[#185ABD] text-white font-semibold'
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              Normal (1")
            </button>
            <button
              onClick={() => applyPreset('narrow')}
              className={`px-1.5 py-0.5 rounded text-[10px] transition ${
                leftMargin === 0.5 && rightMargin === 0.5
                  ? 'bg-[#185ABD] text-white font-semibold'
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              Narrow (0.5")
            </button>
            <button
              onClick={() => applyPreset('moderate')}
              className={`px-1.5 py-0.5 rounded text-[10px] transition ${
                leftMargin === 0.75 && rightMargin === 0.75
                  ? 'bg-[#185ABD] text-white font-semibold'
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              Moderate (0.75")
            </button>
            <button
              onClick={() => applyPreset('wide')}
              className={`px-1.5 py-0.5 rounded text-[10px] transition ${
                leftMargin === 1.5 && rightMargin === 1.5
                  ? 'bg-[#185ABD] text-white font-semibold'
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              Wide (1.5")
            </button>
          </div>

          {/* Unit Toggle: in / cm */}
          <button
            onClick={() => setUseMetric((prev) => !prev)}
            className="px-2 py-0.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded text-[10px] font-semibold transition"
            title="Toggle between Inches and Centimeters"
          >
            {useMetric ? 'cm' : 'inches'}
          </button>

          {/* Clear Tab Stops button if any */}
          {tabStops.length > 0 && (
            <button
              onClick={() => setTabStops([])}
              className="text-[10px] text-slate-400 hover:text-rose-600 transition underline"
              title="Remove all custom tab stops"
            >
              Clear Tabs
            </button>
          )}
        </div>
      </div>

      {/* 2. Authentic Interactive Microsoft Word Tab Ruler Track */}
      <div
        className="relative overflow-visible"
        style={{
          width: `${pageWidthPx}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top center',
        }}
      >
        <div
          ref={rulerTrackRef}
          onClick={handleRulerClick}
          className="relative h-6 bg-white border border-[#BDBBB9] rounded-xs shadow-inner flex select-none cursor-crosshair overflow-visible"
        >
          {/* ========================================================= */}
          {/* A. LEFT MARGIN ZONE (Slate Grey with Blue Boundary Accent) */}
          {/* ========================================================= */}
          <div
            className="absolute left-0 top-0 bottom-0 bg-[#EDEBE9] border-r-2 border-blue-600 z-10 transition-colors"
            style={{ width: `${leftPercent}%` }}
          >
            {/* Subtle diagonal stripe styling for unprintable zone */}
            <div className="w-full h-full opacity-35 bg-[repeating-linear-gradient(45deg,#D2D0CE,#D2D0CE_2px,transparent_2px,transparent_6px)]" />

            {/* Interactive Left Margin Drag Handle Bar */}
            <div
              onMouseDown={handleMouseDownLeftMargin}
              onMouseEnter={() => setHoveredElement('left-margin')}
              onMouseLeave={() => setHoveredElement(null)}
              className="absolute -right-2 top-0 bottom-0 w-4 cursor-ew-resize z-30 group flex items-center justify-center"
              title={`Left Margin: ${formatLength(leftMargin)}. Drag to adjust margin.`}
            >
              {/* Vibrant blue vertical handle line */}
              <div
                className={`w-1 h-full rounded-full transition-all ${
                  draggingMode === 'left-margin' || hoveredElement === 'left-margin'
                    ? 'bg-blue-600 shadow-md ring-2 ring-blue-300 w-1.5'
                    : 'bg-blue-500/70 group-hover:bg-blue-600'
                }`}
              />

              {/* Floating Tooltip Pill */}
              {(draggingMode === 'left-margin' || hoveredElement === 'left-margin') && (
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow-lg whitespace-nowrap z-50 pointer-events-none animate-in fade-in duration-100 flex items-center gap-1">
                  <span>Left Margin: {formatLength(leftMargin)}</span>
                </div>
              )}
            </div>

            {/* First-line Indent Marker (Down-pointing Triangle ▼) */}
            <div
              onMouseDown={handleMouseDownFirstLine}
              onMouseEnter={() => setHoveredElement('first-line')}
              onMouseLeave={() => setHoveredElement(null)}
              className="absolute -top-1 right-0 translate-x-1/2 cursor-ew-resize z-40 p-0.5 group"
              style={{
                marginRight: `${-firstLineIndentOffset * pxPerInch}px`,
              }}
              title={`First Line Indent: ${firstLineIndentOffset >= 0 ? '+' : ''}${formatLength(firstLineIndentOffset)}. Drag to indent paragraph's first line.`}
            >
              <div
                className={`w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[7px] transition-transform ${
                  draggingMode === 'first-line' || hoveredElement === 'first-line'
                    ? 'border-t-blue-700 scale-125'
                    : 'border-t-[#185ABD]'
                }`}
              />
              {(draggingMode === 'first-line' || hoveredElement === 'first-line') && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-[#185ABD] text-white text-[9px] font-medium px-1.5 py-0.5 rounded shadow whitespace-nowrap pointer-events-none">
                  First Line: {firstLineIndentOffset >= 0 ? '+' : ''}{formatLength(firstLineIndentOffset)}
                </div>
              )}
            </div>

            {/* Hanging Indent Marker (Up-pointing Triangle ▲) */}
            <div
              onMouseDown={handleMouseDownHanging}
              onMouseEnter={() => setHoveredElement('hanging')}
              onMouseLeave={() => setHoveredElement(null)}
              className="absolute bottom-1 right-0 translate-x-1/2 cursor-ew-resize z-40 p-0.5 group"
              style={{
                marginRight: `${-hangingIndentOffset * pxPerInch}px`,
              }}
              title={`Hanging Indent: ${hangingIndentOffset >= 0 ? '+' : ''}${formatLength(hangingIndentOffset)}. Drag to adjust hanging indent.`}
            >
              <div
                className={`w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] transition-transform ${
                  draggingMode === 'hanging' || hoveredElement === 'hanging'
                    ? 'border-b-indigo-700 scale-125'
                    : 'border-b-[#4F46E5]'
                }`}
              />
            </div>

            {/* Left Indent Base Box (Square ■) */}
            <div
              onMouseDown={handleMouseDownLeftMargin}
              onMouseEnter={() => setHoveredElement('left-indent')}
              onMouseLeave={() => setHoveredElement(null)}
              className="absolute -bottom-1 right-0 translate-x-1/2 cursor-ew-resize z-40 p-0.5"
              title="Left Indent & Margin Base. Drag to move margin and indents together."
            >
              <div
                className={`w-2 h-1.5 rounded-2xs transition ${
                  draggingMode === 'left-margin' || hoveredElement === 'left-indent'
                    ? 'bg-blue-800 scale-125'
                    : 'bg-[#1E3A8A]'
                }`}
              />
            </div>
          </div>

          {/* ========================================================= */}
          {/* B. PRINTABLE ZONE (Clean White with Authentic MS Word Ticks) */}
          {/* ========================================================= */}
          <div
            className="relative h-full bg-white select-none overflow-hidden"
            style={{
              left: `${leftPercent}%`,
              width: `${printablePercent}%`,
            }}
          >
            {/* Ticks and Inch Numbers */}
            {ticks.map((tick) => (
              <div
                key={tick.index}
                className="absolute bottom-0 flex flex-col items-center pointer-events-none"
                style={{ left: `${tick.percent}%` }}
              >
                {tick.labelNumber !== null && (
                  <span className="text-[10px] font-sans font-medium text-slate-700 leading-none mb-0.5 select-none -translate-x-1/2">
                    {tick.labelNumber}
                  </span>
                )}
                <div
                  className={`bg-[#605E5C] ${
                    tick.isWholeInch
                      ? 'w-[1.5px] h-3 bg-slate-800'
                      : tick.isHalfInch
                      ? 'w-[1px] h-2 bg-slate-600'
                      : tick.isQuarterInch
                      ? 'w-[1px] h-1.5 bg-slate-400'
                      : 'w-[0.5px] h-1 bg-slate-300'
                  }`}
                />
              </div>
            ))}

            {/* Render Custom Placed Tab Stops (Emerald Colored) */}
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
                    setTabStops((prev) => prev.filter((t) => t.id !== tab.id));
                  }}
                  className="absolute bottom-0 -translate-x-1/2 cursor-ew-resize z-30 group p-0.5"
                  style={{ left: `${tabPercent}%` }}
                  title={`${tab.type.toUpperCase()} Tab Stop at ${formatLength(tab.positionInches)}. Drag to move, double-click to remove.`}
                >
                  <div
                    className={`w-2.5 h-3 flex items-center justify-center font-mono font-bold text-xs transition leading-none select-none ${
                      isSelected
                        ? 'text-emerald-700 scale-125'
                        : 'text-[#059669] hover:text-emerald-700'
                    }`}
                  >
                    {tab.type === 'left' && '⌐'}
                    {tab.type === 'center' && '┴'}
                    {tab.type === 'right' && '¬'}
                    {tab.type === 'decimal' && '┴·'}
                  </div>
                  {/* Tooltip on drag */}
                  {isSelected && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-emerald-700 text-white text-[9px] font-medium px-1.5 py-0.5 rounded shadow whitespace-nowrap pointer-events-none">
                      Tab: {formatLength(tab.positionInches)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* ========================================================= */}
          {/* C. RIGHT MARGIN ZONE (Slate Grey with Rose Boundary Accent) */}
          {/* ========================================================= */}
          <div
            className="absolute right-0 top-0 bottom-0 bg-[#EDEBE9] border-l-2 border-rose-600 z-10 transition-colors"
            style={{ width: `${rightPercent}%` }}
          >
            {/* Subtle diagonal stripe styling for unprintable zone */}
            <div className="w-full h-full opacity-35 bg-[repeating-linear-gradient(45deg,#D2D0CE,#D2D0CE_2px,transparent_2px,transparent_6px)]" />

            {/* Interactive Right Margin Drag Handle Bar */}
            <div
              onMouseDown={handleMouseDownRightMargin}
              onMouseEnter={() => setHoveredElement('right-margin')}
              onMouseLeave={() => setHoveredElement(null)}
              className="absolute -left-2 top-0 bottom-0 w-4 cursor-ew-resize z-30 group flex items-center justify-center"
              title={`Right Margin: ${formatLength(rightMargin)}. Drag to adjust margin.`}
            >
              {/* Vibrant rose vertical handle line */}
              <div
                className={`w-1 h-full rounded-full transition-all ${
                  draggingMode === 'right-margin' || hoveredElement === 'right-margin'
                    ? 'bg-rose-600 shadow-md ring-2 ring-rose-300 w-1.5'
                    : 'bg-rose-500/70 group-hover:bg-rose-600'
                }`}
              />

              {/* Floating Tooltip Pill */}
              {(draggingMode === 'right-margin' || hoveredElement === 'right-margin') && (
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-rose-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow-lg whitespace-nowrap z-50 pointer-events-none animate-in fade-in duration-100 flex items-center gap-1">
                  <span>Right Margin: {formatLength(rightMargin)}</span>
                </div>
              )}
            </div>

            {/* Right Indent Marker (Up-pointing Triangle ▲) */}
            <div
              onMouseDown={handleMouseDownRightMargin}
              onMouseEnter={() => setHoveredElement('right-margin')}
              onMouseLeave={() => setHoveredElement(null)}
              className="absolute bottom-0 left-0 -translate-x-1/2 cursor-ew-resize z-40 p-0.5 group"
              title="Right Indent / Margin Marker. Drag to adjust right margin."
            >
              <div
                className={`w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[7px] transition-transform ${
                  draggingMode === 'right-margin' || hoveredElement === 'right-margin'
                    ? 'border-b-rose-700 scale-125'
                    : 'border-b-[#DC2626]'
                }`}
              />
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* D. LIVE VERTICAL ALIGNMENT GUIDELINES DROPPING DOWN CANVAS */}
        {/* ========================================================= */}
        {draggingMode === 'left-margin' && (
          <div
            className="absolute top-6 bottom-[-800px] w-0.5 bg-blue-600 border-l border-dashed border-blue-400 pointer-events-none z-50 shadow-sm"
            style={{ left: `${leftPercent}%` }}
          />
        )}
        {draggingMode === 'right-margin' && (
          <div
            className="absolute top-6 bottom-[-800px] w-0.5 bg-rose-600 border-l border-dashed border-rose-400 pointer-events-none z-50 shadow-sm"
            style={{ right: `${rightPercent}%` }}
          />
        )}
      </div>
    </div>
  );
};
