import React from 'react';
import { Sparkles } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

export const CopilotTab: React.FC = React.memo(() => {
  const { setCopilotOpen } = useDocumentStore();

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setCopilotOpen(true)}
        className="flex items-center gap-2 bg-[#185ABD] text-white px-4 py-2 rounded font-medium text-xs shadow-xs hover:bg-[#104A9B] transition"
      >
        <Sparkles className="w-4 h-4" />
        <span>Open Copilot Studio</span>
      </button>
      <span className="text-xs text-slate-500">
        Draft new chapters, polish tone, summarize text, or generate comparative data tables instantly.
      </span>
    </div>
  );
});
CopilotTab.displayName = 'CopilotTab';
