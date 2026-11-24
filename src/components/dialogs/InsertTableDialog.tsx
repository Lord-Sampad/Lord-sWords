import React, { useState, useEffect } from 'react';
import { X, Table as TableIcon } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface InsertTableDialogProps {
  onInsertTable: (rows: number, cols: number, style?: string) => void;
}

export const InsertTableDialog: React.FC<InsertTableDialogProps> = ({ onInsertTable }) => {
  const { isInsertTableDialogOpen, setInsertTableDialogOpen } = useDocumentStore();

  const [cols, setCols] = useState(5);
  const [rows, setRows] = useState(2);
  const [autofit, setAutofit] = useState<'fixed' | 'content' | 'window'>('fixed');

  useEffect(() => {
    if (!isInsertTableDialogOpen) return;
    setCols(5);
    setRows(2);
    setAutofit('fixed');

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setInsertTableDialogOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInsertTableDialogOpen, setInsertTableDialogOpen]);

  if (!isInsertTableDialogOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCols = Math.max(1, Math.min(63, Number(cols) || 5));
    const finalRows = Math.max(1, Math.min(500, Number(rows) || 2));
    onInsertTable(finalRows, finalCols, 'plain_grid');
    setInsertTableDialogOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 select-none animate-in fade-in duration-100 no-print"
      onClick={() => setInsertTableDialogOpen(false)}
    >
      <div
        className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-sm overflow-hidden text-xs animate-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 flex items-center justify-between border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <TableIcon className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Insert Table</span>
          </div>
          <button
            onClick={() => setInsertTableDialogOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Table Size Group */}
          <fieldset className="border border-dialog-panel-border rounded p-3 space-y-2.5">
            <legend className="px-1 text-[11px] font-semibold text-dialog-text">Table size</legend>
            <div className="flex items-center justify-between">
              <label htmlFor="table-cols" className="text-dialog-text">Number of columns:</label>
              <input
                id="table-cols"
                type="number"
                min={1}
                max={63}
                value={cols}
                onChange={(e) => setCols(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-20 px-2 py-1 bg-input-bg text-input-text border border-input-border rounded text-right font-mono text-xs outline-none focus:border-input-border-focus"
                autoFocus
              />
            </div>
            <div className="flex items-center justify-between">
              <label htmlFor="table-rows" className="text-dialog-text">Number of rows:</label>
              <input
                id="table-rows"
                type="number"
                min={1}
                max={500}
                value={rows}
                onChange={(e) => setRows(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-20 px-2 py-1 bg-input-bg text-input-text border border-input-border rounded text-right font-mono text-xs outline-none focus:border-input-border-focus"
              />
            </div>
          </fieldset>

          {/* AutoFit Behavior Group */}
          <fieldset className="border border-dialog-panel-border rounded p-3 space-y-2">
            <legend className="px-1 text-[11px] font-semibold text-dialog-text">AutoFit behavior</legend>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="autofit"
                checked={autofit === 'fixed'}
                onChange={() => setAutofit('fixed')}
                className="accent-brand-primary cursor-pointer"
              />
              <span className="text-dialog-text">Fixed column width: <strong className="font-normal text-dialog-text-muted">Auto</strong></span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="autofit"
                checked={autofit === 'content'}
                onChange={() => setAutofit('content')}
                className="accent-brand-primary cursor-pointer"
              />
              <span className="text-dialog-text">AutoFit to contents</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="autofit"
                checked={autofit === 'window'}
                onChange={() => setAutofit('window')}
                className="accent-brand-primary cursor-pointer"
              />
              <span className="text-dialog-text">AutoFit to window</span>
            </label>
          </fieldset>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-dialog-panel-border">
            <button
              type="submit"
              className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-1.5 rounded text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              OK
            </button>
            <button
              type="button"
              onClick={() => setInsertTableDialogOpen(false)}
              className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-4 py-1.5 rounded text-xs font-medium transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
