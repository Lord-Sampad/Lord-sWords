import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';

export const UnsavedChangesDialog: React.FC = () => {
  const {
    isExitConfirmOpen,
    setExitConfirmOpen,
    metadata,
    content,
    saveDocumentLocally,
  } = useDocumentStore();

  useEffect(() => {
    if (!isExitConfirmOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setExitConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExitConfirmOpen, setExitConfirmOpen]);

  if (!isExitConfirmOpen) return null;

  const doCloseWindow = async () => {
    setExitConfirmOpen(false);
    if (typeof window !== 'undefined' && Boolean((window as any).__TAURI_INTERNALS__)) {
      try {
        await getCurrentWindow().close();
        return;
      } catch (err) {
        console.warn('Tauri close failed:', err);
      }
    }
    window.close();
  };

  const handleSaveAndExit = () => {
    try {
      saveDocumentLocally(false);
      const currentHtml = TauriDocxService.getEngine().toHtml() || content;
      import('../../lib/exportEngine').then(({ exportToDocx }) => {
        exportToDocx(metadata.title || 'Document', currentHtml, {
          margins: metadata.margins,
          orientation: metadata.orientation as any,
        }).catch((err) => console.warn('Auto save on exit failed:', err));
      });
    } catch (err) {
      console.warn('Auto save on exit failed:', err);
    }
    doCloseWindow();
  };

  const handleDiscardAndExit = () => {
    doCloseWindow();
  };

  const handleCancel = () => {
    setExitConfirmOpen(false);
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
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 flex items-center justify-between border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <div className="w-4.5 h-4.5 bg-white rounded-[2px] shadow-xs flex items-center justify-center">
              <span className="text-brand-primary font-black text-[10px] leading-none font-sans">W</span>
            </div>
            <span className="font-semibold text-xs tracking-wide">Microsoft Word</span>
          </div>
          <button
            onClick={handleCancel}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Cancel"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-2">
          <p className="font-medium text-sm text-dialog-text">
            Want to save your changes to "{metadata.title || 'Untitled document'}"?
          </p>
          <p className="text-xs text-dialog-text-muted leading-relaxed">
            If you don't save, all changes made since your last save will be permanently lost.
          </p>
        </div>

        {/* Actions */}
        <div className="bg-dialog-footer-bg border-t border-dialog-footer-border px-4 py-2.5 flex items-center justify-end gap-2">
          <button
            onClick={handleSaveAndExit}
            autoFocus
            className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-1.5 rounded text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            Save
          </button>
          <button
            onClick={handleDiscardAndExit}
            className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 px-4 py-1.5 rounded text-xs font-medium transition cursor-pointer"
          >
            Don't Save
          </button>
          <button
            onClick={handleCancel}
            className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-4 py-1.5 rounded text-xs font-medium transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
