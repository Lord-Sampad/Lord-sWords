import React from 'react';
import { X, FileText } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const WordCountDialog: React.FC = () => {
  const { isStatsOpen, setStatsOpen, metadata, content } = useDocumentStore();

  if (!isStatsOpen) return null;

  // Extract statistics
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = content;
  const text = (tempDiv.innerText || tempDiv.textContent || '').trim();
  const words = text ? text.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const charNoSpaces = text.replace(/\s+/g, '').length;
  const charWithSpaces = text.length;
  const paragraphs = content.split(/<\/p>|<\/h[1-6]>|<\/li>|<\/tr>/i).length - 1 || 1;
  const lines = Math.max(1, Math.ceil(wordCount / 12));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 select-none anim-fade backdrop-blur-xs no-print">
      <div className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-sm overflow-hidden text-xs anim-modal-pop">
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text border-b border-dialog-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="font-semibold text-xs tracking-wide">Word Count & Statistics</span>
          </div>
          <button
            onClick={() => setStatsOpen(false)}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Table */}
        <div className="p-5 space-y-3 text-xs">
          <div className="border-b border-dialog-border pb-2 flex justify-between">
            <span className="text-dialog-text-muted">Pages:</span>
            <span className="font-semibold font-mono">1</span>
          </div>
          <div className="border-b border-dialog-border pb-2 flex justify-between">
            <span className="text-dialog-text-muted">Words:</span>
            <span className="font-semibold font-mono text-brand-primary text-sm">{wordCount}</span>
          </div>
          <div className="border-b border-dialog-border pb-2 flex justify-between">
            <span className="text-dialog-text-muted">Characters (no spaces):</span>
            <span className="font-semibold font-mono">{charNoSpaces}</span>
          </div>
          <div className="border-b border-dialog-border pb-2 flex justify-between">
            <span className="text-dialog-text-muted">Characters (with spaces):</span>
            <span className="font-semibold font-mono">{charWithSpaces}</span>
          </div>
          <div className="border-b border-dialog-border pb-2 flex justify-between">
            <span className="text-dialog-text-muted">Paragraphs:</span>
            <span className="font-semibold font-mono">{paragraphs}</span>
          </div>
          <div className="border-b border-dialog-border pb-2 flex justify-between">
            <span className="text-dialog-text-muted">Lines (estimated):</span>
            <span className="font-semibold font-mono">{lines}</span>
          </div>
          <div className="pt-1 flex justify-between text-dialog-text-muted">
            <span>Estimated Reading Time:</span>
            <span className="font-semibold text-dialog-text">~{metadata.readingTimeMinutes} minute(s)</span>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-dialog-footer-bg px-4 py-2.5 border-t border-dialog-footer-border flex justify-end">
          <button
            onClick={() => setStatsOpen(false)}
            className="px-4 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white font-medium rounded text-xs transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
