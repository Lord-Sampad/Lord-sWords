import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';

interface CloseSectionProps {
  onSaveAndClose: () => void;
  onDiscardAndClose: () => void;
  onCancel: () => void;
}

export const CloseSection: React.FC<CloseSectionProps> = ({
  onSaveAndClose,
  onDiscardAndClose,
  onCancel,
}) => {
  const { metadata, hasUnsavedChanges } = useDocumentStore();

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-surface-text border-b border-surface-border pb-3">Close Document</h1>

      <div className="bg-backstage-card-bg border border-backstage-border rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
          <div>
            <h3 className="font-bold text-sm text-surface-text">
              {hasUnsavedChanges
                ? `Save changes to "${metadata.title}" before closing?`
                : `Close "${metadata.title}"?`}
            </h3>
            <p className="text-xs text-surface-text-muted mt-1">
              {hasUnsavedChanges
                ? 'You have unsaved changes in your document. Saving will preserve your work in local storage.'
                : 'All changes are currently saved. You can safely close or start a fresh document.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-3 border-t border-surface-border">
          <button
            onClick={onSaveAndClose}
            className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-2 rounded text-xs font-semibold transition cursor-pointer"
          >
            Save and Close
          </button>
          <button
            onClick={onDiscardAndClose}
            className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 px-4 py-2 rounded text-xs font-semibold transition cursor-pointer"
          >
            Don't Save
          </button>
          <button
            onClick={onCancel}
            className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-4 py-2 rounded text-xs font-medium transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
