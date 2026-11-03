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
    { id: '1', title: 'Executive Overview Summary', preview: 'DocuWord Pro provides full desktop fidelity with offline document processing and native styling.' },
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
      <div className="bg-[#FBFBFA] dark:bg-[#202020] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-[#383838] rounded-lg shadow-2xl border border-slate-300 w-full max-w-md overflow-hidden text-slate-800 text-xs">
        {/* Titlebar */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clipboard className="w-4 h-4 text-white" />
            <span className="font-semibold text-xs">Office Clipboard History</span>
          </div>
          <button
            onClick={() => setClipboardDialogOpen(false)}
            className="p-1 hover:bg-white/20 rounded text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-[11px] text-slate-500">Click an item to paste into document:</span>
            <span className="text-[10px] text-slate-400 font-mono">3 / 24 items</span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {sampleClipboardItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handlePasteItem(item.preview)}
                className="p-2.5 bg-white border border-slate-200 hover:border-[#185ABD] hover:bg-blue-50/50 rounded-lg cursor-pointer transition group shadow-2xs"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs text-[#185ABD] group-hover:underline">
                    {item.title}
                  </span>
                  <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#185ABD]" />
                </div>
                <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">{item.preview}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
            <button
              onClick={() => {
                navigator.clipboard?.readText().then((txt) => {
                  if (txt) handlePasteItem(txt);
                });
              }}
              className="px-3 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs transition"
            >
              Paste System Clipboard
            </button>
            <button
              onClick={() => setClipboardDialogOpen(false)}
              className="text-[11px] text-slate-500 hover:text-slate-800"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#F3F2F1] dark:bg-[#252526] px-4 py-2 border-t border-slate-300 dark:border-slate-700 flex justify-end">
          <button
            onClick={() => setClipboardDialogOpen(false)}
            className="px-4 py-1.5 rounded bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white font-medium text-xs shadow-xs transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
