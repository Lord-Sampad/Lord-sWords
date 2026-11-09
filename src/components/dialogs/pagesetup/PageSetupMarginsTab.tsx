import React from 'react';
import { Check } from 'lucide-react';
import { PageOrientation } from '../../../types/document';

interface PageSetupMarginsTabProps {
  top: number;
  setTop: (val: number) => void;
  bottom: number;
  setBottom: (val: number) => void;
  left: number;
  setLeft: (val: number) => void;
  right: number;
  setRight: (val: number) => void;
  orientationVal: PageOrientation;
  setOrientationVal: (val: PageOrientation) => void;
}

export const PageSetupMarginsTab: React.FC<PageSetupMarginsTabProps> = ({
  top,
  setTop,
  bottom,
  setBottom,
  left,
  setLeft,
  right,
  setRight,
  orientationVal,
  setOrientationVal,
}) => {
  const marginPresets = [
    { id: 'normal', label: 'Normal', desc: '1" all around', top: 1, bottom: 1, left: 1, right: 1 },
    { id: 'narrow', label: 'Narrow', desc: '0.5" all around', top: 0.5, bottom: 0.5, left: 0.5, right: 0.5 },
    { id: 'moderate', label: 'Moderate', desc: '1" top/bot, 0.75" sides', top: 1, bottom: 1, left: 0.75, right: 0.75 },
    { id: 'wide', label: 'Wide', desc: '1" top/bot, 2" sides', top: 1, bottom: 1, left: 2, right: 2 },
  ];

  const applyPreset = (p: typeof marginPresets[0]) => {
    setTop(p.top);
    setBottom(p.bottom);
    setLeft(p.left);
    setRight(p.right);
  };

  return (
    <div className="space-y-4">
      {/* Margin Presets */}
      <div className="border border-dialog-border rounded p-3 relative">
        <span className="absolute -top-2.5 left-2 bg-dialog-bg px-1 text-[11px] font-semibold text-dialog-text">
          Margin Presets
        </span>
        <div className="grid grid-cols-4 gap-2 pt-1">
          {marginPresets.map((p) => {
            const isSelected =
              Math.abs(top - p.top) < 0.05 &&
              Math.abs(bottom - p.bottom) < 0.05 &&
              Math.abs(left - p.left) < 0.05 &&
              Math.abs(right - p.right) < 0.05;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`relative flex flex-col items-center justify-center p-2 rounded border text-center transition cursor-pointer ${
                  isSelected
                    ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-2 ring-brand-primary/20 shadow-2xs'
                    : 'border-dialog-border bg-dialog-bg hover:bg-surface-hover text-dialog-text'
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5 text-brand-primary absolute top-1 right-1" />}
                <span className="text-xs font-semibold">{p.label}</span>
                <span className="text-[10px] text-dialog-text-muted mt-0.5">{p.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border border-dialog-border rounded p-3 relative">
        <span className="absolute -top-2.5 left-2 bg-dialog-bg px-1 text-[11px] font-semibold text-dialog-text">
          Margins (Custom)
        </span>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label className="text-dialog-text-muted">Top:</label>
            <div className="flex items-center border border-input-border rounded px-1.5 py-0.5 bg-input-bg text-input-text w-24">
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="5"
                value={top}
                onChange={(e) => setTop(parseFloat(e.target.value) || 0)}
                className="w-full text-right outline-none text-xs bg-transparent"
              />
              <span className="text-dialog-text-muted ml-1">"</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-dialog-text-muted">Bottom:</label>
            <div className="flex items-center border border-input-border rounded px-1.5 py-0.5 bg-input-bg text-input-text w-24">
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="5"
                value={bottom}
                onChange={(e) => setBottom(parseFloat(e.target.value) || 0)}
                className="w-full text-right outline-none text-xs bg-transparent"
              />
              <span className="text-dialog-text-muted ml-1">"</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-dialog-text-muted">Left:</label>
            <div className="flex items-center border border-input-border rounded px-1.5 py-0.5 bg-input-bg text-input-text w-24">
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="5"
                value={left}
                onChange={(e) => setLeft(parseFloat(e.target.value) || 0)}
                className="w-full text-right outline-none text-xs bg-transparent"
              />
              <span className="text-dialog-text-muted ml-1">"</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="text-dialog-text-muted">Right:</label>
            <div className="flex items-center border border-input-border rounded px-1.5 py-0.5 bg-input-bg text-input-text w-24">
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="5"
                value={right}
                onChange={(e) => setRight(parseFloat(e.target.value) || 0)}
                className="w-full text-right outline-none text-xs bg-transparent"
              />
              <span className="text-dialog-text-muted ml-1">"</span>
            </div>
          </div>
        </div>
      </div>

      {/* Orientation Group */}
      <div className="border border-dialog-border rounded p-3 relative">
        <span className="absolute -top-2.5 left-2 bg-dialog-bg px-1 text-[11px] font-semibold text-dialog-text">
          Orientation
        </span>
        <div className="flex items-center gap-4 pt-1">
          <button
            type="button"
            onClick={() => setOrientationVal('portrait')}
            className={`relative flex flex-col items-center gap-1.5 p-2.5 rounded border transition cursor-pointer flex-1 ${
              orientationVal === 'portrait'
                ? 'border-brand-primary bg-brand-primary/10 text-brand-primary ring-2 ring-brand-primary/20 font-semibold shadow-2xs'
                : 'border-dialog-border hover:bg-surface-hover text-dialog-text'
            }`}
          >
            {orientationVal === 'portrait' && (
              <Check className="w-3.5 h-3.5 text-brand-primary absolute top-1.5 right-1.5" />
            )}
            <div className="w-8 h-11 border-2 border-dialog-border rounded-xs bg-surface-primary shadow-xs flex flex-col p-1 gap-0.5">
              <div className="w-full h-1 bg-surface-border rounded-full" />
              <div className="w-3/4 h-1 bg-surface-border rounded-full" />
              <div className="w-full h-1 bg-surface-border rounded-full" />
            </div>
            <span className="text-xs font-medium">Portrait</span>
          </button>

          <button
            type="button"
            onClick={() => setOrientationVal('landscape')}
            className={`relative flex flex-col items-center gap-1.5 p-2.5 rounded border transition cursor-pointer flex-1 ${
              orientationVal === 'landscape'
                ? 'border-brand-primary bg-brand-primary/10 text-brand-primary ring-2 ring-brand-primary/20 font-semibold shadow-2xs'
                : 'border-dialog-border hover:bg-surface-hover text-dialog-text'
            }`}
          >
            {orientationVal === 'landscape' && (
              <Check className="w-3.5 h-3.5 text-brand-primary absolute top-1.5 right-1.5" />
            )}
            <div className="w-11 h-8 border-2 border-dialog-border rounded-xs bg-surface-primary shadow-xs flex flex-col p-1 gap-0.5">
              <div className="w-full h-1 bg-surface-border rounded-full" />
              <div className="w-3/4 h-1 bg-surface-border rounded-full" />
            </div>
            <span className="text-xs font-medium">Landscape</span>
          </button>
        </div>
      </div>
    </div>
  );
};
