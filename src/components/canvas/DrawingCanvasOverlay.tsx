import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { useDocumentStore } from '../../store/documentStore';
import { useShallow } from 'zustand/react/shallow';
import { DrawnStroke, DrawnStrokePoint } from '../../types/document';
import { RotateCw, X, Trash2, Copy, Shapes, Type } from 'lucide-react';
import {
  doesStrokeIntersectEraser,
  eraseStrokeSegment,
  isPointInPolygon,
  getStrokesBounds,
  recognizeGeometricShape,
} from '../../lib/inkRecognition';

// 8 Standard Compass Angles for Ruler Snapping (Word & OneNote Parity)
const SNAP_ANGLES = [0, 45, 90, 135, 180, -135, -90, -45] as const;

function snapRulerAngle(rawDeg: number, threshold = 4): number {
  let normalized = Math.round(rawDeg);
  while (normalized > 180) normalized -= 360;
  while (normalized <= -180) normalized += 360;

  for (const target of SNAP_ANGLES) {
    if (Math.abs(normalized - target) <= threshold) {
      return target;
    }
    if (target === 180 && Math.abs(normalized - (-180)) <= threshold) {
      return 180;
    }
  }
  return normalized;
}

interface DrawingCanvasOverlayProps {
  pageIndex: number;
  width: number;
  height: number;
  scale?: number;
}

export const DrawingCanvasOverlay: React.FC<DrawingCanvasOverlayProps> = React.memo(({
  pageIndex,
  width,
  height,
  scale = 1,
}) => {
  const {
    isDrawModeActive,
    activeDrawTool,
    penColor,
    penWidth,
    penEffect,
    penOpacity,
    eraserMode,
    eraserSize,
    selectedStrokeIds,
    setSelectedStrokeIds,
    isRulerActive,
    setIsRulerActive,
    rulerAngle,
    setRulerAngle,
    rulerPosition,
    setRulerPosition,
    inkToShapeEnabled,
    drawnStrokes,
    addDrawnStroke,
    addDrawnStrokesBatch,
    deleteDrawnStrokes,
    replacePageStrokes,
    updateStrokesById,
    insertShape,
    currentPage,
    pendingShapeToDraw,
  } = useDocumentStore(
    useShallow((s) => ({
      pendingShapeToDraw: s.pendingShapeToDraw,
      isDrawModeActive: s.isDrawModeActive,
      activeDrawTool: s.activeDrawTool,
      penColor: s.penColor,
      penWidth: s.penWidth,
      penEffect: s.penEffect,
      penOpacity: s.penOpacity,
      eraserMode: s.eraserMode,
      eraserSize: s.eraserSize,
      selectedStrokeIds: s.selectedStrokeIds,
      setSelectedStrokeIds: s.setSelectedStrokeIds,
      isRulerActive: s.isRulerActive,
      setIsRulerActive: s.setIsRulerActive,
      rulerAngle: s.rulerAngle,
      setRulerAngle: s.setRulerAngle,
      rulerPosition: s.rulerPosition,
      setRulerPosition: s.setRulerPosition,
      inkToShapeEnabled: s.inkToShapeEnabled,
      drawnStrokes: s.drawnStrokes,
      addDrawnStroke: s.addDrawnStroke,
      addDrawnStrokesBatch: s.addDrawnStrokesBatch,
      deleteDrawnStrokes: s.deleteDrawnStrokes,
      replacePageStrokes: s.replacePageStrokes,
      updateStrokesById: s.updateStrokesById,
      insertShape: s.insertShape,
      currentPage: s.currentPage,
    }))
  );

  const [currentPoints, setCurrentPoints] = useState<DrawnStrokePoint[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);
  const [isDraggingSelection, setIsDraggingSelection] = useState(false);
  const dragSelStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastEraserPosRef = useRef<{ x: number; y: number } | null>(null);

  const [isDraggingRuler, setIsDraggingRuler] = useState(false);
  const [isRotatingRuler, setIsRotatingRuler] = useState(false);
  const [rulerDragOffset, setRulerDragOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const pageStrokes = useMemo(
    () => drawnStrokes.filter((s) => s.pageIndex === pageIndex),
    [drawnStrokes, pageIndex]
  );

  const pageSelectedStrokes = useMemo(() => {
    if (selectedStrokeIds.length === 0) return [];
    const set = new Set(selectedStrokeIds);
    return pageStrokes.filter((s) => set.has(s.id));
  }, [pageStrokes, selectedStrokeIds]);

  const selectionBounds = useMemo(
    () => getStrokesBounds(pageSelectedStrokes),
    [pageSelectedStrokes]
  );

  // Convert raw mouse event to local page coordinates
  const getLocalCoords = useCallback(
    (e: React.MouseEvent | MouseEvent): { x: number; y: number } => {
      if (!containerRef.current) return { x: 0, y: 0 };
      const rect = containerRef.current.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) / scale,
        y: (e.clientY - rect.top) / scale,
      };
    },
    [scale]
  );

  // Snap point to ruler edge if close enough
  const snapToRuler = useCallback(
    (pt: { x: number; y: number }): { x: number; y: number } => {
      if (!isRulerActive) return pt;
      const rad = (rulerAngle * Math.PI) / 180;
      const rx = rulerPosition.x;
      const ry = rulerPosition.y;
      const rLen = 420;

      const dx = Math.cos(rad);
      const dy = Math.sin(rad);
      const vx = pt.x - rx;
      const vy = pt.y - ry;
      const proj = vx * dx + vy * dy;

      if (proj >= 0 && proj <= rLen) {
        const perpDist = Math.abs(-dy * vx + dx * vy);
        if (perpDist < 24) {
          return {
            x: rx + proj * dx,
            y: ry + proj * dy,
          };
        }
      }
      return pt;
    },
    [isRulerActive, rulerAngle, rulerPosition]
  );

  // Eraser handling: Partial (point/segment splitting) OR whole Stroke mode
  const handleEraserAt = useCallback(
    (pos: { x: number; y: number }) => {
      const prev = lastEraserPosRef.current || pos;
      lastEraserPosRef.current = pos;
      const liveStrokes = useDocumentStore.getState().drawnStrokes.filter((s) => s.pageIndex === pageIndex);
      if (liveStrokes.length === 0) return;

      if (eraserMode === 'stroke') {
        const remaining = liveStrokes.filter(
          (st) => !doesStrokeIntersectEraser(st, pos, eraserSize, prev)
        );
        if (remaining.length !== liveStrokes.length) {
          replacePageStrokes(pageIndex, remaining);
        }
      } else {
        let changed = false;
        const nextStrokes: DrawnStroke[] = [];
        for (const st of liveStrokes) {
          const split = eraseStrokeSegment(st, pos, eraserSize, prev);
          if (split.length !== 1 || split[0] !== st) {
            changed = true;
          }
          nextStrokes.push(...split);
        }
        if (changed) {
          replacePageStrokes(pageIndex, nextStrokes);
        }
      }
    },
    [pageIndex, eraserMode, eraserSize, replacePageStrokes]
  );

  const handlePointerDown = (e: React.MouseEvent) => {
    if (!isDrawModeActive || activeDrawTool === 'select') return;
    e.stopPropagation();

    const rawPos = getLocalCoords(e);
    const pos = activeDrawTool === 'eraser' || activeDrawTool === 'lasso' ? rawPos : snapToRuler(rawPos);

    if (activeDrawTool === 'eraser') {
      setIsDrawing(true);
      lastEraserPosRef.current = pos;
      handleEraserAt(pos);
      return;
    }

    if (activeDrawTool === 'lasso') {
      // Check if clicking inside existing selection box -> drag move selected strokes
      if (
        selectionBounds &&
        pos.x >= selectionBounds.x - 10 &&
        pos.x <= selectionBounds.x + selectionBounds.width + 10 &&
        pos.y >= selectionBounds.y - 10 &&
        pos.y <= selectionBounds.y + selectionBounds.height + 10
      ) {
        setIsDraggingSelection(true);
        dragSelStartRef.current = pos;
        return;
      }
      if (selectedStrokeIds.length > 0) {
        setSelectedStrokeIds([]);
      }
      setIsDrawing(true);
      setCurrentPoints([pos]);
      return;
    }

    setIsDrawing(true);
    setCurrentPoints([pos]);
  };

  const handlePointerMove = (e: React.MouseEvent) => {
    const rawPos = getLocalCoords(e);
    if (isDrawModeActive && activeDrawTool === 'eraser') {
      setHoverPos(rawPos);
    } else if (hoverPos !== null) {
      setHoverPos(null);
    }

    if (isDraggingSelection && dragSelStartRef.current && selectedStrokeIds.length > 0) {
      const dx = rawPos.x - dragSelStartRef.current.x;
      const dy = rawPos.y - dragSelStartRef.current.y;
      dragSelStartRef.current = rawPos;
      if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
        updateStrokesById(selectedStrokeIds, (st) => ({
          ...st,
          points: st.points.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })),
        }));
      }
      return;
    }

    if (!isDrawing) return;

    if (activeDrawTool === 'eraser') {
      handleEraserAt(rawPos);
      return;
    }

    const pos = activeDrawTool === 'lasso' ? rawPos : snapToRuler(rawPos);
    setCurrentPoints((prev) => [...prev, pos]);
  };

  const handlePointerUp = () => {
    if (isDraggingSelection) {
      setIsDraggingSelection(false);
      dragSelStartRef.current = null;
      return;
    }

    if (!isDrawing) return;
    setIsDrawing(false);
    lastEraserPosRef.current = null;

    if (activeDrawTool === 'eraser') {
      setCurrentPoints([]);
      return;
    }

    if (activeDrawTool === 'lasso') {
      if (currentPoints.length >= 3) {
        const matchedIds = pageStrokes
          .filter((stroke) => {
            const insideCount = stroke.points.filter((pt) => isPointInPolygon(pt, currentPoints)).length;
            return insideCount > 0;
          })
          .map((s) => s.id);
        setSelectedStrokeIds(matchedIds);
      }
      setCurrentPoints([]);
      return;
    }

    if (currentPoints.length < 2) {
      setCurrentPoints([]);
      return;
    }

    // Check Ink to Shape (when Ink to Shape toggle is enabled or Action Pen draws a clean shape)
    if (inkToShapeEnabled || activeDrawTool === 'action_pen') {
      const recognized = recognizeGeometricShape(currentPoints);
      if (recognized) {
        insertShape(recognized.shapeId, {
          x: recognized.bounds.x,
          y: recognized.bounds.y,
          width: recognized.bounds.width,
          height: recognized.bounds.height,
          stroke: penColor,
          fill: 'none',
          strokeWidth: Math.max(1.5, penWidth),
          wrapMode: 'in_front',
        });
        setCurrentPoints([]);
        return;
      }
    }

    // Commit ink stroke
    const newStroke: DrawnStroke = {
      id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tool: activeDrawTool,
      color: penColor,
      width: penWidth,
      effect: penEffect,
      opacity: penOpacity,
      points: currentPoints,
      pageIndex,
    };

    addDrawnStroke(newStroke);
    setCurrentPoints([]);
  };

  const rulerPositionRef = useRef(rulerPosition);
  useEffect(() => {
    rulerPositionRef.current = rulerPosition;
  }, [rulerPosition]);

  const rulerDragOffsetRef = useRef(rulerDragOffset);
  useEffect(() => {
    rulerDragOffsetRef.current = rulerDragOffset;
  }, [rulerDragOffset]);

  // Dragging Ruler
  const handleRulerMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDraggingRuler(true);
    setRulerDragOffset({
      x: e.clientX - rulerPosition.x * scale,
      y: e.clientY - rulerPosition.y * scale,
    });
  };

  // Rotating Ruler
  const handleRotateMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRotatingRuler(true);
  };

  const handleRulerWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const delta = e.deltaY > 0 ? (e.shiftKey ? 5 : 1) : (e.shiftKey ? -5 : -1);
    const rawNext = rulerAngle + delta;
    setRulerAngle(snapRulerAngle(rawNext, 2.5));
  };

  useEffect(() => {
    if (!isDraggingRuler && !isRotatingRuler) return;

    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDraggingRuler) {
        setRulerPosition({
          x: (e.clientX - rulerDragOffsetRef.current.x) / scale,
          y: (e.clientY - rulerDragOffsetRef.current.y) / scale,
        });
      } else if (isRotatingRuler) {
        const cx = rulerPositionRef.current.x * scale;
        const cy = rulerPositionRef.current.y * scale;
        const angleRad = Math.atan2(e.clientY - cy, e.clientX - cx);
        const rawDeg = (angleRad * 180) / Math.PI;
        // Continuous smooth rotation with snapping to the 8 standard compass angles
        setRulerAngle(snapRulerAngle(rawDeg, 4));
      }
    };

    const handleGlobalMouseUp = () => {
      setIsDraggingRuler(false);
      setIsRotatingRuler(false);
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDraggingRuler, isRotatingRuler, scale, setRulerAngle, setRulerPosition]);

  // Convert points array to smooth SVG curve path
  const pointsToSvgPath = (pts: DrawnStrokePoint[]): string => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y} L ${pts[0].x + 0.1} ${pts[0].y + 0.1}`;

    let path = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i].x + pts[i + 1].x) / 2;
      const yc = (pts[i].y + pts[i + 1].y) / 2;
      path += ` Q ${pts[i].x} ${pts[i].y}, ${xc} ${yc}`;
    }
    const last = pts[pts.length - 1];
    path += ` L ${last.x} ${last.y}`;
    return path;
  };

  const resolveStrokeShader = (effect?: string, color?: string) => {
    if (effect === 'galaxy') return `url(#galaxyShader-${pageIndex})`;
    if (effect === 'rainbow') return `url(#rainbowShader-${pageIndex})`;
    if (effect === 'gold') return `url(#goldShader-${pageIndex})`;
    return color || '#000000';
  };

  const isOverlayInteractive = !pendingShapeToDraw && isDrawModeActive && activeDrawTool !== 'select';
  const selectedSet = useMemo(() => new Set(selectedStrokeIds), [selectedStrokeIds]);

  const handleConvertSelectionToShape = () => {
    if (pageSelectedStrokes.length === 0 || !selectionBounds) return;
    const allPts = pageSelectedStrokes.flatMap((s) => s.points);
    const recognized = recognizeGeometricShape(allPts);
    const shapeId = recognized?.shapeId || 'rect';
    const firstColor = pageSelectedStrokes[0]?.color || '#0078D4';
    insertShape(shapeId, {
      x: Math.round(selectionBounds.x),
      y: Math.round(selectionBounds.y),
      width: Math.max(48, Math.round(selectionBounds.width)),
      height: Math.max(32, Math.round(selectionBounds.height)),
      stroke: firstColor,
      fill: 'none',
      wrapMode: 'in_front',
    });
    deleteDrawnStrokes(pageSelectedStrokes.map((s) => s.id));
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={() => {
        setHoverPos(null);
        handlePointerUp();
      }}
      className={`absolute inset-0 z-20 pointer-events-none ${
        isOverlayInteractive
          ? activeDrawTool === 'eraser'
            ? '!pointer-events-auto cursor-none'
            : '!pointer-events-auto cursor-crosshair'
          : ''
      }`}
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      {/* SVG Canvas for Inking Strokes */}
      <svg
        className="w-full h-full pointer-events-none"
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: '100%' }}
      >
        <defs>
          <linearGradient id={`galaxyShader-${pageIndex}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="30%" stopColor="#9333EA" />
            <stop offset="60%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id={`rainbowShader-${pageIndex}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="25%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#10B981" />
            <stop offset="75%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id={`goldShader-${pageIndex}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B45309" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>

        {/* Render strokes on this page */}
        {pageStrokes.map((stroke) => {
          const isHighlighter = stroke.tool === 'highlighter';
          const isSelected = selectedSet.has(stroke.id);
          return (
            <g key={stroke.id}>
              {isSelected && (
                <path
                  d={pointsToSvgPath(stroke.points)}
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth={stroke.width + 6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.28}
                />
              )}
              <path
                d={pointsToSvgPath(stroke.points)}
                fill="none"
                stroke={resolveStrokeShader(stroke.effect, stroke.color)}
                strokeWidth={stroke.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={stroke.opacity ?? 1}
                style={{
                  mixBlendMode: isHighlighter ? 'multiply' : 'normal',
                }}
              />
            </g>
          );
        })}

        {/* Active Lasso polygon */}
        {currentPoints.length > 0 && activeDrawTool === 'lasso' && (
          <path
            d={`${pointsToSvgPath(currentPoints)} Z`}
            fill="rgba(0, 120, 212, 0.08)"
            stroke="#0078D4"
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
        )}

        {/* Live active ink stroke */}
        {currentPoints.length > 0 && activeDrawTool !== 'eraser' && activeDrawTool !== 'lasso' && (
          <path
            d={pointsToSvgPath(currentPoints)}
            fill="none"
            stroke={resolveStrokeShader(penEffect, penColor)}
            strokeWidth={penWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={penOpacity}
            style={{
              mixBlendMode: activeDrawTool === 'highlighter' ? 'multiply' : 'normal',
            }}
          />
        )}

        {/* Eraser Circle Cursor Indicator */}
        {activeDrawTool === 'eraser' && isDrawModeActive && hoverPos && (
          <circle
            cx={hoverPos.x}
            cy={hoverPos.y}
            r={eraserSize}
            fill={eraserMode === 'partial' ? 'rgba(244, 114, 182, 0.14)' : 'rgba(239, 68, 68, 0.14)'}
            stroke={eraserMode === 'partial' ? '#DB2777' : '#DC2626'}
            strokeWidth={1.3}
            strokeDasharray="3 2"
          />
        )}
      </svg>

      {/* Lasso Selection Bounding Box & Floating Quick Toolbar */}
      {selectionBounds && activeDrawTool === 'lasso' && (
        <div
          className="absolute border-2 border-dashed border-[#0078D4] bg-blue-500/5 rounded pointer-events-none z-30"
          style={{
            left: `${selectionBounds.x - 8}px`,
            top: `${selectionBounds.y - 8}px`,
            width: `${selectionBounds.width + 16}px`,
            height: `${selectionBounds.height + 16}px`,
          }}
        >
          <div
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="absolute -top-10 left-0 flex items-center gap-1 bg-white dark:bg-[#252526] text-slate-700 dark:text-slate-200 px-2 py-1 rounded-md shadow-xl border border-slate-200 dark:border-slate-700 pointer-events-auto whitespace-nowrap text-[11px]"
          >
            <button
              onClick={handleConvertSelectionToShape}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-blue-50 dark:hover:bg-slate-700 text-[#0078D4] dark:text-blue-400 font-medium cursor-pointer"
              title="Convert Selected Ink to Shape"
            >
              <Shapes className="w-3.5 h-3.5" />
              <span>To Shape</span>
            </button>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('open-ink-to-text'))}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              title="Convert Selected Ink to Text"
            >
              <Type className="w-3.5 h-3.5" />
              <span>To Text</span>
            </button>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            {['#000000', '#E81123', '#0078D4', '#107C41'].map((c) => (
              <button
                key={c}
                onClick={() =>
                  updateStrokesById(
                    pageSelectedStrokes.map((s) => s.id),
                    (st) => ({ ...st, color: c, effect: 'none' })
                  )
                }
                className="w-3.5 h-3.5 rounded-full border border-slate-300 cursor-pointer hover:scale-110 transition"
                style={{ backgroundColor: c }}
                title="Change Ink Color"
              />
            ))}
            <span className="text-slate-300 dark:text-slate-600">|</span>
            <button
              onClick={() => {
                const clones = pageSelectedStrokes.map((st) => ({
                  ...st,
                  id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  points: st.points.map((p) => ({ ...p, x: p.x + 18, y: p.y + 18 })),
                }));
                addDrawnStrokesBatch(clones);
                setSelectedStrokeIds(clones.map((c) => c.id));
              }}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              title="Duplicate Ink"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => deleteDrawnStrokes(pageSelectedStrokes.map((s) => s.id))}
              className="p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/60 text-rose-600 cursor-pointer"
              title="Delete Selected Ink"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Interactive Ruler Stencil */}
      {isRulerActive && (currentPage === pageIndex + 1 || (currentPage <= 1 && pageIndex === 0)) && (
        <div
          onMouseDown={handleRulerMouseDown}
          onWheel={handleRulerWheel}
          className="absolute z-40 select-none shadow-2xl rounded-sm cursor-move pointer-events-auto border border-slate-400/80 dark:border-slate-600 bg-gradient-to-b from-white/95 to-slate-100/90 dark:from-slate-800/95 dark:to-slate-900/90 backdrop-blur-xs transition-shadow hover:shadow-blue-500/20"
          style={{
            left: `${rulerPosition.x}px`,
            top: `${rulerPosition.y}px`,
            width: '420px',
            height: '76px',
            transform: `rotate(${rulerAngle}deg)`,
            transformOrigin: '0 0',
          }}
          title="Draggable Ruler: Draw straight lines along its edge, rotate with knob or scroll wheel"
        >
          <div className="absolute top-0 left-0 right-0 h-4 border-b border-slate-300 dark:border-slate-600 flex items-end px-2">
            {Array.from({ length: 41 }).map((_, i) => {
              const isMajor = i % 10 === 0;
              const isMid = i % 5 === 0 && !isMajor;
              return (
                <div key={i} className="flex-1 flex flex-col items-center">
                  <div
                    className={`w-[1px] bg-slate-600 dark:bg-slate-400 ${
                      isMajor ? 'h-3.5 !bg-slate-900 dark:!bg-slate-100' : isMid ? 'h-2.5' : 'h-1.5'
                    }`}
                  />
                  {isMajor && i > 0 && (
                    <span className="text-[8px] font-mono text-slate-800 dark:text-slate-200 leading-none -mt-3.5 mr-2">
                      {i / 10}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="absolute inset-x-0 top-5 bottom-0 flex items-center justify-between px-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const norm = rulerAngle === -180 ? 180 : rulerAngle;
                const idx = SNAP_ANGLES.indexOf(norm as any);
                const nextIdx = idx >= 0 ? (idx + 1) % SNAP_ANGLES.length : 0;
                setRulerAngle(SNAP_ANGLES[nextIdx]);
              }}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded shadow-xs font-mono text-[11px] transition cursor-pointer select-none ${
                SNAP_ANGLES.includes((rulerAngle === -180 ? 180 : rulerAngle) as any)
                  ? 'bg-blue-600 text-white font-semibold ring-1 ring-blue-300'
                  : 'bg-slate-900/85 text-white hover:bg-slate-800'
              }`}
              title="Ruler Angle (Rotatable to any angle. Snaps to 0°, 45°, 90°, 135°, 180°, -135°, -90°, -45°. Click to cycle snap angles)"
            >
              <span>{rulerAngle}°</span>
              {SNAP_ANGLES.includes((rulerAngle === -180 ? 180 : rulerAngle) as any) && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 inline-block" title="Snapped to standard angle" />
              )}
            </button>

            <div className="flex items-center gap-2">
              <button
                onMouseDown={handleRotateMouseDown}
                className="w-7 h-7 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 border border-slate-300 dark:border-slate-500 hover:border-blue-500 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-blue-600 shadow-xs cursor-grab active:cursor-grabbing transition"
                title="Drag to rotate ruler angle"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsRulerActive(false);
                }}
                className="w-6 h-6 bg-white/80 dark:bg-slate-700/80 hover:bg-red-50 dark:hover:bg-red-950/60 border border-slate-300 dark:border-slate-500 hover:border-red-400 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-300 hover:text-red-600 transition cursor-pointer"
                title="Close Ruler"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
