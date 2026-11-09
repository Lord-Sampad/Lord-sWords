import React from 'react';
import { ListTree, LayoutGrid, Trash2 } from 'lucide-react';

export interface SmartArtOverlayProps {
  overlay: {
    pageIndex?: number;
    top: number;
    left: number;
    width: number;
    height: number;
  };
  onResizeStart: (e: React.MouseEvent, handle: string) => void;
  onToggleTextPane: () => void;
  onOpenLayoutsGallery: () => void;
  onDelete: () => void;
}

const RESIZE_HANDLES = [
  { id: 'nw', cursor: 'nwse-resize', style: { top: -5, left: -5 } },
  { id: 'n', cursor: 'ns-resize', style: { top: -5, left: '50%', transform: 'translateX(-50%)' } },
  { id: 'ne', cursor: 'nesw-resize', style: { top: -5, right: -5 } },
  { id: 'e', cursor: 'ew-resize', style: { top: '50%', right: -5, transform: 'translateY(-50%)' } },
  { id: 'se', cursor: 'nwse-resize', style: { bottom: -5, right: -5 } },
  { id: 's', cursor: 'ns-resize', style: { bottom: -5, left: '50%', transform: 'translateX(-50%)' } },
  { id: 'sw', cursor: 'nesw-resize', style: { bottom: -5, left: -5 } },
  { id: 'w', cursor: 'ew-resize', style: { top: '50%', left: -5, transform: 'translateY(-50%)' } },
];

export const SmartArtOverlay: React.FC<SmartArtOverlayProps> = React.memo(({
  overlay,
  onResizeStart,
  onToggleTextPane,
  onOpenLayoutsGallery,
  onDelete,
}) => {
  return (
    <div
      className="absolute border-2 border-dashed border-[#185ABD] rounded-md pointer-events-none z-30 transition-none no-print"
      style={{
        top: `${overlay.top}px`,
        left: `${overlay.left}px`,
        width: `${overlay.width}px`,
        height: `${overlay.height}px`,
      }}
    >
      {/* Floating Quick Action Toolbar */}
      <div
        className="absolute -top-10 left-0 flex items-center gap-1.5 bg-white text-slate-700 px-2.5 py-1 rounded-md shadow-lg pointer-events-auto select-none text-[11px] border border-slate-200/90 whitespace-nowrap z-40"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-medium">
          {Math.round(overlay.width)} × {Math.round(overlay.height)} px
        </span>
        <span className="text-slate-300">|</span>
        <button
          onClick={onToggleTextPane}
          className="flex items-center gap-1.5 text-slate-700 hover:text-[#185ABD] hover:bg-blue-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
          title="Toggle Text Pane"
        >
          <ListTree className="w-3.5 h-3.5 text-[#185ABD]" />
          <span>Text Pane</span>
        </button>
        <span className="text-slate-300">|</span>
        <button
          onClick={onOpenLayoutsGallery}
          className="flex items-center gap-1.5 text-slate-700 hover:text-[#185ABD] hover:bg-blue-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
          title="Change SmartArt Layout"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
          <span>Layouts</span>
        </button>
        <span className="text-slate-300">|</span>
        <button
          onClick={onDelete}
          className="flex items-center gap-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2 py-0.5 rounded font-medium transition cursor-pointer"
          title="Delete SmartArt"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete</span>
        </button>
      </div>

      {/* 8 Interactive Resize Handles */}
      {RESIZE_HANDLES.map((h) => (
        <div
          key={h.id}
          onMouseDown={(e) => onResizeStart(e, h.id)}
          style={{ ...h.style, cursor: h.cursor }}
          className="absolute w-2.5 h-2.5 bg-white border-2 border-[#185ABD] rounded-xs shadow-xs hover:bg-[#185ABD] hover:scale-125 transition-transform pointer-events-auto"
        />
      ))}
    </div>
  );
});

SmartArtOverlay.displayName = 'SmartArtOverlay';
