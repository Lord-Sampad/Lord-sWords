import React from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

export const ReviewTab: React.FC = React.memo(() => {
  const {
    spellErrorCount,
    setSpellingDialogOpen,
    setStatsOpen,
  } = useDocumentStore();

  return (
    <div className="flex items-center gap-2 h-full">
      {/* Proofing Group */}
      <div className="flex flex-col items-center justify-between h-full border-r border-[#E1DFDD] pr-3 shrink-0">
        <div className="flex items-center gap-2 h-[68px]">
          {/* Spelling & Grammar Editor Button */}
          <button
            onClick={() => setSpellingDialogOpen(true)}
            className="flex flex-col items-center justify-center p-2 hover:bg-slate-200 rounded transition relative group"
            title="Check Document Spelling & Grammar"
          >
            <div className="relative">
              <CheckCircle2 className={`w-7 h-7 ${spellErrorCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`} />
              {spellErrorCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-rose-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-white animate-pulse">
                  {spellErrorCount}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-1 font-medium text-slate-700">Spelling</span>
          </button>

          {/* Word Count */}
          <button
            onClick={() => setStatsOpen(true)}
            className="flex flex-col items-center justify-center p-2 hover:bg-slate-200 rounded transition"
            title="View Word Count and Document Statistics"
          >
            <FileText className="w-6 h-6 text-[#185ABD]" />
            <span className="text-[10px] mt-1 font-medium text-slate-700">Word Count</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-400 font-medium mt-auto">Proofing</span>
      </div>
    </div>
  );
});
ReviewTab.displayName = 'ReviewTab';
