import { useEffect, useRef } from 'react';
import { useDocumentStore } from '../store/documentStore';

export const AUTOSAVE_INTERVAL_SECONDS = 30;

/**
 * Custom hook to run a periodic auto-save mechanism every 30 seconds.
 * Serializes the current document state and HTML content to localStorage
 * and creates a disaster-recovery backup snapshot to prevent any data loss.
 */
export function useAutoSave() {
  const {
    isAutoSaveEnabled,
    hasUnsavedChanges,
    saveDocumentLocally,
    setIsAutoSaving,
    autoSaveCountdownSeconds,
    setAutoSaveCountdown,
  } = useDocumentStore();

  const countdownRef = useRef(AUTOSAVE_INTERVAL_SECONDS);

  // Sync ref with store state
  useEffect(() => {
    countdownRef.current = autoSaveCountdownSeconds;
  }, [autoSaveCountdownSeconds]);

  // Periodic 30-second auto-save interval and countdown
  useEffect(() => {
    if (!isAutoSaveEnabled) return;

    const timer = setInterval(() => {
      const nextCount = countdownRef.current - 1;

      if (nextCount <= 0) {
        // Reset countdown to 30 seconds
        countdownRef.current = AUTOSAVE_INTERVAL_SECONDS;
        setAutoSaveCountdown(AUTOSAVE_INTERVAL_SECONDS);

        const state = useDocumentStore.getState();
        if (state.hasUnsavedChanges && state.isAutoSaveEnabled) {
          // Visual saving indicator
          state.setIsAutoSaving(true);
          setTimeout(() => {
            state.saveDocumentLocally(true);
          }, 350);
        }
      } else {
        countdownRef.current = nextCount;
        setAutoSaveCountdown(nextCount);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isAutoSaveEnabled, setAutoSaveCountdown]);

  // Zero-loss protection: auto-save on tab close, reload, or tab blur
  useEffect(() => {
    const handleBeforeUnload = () => {
      const state = useDocumentStore.getState();
      if (state.hasUnsavedChanges) {
        state.saveDocumentLocally(true);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const state = useDocumentStore.getState();
        if (state.hasUnsavedChanges) {
          state.saveDocumentLocally(true);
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
