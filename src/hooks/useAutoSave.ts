import { useEffect } from 'react';
import { useDocumentStore } from '../store/documentStore';

export const AUTOSAVE_INTERVAL_SECONDS = 30;

/**
 * Custom hook to run a periodic auto-save mechanism every 30 seconds.
 * Serializes the current document state and HTML content to localStorage
 * and creates a disaster-recovery backup snapshot to prevent any data loss.
 */
export function useAutoSave() {
  const isAutoSaveEnabled = useDocumentStore((state) => state.isAutoSaveEnabled);

  // Periodic 30-second auto-save interval (no 1-second interval thrashing)
  useEffect(() => {
    if (!isAutoSaveEnabled) return;

    const timer = setInterval(() => {
      const state = useDocumentStore.getState();
      if (state.hasUnsavedChanges && state.isAutoSaveEnabled) {
        // Visual saving indicator
        state.setIsAutoSaving(true);
        setTimeout(() => {
          state.saveDocumentLocally(true);
        }, 350);
      }
    }, AUTOSAVE_INTERVAL_SECONDS * 1000);

    return () => clearInterval(timer);
  }, [isAutoSaveEnabled]);

  // Zero-loss protection: only auto-save if auto-save is enabled; otherwise preserve unsaved status!
  useEffect(() => {
    const handleBeforeUnload = () => {
      const state = useDocumentStore.getState();
      if (state.isAutoSaveEnabled && state.hasUnsavedChanges) {
        state.saveDocumentLocally(true);
      } else if (state.hasUnsavedChanges) {
        state.saveCrashRecoveryBackup();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const state = useDocumentStore.getState();
        if (state.isAutoSaveEnabled && state.hasUnsavedChanges) {
          state.saveDocumentLocally(true);
        } else if (state.hasUnsavedChanges) {
          state.saveCrashRecoveryBackup();
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);
}
