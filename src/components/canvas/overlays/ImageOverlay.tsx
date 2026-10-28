import React from 'react';
import { Image as ImageIcon, Trash2, Move, Crop } from 'lucide-react';

export interface ImageOverlayProps {
  overlay: {
    pageIndex?: number;
    top: number;
    left: number;
    width: number;
    height: number;
  };
  onResizeStart: (e: React.MouseEvent, handle: string) => void;
  onDragStart?: (e: React.MouseEvent) => void;
  onDelete: () => void;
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
  onResizeStart,
  onDragStart,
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

      {/* Floating Quick Action Toolbar */}
      <div
        className="docx-image-overlay-toolbar absolute -top-10 left-0 flex items-center gap-1.5 bg-white text-slate-700 px-2.5 py-1 rounded-md shadow-lg pointer-events-auto select-none text-[11px] border border-slate-200/90 whitespace-nowrap z-50"
        onClick={(e) => e.stopPropagation()}
      >
        {onDragStart && (
          <>
            <div
              onMouseDown={onDragStart}
              className="flex items-center gap-1 text-slate-600 hover:text-[#185ABD] px-1.5 py-0.5 rounded cursor-move select-none transition"
              title="Drag to reposition picture freely"
            >
              <Move className="w-3.5 h-3.5 text-[#185ABD]" />
              <span className="font-medium text-[10px]">Drag</span>
            </div>
            <span className="text-slate-300">|</span>
          </>
        )}
        <span className="font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-medium">
          {Math.round(overlay.width)} × {Math.round(overlay.height)} px
        </span>
        <span className="text-slate-300">|</span>
        <button
          onClick={onOpenPictureFormat}
          className="flex items-center gap-1.5 text-slate-700 hover:text-[#185ABD] hover:bg-blue-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
          title="Open Picture Format Ribbon"
        >
          <ImageIcon className="w-3.5 h-3.5 text-[#185ABD]" />
          <span>Picture Format</span>
        </button>
        {onOpenCrop && (
          <>
            <span className="text-slate-300">|</span>
            <button
              onClick={onOpenCrop}
              className="flex items-center gap-1 text-slate-700 hover:text-[#185ABD] hover:bg-blue-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
              title="Crop Picture Tool"
            >
              <Crop className="w-3.5 h-3.5 text-slate-600" />
              <span>Crop</span>
            </button>
          </>
        )}
        <span className="text-slate-300">|</span>
        <button
          onClick={onDelete}
          className="flex items-center gap-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
          title="Delete Image"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete</span>
        </button>
      </div>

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
