import React from 'react';
import { X, Check } from 'lucide-react';

interface BorderOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  topDistancePt: number;
  setTopDistancePt: (val: number) => void;
  bottomDistancePt: number;
  setBottomDistancePt: (val: number) => void;
  leftDistancePt: number;
  setLeftDistancePt: (val: number) => void;
  rightDistancePt: number;
  setRightDistancePt: (val: number) => void;
  measureFrom: 'edge' | 'text';
  setMeasureFrom: (val: 'edge' | 'text') => void;
  surroundHeader: boolean;
  setSurroundHeader: (val: boolean) => void;
  surroundFooter: boolean;
  setSurroundFooter: (val: boolean) => void;
}

export const BorderOptionsModal: React.FC<BorderOptionsModalProps> = ({
  isOpen,
  onClose,
  topDistancePt,
  setTopDistancePt,
  bottomDistancePt,
  setBottomDistancePt,
  leftDistancePt,
  setLeftDistancePt,
  rightDistancePt,
  setRightDistancePt,
  measureFrom,
  setMeasureFrom,
  surroundHeader,
  setSurroundHeader,
  surroundFooter,
  setSurroundFooter,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 backdrop-blur-[1px] p-4">
      <div className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-[420px] overflow-hidden text-xs animate-in zoom-in-95 duration-100">
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 flex items-center justify-between border-b border-dialog-border select-none">
          <span className="font-semibold text-xs tracking-wide">Borders and Shading Options</span>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col gap-3.5">
          <div>
            <span className="font-bold text-dialog-text block mb-1.5">Margin Distances (pt):</span>
            <div className="grid grid-cols-2 gap-3 bg-dialog-panel-bg p-2.5 rounded border border-dialog-panel-border">
              <div className="flex items-center justify-between">
                <span className="text-dialog-text-muted">Top:</span>
                <input
                  type="number"
                  value={topDistancePt}
                  onChange={(e) => setTopDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                  className="w-16 px-1.5 py-1 border border-input-border rounded text-right bg-input-bg text-input-text shadow-2xs"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-dialog-text-muted">Bottom:</span>
                <input
                  type="number"
                  value={bottomDistancePt}
                  onChange={(e) => setBottomDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                  className="w-16 px-1.5 py-1 border border-input-border rounded text-right bg-input-bg text-input-text shadow-2xs"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-dialog-text-muted">Left:</span>
                <input
                  type="number"
                  value={leftDistancePt}
                  onChange={(e) => setLeftDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                  className="w-16 px-1.5 py-1 border border-input-border rounded text-right bg-input-bg text-input-text shadow-2xs"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-dialog-text-muted">Right:</span>
                <input
                  type="number"
                  value={rightDistancePt}
                  onChange={(e) => setRightDistancePt(Math.max(1, parseInt(e.target.value) || 18))}
                  className="w-16 px-1.5 py-1 border border-input-border rounded text-right bg-input-bg text-input-text shadow-2xs"
                />
              </div>
            </div>
          </div>

          <div>
            <span className="font-bold text-dialog-text block mb-1.5">Measure from:</span>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'edge', label: 'Edge of page' },
                { id: 'text', label: 'Text margins' },
              ].map((opt) => {
                const isSelected = measureFrom === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMeasureFrom(opt.id as any)}
                    className={`p-2 rounded-lg border text-center transition cursor-pointer flex items-center justify-between text-xs ${
                      isSelected
                        ? 'border-brand-primary bg-brand-primary/10 text-brand-primary font-semibold ring-1 ring-brand-primary/20 shadow-xs'
                        : 'border-dialog-panel-border bg-dialog-panel-bg hover:bg-surface-hover text-dialog-text'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-brand-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-dialog-panel-bg p-2.5 rounded border border-dialog-panel-border flex flex-col gap-2">
            <label className="flex items-center gap-2 cursor-pointer text-dialog-text">
              <input
                type="checkbox"
                checked={surroundHeader}
                onChange={(e) => setSurroundHeader(e.target.checked)}
                className="rounded accent-brand-primary text-brand-primary cursor-pointer"
              />
              <span>Surround header</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-dialog-text">
              <input
                type="checkbox"
                checked={surroundFooter}
                onChange={(e) => setSurroundFooter(e.target.checked)}
                className="rounded accent-brand-primary text-brand-primary cursor-pointer"
              />
              <span>Surround footer</span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-dialog-footer-bg px-4 py-2.5 border-t border-dialog-footer-border flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-brand-primary hover:bg-brand-hover text-white font-medium rounded text-xs transition cursor-pointer shadow-xs"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
