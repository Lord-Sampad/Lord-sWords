import React from 'react';
import { RotateCw, Move, Trash2 } from 'lucide-react';
import { IllustrationItem } from '../../services/tauriDocxService';
import { useDocumentStore } from '../../store/documentStore';

interface CanvasIllustrationItemProps {
  ill: IllustrationItem;
  pageIndex: number;
  isSelected: boolean;
  resizingIllustration: { id: string; x: number; y: number; width: number; height: number; handle: string } | null;
  rotatingState: { id: string; angle: number; isSnapped: boolean } | null;
  onSelect: (ill: IllustrationItem) => void;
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

  return (
    <div
      data-illustration-id={ill.id}
      data-illustration-type={ill.illustrationType}
      className={`absolute group select-none transition-shadow ${
        isSelected
          ? 'ring-2 ring-[#185ABD] ring-offset-1 shadow-lg z-30'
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
        zIndex: ill.zIndex ?? (isSelected ? 30 : 10),
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(ill);
      }}
    >
      {/* Render HTML Graphic */}
      <div
        className="w-full h-full overflow-hidden pointer-events-none flex items-center justify-center [&_.docx-smartart-container]:!w-full [&_.docx-smartart-container]:!h-full [&_.docx-smartart-container]:!max-w-full [&_.docx-chart-container]:!w-full [&_.docx-chart-container]:!h-full [&_.docx-chart-container]:!max-w-full [&_svg]:!w-full [&_svg]:!h-full"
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

          {/* Word-style Rotation Stalk & Circular Handle */}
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

          {/* 8 Resize Handles */}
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
            )}
            {ill.illustrationType === 'drawing' && (
              <button
                onClick={() => useDocumentStore.getState().setActiveTab('drawing_tools')}
                className="px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-[11px] text-[#185ABD] dark:text-[#60A5FA] font-medium transition cursor-pointer"
                title="Format Drawing Tools"
              >
                Drawing Tools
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
