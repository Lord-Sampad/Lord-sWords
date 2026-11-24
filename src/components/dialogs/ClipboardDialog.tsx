import React from 'react';
import { X, Clipboard, Copy, Trash2 } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface ClipboardDialogProps {
  onPasteText?: (text: string) => void;
}

export const ClipboardDialog: React.FC<ClipboardDialogProps> = ({ onPasteText }) => {
  const { isClipboardDialogOpen, setClipboardDialogOpen } = useDocumentStore();

  if (!isClipboardDialogOpen) return null;

  const sampleClipboardItems = [
    { id: '1', title: 'Executive Overview Summary', preview: 'Lord\'s Word provides full desktop fidelity with offline document processing and native styling.' },
    { id: '2', title: 'Table Columns Spec', preview: 'Header 1 | Header 2 | Header 3 | Header 4' },
    { id: '3', title: 'Quarterly Metrics Target', preview: 'FY2026 Q3 Targets: Revenue +18%, Document Rendering Efficiency 99.8%.' },
  ];

  const handlePasteItem = (text: string) => {
    if (onPasteText) {
      onPasteText(text);
    } else {
      document.execCommand('insertText', false, text);
    }
    setClipboardDialogOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 select-none animate-in fade-in duration-100 no-print">
      <div className="bg-dialog-bg text-dialog-text border border-dialog-border rounded-lg shadow-2xl w-full max-w-md overflow-hidden text-xs">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <Clipboard className="w-4 h-4 text-brand-primary" />
            <span className="font-semibold text-xs tracking-wide text-dialog-header-text">Office Clipboard History</span>
          </div>
          <button
            onClick={() => setClipboardDialogOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-dialog-panel-border">
            <span className="text-[11px] text-dialog-text-muted">Click an item to paste into document:</span>
            <span className="text-[10px] text-dialog-text-muted font-mono">3 / 24 items</span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {sampleClipboardItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handlePasteItem(item.preview)}
                className="p-2.5 bg-dialog-panel-bg border border-dialog-panel-border hover:border-brand-primary hover:bg-surface-hover rounded-lg cursor-pointer transition group shadow-2xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs text-brand-primary group-hover:underline">
                    {item.title}
                  </span>
                  <Copy className="w-3.5 h-3.5 text-dialog-text-muted group-hover:text-brand-primary" />
                </div>
                <p className="text-[11px] text-dialog-text line-clamp-2 leading-relaxed">{item.preview}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-dialog-panel-border flex items-center justify-between">
            <button
              onClick={() => {
                navigator.clipboard?.readText().then((txt) => {
                  if (txt) handlePasteItem(txt);
                });
              }}
              className="px-3 py-1 bg-dialog-btn-secondary-bg border border-dialog-btn-secondary-border hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text rounded text-xs transition cursor-pointer"
            >
              Paste System Clipboard
            </button>
            <button
              onClick={() => setClipboardDialogOpen(false)}
              className="text-[11px] text-dialog-text-muted hover:text-dialog-text cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-dialog-footer-bg px-4 py-2 border-t border-dialog-footer-border flex justify-end">
          <button
            onClick={() => setClipboardDialogOpen(false)}
            className="px-4 py-1.5 rounded bg-brand-primary hover:bg-brand-hover text-white font-medium text-xs shadow-xs transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
