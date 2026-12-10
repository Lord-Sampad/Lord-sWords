import { create } from 'zustand';

export type BanglaKeyboardLayoutId = 'avro' | 'probhat' | 'national' | 'bijoy_unicode';

export const BANGLA_LAYOUT_LABELS: Record<BanglaKeyboardLayoutId, string> = {
  avro: 'Avro Phonetic (অভ্র)',
  probhat: 'Probhat (প্রভাত)',
  national: 'National / Jatiya (জাতীয়)',
  bijoy_unicode: 'Bijoy Unicode (বিজয়)',
};

export interface BanglaTypingState {
  isTypingActive: boolean;
  activeLayout: BanglaKeyboardLayoutId;
  activeBanglaFont: string;
  autoApplyBanglaFont: boolean;
  useBanglaNumerals: boolean;
  showLivePhoneticPreview: boolean;
  fontsLoaded: boolean;

  // Live Avro phonetic composition buffer before commit
  phoneticBuffer: string;
  lastConvertedBangla: string;
  phoneticCandidates: string[];

  // Dialog states
  isKeyboardDialogOpen: boolean;
  isConjunctsDialogOpen: boolean;
  isConverterDialogOpen: boolean;
  converterInitialDirection: 'english_to_bangla' | 'bijoy_to_unicode' | 'unicode_to_bijoy';

  setTypingActive: (active: boolean) => void;
  toggleTypingActive: () => void;
  setActiveLayout: (layout: BanglaKeyboardLayoutId) => void;
  setActiveBanglaFont: (font: string) => void;
  setAutoApplyBanglaFont: (enabled: boolean) => void;
  setUseBanglaNumerals: (enabled: boolean) => void;
  setShowLivePhoneticPreview: (enabled: boolean) => void;
  setFontsLoaded: (loaded: boolean) => void;

  setPhoneticSession: (buffer: string, bangla: string, candidates: string[]) => void;
  clearPhoneticSession: () => void;

  setKeyboardDialogOpen: (open: boolean) => void;
  setConjunctsDialogOpen: (open: boolean) => void;
  setConverterDialogOpen: (
    open: boolean,
    direction?: 'english_to_bangla' | 'bijoy_to_unicode' | 'unicode_to_bijoy'
  ) => void;
  hydrateFromSettings: (settings?: Record<string, any>) => void;
  closeAllBanglaDialogs: () => void;
}

export const useBanglaTypingStore = create<BanglaTypingState>((set) => ({
  isTypingActive: false,
  activeLayout: 'avro',
  activeBanglaFont: 'Noto Sans Bengali',
  autoApplyBanglaFont: true,
  useBanglaNumerals: true,
  showLivePhoneticPreview: true,
  fontsLoaded: false,

  phoneticBuffer: '',
  lastConvertedBangla: '',
  phoneticCandidates: [],

  isKeyboardDialogOpen: false,
  isConjunctsDialogOpen: false,
  isConverterDialogOpen: false,
  converterInitialDirection: 'bijoy_to_unicode',

  setTypingActive: (isTypingActive) =>
    set({
      isTypingActive,
      phoneticBuffer: '',
      lastConvertedBangla: '',
      phoneticCandidates: [],
    }),

  toggleTypingActive: () =>
    set((s) => ({
      isTypingActive: !s.isTypingActive,
      phoneticBuffer: '',
      lastConvertedBangla: '',
      phoneticCandidates: [],
    })),

  setActiveLayout: (activeLayout) =>
    set({
      activeLayout,
      phoneticBuffer: '',
      lastConvertedBangla: '',
      phoneticCandidates: [],
    }),

  setActiveBanglaFont: (activeBanglaFont) => set({ activeBanglaFont }),
  setAutoApplyBanglaFont: (autoApplyBanglaFont) => set({ autoApplyBanglaFont }),
  setUseBanglaNumerals: (useBanglaNumerals) => set({ useBanglaNumerals }),
  setShowLivePhoneticPreview: (showLivePhoneticPreview) => set({ showLivePhoneticPreview }),
  setFontsLoaded: (fontsLoaded) => set({ fontsLoaded }),

  setPhoneticSession: (phoneticBuffer, lastConvertedBangla, phoneticCandidates) =>
    set({ phoneticBuffer, lastConvertedBangla, phoneticCandidates }),

  clearPhoneticSession: () =>
    set({ phoneticBuffer: '', lastConvertedBangla: '', phoneticCandidates: [] }),

  setKeyboardDialogOpen: (isKeyboardDialogOpen) => set({ isKeyboardDialogOpen }),
  setConjunctsDialogOpen: (isConjunctsDialogOpen) => set({ isConjunctsDialogOpen }),
  setConverterDialogOpen: (isConverterDialogOpen, direction) =>
    set((s) => ({
      isConverterDialogOpen,
      converterInitialDirection: direction ?? s.converterInitialDirection,
    })),

  hydrateFromSettings: (settings) => {
    if (!settings) return;
    set((prev) => ({
      activeLayout: (settings.defaultLayout as BanglaKeyboardLayoutId) || prev.activeLayout,
      activeBanglaFont: settings.defaultFont || prev.activeBanglaFont,
      autoApplyBanglaFont:
        settings.autoApplyBanglaFont !== undefined ? Boolean(settings.autoApplyBanglaFont) : prev.autoApplyBanglaFont,
      useBanglaNumerals:
        settings.useBanglaNumerals !== undefined ? Boolean(settings.useBanglaNumerals) : prev.useBanglaNumerals,
      showLivePhoneticPreview:
        settings.showLivePhoneticPreview !== undefined
          ? Boolean(settings.showLivePhoneticPreview)
          : prev.showLivePhoneticPreview,
      isTypingActive:
        settings.typingEnabledByDefault !== undefined
          ? Boolean(settings.typingEnabledByDefault)
          : prev.isTypingActive,
    }));
  },

  closeAllBanglaDialogs: () =>
    set({
      isKeyboardDialogOpen: false,
      isConjunctsDialogOpen: false,
      isConverterDialogOpen: false,
      phoneticBuffer: '',
      lastConvertedBangla: '',
      phoneticCandidates: [],
    }),
}));
