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
    styleId?: string;
    borderColor?: string;
    borderWidth?: number;
    borderStyle?: string;
    effectId?: string;
    brightness?: number;
    contrast?: number;
    colorPreset?: string;
    artisticEffect?: string;
    crop?: any;
    flipH?: boolean;
    flipV?: boolean;
    opacity?: number;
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
  // Filters (brightness, contrast, saturation, grayscale, sepia, artistic effects)
  const filters: string[] = [];
  if (overlay.brightness !== undefined && overlay.brightness !== 0) {
    filters.push(`brightness(${Math.round(100 + overlay.brightness)}%)`);
  }
  if (overlay.contrast !== undefined && overlay.contrast !== 0) {
    filters.push(`contrast(${Math.round(100 + overlay.contrast)}%)`);
  }
  if (overlay.colorPreset === 'grayscale') filters.push('grayscale(100%)');
  else if (overlay.colorPreset === 'sepia') filters.push('sepia(100%)');
  else if (overlay.colorPreset === 'invert') filters.push('invert(100%)');
  else if (overlay.colorPreset === 'warm') filters.push('sepia(30%) saturate(140%)');
  else if (overlay.colorPreset === 'cool') filters.push('hue-rotate(180deg) saturate(90%)');
  else if (overlay.colorPreset === 'saturated') filters.push('saturate(200%)');
  else if (overlay.colorPreset === 'desaturated') filters.push('saturate(40%)');

  if (overlay.artisticEffect === 'blur') filters.push('blur(4px)');
  else if (overlay.artisticEffect === 'sharpen') filters.push('contrast(175%) saturate(125%) brightness(105%)');
  else if (overlay.artisticEffect === 'pencil') filters.push('grayscale(100%) contrast(300%) brightness(125%)');
  else if (overlay.artisticEffect === 'vintage') filters.push('sepia(85%) contrast(125%) brightness(90%) hue-rotate(-15deg)');
  else if (overlay.artisticEffect === 'xray') filters.push('invert(100%) grayscale(100%) contrast(160%)');
  else if (overlay.artisticEffect === 'watercolor') filters.push('contrast(140%) saturate(190%) blur(1px)');
  else if (overlay.artisticEffect === 'glow_diffuse') filters.push('brightness(130%) contrast(90%) blur(1px)');
  else if (overlay.artisticEffect === 'cement') filters.push('grayscale(100%) contrast(200%) brightness(85%)');
  else if (overlay.artisticEffect === 'photocopier') filters.push('grayscale(100%) contrast(600%) brightness(95%)');

  const filterStr = filters.join(' ') || undefined;

  // Effects / Shadows
  let boxShadow: string | undefined;
  if (overlay.effectId === 'shadow_soft') {
    boxShadow = '2px 8px 16px rgba(0, 0, 0, 0.28)';
  } else if (overlay.effectId === 'shadow_hard') {
    boxShadow = '5px 6px 4px rgba(0, 0, 0, 0.6)';
  } else if (overlay.effectId === 'glow_blue') {
    boxShadow = '0 0 20px #2563EB';
  } else if (overlay.effectId === 'glow_amber') {
    boxShadow = '0 0 20px #F59E0B';
  } else if (overlay.effectId === 'glow_emerald') {
    boxShadow = '0 0 20px #10B981';
  } else if (overlay.effectId === 'shadow' || overlay.styleId === 'drop_shadow_rect' || overlay.styleId === 'matte_frame') {
    boxShadow = overlay.styleId === 'drop_shadow_rect' ? '0 6px 14px rgba(0, 0, 0, 0.35)' : '0 3px 8px rgba(0, 0, 0, 0.35)';
  } else if (overlay.effectId === 'glow' || overlay.styleId === 'glow_accent') {
    boxShadow = '0 0 14px #185ABD';
  }

  // Shape clipping & crop
  const isOval = overlay.styleId === 'beveled_oval' || overlay.styleId === 'circle_photo' || overlay.effectId === 'rounded_full' || overlay.crop?.type === 'shape_circle';
  const isRounded = overlay.styleId === 'soft_edge_rect' || overlay.styleId === 'rounded_diagonal' || overlay.effectId === 'rounded_lg' || overlay.crop?.type === 'shape_rounded';
  const isDiamond = overlay.crop?.type === 'shape_diamond';
  const isHexagon = overlay.crop?.type === 'shape_hexagon';

  let borderRadius: string | undefined;
  if (isOval) borderRadius = '9999px';
  else if (isRounded) borderRadius = '16px';

  let clipPath: string | undefined;
  if (isDiamond) {
    clipPath = 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';
  } else if (isHexagon) {
    clipPath = 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)';
  } else if (overlay.crop?.type === 'inset' && overlay.crop.value) {
    const { top = 0, bottom = 0, left = 0, right = 0 } = overlay.crop.value;
    clipPath = `inset(${top}% ${right}% ${bottom}% ${left}%)`;
  }

  // Borders
  const bWidth = overlay.borderWidth ?? (overlay.styleId?.includes('frame') ? 4 : overlay.styleId === 'simple_white' ? 2 : 0);
  const bColor = overlay.borderColor || (overlay.styleId === 'simple_white' ? '#FFFFFF' : overlay.styleId === 'matte_frame' ? '#E2E8F0' : overlay.styleId === 'compound_black' ? '#0F172A' : '#185ABD');
  const bStyle = overlay.borderStyle || 'solid';

  // Rotation & Flipping
  const currentRotation = rotationAngle ?? overlay.rotation ?? 0;
  const transforms: string[] = [];
  if (currentRotation) transforms.push(`rotate(${currentRotation}deg)`);
  if (overlay.flipH) transforms.push('scaleX(-1)');
  if (overlay.flipV) transforms.push('scaleY(-1)');
  const transformStr = transforms.length > 0 ? transforms.join(' ') : undefined;

  return (
    <div
      className="absolute pointer-events-none z-30 transition-none"
      style={{
        top: `${overlay.top}px`,
        left: `${overlay.left}px`,
        width: `${overlay.width}px`,
        height: `${overlay.height}px`,
        transform: transformStr,
        transformOrigin: 'center center',
      }}
    >
      {/* Live Image Container - scales dynamically during resize/drag at 60 FPS */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none select-none"
        style={{
          borderRadius,
          clipPath,
          boxShadow,
          border: bWidth > 0 ? `${bWidth}px ${bStyle} ${bColor}` : undefined,
          opacity: overlay.opacity ?? 1,
        }}
      >
        {overlay.src && (
          <img
            src={overlay.src}
            alt=""
            draggable={false}
            className="w-full h-full pointer-events-none select-none block"
            style={{
              filter: filterStr,
              objectFit: overlay.crop?.type?.startsWith('ratio_') ? 'cover' : 'fill',
            }}
          />
        )}
      </div>

      {/* Reflection preview below image */}
      {(overlay.effectId === 'reflection' || overlay.styleId === 'reflected_rounded') && overlay.src && (
        <div
          className="absolute left-0 pointer-events-none overflow-hidden select-none"
          style={{
            top: '100%',
            width: '100%',
            height: `${Math.min(overlay.height * 0.45, 55)}px`,
            opacity: 0.35,
            transform: 'scaleY(-1)',
            filter: filterStr,
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8), rgba(0,0,0,0))',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8), rgba(0,0,0,0))',
          }}
        >
          <img
            src={overlay.src}
            alt=""
            draggable={false}
            className="w-full h-full object-fill pointer-events-none select-none block"
          />
        </div>
      )}

      {/* Selection outline border */}
      <div className="absolute inset-0 border-2 border-[#185ABD] pointer-events-none z-40 no-print" />

      {/* Draggable surface for freely moving the image anywhere */}
      {onDragStart && (
        <div
          onMouseDown={onDragStart}
          className="absolute inset-0 cursor-move pointer-events-auto z-40 no-print"
          title="Click and drag to move image freely"
        />
      )}

      {/* Floating Quick Action Toolbar */}
      <div
        className={`docx-image-overlay-toolbar absolute flex items-center gap-1.5 bg-white dark:bg-[#252526] text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-md shadow-lg pointer-events-auto select-none text-[11px] border border-slate-200/90 dark:border-slate-700 whitespace-nowrap z-50 transition-opacity duration-150 no-print ${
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
        <div className="pointer-events-auto no-print">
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
          className="docx-image-handle absolute w-2.5 h-2.5 bg-white border-2 border-[#185ABD] rounded-xs shadow-md hover:bg-[#185ABD] hover:scale-125 transition-transform pointer-events-auto z-50 no-print"
        />
      ))}
    </div>
  );
});

ImageOverlay.displayName = 'ImageOverlay';
