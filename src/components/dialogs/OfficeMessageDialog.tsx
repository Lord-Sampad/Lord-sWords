import React, { useEffect } from 'react';
import { X, Info, AlertTriangle, AlertCircle, HelpCircle } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';

export const OfficeMessageDialog: React.FC = () => {
  const { messageDialog, closeMessageBox } = useDocumentStore();

  useEffect(() => {
    if (!messageDialog) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        messageDialog.onCancel?.();
        closeMessageBox();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        messageDialog.onConfirm?.();
        closeMessageBox();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [messageDialog, closeMessageBox]);

  if (!messageDialog) return null;

  const {
    title = 'Microsoft Word',
    message,
    type = 'info',
    confirmLabel = 'OK',
    cancelLabel = 'Cancel',
    onConfirm,
    onCancel,
  } = messageDialog;

  const isConfirm = type === 'confirm';

  const handleConfirm = () => {
    onConfirm?.();
    closeMessageBox();
  };

  const handleCancel = () => {
    onCancel?.();
    closeMessageBox();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 select-none animate-in fade-in duration-100 no-print"
      onClick={handleCancel}
    >
      <div
        className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-md overflow-hidden text-xs animate-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 flex items-center justify-between border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <div className="w-4.5 h-4.5 bg-white rounded-[2px] shadow-xs flex items-center justify-center">
              <span className="text-brand-primary font-black text-[10px] leading-none font-sans">W</span>
            </div>
            <span className="font-semibold text-xs tracking-wide">{title}</span>
          </div>
          <button
            onClick={handleCancel}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Dialog Body */}
        <div className="p-5 flex items-start gap-4">
          <div className="shrink-0 pt-0.5">
            {type === 'error' && <AlertCircle className="w-7 h-7 text-rose-600 dark:text-rose-400" />}
            {type === 'warning' && <AlertTriangle className="w-7 h-7 text-amber-500" />}
            {type === 'confirm' && <HelpCircle className="w-7 h-7 text-brand-primary" />}
            {type === 'info' && <Info className="w-7 h-7 text-blue-500" />}
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-xs text-dialog-text leading-relaxed whitespace-pre-wrap">{message}</p>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="bg-dialog-footer-bg border-t border-dialog-footer-border px-4 py-2.5 flex items-center justify-end gap-2">
          {isConfirm && (
            <button
              onClick={handleCancel}
              className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-4 py-1.5 rounded text-xs font-medium transition cursor-pointer"
            >
              {cancelLabel}
            </button>
          )}
          <button
            onClick={handleConfirm}
            autoFocus
            className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-1.5 rounded text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
