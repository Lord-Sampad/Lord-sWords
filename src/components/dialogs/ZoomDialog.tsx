import React, { useState, useEffect } from 'react';
import { X, Monitor, Check, ZoomIn } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const ZoomDialog: React.FC = () => {
  const { isZoomDialogOpen, setZoomDialogOpen, metadata, fitMode, setZoom, setFitMode } = useDocumentStore();

  const [selectedOption, setSelectedOption] = useState<string>('custom');
  const [percentValue, setPercentValue] = useState<number>(metadata.zoom || 100);

  useEffect(() => {
    if (isZoomDialogOpen) {
      setPercentValue(metadata.zoom || 100);
      if (fitMode === 'page-width') setSelectedOption('page_width');
      else if (fitMode === 'one-page') setSelectedOption('whole_page');
      else if (fitMode === 'multiple-pages') setSelectedOption('many_pages');
      else if (metadata.zoom === 200) setSelectedOption('200');
      else if (metadata.zoom === 100) setSelectedOption('100');
      else if (metadata.zoom === 75) setSelectedOption('75');
      else setSelectedOption('custom');
    }
  }, [isZoomDialogOpen, metadata.zoom, fitMode]);

  if (!isZoomDialogOpen) return null;

  const handleSelectPreset = (preset: string, val?: number) => {
    setSelectedOption(preset);
    if (val !== undefined) {
      setPercentValue(val);
    } else if (preset === 'page_width') {
      const container = document.getElementById('docx-canvas-scroll-container');
      const w = container ? container.clientWidth - 80 : 816;
      const targetZoom = Math.max(10, Math.min(500, Math.round((w / 816) * 100)));
      setPercentValue(targetZoom);
    } else if (preset === 'text_width') {
      const container = document.getElementById('docx-canvas-scroll-container');
      const w = container ? container.clientWidth - 80 : 624;
      const targetZoom = Math.max(10, Math.min(500, Math.round((w / 624) * 100)));
      setPercentValue(targetZoom);
    } else if (preset === 'whole_page') {
      const container = document.getElementById('docx-canvas-scroll-container');
      const h = container ? container.clientHeight - 80 : 1056;
      const targetZoom = Math.max(10, Math.min(500, Math.round((h / 1056) * 100)));
      setPercentValue(targetZoom);
    } else if (preset === 'many_pages') {
      const container = document.getElementById('docx-canvas-scroll-container');
      const w = container ? container.clientWidth - 100 : 816 * 2;
      const targetZoom = Math.max(10, Math.min(500, Math.round((w / (816 * 2)) * 100)));
      setPercentValue(targetZoom);
    }
  };

  const handleApply = () => {
    setZoom(percentValue);
    if (selectedOption === 'whole_page') {
      setFitMode('one-page');
    } else if (selectedOption === 'page_width') {
      setFitMode('page-width');
    } else if (selectedOption === 'many_pages') {
      setFitMode('multiple-pages');
    } else {
      setFitMode('custom');
    }
    setZoomDialogOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-[420px] max-w-[95vw] overflow-hidden flex flex-col font-sans text-xs">
        {/* Title bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <ZoomIn className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide text-dialog-header-text">Zoom</span>
          </div>
          <button
            onClick={() => setZoomDialogOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Zoom to radio group */}
            <fieldset className="border border-dialog-panel-border rounded p-2.5 bg-dialog-panel-bg">
              <legend className="px-1 text-[11px] font-semibold text-dialog-text-muted">Zoom to</legend>
              <div className="space-y-1 mt-1">
                {[
                  { id: '200', label: '200%', val: 200 },
                  { id: '100', label: '100%', val: 100 },
                  { id: '75', label: '75%', val: 75 },
                  { id: 'page_width', label: 'Page width' },
                  { id: 'text_width', label: 'Text width' },
                  { id: 'whole_page', label: 'Whole page' },
                  { id: 'many_pages', label: 'Many pages' },
                ].map((p) => {
                  const isSelected = selectedOption === p.id;
                  return (
                    <label
                      key={p.id}
                      onClick={() => handleSelectPreset(p.id, p.val)}
                      className={`flex items-center justify-between px-2 py-1.5 rounded-md border text-xs transition cursor-pointer ${
                        isSelected
                          ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold ring-1 ring-brand-primary/20'
                          : 'border-transparent hover:bg-surface-hover text-dialog-text'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="zoom_preset"
                          checked={isSelected}
                          onChange={() => handleSelectPreset(p.id, p.val)}
                          className="accent-brand-primary"
                        />
                        <span>{p.label}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-brand-primary" />}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Preview Box & Percent input */}
            <div className="flex flex-col justify-between">
              <fieldset className="border border-dialog-panel-border rounded p-3 bg-dialog-panel-bg flex-1 flex flex-col">
                <legend className="px-1 text-[11px] font-semibold text-dialog-text-muted">Preview</legend>
                <div className="flex-1 flex flex-col items-center justify-center bg-canvas-bg rounded border border-dialog-panel-border p-2 min-h-[110px]">
                  <div
                    className="bg-canvas-paper text-surface-text shadow-md border border-dialog-border flex flex-col items-center justify-center p-1 transition-all duration-150"
                    style={{
                      width: `${Math.max(24, Math.min(100, Math.round(50 * (percentValue / 100))))}px`,
                      height: `${Math.max(34, Math.min(130, Math.round(70 * (percentValue / 100))))}px`,
                    }}
                  >
                    <span className="text-[7px] text-surface-text-muted font-serif leading-none select-none">12 pt</span>
                    <span className="text-[8px] font-bold text-surface-text leading-none select-none mt-0.5">AaBb</span>
                    <div className="w-full h-[1px] bg-surface-border my-0.5" />
                    <div className="w-3/4 h-[1px] bg-surface-border mb-0.5" />
                    <div className="w-1/2 h-[1px] bg-surface-border" />
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-surface-text-muted">
                    <Monitor className="w-3 h-3" />
                    <span>{percentValue}%</span>
                  </div>
                </div>
              </fieldset>

              {/* Percent input spinner */}
              <div className="mt-2.5 flex items-center justify-between bg-dialog-panel-bg border border-dialog-panel-border rounded p-2">
                <label htmlFor="zoom-percent-input" className="font-semibold text-dialog-text">
                  Percent:
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="zoom-percent-input"
                    type="number"
                    min="10"
                    max="500"
                    step="5"
                    value={percentValue}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val)) {
                        setPercentValue(Math.max(10, Math.min(500, val)));
                        setSelectedOption('custom');
                      }
                    }}
                    className="w-16 px-1.5 py-0.5 border border-input-border rounded bg-input-bg text-input-text text-right font-medium"
                  />
                  <span className="text-dialog-text-muted font-semibold">%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action footer */}
        <div className="flex items-center justify-end gap-2 px-4 py-3 bg-dialog-footer-bg border-t border-dialog-footer-border">
          <button
            onClick={handleApply}
            className="px-4 py-1.5 bg-brand-primary hover:bg-brand-hover text-white font-semibold rounded shadow-xs cursor-pointer transition min-w-[72px]"
          >
            OK
          </button>
          <button
            onClick={() => setZoomDialogOpen(false)}
            className="px-4 py-1.5 bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover border border-dialog-btn-secondary-border text-dialog-btn-secondary-text font-medium rounded shadow-2xs cursor-pointer transition min-w-[72px]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
