import React, { useState } from 'react';
import { X, Search, Replace as ReplaceIcon } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

interface FindReplaceProps {
  onFind: (query: string, matchCase: boolean) => void;
  onReplace: (find: string, replace: string, replaceAll: boolean, matchCase: boolean) => void;
}

export const FindReplaceDialog: React.FC<FindReplaceProps> = ({ onFind, onReplace }) => {
  const { isFindReplaceOpen, setFindReplaceOpen } = useDocumentStore();
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchCase, setMatchCase] = useState(false);

  if (!isFindReplaceOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 select-none animate-in fade-in duration-100 no-print">
      <div className="bg-white dark:bg-[#1E1E1E] text-slate-800 dark:text-slate-100 rounded-lg shadow-2xl border border-slate-300 dark:border-[#383838] w-full max-w-md overflow-hidden text-slate-800">
        {/* Titlebar */}
        <div className="bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] text-white px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-white" />
            <span className="font-semibold text-xs">Find and Replace</span>
          </div>
          <button
            onClick={() => setFindReplaceOpen(false)}
            className="p-1 hover:bg-white/20 rounded text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-4 space-y-3 text-xs">
          <div>
            <label className="block text-slate-600 font-medium mb-1">Find what:</label>
            <input
              type="text"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder="Enter search word or phrase..."
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 outline-none focus:border-[#185ABD] text-xs font-sans"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && onFind(findText, matchCase)}
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">Replace with:</label>
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Enter replacement text..."
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 outline-none focus:border-[#185ABD] text-xs font-sans"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={matchCase}
                onChange={(e) => setMatchCase(e.target.checked)}
                className="accent-[#185ABD]"
              />
              <span className="text-slate-600">Match case</span>
            </label>
          </div>
        </div>

        {/* Buttons */}
        <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-200 flex items-center justify-end gap-2 text-xs dark:bg-[#252526] dark:border-slate-700">
          <button
            onClick={() => onFind(findText, matchCase)}
            className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded transition"
          >
            Find Next
          </button>
          <button
            onClick={() => onReplace(findText, replaceText, false, matchCase)}
            className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded transition"
          >
            Replace
          </button>
          <button
            onClick={() => onReplace(findText, replaceText, true, matchCase)}
            className="px-3 py-1.5 bg-[#185ABD] dark:bg-[#2B2B2B] text-white dark:border-b dark:border-[#383838] hover:bg-[#104A9B] text-white font-medium rounded transition"
          >
            Replace All
          </button>
          <button
            onClick={() => setFindReplaceOpen(false)}
            className="px-3 py-1.5 text-slate-500 hover:text-slate-800 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
