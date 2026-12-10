import React from 'react';
import { RotateCw, Move, Trash2, Layers, Combine, Split, Workflow } from 'lucide-react';
import { IllustrationItem } from '../../services/tauriDocxService';
import { useDocumentStore } from '../../store/documentStore';
import { useMermaidDiagramsStore } from '../../store/mermaidDiagramsStore';
import { usePluginStore } from '../../store/pluginStore';
import { findShapeDefinition, getDefaultShapeEditPoints, SHAPE_DEFINITIONS } from '../../lib/shapeLibrary';
import { TauriDocxService } from '../../services/tauriDocxService';

interface CanvasIllustrationItemProps {
  ill: IllustrationItem;
  pageIndex: number;
  isSelected: boolean;
  resizingIllustration: { id: string; x: number; y: number; width: number; height: number; handle: string } | null;
  rotatingState: { id: string; angle: number; isSnapped: boolean } | null;
  onSelect: (ill: IllustrationItem, e?: React.MouseEvent) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.MouseEvent, ill: IllustrationItem) => void;
  onRotateStart: (e: React.MouseEvent, ill: IllustrationItem, pageIndex: number) => void;
  onResizeStart: (e: React.MouseEvent, ill: IllustrationItem, handle: string) => void;
}

export const CanvasIllustrationItem: React.FC<CanvasIllustrationItemProps> = ({
  ill,
  pageIndex,
  isSelected,
  resizingIllustration,
  rotatingState,
  onSelect,
  onDelete,
  onDragStart,
  onRotateStart,
  onResizeStart,
}) => {
  const isResizingThis = resizingIllustration?.id === ill.id;
  const isRotatingThis = rotatingState?.id === ill.id;
  const displayX = isResizingThis ? resizingIllustration.x : ill.x;
  const displayY = isResizingThis ? resizingIllustration.y : ill.y;
  const displayW = isResizingThis ? resizingIllustration.width : ill.width;
  const displayH = isResizingThis ? resizingIllustration.height : ill.height;
  const currentDisplayIll = { ...ill, x: displayX, y: displayY, width: displayW, height: displayH };
  const isShapeEditPointsActive = useDocumentStore((s) => s.isShapeEditPointsActive);
  const selectedIllustrationIds = useDocumentStore((s) => s.selectedIllustrationIds);
  const isMermaidPluginActive = usePluginStore((s) => s.isPluginActive('mermaid-diagrams'));
  const isMultiSelected = selectedIllustrationIds.length > 1;
  const isThisGroup = Boolean(ill.data?.isGroup || ill.data?.kind === 'group' || (ill.data?.kind === 'merged' && ill.data?.sourceChildren));
  const isLine = Boolean(
    ill.data?.isLineOnly ||
    ill.data?.shapeId?.startsWith('line_') ||
    ill.data?.prst === 'line' ||
    ill.data?.prst?.startsWith('straightConnector') ||
    ill.data?.category === 'lines'
  );

  const handleLineEndpointMouseDown = (
    e: React.MouseEvent,
    endpoint: 'start' | 'end'
  ) => {
    e.stopPropagation();
    e.preventDefault();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const originX = ill.x;
    const originY = ill.y;
    const currentStart = ill.data?.lineStart || { x: 0, y: 0 };
    const currentEnd = ill.data?.lineEnd || { x: displayW, y: displayH };
    const initialP1 = { x: originX + currentStart.x, y: originY + currentStart.y };
    const initialP2 = { x: originX + currentEnd.x, y: originY + currentEnd.y };

    const onMove = (ev: MouseEvent) => {
      ev.preventDefault();
      const zoom = (useDocumentStore.getState().metadata.zoom || 100) / 100;
      const dx = (ev.clientX - startClientX) / zoom;
      const dy = (ev.clientY - startClientY) / zoom;

      let newP1 = { ...initialP1 };
      let newP2 = { ...initialP2 };

      if (endpoint === 'start') {
        newP1.x = Math.round(initialP1.x + dx);
        newP1.y = Math.round(initialP1.y + dy);
      } else {
        newP2.x = Math.round(initialP2.x + dx);
        newP2.y = Math.round(initialP2.y + dy);
      }

      if (ev.shiftKey) {
        const anchor = endpoint === 'start' ? newP2 : newP1;
        const mover = endpoint === 'start' ? newP1 : newP2;
        const ldx = mover.x - anchor.x;
        const ldy = mover.y - anchor.y;
        const dist = Math.hypot(ldx, ldy);
        const ang = Math.atan2(ldy, ldx);
        const step = Math.PI / 4;
        const snapped = Math.round(ang / step) * step;
        mover.x = Math.round(anchor.x + dist * Math.cos(snapped));
        mover.y = Math.round(anchor.y + dist * Math.sin(snapped));
      }

      const minX = Math.min(newP1.x, newP2.x);
      const minY = Math.min(newP1.y, newP2.y);
      const maxX = Math.max(newP1.x, newP2.x);
      const maxY = Math.max(newP1.y, newP2.y);
      const newW = Math.max(8, Math.round(maxX - minX));
      const newH = Math.max(8, Math.round(maxY - minY));
      const localStart = { x: Math.round(newP1.x - minX), y: Math.round(newP1.y - minY) };
      const localEnd = { x: Math.round(newP2.x - minX), y: Math.round(newP2.y - minY) };

      const updated = TauriDocxService.getEngine().updateIllustration(ill.id, {
        position: { x: Math.round(minX), y: Math.round(minY) },
        width_px: newW,
        height_px: newH,
        data: {
          ...(ill.data || {}),
          lineStart: localStart,
          lineEnd: localEnd,
        },
      });
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      const updated = TauriDocxService.getEngine().pages;
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleEditPointMouseDown = (
    e: React.MouseEvent,
    ptIdx: number,
    pts: { x: number; y: number }[]
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const origPt = pts[ptIdx];
    const safeW = Math.max(20, displayW);
    const safeH = Math.max(20, displayH);

    const onMove = (ev: MouseEvent) => {
      const dxPct = ((ev.clientX - startX) / safeW) * 100;
      const dyPct = ((ev.clientY - startY) / safeH) * 100;
      const updatedPts = pts.map((p, i) =>
        i === ptIdx
          ? {
              x: Math.max(0, Math.min(100, Math.round((origPt.x + dxPct) * 10) / 10)),
              y: Math.max(0, Math.min(100, Math.round((origPt.y + dyPct) * 10) / 10)),
            }
          : p
      );
      const updated = TauriDocxService.getEngine().updateIllustration(ill.id, {
        data: { ...(ill.data || {}), customPoints: updatedPts },
      });
      window.dispatchEvent(new CustomEvent('docx-pages-updated', { detail: { pages: updated } }));
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <div
      data-illustration-id={ill.id}
      data-illustration-type={ill.illustrationType}
      className={`absolute group select-none transition-shadow ${
        isSelected
          ? isLine
            ? 'z-30'
            : 'ring-2 ring-[#185ABD] ring-offset-1 shadow-lg z-30'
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
        zIndex: ill.zIndex ?? (isSelected ? 30 : (ill.wrapMode === 'behind' ? 0 : 10)),
      }}
      onClick={(e) => {
        if (ill.wrapMode === 'behind' && !isSelected) {
          try {
            const page = TauriDocxService.getEngine().pages[pageIndex];
            if (page) {
              const rect = (e.currentTarget.parentElement || e.currentTarget).getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const clickY = e.clientY - rect.top;
              const hitsText = page.items.some(
                (it) =>
                  it.type === 'Text' &&
                  clickX >= it.x - 4 &&
                  clickX <= it.x + it.width_px + 4 &&
                  clickY >= it.y - it.font_size_px * 0.95 &&
                  clickY <= it.y + it.font_size_px * 0.35
              );
              if (hitsText) {
                return; // Let click bubble to page to position text caret cleanly
              }
            }
          } catch {}
        }
        e.stopPropagation();
        onSelect(ill, e);
      }}
      onDoubleClick={(e) => {
        if (ill.data?.kind === 'mermaid') {
          e.stopPropagation();
          if (isMermaidPluginActive) {
            useMermaidDiagramsStore.getState().openForIllustration(ill.id, {
              source: ill.data?.source,
              theme: ill.data?.theme,
              scale: ill.data?.scale,
            });
          } else {
            useDocumentStore.getState().showMessageBox({
              title: 'Mermaid Diagrams',
              message: 'Enable the "Mermaid Diagrams" plugin in Plugin Manager or Options to edit this diagram source.',
              type: 'info',
            });
          }
          return;
        }
        if (ill.data?.kind === 'signature_line') {
          e.stopPropagation();
          useDocumentStore.getState().setSignatureLineDialogOpen(true, 'sign', ill.id);
        }
      }}
    >
      {/* Render HTML Graphic */}
      <div
        className={`w-full h-full pointer-events-none flex items-center justify-center [&_.docx-smartart-container]:!w-full [&_.docx-smartart-container]:!h-full [&_.docx-smartart-container]:!max-w-full [&_.docx-chart-container]:!w-full [&_.docx-chart-container]:!h-full [&_.docx-chart-container]:!max-w-full [&_svg]:!w-full [&_svg]:!h-full ${
          isLine ? 'overflow-visible' : 'overflow-hidden'
        }`}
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
            onMouseDown={(e) => onDragStart(e, currentDisplayIll)}
            className="absolute inset-0 cursor-move pointer-events-auto z-20"
            title="Click and drag to move illustration freely"
          />

          {/* Line Endpoint Circular Handles (Start & End) - No bounding box or 8 resize handles for lines */}
          {isLine && (() => {
            const startPt = ill.data?.lineStart || { x: 0, y: 0 };
            const endPt = ill.data?.lineEnd || { x: displayW, y: displayH };
            return (
              <>
                {/* Start Endpoint Handle */}
                <div
                  onMouseDown={(e) => handleLineEndpointMouseDown(e, 'start')}
                  className="absolute w-4 h-4 bg-white border-2 border-[#185ABD] rounded-full shadow-md cursor-crosshair z-40 pointer-events-auto -translate-x-1/2 -translate-y-1/2 hover:scale-125 hover:bg-blue-50 transition-transform"
                  style={{ left: `${startPt.x}px`, top: `${startPt.y}px` }}
                  title="Drag start point of line (Hold Shift to snap 45°)"
                />
                {/* End Endpoint Handle */}
                <div
                  onMouseDown={(e) => handleLineEndpointMouseDown(e, 'end')}
                  className="absolute w-4 h-4 bg-white border-2 border-[#185ABD] rounded-full shadow-md cursor-crosshair z-40 pointer-events-auto -translate-x-1/2 -translate-y-1/2 hover:scale-125 hover:bg-blue-50 transition-transform"
                  style={{ left: `${endPt.x}px`, top: `${endPt.y}px` }}
                  title="Drag end point of line (Hold Shift to snap 45°)"
                />
              </>
            );
          })()}

          {/* Word-style Rotation Stalk & Circular Handle (Non-line shapes only) */}
          {!isLine && (
            <div className="pointer-events-auto">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-[#185ABD] pointer-events-none z-40" />
              <div
                onMouseDown={(e) => onRotateStart(e, currentDisplayIll, pageIndex)}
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
          )}

          {/* 8 Resize Handles (Non-line shapes only) */}
          {!isLine && (
            <>
              <div
                className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-nwse-resize z-40 shadow-xs pointer-events-auto"
                onMouseDown={(e) => onResizeStart(e, currentDisplayIll, 'nw')}
              />
              <div
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-ns-resize z-40 shadow-xs pointer-events-auto"
                onMouseDown={(e) => onResizeStart(e, currentDisplayIll, 'n')}
              />
              <div
                className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-nesw-resize z-40 shadow-xs pointer-events-auto"
                onMouseDown={(e) => onResizeStart(e, currentDisplayIll, 'ne')}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 -right-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-ew-resize z-40 shadow-xs pointer-events-auto"
                onMouseDown={(e) => onResizeStart(e, currentDisplayIll, 'e')}
              />
              <div
                className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-nwse-resize z-40 shadow-xs pointer-events-auto"
                onMouseDown={(e) => onResizeStart(e, currentDisplayIll, 'se')}
              />
              <div
                className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-ns-resize z-40 shadow-xs pointer-events-auto"
                onMouseDown={(e) => onResizeStart(e, currentDisplayIll, 's')}
              />
              <div
                className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-nesw-resize z-40 shadow-xs pointer-events-auto"
                onMouseDown={(e) => onResizeStart(e, currentDisplayIll, 'sw')}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 -left-1.5 w-3 h-3 bg-white border-2 border-[#185ABD] rounded-xs cursor-ew-resize z-40 shadow-xs pointer-events-auto"
                onMouseDown={(e) => onResizeStart(e, currentDisplayIll, 'w')}
              />
            </>
          )}

          {/* Interactive Shape Vertex Edit Points (when Edit Points mode is active) */}
          {ill.illustrationType === 'shape' && isShapeEditPointsActive && (() => {
            const shapeDef = findShapeDefinition(ill.data?.shapeId || ill.data?.prst) || SHAPE_DEFINITIONS[0];
            const pts: { x: number; y: number }[] =
              Array.isArray(ill.data?.customPoints) && ill.data.customPoints.length >= 2
                ? ill.data.customPoints
                : getDefaultShapeEditPoints(shapeDef);
            return pts.map((pt, idx) => (
              <div
                key={`ep-${idx}`}
                onMouseDown={(e) => handleEditPointMouseDown(e, idx, pts)}
                className="absolute w-2.5 h-2.5 -ml-1.25 -mt-1.25 bg-slate-900 border border-white rounded-none cursor-crosshair z-50 shadow-sm pointer-events-auto hover:scale-125 transition-transform"
                style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                title={`Drag vertex #${idx + 1} to reshape`}
              />
            ));
          })()}

          {/* Floating Quick Action Toolbar - positioned collision-free from rotation handle */}
          <div
            className={`absolute flex items-center gap-1.5 bg-white dark:bg-[#252526] text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-md shadow-lg pointer-events-auto select-none text-[11px] border border-slate-200/90 dark:border-slate-700 whitespace-nowrap z-50 transition-opacity duration-150 ${
              isRotatingThis || isResizingThis ? 'opacity-0 pointer-events-none' : 'opacity-100'
            } ${displayY < 65 ? '-bottom-12 left-0' : '-top-[58px] left-0'}`}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              onMouseDown={(e) => onDragStart(e, currentDisplayIll)}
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
              <>
                <button
                  onClick={() => {
                    useDocumentStore.getState().setActiveTab('chart_design');
                    useDocumentStore.getState().setInsertChartModalOpen(true, 'change');
                  }}
                  className="px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-[11px] text-[#185ABD] dark:text-[#60A5FA] font-medium transition cursor-pointer"
                  title="Change Chart Type (Word Gallery)"
                >
                  Change Type
                </button>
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
              </>
            )}
            {ill.illustrationType === 'shape' && (
              <>
                <button
                  onClick={() => useDocumentStore.getState().toggleShapeEditPoints()}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-medium transition cursor-pointer ${
                    isShapeEditPointsActive
                      ? 'bg-blue-100 dark:bg-blue-900/60 text-[#185ABD] dark:text-blue-300'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-[#185ABD] dark:text-[#60A5FA]'
                  }`}
                  title="Toggle draggable shape vertex Edit Points"
                >
                  {isShapeEditPointsActive ? 'Done Points' : 'Edit Points'}
                </button>

                {/* Group Shapes */}
                {isMultiSelected && (
                  <button
                    onClick={() => useDocumentStore.getState().groupSelectedShapes()}
                    className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-[#185ABD] dark:text-[#60A5FA] rounded text-[11px] font-medium transition cursor-pointer"
                    title="Group selected shapes together into one object"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Group ({selectedIllustrationIds.length})</span>
                  </button>
                )}

                {/* Merge Shapes */}
                {isMultiSelected && (
                  <button
                    onClick={() => useDocumentStore.getState().mergeSelectedShapes('union')}
                    className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-[#185ABD] dark:text-[#60A5FA] rounded text-[11px] font-medium transition cursor-pointer"
                    title="Merge selected shapes into a single compound geometry"
                  >
                    <Combine className="w-3.5 h-3.5" />
                    <span>Merge</span>
                  </button>
                )}

                {/* Ungroup Shape */}
                {isThisGroup && (
                  <button
                    onClick={() => useDocumentStore.getState().ungroupSelectedShape(ill.id)}
                    className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-amber-50 dark:hover:bg-amber-950/60 text-amber-700 dark:text-amber-400 rounded text-[11px] font-medium transition cursor-pointer"
                    title="Ungroup into individual shapes"
                  >
                    <Split className="w-3.5 h-3.5" />
                    <span>Ungroup</span>
                  </button>
                )}
              </>
            )}
            {ill.illustrationType === 'drawing' && ill.data?.kind === 'mermaid' && isMermaidPluginActive && (
              <button
                type="button"
                data-testid={`edit-mermaid-${ill.id}`}
                onClick={() =>
                  useMermaidDiagramsStore.getState().openForIllustration(ill.id, {
                    source: ill.data?.source,
                    theme: ill.data?.theme,
                    scale: ill.data?.scale,
                  })
                }
                className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-cyan-50 dark:hover:bg-cyan-950/60 rounded text-[11px] text-cyan-600 dark:text-cyan-400 font-semibold transition cursor-pointer"
                title="Edit Mermaid Diagram in Side Pane"
              >
                <Workflow className="w-3.5 h-3.5" />
                <span>Edit Diagram</span>
              </button>
            )}
            {ill.illustrationType === 'drawing' && ill.data?.kind === 'signature_line' && (
              <button
                onClick={() => useDocumentStore.getState().setSignatureLineDialogOpen(true, 'sign', ill.id)}
                className="px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-[11px] text-[#185ABD] dark:text-[#60A5FA] font-semibold transition cursor-pointer"
                title="Sign or Edit Signature Line"
              >
                {ill.data?.isSigned ? 'Update Signature...' : 'Sign...'}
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
                onDelete(ill.id);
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
};
