import { create } from 'zustand';

interface FocusModeState {
  isFocusActive: boolean;
  typewriterCentering: boolean;
  dimOpacity: number;
  sessionBaselineWords: number | null;
  sessionGoalWords: number;

  setFocusActive: (active: boolean, currentWordCount?: number) => void;
  toggleFocusActive: (currentWordCount?: number) => void;
  setTypewriterCentering: (enabled: boolean) => void;
  toggleTypewriterCentering: () => void;
  setDimOpacity: (opacity: number) => void;
  setSessionGoalWords: (goal: number) => void;
  resetSessionBaseline: (currentWordCount: number) => void;
  rebaseIfDocumentShrank: (currentWordCount: number) => void;
  syncFromPluginSettings: (settings?: Record<string, any>, currentWordCount?: number) => void;
}

export const useFocusModeStore = create<FocusModeState>((set, get) => ({
  isFocusActive: false,
  typewriterCentering: true,
  dimOpacity: 0.26,
  sessionBaselineWords: null,
  sessionGoalWords: 500,

  setFocusActive: (active, currentWordCount) =>
    set((s) => ({
      isFocusActive: active,
      sessionBaselineWords:
        active && s.sessionBaselineWords === null
          ? Math.max(0, Math.round(currentWordCount ?? 0))
          : s.sessionBaselineWords,
    })),

  toggleFocusActive: (currentWordCount) => {
    const next = !get().isFocusActive;
    get().setFocusActive(next, currentWordCount);
  },

  setTypewriterCentering: (typewriterCentering) => set({ typewriterCentering }),

  toggleTypewriterCentering: () =>
    set((s) => ({ typewriterCentering: !s.typewriterCentering })),

  setDimOpacity: (val) => {
    const num = Number(val);
    const clamped = Number.isFinite(num) ? Math.max(0.12, Math.min(0.75, num)) : 0.26;
    set({ dimOpacity: clamped });
  },

  setSessionGoalWords: (goal) => {
    const parsed = Math.max(10, Math.min(50000, Math.round(Number(goal) || 500)));
    set({ sessionGoalWords: parsed });
  },

  resetSessionBaseline: (currentWordCount) =>
    set({ sessionBaselineWords: Math.max(0, Math.round(currentWordCount || 0)) }),

  rebaseIfDocumentShrank: (currentWordCount) =>
    set((s) => {
      if (s.sessionBaselineWords === null) return s;
      if (currentWordCount < s.sessionBaselineWords) {
        return { sessionBaselineWords: Math.max(0, currentWordCount) };
      }
      return s;
    }),

  syncFromPluginSettings: (settings, currentWordCount) => {
    if (!settings) return;
    const patch: Partial<FocusModeState> = {};
    if (settings.dimOpacity !== undefined) {
      const n = Number(settings.dimOpacity);
      if (Number.isFinite(n)) patch.dimOpacity = Math.max(0.12, Math.min(0.75, n));
    }
    if (typeof settings.typewriterCentering === 'boolean') {
      patch.typewriterCentering = settings.typewriterCentering;
    }
    if (settings.defaultWordGoal !== undefined) {
      const g = Math.round(Number(settings.defaultWordGoal));
      if (Number.isFinite(g) && g >= 10) {
        patch.sessionGoalWords = Math.min(50000, g);
      }
    }
    if (Object.keys(patch).length > 0) {
      set(patch);
    }
    if (settings.autoEnableOnActivate && !get().isFocusActive && currentWordCount !== undefined) {
      get().setFocusActive(true, currentWordCount);
    }
  },
}));
