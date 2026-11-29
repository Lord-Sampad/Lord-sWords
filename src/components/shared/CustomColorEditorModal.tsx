import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Palette, Plus, X } from 'lucide-react';
import { normalizeHex, useDocumentStore } from '../../store/documentStore';

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const n = normalizeHex(hex);
  return {
    r: parseInt(n.slice(1, 3), 16),
    g: parseInt(n.slice(3, 5), 16),
    b: parseInt(n.slice(5, 7), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v || 0)));
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`.toUpperCase();
}

function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (h < 60) [r1, g1, b1] = [c, x, 0];
  else if (h < 120) [r1, g1, b1] = [x, c, 0];
  else if (h < 180) [r1, g1, b1] = [0, c, x];
  else if (h < 240) [r1, g1, b1] = [0, x, c];
  else if (h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export const CustomColorEditorModal: React.FC = () => {
  const {
    customColorModal,
    closeCustomColorEditor,
    customColors,
    addCustomColor,
    removeCustomColor,
  } = useDocumentStore();

  const [hsv, setHsv] = useState<{ h: number; s: number; v: number }>({ h: 215, s: 0.87, v: 0.74 });
  const [hexInput, setHexInput] = useState('#185ABD');
  const svPlaneRef = useRef<HTMLDivElement>(null);
  const draggingSvRef = useRef(false);

  useEffect(() => {
    if (!customColorModal.isOpen) return;
    const initHex = normalizeHex(customColorModal.initialColor || '#185ABD');
    const rgb = hexToRgb(initHex);
    setHsv(rgbToHsv(rgb.r, rgb.g, rgb.b));
    setHexInput(initHex);
  }, [customColorModal.isOpen, customColorModal.initialColor]);

  const currentRgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
  const currentHex = rgbToHex(currentRgb.r, currentRgb.g, currentRgb.b);

  const applyHexToEditor = (rawHex: string) => {
    const clean = rawHex.trim();
    setHexInput(clean.toUpperCase());
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(clean)) {
      const norm = normalizeHex(clean);
      const rgb = hexToRgb(norm);
      setHsv(rgbToHsv(rgb.r, rgb.g, rgb.b));
    }
  };

  const updateRgbChannel = (channel: 'r' | 'g' | 'b', val: number) => {
    const next = { ...currentRgb, [channel]: Math.max(0, Math.min(255, Number.isFinite(val) ? val : 0)) };
    const nextHex = rgbToHex(next.r, next.g, next.b);
    setHsv(rgbToHsv(next.r, next.g, next.b));
    setHexInput(nextHex);
  };

  const updateFromSvPointer = (clientX: number, clientY: number) => {
    const plane = svPlaneRef.current;
    if (!plane) return;
    const rect = plane.getBoundingClientRect();
    const s = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const v = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / Math.max(1, rect.height)));
    setHsv((prev) => {
      const next = { ...prev, s, v };
      const rgb = hsvToRgb(next.h, next.s, next.v);
      setHexInput(rgbToHex(rgb.r, rgb.g, rgb.b));
      return next;
    });
  };

  useEffect(() => {
    if (!customColorModal.isOpen) return;
    const handleMove = (e: PointerEvent) => {
      if (draggingSvRef.current) {
        updateFromSvPointer(e.clientX, e.clientY);
      }
    };
    const handleUp = () => {
      draggingSvRef.current = false;
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [customColorModal.isOpen]);

  if (!customColorModal.isOpen || typeof document === 'undefined') return null;

  const hueHex = (() => {
    const rgb = hsvToRgb(hsv.h, 1, 1);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
  })();

  const handleSaveOnly = () => {
    addCustomColor(currentHex);
  };

  const handleSaveAndApply = () => {
    addCustomColor(currentHex);
    customColorModal.onApply?.(currentHex);
    closeCustomColorEditor();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[200] bg-black/45 backdrop-blur-2xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onMouseDown={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) closeCustomColorEditor();
      }}
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-label={customColorModal.title || 'Custom Color Editor'}
    >
      <div
        className="w-full max-w-sm rounded-xl border border-dialog-border bg-dialog-bg text-dialog-text shadow-2xl overflow-hidden font-sans"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-dialog-border bg-dialog-header-bg">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-brand-primary" />
            <h3 className="text-sm font-semibold text-dialog-header-text">
              {customColorModal.title || 'Custom Color Editor'}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeCustomColorEditor}
            className="p-1 rounded hover:bg-surface-hover text-dialog-text-muted hover:text-dialog-text transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3.5 text-xs">
          {/* 2D Saturation / Value Plane */}
          <div
            ref={svPlaneRef}
            onPointerDown={(e) => {
              e.preventDefault();
              draggingSvRef.current = true;
              updateFromSvPointer(e.clientX, e.clientY);
            }}
            className="relative w-full h-40 rounded-lg border border-dialog-border cursor-crosshair select-none overflow-hidden"
            style={{ backgroundColor: hueHex }}
          >
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to right, #FFFFFF, rgba(255,255,255,0))' }}
            />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to top, #000000, rgba(0,0,0,0))' }}
            />
            <div
              className="absolute w-3.5 h-3.5 -ml-[7px] -mt-[7px] rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.45)] pointer-events-none"
              style={{
                left: `${hsv.s * 100}%`,
                top: `${(1 - hsv.v) * 100}%`,
              }}
            />
          </div>

          {/* Hue Slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10.5px] text-dialog-text-muted">
              <span>Hue</span>
              <span className="font-mono">{hsv.h}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={359}
              value={hsv.h}
              onChange={(e) => {
                const nextH = Number(e.target.value);
                setHsv((prev) => {
                  const next = { ...prev, h: nextH };
                  const rgb = hsvToRgb(next.h, next.s, next.v);
                  setHexInput(rgbToHex(rgb.r, rgb.g, rgb.b));
                  return next;
                });
              }}
              className="w-full h-3 rounded-full appearance-none cursor-pointer border border-dialog-border"
              style={{
                background:
                  'linear-gradient(to right, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)',
              }}
              aria-label="Hue"
            />
          </div>

          {/* Preview + Hex + RGB */}
          <div className="grid grid-cols-12 gap-2 items-end">
            <div className="col-span-3 flex flex-col gap-1">
              <span className="text-[10px] font-medium text-dialog-text-muted">Preview</span>
              <div className="h-8 rounded border border-dialog-border overflow-hidden flex shadow-2xs">
                <div
                  className="w-1/2 h-full"
                  style={{ backgroundColor: normalizeHex(customColorModal.initialColor) }}
                  title={`Previous: ${normalizeHex(customColorModal.initialColor)}`}
                />
                <div
                  className="w-1/2 h-full"
                  style={{ backgroundColor: currentHex }}
                  title={`New: ${currentHex}`}
                />
              </div>
            </div>

            <div className="col-span-4 flex flex-col gap-1">
              <label className="text-[10px] font-medium text-dialog-text-muted">Hex</label>
              <input
                type="text"
                value={hexInput}
                onChange={(e) => applyHexToEditor(e.target.value)}
                maxLength={7}
                className="w-full h-8 px-2 rounded border border-input-border bg-input-bg text-input-text font-mono text-xs uppercase focus:border-brand-primary focus:outline-none"
              />
            </div>

            {(['r', 'g', 'b'] as const).map((ch) => (
              <div key={ch} className="col-span-5 sm:col-span-5 hidden" />
            ))}
            <div className="col-span-5 grid grid-cols-3 gap-1">
              {(['r', 'g', 'b'] as const).map((ch) => (
                <div key={ch} className="flex flex-col gap-1">
                  <label className="text-[10px] font-medium text-dialog-text-muted uppercase text-center">
                    {ch}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={255}
                    value={currentRgb[ch]}
                    onChange={(e) => updateRgbChannel(ch, parseInt(e.target.value, 10))}
                    className="w-full h-8 px-1 rounded border border-input-border bg-input-bg text-input-text font-mono text-[11px] text-center focus:border-brand-primary focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Saved Custom Colors Tray */}
          <div className="pt-2 border-t border-dialog-border space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold text-dialog-text-muted uppercase tracking-wider">
                Saved Custom Colors ({customColors.length})
              </span>
              <button
                type="button"
                onClick={handleSaveOnly}
                className="inline-flex items-center gap-1 text-[10.5px] font-medium text-brand-primary hover:underline cursor-pointer"
                title="Save current color without closing"
              >
                <Plus className="w-3 h-3" />
                <span>Add to List</span>
              </button>
            </div>
            {customColors.length === 0 ? (
              <p className="text-[11px] text-dialog-text-muted italic">
                No saved custom colors yet. Save a color to see it across every picker.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto py-0.5">
                {customColors.map((hex) => (
                  <div key={hex} className="relative group">
                    <button
                      type="button"
                      onClick={() => applyHexToEditor(hex)}
                      className={`w-6 h-6 rounded border transition cursor-pointer ${
                        hex === currentHex
                          ? 'border-brand-primary ring-2 ring-brand-primary/40 scale-105'
                          : 'border-dialog-border hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCustomColor(hex);
                      }}
                      className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-surface-primary border border-dialog-border text-dialog-text-muted hover:text-rose-600 hidden group-hover:flex items-center justify-center shadow-2xs cursor-pointer"
                      title={`Remove ${hex}`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-4 py-2.5 border-t border-dialog-footer-border bg-dialog-footer-bg">
          <button
            type="button"
            onClick={closeCustomColorEditor}
            className="px-3 py-1.5 rounded text-xs font-medium border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveAndApply}
            className="px-3.5 py-1.5 rounded text-xs font-semibold bg-brand-primary hover:bg-brand-primary-hover text-brand-primary-text transition shadow-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save & Apply</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
