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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 select-none animate-in fade-in duration-100 no-print">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-sm overflow-hidden text-slate-800">
        {/* Titlebar */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-white" />
            <span className="font-semibold text-xs">Word Count & Statistics</span>
          </div>
          <button
            onClick={() => setStatsOpen(false)}
            className="p-1 hover:bg-white/20 rounded text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Table */}
        <div className="p-5 space-y-3 text-xs">
          <div className="border-b pb-2 flex justify-between">
            <span className="text-slate-600">Pages:</span>
            <span className="font-semibold font-mono">1</span>
          </div>
          <div className="border-b pb-2 flex justify-between">
            <span className="text-slate-600">Words:</span>
            <span className="font-semibold font-mono text-[#185ABD] text-sm">{wordCount}</span>
          </div>
          <div className="border-b pb-2 flex justify-between">
            <span className="text-slate-600">Characters (no spaces):</span>
            <span className="font-semibold font-mono">{charNoSpaces}</span>
          </div>
          <div className="border-b pb-2 flex justify-between">
            <span className="text-slate-600">Characters (with spaces):</span>
            <span className="font-semibold font-mono">{charWithSpaces}</span>
          </div>
          <div className="border-b pb-2 flex justify-between">
            <span className="text-slate-600">Paragraphs:</span>
            <span className="font-semibold font-mono">{paragraphs}</span>
          </div>
          <div className="border-b pb-2 flex justify-between">
            <span className="text-slate-600">Lines (estimated):</span>
            <span className="font-semibold font-mono">{lines}</span>
          </div>
          <div className="pt-1 flex justify-between text-slate-500">
            <span>Estimated Reading Time:</span>
            <span className="font-semibold text-slate-700">~{metadata.readingTimeMinutes} minute(s)</span>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-200 flex justify-end dark:bg-[#252526] dark:border-slate-700">
          <button
            onClick={() => setStatsOpen(false)}
            className="px-4 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white font-medium rounded text-xs transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
