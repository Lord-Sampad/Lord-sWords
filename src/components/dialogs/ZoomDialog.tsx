import React, { useState, useEffect } from 'react';
import { X, Monitor } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const ZoomDialog: React.FC = () => {
  const { isZoomDialogOpen, setZoomDialogOpen, metadata, setZoom, setFitMode } = useDocumentStore();

  const [selectedOption, setSelectedOption] = useState<string>('custom');
  const [percentValue, setPercentValue] = useState<number>(metadata.zoom || 100);

  useEffect(() => {
    if (isZoomDialogOpen) {
      setPercentValue(metadata.zoom || 100);
      if (metadata.zoom === 200) setSelectedOption('200');
      else if (metadata.zoom === 100) setSelectedOption('100');
      else if (metadata.zoom === 75) setSelectedOption('75');
      else setSelectedOption('custom');
    }
  }, [isZoomDialogOpen, metadata.zoom]);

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
      <div className="bg-[#F3F3F3] dark:bg-[#202020] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-slate-700 w-[420px] max-w-[95vw] overflow-hidden flex flex-col font-sans text-xs">
        {/* Title bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-white dark:bg-[#2B2B2B] border-b border-slate-200 dark:border-slate-700">
          <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">Zoom</span>
          <button
            onClick={() => setZoomDialogOpen(false)}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Zoom to radio group */}
            <fieldset className="border border-slate-300 dark:border-slate-700 rounded p-3 bg-white dark:bg-[#2A2A2A]">
              <legend className="px-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">Zoom to</legend>
              <div className="space-y-1.5 mt-1">
                <label className="flex items-center gap-2 cursor-pointer hover:text-[#185ABD]">
                  <input
                    type="radio"
                    name="zoom_preset"
                    checked={selectedOption === '200'}
                    onChange={() => handleSelectPreset('200', 200)}
                    className="accent-[#185ABD]"
                  />
                  <span>200%</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-[#185ABD]">
                  <input
                    type="radio"
                    name="zoom_preset"
                    checked={selectedOption === '100'}
                    onChange={() => handleSelectPreset('100', 100)}
                    className="accent-[#185ABD]"
                  />
                  <span>100%</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-[#185ABD]">
                  <input
                    type="radio"
                    name="zoom_preset"
                    checked={selectedOption === '75'}
                    onChange={() => handleSelectPreset('75', 75)}
                    className="accent-[#185ABD]"
                  />
                  <span>75%</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-[#185ABD]">
                  <input
                    type="radio"
                    name="zoom_preset"
                    checked={selectedOption === 'page_width'}
                    onChange={() => handleSelectPreset('page_width')}
                    className="accent-[#185ABD]"
                  />
                  <span>Page width</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-[#185ABD]">
                  <input
                    type="radio"
                    name="zoom_preset"
                    checked={selectedOption === 'text_width'}
                    onChange={() => handleSelectPreset('text_width')}
                    className="accent-[#185ABD]"
                  />
                  <span>Text width</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-[#185ABD]">
                  <input
                    type="radio"
                    name="zoom_preset"
                    checked={selectedOption === 'whole_page'}
                    onChange={() => handleSelectPreset('whole_page')}
                    className="accent-[#185ABD]"
                  />
                  <span>Whole page</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer hover:text-[#185ABD]">
                  <input
                    type="radio"
                    name="zoom_preset"
                    checked={selectedOption === 'many_pages'}
                    onChange={() => handleSelectPreset('many_pages')}
                    className="accent-[#185ABD]"
                  />
                  <span>Many pages</span>
                </label>
              </div>
            </fieldset>

            {/* Preview Box & Percent input */}
            <div className="flex flex-col justify-between">
              <fieldset className="border border-slate-300 dark:border-slate-700 rounded p-3 bg-white dark:bg-[#2A2A2A] flex-1 flex flex-col">
                <legend className="px-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">Preview</legend>
                <div className="flex-1 flex flex-col items-center justify-center bg-slate-100 dark:bg-[#1E1E1E] rounded border border-slate-200 dark:border-slate-800 p-2 min-h-[110px]">
                  <div
                    className="bg-white dark:bg-slate-200 text-slate-800 shadow-md border border-slate-300 flex flex-col items-center justify-center p-1 transition-all duration-150"
                    style={{
                      width: `${Math.max(24, Math.min(100, Math.round(50 * (percentValue / 100))))}px`,
                      height: `${Math.max(34, Math.min(130, Math.round(70 * (percentValue / 100))))}px`,
                    }}
                  >
                    <span className="text-[7px] text-slate-400 font-serif leading-none select-none">12 pt</span>
                    <span className="text-[8px] font-bold text-slate-700 leading-none select-none mt-0.5">AaBb</span>
                    <div className="w-full h-[1px] bg-slate-300 my-0.5" />
                    <div className="w-3/4 h-[1px] bg-slate-200 mb-0.5" />
                    <div className="w-1/2 h-[1px] bg-slate-200" />
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
                    <Monitor className="w-3 h-3" />
                    <span>{percentValue}%</span>
                  </div>
                </div>
              </fieldset>

              {/* Percent input spinner */}
              <div className="mt-2.5 flex items-center justify-between bg-white dark:bg-[#2A2A2A] border border-slate-300 dark:border-slate-700 rounded p-2">
                <label htmlFor="zoom-percent-input" className="font-semibold text-slate-700 dark:text-slate-300">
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
                    className="w-16 px-1.5 py-0.5 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-[#1E1E1E] text-right font-medium"
                  />
                  <span className="text-slate-500 font-semibold">%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action footer */}
        <div className="flex items-center justify-end gap-2 px-4 py-3 bg-[#EAEAEA] dark:bg-[#252525] border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={handleApply}
            className="px-4 py-1.5 bg-[#185ABD] hover:bg-[#114999] text-white font-semibold rounded shadow-xs cursor-pointer transition min-w-[72px]"
          >
            OK
          </button>
          <button
            onClick={() => setZoomDialogOpen(false)}
            className="px-4 py-1.5 bg-white dark:bg-[#333333] hover:bg-slate-100 dark:hover:bg-slate-600 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-medium rounded shadow-2xs cursor-pointer transition min-w-[72px]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
