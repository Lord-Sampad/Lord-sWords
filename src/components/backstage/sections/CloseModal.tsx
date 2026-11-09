import React from 'react';

interface CloseModalProps {
  isOpen: boolean;
  docTitle: string;
  onSave: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

export const CloseModal: React.FC<CloseModalProps> = ({
  isOpen,
  docTitle,
  onSave,
  onDiscard,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border max-w-md w-full p-6 text-xs space-y-4 animate-in fade-in zoom-in-95 duration-100">
        <h3 className="font-bold text-sm text-dialog-text">Microsoft Word</h3>
        <p className="text-dialog-text-muted">Want to save your changes to "{docTitle || 'Untitled Document'}"?</p>
        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onSave}
            className="bg-brand-primary hover:bg-brand-primary-hover text-white px-4 py-2 rounded text-xs font-semibold transition cursor-pointer"
          >
            Save
          </button>
          <button
            onClick={onDiscard}
            className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 px-4 py-2 rounded text-xs font-medium transition cursor-pointer"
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
