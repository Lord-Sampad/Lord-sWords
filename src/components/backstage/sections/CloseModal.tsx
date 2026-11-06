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
    <div className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl border border-slate-300 max-w-md w-full p-6 text-slate-800 text-xs space-y-4 animate-in fade-in zoom-in-95 duration-100">
        <h3 className="font-bold text-sm text-slate-900">Microsoft Word</h3>
        <p className="text-slate-600">Want to save your changes to "{docTitle || 'Untitled Document'}"?</p>
        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onSave}
            className="bg-[#185ABD] hover:bg-[#104A9B] text-white px-4 py-2 rounded text-xs font-semibold transition cursor-pointer"
          >
            Save
          </button>
          <button
            onClick={onDiscard}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded text-xs font-medium transition cursor-pointer"
          >
            Don't Save
          </button>
          <button
            onClick={onCancel}
            className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-4 py-2 rounded text-xs font-medium transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
