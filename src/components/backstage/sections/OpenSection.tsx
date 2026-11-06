import React from 'react';
import { FolderOpen, FileText, Trash2, Clock } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

interface OpenSectionProps {
  onOpenFileClick: () => void;
  onCloseBackstage: () => void;
}

export const OpenSection: React.FC<OpenSectionProps> = ({
  onOpenFileClick,
  onCloseBackstage,
}) => {
  const {
    recentDocuments,
    loadDocument,
    deleteRecentDocument,
    content,
  } = useDocumentStore();

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-200">
      <div className="pb-4 border-b border-slate-200 dark:border-zinc-700">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
          Open Document
        </h1>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
          Open saved files from your local storage or choose from your recently opened documents.
        </p>
      </div>

      {/* Local disk file picker banner */}
      <div className="bg-blue-50/70 dark:bg-zinc-900 border border-blue-200 dark:border-blue-900/50 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 mb-1">
            Open from This Device
          </h3>
          <p className="text-xs text-slate-600 dark:text-zinc-400">
            Open any Word (.docx), OpenDocument (.odt), Text (.txt), or HTML file. 100% processed offline on device.
          </p>
        </div>
        <button
          onClick={onOpenFileClick}
          className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-5 py-2.5 rounded text-xs font-semibold transition flex items-center gap-2 shrink-0 cursor-pointer shadow-2xs"
        >
          <FolderOpen className="w-4 h-4" />
          <span>Browse Files...</span>
        </button>
      </div>

      {/* Recent documents */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Recent Documents
            </h2>
          </div>
          <span className="text-xs text-slate-400 dark:text-zinc-500">
            {recentDocuments.length} document{recentDocuments.length === 1 ? '' : 's'}
          </span>
        </div>

        {recentDocuments.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-slate-200 dark:border-zinc-700 rounded-lg text-xs text-slate-400 dark:text-zinc-500">
            No recent documents found. Use Browse Files above to open a document.
          </div>
        ) : (
          <div className="border border-slate-200 dark:border-zinc-700 rounded-lg overflow-hidden bg-white dark:bg-zinc-900 divide-y divide-slate-100 dark:divide-zinc-800 shadow-2xs">
            {recentDocuments.map((doc) => (
              <div
                key={doc.id}
                className="p-3.5 hover:bg-blue-50/50 dark:hover:bg-zinc-800/70 flex items-center justify-between transition cursor-pointer group"
                onClick={() => {
                  loadDocument(doc.title, doc.content || content);
                  onCloseBackstage();
                }}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1 mr-3">
                  <div className="w-9 h-9 rounded bg-blue-50 dark:bg-blue-950/70 border border-blue-100 dark:border-blue-900/40 flex items-center justify-center shrink-0 group-hover:bg-blue-100/70 dark:group-hover:bg-blue-900/60 transition">
                    <FileText className="w-5 h-5 text-[#185ABD] dark:text-blue-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-100 group-hover:text-[#185ABD] dark:group-hover:text-blue-400 transition truncate">
                      {doc.title}
                    </h4>
                    <span className="text-[11px] text-slate-400 dark:text-zinc-400">
                      {doc.updatedAt} · {doc.wordCount} words
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-semibold text-[#185ABD] dark:text-blue-400 opacity-0 group-hover:opacity-100 transition px-2 py-1 rounded bg-blue-50 dark:bg-blue-950/60">
                    Open
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteRecentDocument(doc.id);
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded transition cursor-pointer"
                    title="Remove from recents"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
