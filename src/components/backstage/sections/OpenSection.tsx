import React from 'react';
import { FolderOpen, Trash2, Clock } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { DocxFileIcon } from '../../icons/DocxFileIcon';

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
      <div className="pb-4 border-b border-surface-border">
        <h1 className="text-2xl font-bold text-surface-text tracking-tight">
          Open Document
        </h1>
        <p className="text-xs text-surface-text-muted mt-1">
          Open saved files from your local storage or choose from your recently opened documents.
        </p>
      </div>

      {/* Local disk file picker banner */}
      <div className="bg-brand-primary/10 border border-brand-primary/20 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-sm text-surface-text mb-1">
            Open from This Device
          </h3>
          <p className="text-xs text-surface-text-muted">
            Open any .docx, OpenDocument (.odt), Text (.txt), or HTML file from your computer.
          </p>
        </div>
        <button
          onClick={onOpenFileClick}
          className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-2.5 rounded text-xs font-semibold transition flex items-center gap-2 shrink-0 cursor-pointer shadow-2xs"
        >
          <FolderOpen className="w-4 h-4" />
          <span>Browse Files...</span>
        </button>
      </div>

      {/* Recent documents */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-surface-text-muted" />
            <h2 className="text-sm font-bold text-surface-text uppercase tracking-wider">
              Recent Documents
            </h2>
          </div>
          <span className="text-xs text-surface-text-muted">
            {recentDocuments.length} document{recentDocuments.length === 1 ? '' : 's'}
          </span>
        </div>

        {recentDocuments.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-backstage-border rounded-lg text-xs text-surface-text-muted">
            No recent documents found. Use Browse Files above to open a document.
          </div>
        ) : (
          <div className="border border-backstage-border rounded-lg overflow-hidden bg-backstage-card-bg divide-y divide-surface-border shadow-2xs">
            {recentDocuments.map((doc) => (
              <div
                key={doc.id}
                className="p-3.5 hover:bg-surface-hover flex items-center justify-between transition cursor-pointer group"
                onClick={() => {
                  if (!doc.content || !doc.content.trim()) {
                    useDocumentStore.getState().showMessageBox({
                      title: 'File Not Found',
                      message: `Cannot open "${doc.title}". The file is not present on this device or has been moved, renamed, or deleted.`,
                      type: 'error',
                    });
                    return;
                  }
                  loadDocument(doc.title, doc.content);
                  onCloseBackstage();
                }}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1 mr-3">
                  <div className="w-9 h-9 rounded bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center shrink-0 group-hover:bg-brand-primary/20 transition">
                    <DocxFileIcon className="w-5 h-5 shrink-0" active />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-xs text-surface-text group-hover:text-brand-primary transition truncate">
                      {doc.title}
                    </h4>
                    <span className="text-[11px] text-surface-text-muted">
                      {doc.updatedAt} · {doc.wordCount} words
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-semibold text-brand-primary opacity-0 group-hover:opacity-100 transition px-2 py-1 rounded bg-brand-primary/10">
                    Open
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteRecentDocument(doc.id);
                    }}
                    className="p-1.5 text-surface-text-muted hover:text-rose-600 hover:bg-rose-500/10 rounded transition cursor-pointer"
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
