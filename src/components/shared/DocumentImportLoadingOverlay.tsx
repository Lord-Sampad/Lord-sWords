import React from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useDocumentStore } from '../../store/documentStore';

/**
 * Centered loading overlay shown during warm-start file opens (single-instance
 * file association / drops) and interactive document imports while the app is running.
 * Cold-start opens rely on the native splash screen instead (`isOpeningStartupFile`).
 */
export const DocumentImportLoadingOverlay: React.FC = () => {
  const { isImportingDocument, importingDocumentName, isOpeningStartupFile } = useDocumentStore(
    useShallow((s) => ({
      isImportingDocument: s.isImportingDocument,
      importingDocumentName: s.importingDocumentName,
      isOpeningStartupFile: s.isOpeningStartupFile,
    }))
  );

  if (!isImportingDocument || isOpeningStartupFile) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      data-testid="doc-import-loading-overlay"
      className="fixed inset-0 z-[120] bg-black/35 backdrop-blur-[2px] flex items-center justify-center p-4 select-none no-print animate-in fade-in duration-150"
    >
      <div className="w-full max-w-sm bg-surface-primary text-surface-text border border-surface-border rounded-xl shadow-2xl p-5 flex flex-col gap-3.5">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center shrink-0">
            <Loader2 className="w-5 h-5 text-brand-primary animate-spin" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-brand-primary shrink-0" />
              <h3 className="text-sm font-semibold text-surface-text leading-tight">
                Opening document...
              </h3>
            </div>
            {importingDocumentName && (
              <p
                data-testid="doc-import-loading-filename"
                className="text-xs font-medium text-surface-text-muted truncate mt-0.5"
                title={importingDocumentName}
              >
                {importingDocumentName}
              </p>
            )}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-surface-secondary overflow-hidden">
            <div className="h-full w-2/3 rounded-full bg-brand-primary animate-pulse" />
          </div>
          <p className="text-[11px] text-surface-text-muted">
            Importing styles, layout, and media...
          </p>
        </div>
      </div>
    </div>
  );
};
