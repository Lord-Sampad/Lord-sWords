import React from 'react';
import { Image as ImageIcon, Trash2, Move, Crop, RotateCw } from 'lucide-react';

export interface ImageOverlayProps {
  overlay: {
    id?: string;
    pageIndex?: number;
    top: number;
    left: number;
    width: number;
    height: number;
    src?: string;
    rotation?: number;
  };
  isRotating?: boolean;
  rotationAngle?: number;
  isSnapped?: boolean;
  onResizeStart: (e: React.MouseEvent, handle: string) => void;
  onDragStart?: (e: React.MouseEvent) => void;
  onRotateStart?: (e: React.MouseEvent) => void;
  onDelete: (id?: string) => void;
  onOpenPictureFormat: () => void;
  onOpenCrop?: () => void;
}

const RESIZE_HANDLES = [
  { id: 'nw', cursor: 'nwse-resize', style: { top: -4, left: -4 } },
  { id: 'n', cursor: 'ns-resize', style: { top: -4, left: '50%', transform: 'translateX(-50%)' } },
  { id: 'ne', cursor: 'nesw-resize', style: { top: -4, right: -4 } },
  { id: 'e', cursor: 'ew-resize', style: { top: '50%', right: -4, transform: 'translateY(-50%)' } },
  { id: 'se', cursor: 'nwse-resize', style: { bottom: -4, right: -4 } },
  { id: 's', cursor: 'ns-resize', style: { bottom: -4, left: '50%', transform: 'translateX(-50%)' } },
  { id: 'sw', cursor: 'nesw-resize', style: { bottom: -4, left: -4 } },
  { id: 'w', cursor: 'ew-resize', style: { top: '50%', left: -4, transform: 'translateY(-50%)' } },
];

export const ImageOverlay: React.FC<ImageOverlayProps> = React.memo(({
  overlay,
  isRotating,
  rotationAngle,
  isSnapped,
  onResizeStart,
  onDragStart,
  onRotateStart,
  onDelete,
  onOpenPictureFormat,
  onOpenCrop,
}) => {
  return (
    <div
      className="absolute pointer-events-none z-30 transition-none"
      style={{
        top: `${overlay.top}px`,
        left: `${overlay.left}px`,
        width: `${overlay.width}px`,
        height: `${overlay.height}px`,
      }}
    >
      {/* Draggable surface for freely moving the image anywhere */}
      {onDragStart && (
        <div
          onMouseDown={onDragStart}
          className="absolute inset-0 cursor-move pointer-events-auto"
          title="Click and drag to move image freely"
        />
      )}

      {/* Floating Quick Action Toolbar - Positioned collision-free from rotation handle */}
      <div
        className={`docx-image-overlay-toolbar absolute flex items-center gap-1.5 bg-white dark:bg-[#252526] text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-md shadow-lg pointer-events-auto select-none text-[11px] border border-slate-200/90 dark:border-slate-700 whitespace-nowrap z-50 transition-opacity duration-150 ${
          isRotating ? 'opacity-0 pointer-events-none' : 'opacity-100'
        } ${overlay.top < 65 ? '-bottom-12 left-0' : '-top-[58px] left-0'}`}
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {onDragStart && (
          <>
            <div
              onMouseDown={onDragStart}
              className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-[#185ABD] px-1.5 py-0.5 rounded cursor-move select-none transition"
              title="Drag to reposition picture freely"
            >
              <Move className="w-3.5 h-3.5 text-[#185ABD]" />
              <span className="font-medium text-[10px]">Drag</span>
            </div>
            <span className="text-slate-300 dark:text-slate-600">|</span>
          </>
        )}
        <span className="font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] font-medium">
          {Math.round(overlay.width)} × {Math.round(overlay.height)} px
        </span>
        <span className="text-slate-300 dark:text-slate-600">|</span>
        <button
          type="button"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onOpenPictureFormat();
          }}
          className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:text-[#185ABD] hover:bg-blue-50 dark:hover:bg-slate-700 px-2 py-0.5 rounded font-medium transition cursor-pointer"
          title="Open Picture Format Ribbon"
        >
          <ImageIcon className="w-3.5 h-3.5 text-[#185ABD] pointer-events-none" />
          <span className="pointer-events-none">Picture Format</span>
        </button>
        {onOpenCrop && (
          <>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            <button
              type="button"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onOpenCrop();
              }}
              className="flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:text-[#185ABD] hover:bg-blue-50 dark:hover:bg-slate-700 px-2 py-0.5 rounded font-medium transition cursor-pointer"
              title="Crop Picture Tool"
            >
              <Crop className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 pointer-events-none" />
              <span className="pointer-events-none">Crop</span>
            </button>
          </>
        )}
        <span className="text-slate-300 dark:text-slate-600">|</span>
        <button
          type="button"
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onDelete(overlay.id);
          }}
          className="flex items-center gap-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950 px-2 py-0.5 rounded font-medium transition cursor-pointer active:scale-95"
          title="Delete Image (Del)"
        >
          <Trash2 className="w-3.5 h-3.5 pointer-events-none" />
          <span className="pointer-events-none font-medium">Delete</span>
        </button>
      </div>

      {/* Word-style Rotation Stalk & Handle */}
      {onRotateStart && (
        <div className="pointer-events-auto">
          {/* Connecting Stalk */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-[#185ABD] pointer-events-none z-40" />
          {/* Circular Rotation Handle */}
          <div
            onMouseDown={onRotateStart}
            className={`absolute -top-7 left-1/2 -translate-x-1/2 w-5 h-5 bg-white border-2 ${
              isRotating && isSnapped
                ? 'border-emerald-500 bg-emerald-50 scale-125 ring-2 ring-emerald-300'
                : 'border-[#185ABD] hover:border-emerald-600 hover:bg-emerald-50'
            } rounded-full shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing pointer-events-auto z-[60] transition-all hover:scale-110`}
            title="Click and drag to rotate image freely (snaps to 0°, 90°, 180°, 270°)"
          >
            <RotateCw className={`w-2.5 h-2.5 ${isRotating && isSnapped ? 'text-emerald-600' : 'text-[#185ABD]'}`} />
          </div>

          {/* Live Angle Pill Tooltip while actively rotating */}
          {isRotating && (
            <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-slate-900/95 text-white text-[11px] font-mono px-2 py-0.5 rounded shadow-xl pointer-events-none z-[70] whitespace-nowrap border border-slate-700 flex items-center gap-1.5 animate-in fade-in duration-75">
              <span className="font-semibold">{rotationAngle ?? 0}°</span>
              {isSnapped && (
                <span className="text-emerald-400 font-bold text-[10px] tracking-wide bg-emerald-950/80 px-1 py-0.2 rounded border border-emerald-500/40">
                  SNAP
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* 8 Interactive Resize Handles (Clean, non-covering) */}
      {RESIZE_HANDLES.map((h) => (
        <div
          key={h.id}
          onMouseDown={(e) => onResizeStart(e, h.id)}
          style={{ ...h.style, cursor: h.cursor }}
          className="docx-image-handle absolute w-2.5 h-2.5 bg-white border-2 border-[#185ABD] rounded-xs shadow-md hover:bg-[#185ABD] hover:scale-125 transition-transform pointer-events-auto z-50"
        />
      ))}
    </div>
  );
});

ImageOverlay.displayName = 'ImageOverlay';
