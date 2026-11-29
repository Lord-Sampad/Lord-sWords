import { useEffect } from 'react';
import { useDocumentStore } from '../store/documentStore';

export const AUTOSAVE_INTERVAL_SECONDS = 30;

/**
 * Custom hook to run a periodic auto-save mechanism using the user's configured
 * AutoSave interval (`autoSaveIntervalSeconds`: 15s / 30s / 1min / 2min / 5min / Disabled).
 * Serializes the current document state and HTML content to localStorage
 * and creates a disaster-recovery backup snapshot to prevent any data loss.
 */
export function useAutoSave() {
  const isAutoSaveEnabled = useDocumentStore((state) => state.isAutoSaveEnabled);
  const autoSaveIntervalSeconds = useDocumentStore((state) => state.autoSaveIntervalSeconds);

  useEffect(() => {
    if (!isAutoSaveEnabled || !autoSaveIntervalSeconds || autoSaveIntervalSeconds <= 0) {
      return;
    }

    const timer = setInterval(() => {
      const state = useDocumentStore.getState();
      if (state.hasUnsavedChanges && state.isAutoSaveEnabled && state.autoSaveIntervalSeconds > 0) {
        // Visual saving indicator
        state.setIsAutoSaving(true);
        setTimeout(() => {
          state.saveDocumentLocally(true);
        }, 350);
      }
    }, autoSaveIntervalSeconds * 1000);

    return () => clearInterval(timer);
  }, [isAutoSaveEnabled, autoSaveIntervalSeconds]);

  // Zero-loss protection: only auto-save if auto-save is enabled; otherwise preserve unsaved status!
  useEffect(() => {
    const handleBeforeUnload = () => {
      const state = useDocumentStore.getState();
      if (state.isAutoSaveEnabled && state.autoSaveIntervalSeconds > 0 && state.hasUnsavedChanges) {
        state.saveDocumentLocally(true);
      } else if (state.hasUnsavedChanges) {
        state.saveCrashRecoveryBackup();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const state = useDocumentStore.getState();
        if (state.isAutoSaveEnabled && state.autoSaveIntervalSeconds > 0 && state.hasUnsavedChanges) {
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
