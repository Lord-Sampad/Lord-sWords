import React, { useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { TauriDocxService } from '../../services/tauriDocxService';

export const CloseTabConfirmDialog: React.FC = () => {
  const tab = useDocumentStore((state) => state.tabToCloseConfirm);
  const setTabToCloseConfirm = useDocumentStore((state) => state.setTabToCloseConfirm);
  const closeDocumentTab = useDocumentStore((state) => state.closeDocumentTab);
  const saveDocumentLocally = useDocumentStore((state) => state.saveDocumentLocally);
  const activeTabId = useDocumentStore((state) => state.activeTabId);
  const activeMetadata = useDocumentStore((state) => state.metadata);
  const activeContent = useDocumentStore((state) => state.content);

  useEffect(() => {
    if (!tab) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setTabToCloseConfirm(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tab, setTabToCloseConfirm]);

  if (!tab) return null;

  const handleCancel = () => {
    setTabToCloseConfirm(null);
  };

  const handleDiscardAndClose = () => {
    const tabId = tab.id;
    setTabToCloseConfirm(null);
    closeDocumentTab(tabId);
  };

  const handleSaveAndClose = () => {
    const tabId = tab.id;
    try {
      if (tabId === activeTabId) {
        saveDocumentLocally(false);
        const currentHtml = TauriDocxService.getEngine().toHtml() || activeContent;
        import('../../lib/exportEngine').then(({ exportToDocx }) => {
          exportToDocx(activeMetadata.title || tab.title || 'Document', currentHtml, {
            margins: activeMetadata.margins,
            orientation: activeMetadata.orientation as any,
          }).catch((err) => console.warn('Save on close tab failed:', err));
        });
      } else {
        // Background tab saving
        const state = useDocumentStore.getState();
        const updatedTabs = (state.documentTabs || []).map((t) =>
          t.id === tabId ? { ...t, hasUnsavedChanges: false } : t
        );
        useDocumentStore.setState({ documentTabs: updatedTabs });
      }
    } catch (err) {
      console.warn('Auto save on tab close failed:', err);
    }
    setTabToCloseConfirm(null);
    closeDocumentTab(tabId);
  };

  const docTitle = tab.title || 'Untitled document';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 select-none animate-in fade-in duration-100 no-print"
      onClick={handleCancel}
    >
      <div
        className="bg-dialog-bg text-dialog-text rounded-lg shadow-2xl border border-dialog-border w-full max-w-md overflow-hidden text-xs animate-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Titlebar */}
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 flex items-center justify-between border-b border-dialog-border select-none">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-white rounded-[2px] shadow-xs flex items-center justify-center">
              <span className="text-brand-primary font-black text-[9px] leading-none font-sans">W</span>
            </div>
            <span className="font-semibold text-xs tracking-wide">Microsoft Word</span>
          </div>
          <button
            onClick={handleCancel}
            className="w-7 h-7 flex items-center justify-center rounded text-dialog-text-muted hover:text-dialog-text hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            title="Cancel (Esc)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex items-start gap-4">
          <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700/60 flex items-center justify-center shrink-0 text-amber-600 dark:text-amber-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 flex-1">
            <p className="font-semibold text-sm text-dialog-text">
              Want to save your changes to "{docTitle}"?
            </p>
            <p className="text-xs text-dialog-text-muted leading-relaxed">
              If you don't save, all your recent changes to this document tab will be permanently lost.
            </p>
          </div>
        </div>

        {/* Footer with Save, Don't Save, and Cancel */}
        <div className="bg-dialog-footer-bg px-4 py-3 flex items-center justify-end gap-2 border-t border-dialog-border">
          <button
            onClick={handleSaveAndClose}
            className="px-4 py-1.5 bg-brand-primary hover:bg-brand-primary-hover text-white rounded font-medium text-xs shadow-xs cursor-pointer transition min-w-[75px]"
          >
            Save
          </button>
          <button
            onClick={handleDiscardAndClose}
            className="px-4 py-1.5 bg-dialog-btn-secondary-bg hover:bg-red-600 hover:text-white text-dialog-btn-secondary-text border border-dialog-btn-secondary-border rounded font-medium text-xs cursor-pointer transition min-w-[75px]"
          >
            Don't Save
          </button>
          <button
            onClick={handleCancel}
            className="px-4 py-1.5 bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border rounded font-medium text-xs cursor-pointer transition min-w-[75px]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
