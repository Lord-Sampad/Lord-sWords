import React, { useState, useEffect } from 'react';
import { X, Columns as ColumnsIcon, Check } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const ColumnsDialog: React.FC = () => {
  const {
    isColumnsDialogOpen,
    setColumnsDialogOpen,
    metadata,
    setColumns,
  } = useDocumentStore();

  const [colCount, setColCount] = useState<number>(metadata.columns || 1);
  const [lineBetween, setLineBetween] = useState<boolean>(metadata.columnLineBetween !== false);
  const [gapInches, setGapInches] = useState<number>(0.5);
  const [equalWidth, setEqualWidth] = useState<boolean>(true);
  const [selectedPreset, setSelectedPreset] = useState<'one' | 'two' | 'three' | 'left' | 'right'>(
    metadata.columnPreset || (metadata.columns === 2 ? 'two' : metadata.columns === 3 ? 'three' : 'one')
  );

  useEffect(() => {
    if (isColumnsDialogOpen) {
      const cnt = metadata.columns || 1;
      setColCount(cnt);
      setLineBetween(metadata.columnLineBetween !== false);
      const gapVal = parseFloat(metadata.columnGap?.replace('in', '') || '0.5');
      setGapInches(isNaN(gapVal) ? 0.5 : gapVal);
      setSelectedPreset(
        metadata.columnPreset || (cnt === 2 ? 'two' : cnt === 3 ? 'three' : 'one')
      );
    }
  }, [isColumnsDialogOpen, metadata]);

  if (!isColumnsDialogOpen) return null;

  const handleSelectPreset = (preset: 'one' | 'two' | 'three' | 'left' | 'right') => {
    setSelectedPreset(preset);
    if (preset === 'one') {
      setColCount(1);
    } else if (preset === 'two') {
      setColCount(2);
      setEqualWidth(true);
    } else if (preset === 'three') {
      setColCount(3);
      setEqualWidth(true);
    } else if (preset === 'left') {
      setColCount(2);
      setEqualWidth(false);
    } else if (preset === 'right') {
      setColCount(2);
      setEqualWidth(false);
    }
  };

  const handleApply = () => {
    setColumns(
      colCount,
      `${gapInches}in`,
      lineBetween,
      selectedPreset
    );
    setColumnsDialogOpen(false);
  };

  // Compute simulated widths for preview
  const pageWidthInches = metadata.pageSize === 'letter' ? 8.5 : 8.27;
  const contentWidthInches = Math.max(1, pageWidthInches - (metadata.margins.left + metadata.margins.right));
  const totalGapWidth = (colCount - 1) * gapInches;
  const columnWidthInches = Math.max(0.5, (contentWidthInches - totalGapWidth) / colCount);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs select-none animate-in fade-in duration-100"
      onClick={() => setColumnsDialogOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-dialog-bg text-dialog-text border border-dialog-border rounded shadow-2xl w-[480px] max-w-[95vw] text-xs flex flex-col overflow-hidden"
      >
        {/* Titlebar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-dialog-border bg-dialog-header-bg text-dialog-header-text select-none">
          <div className="flex items-center gap-2">
            <ColumnsIcon className="w-4 h-4 text-brand-primary" />
            <span className="font-semibold text-dialog-header-text text-xs tracking-wide">Columns</span>
          </div>
          <button
            onClick={() => setColumnsDialogOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dialog Body */}
        <div className="p-4 space-y-4">
          {/* Presets Row */}
          <div>
            <span className="text-[11px] font-semibold text-dialog-text-muted block mb-1.5">Presets</span>
            <div className="grid grid-cols-5 gap-2">
              {[
                { id: 'one', label: 'One', cols: 1 },
                { id: 'two', label: 'Two', cols: 2 },
                { id: 'three', label: 'Three', cols: 3 },
                { id: 'left', label: 'Left', cols: 2 },
                { id: 'right', label: 'Right', cols: 2 },
              ].map((p) => {
                const isSelected = selectedPreset === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPreset(p.id as any)}
                    className={`relative flex flex-col items-center justify-center p-2 rounded border transition cursor-pointer ${
                      isSelected
                        ? 'bg-brand-primary/10 border-brand-primary text-brand-primary font-semibold ring-2 ring-brand-primary/20 shadow-2xs'
                        : 'border-dialog-panel-border bg-dialog-panel-bg hover:bg-surface-hover text-dialog-text'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-brand-primary absolute top-1 right-1" />}
                    {/* Visual icon for preset */}
                    <div className="w-7 h-9 border border-dialog-panel-border bg-canvas-paper p-1 flex gap-1 justify-between shadow-2xs mb-1">
                      {p.id === 'one' && <div className="w-full bg-slate-400/40 h-full" />}
                      {p.id === 'two' && (
                        <>
                          <div className="flex-1 bg-slate-400/40 h-full" />
                          <div className="flex-1 bg-slate-400/40 h-full" />
                        </>
                      )}
                      {p.id === 'three' && (
                        <>
                          <div className="flex-1 bg-slate-400/40 h-full" />
                          <div className="flex-1 bg-slate-400/40 h-full" />
                          <div className="flex-1 bg-slate-400/40 h-full" />
                        </>
                      )}
                      {p.id === 'left' && (
                        <>
                          <div className="w-1.5 bg-slate-400/40 h-full" />
                          <div className="flex-1 bg-slate-400/40 h-full" />
                        </>
                      )}
                      {p.id === 'right' && (
                        <>
                          <div className="flex-1 bg-slate-400/40 h-full" />
                          <div className="w-1.5 bg-slate-400/40 h-full" />
                        </>
                      )}
                    </div>
                    <span className="text-[11px] font-medium">{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Number of Columns & Line Between */}
          <div className="grid grid-cols-2 gap-3 items-center pt-2 border-t border-dialog-panel-border">
            <div className="flex items-center justify-between">
              <label className="text-dialog-text font-medium">Number of columns:</label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={colCount}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(6, parseInt(e.target.value) || 1));
                    setColCount(val);
                    if (val === 1) setSelectedPreset('one');
                    else if (val === 2) setSelectedPreset('two');
                    else if (val === 3) setSelectedPreset('three');
                  }}
                  className="w-14 px-2 py-1 border border-input-border bg-input-bg text-input-text rounded text-center font-mono text-xs outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-dialog-text">
              <input
                type="checkbox"
                checked={lineBetween}
                onChange={(e) => setLineBetween(e.target.checked)}
                className="w-4 h-4 rounded accent-brand-primary text-brand-primary border-input-border focus:ring-brand-primary"
              />
              <span>Line between columns</span>
            </label>
          </div>

          {/* Width & Spacing and Live Preview */}
          <div className="grid grid-cols-12 gap-3 pt-2 border-t border-dialog-panel-border">
            {/* Width and Spacing inputs */}
            <div className="col-span-7 space-y-2">
              <span className="text-[11px] font-semibold text-dialog-text-muted block">Width and spacing</span>
              <div className="space-y-1.5 bg-dialog-panel-bg p-2.5 rounded border border-dialog-panel-border">
                <div className="grid grid-cols-2 gap-2 text-dialog-text">
                  <div>
                    <label className="text-[10px] uppercase font-semibold text-dialog-text-muted block mb-0.5">
                      Col Width
                    </label>
                    <div className="flex items-center border border-input-border bg-input-bg rounded px-2 py-1 text-input-text">
                      <span className="text-xs font-mono">{columnWidthInches.toFixed(2)}"</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-semibold text-dialog-text-muted block mb-0.5">
                      Spacing
                    </label>
                    <div className="flex items-center border border-input-border bg-input-bg rounded px-1.5 py-0.5 text-input-text">
                      <input
                        type="number"
                        step={0.1}
                        min={0.1}
                        max={2.0}
                        value={gapInches}
                        onChange={(e) => setGapInches(Math.max(0.1, parseFloat(e.target.value) || 0.5))}
                        className="w-full text-xs font-mono outline-none bg-transparent"
                      />
                      <span className="text-[10px] text-dialog-text-muted">in</span>
                    </div>
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-[11px] text-dialog-text pt-1">
                  <input
                    type="checkbox"
                    checked={equalWidth}
                    onChange={(e) => setEqualWidth(e.target.checked)}
                    className="w-3.5 h-3.5 rounded accent-brand-primary text-brand-primary border-input-border"
                  />
                  <span>Equal column width</span>
                </label>
              </div>

              {/* Apply To */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-dialog-text font-medium">Apply to:</span>
                <select className="border border-input-border bg-input-bg text-input-text rounded px-2 py-1 text-xs outline-none">
                  <option value="whole">Whole document</option>
                  <option value="section">This section</option>
                  <option value="forward">This point forward</option>
                </select>
              </div>
            </div>

            {/* Live Visual Preview Box */}
            <div className="col-span-5 flex flex-col items-center">
              <span className="text-[11px] font-semibold text-dialog-text-muted block mb-1">Preview</span>
              <div className="w-32 h-40 bg-canvas-paper border border-dialog-panel-border shadow-sm p-2.5 flex flex-col justify-between relative rounded-xs">
                {/* Simulated document columns */}
                <div className="flex gap-2 h-full w-full relative">
                  {Array.from({ length: colCount }).map((_, i) => (
                    <React.Fragment key={i}>
                      {i > 0 && lineBetween && (
                        <div className="w-[1px] bg-dialog-panel-border h-full self-stretch my-auto opacity-70" />
                      )}
                      <div className="flex-1 flex flex-col gap-1.5 py-1">
                        <div className="w-full h-1 bg-slate-400/40 rounded-full" />
                        <div className="w-4/5 h-1 bg-slate-300/40 rounded-full" />
                        <div className="w-full h-1 bg-slate-400/40 rounded-full" />
                        <div className="w-3/4 h-1 bg-slate-300/40 rounded-full" />
                        <div className="w-full h-1 bg-slate-400/40 rounded-full" />
                        <div className="w-5/6 h-1 bg-slate-300/40 rounded-full" />
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex items-center justify-end gap-2 px-4 py-3 bg-dialog-footer-bg border-t border-dialog-footer-border">
          <button
            onClick={() => setColumnsDialogOpen(false)}
            className="px-3.5 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-5 py-1.5 rounded bg-brand-primary hover:bg-brand-hover text-white font-medium shadow-xs transition cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>OK</span>
          </button>
        </div>
      </div>
    </div>
  );
};
