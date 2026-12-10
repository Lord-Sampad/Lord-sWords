import { create } from 'zustand';
import { TauriDocxService } from '../services/tauriDocxService';
import {
  isApplyingExternalSuiteSync,
  patchSuiteSettings,
  readSuiteSettingsFromLocalStorage,
} from '../lib/suiteSettings';

export type CopilotProvider = 'gemini' | 'openai' | 'custom';
export type CopilotPersona = 'general' | 'executive' | 'academic' | 'creative' | 'legal' | 'technical';
export type CopilotOutputMode = 'replace' | 'insert' | 'sidepane';
export type CopilotCreativity = 'precise' | 'balanced' | 'creative';

export interface GeneratingRect {
  page_index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  isTableCell?: boolean;
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string; // Formatted HTML or preview content
  rawText?: string;
  timestamp: number;
  action?: string;
  modelUsed?: string;
}

export interface CopilotSettings {
  provider: CopilotProvider;
  apiKey: string;
  model: string;
  customEndpoint: string;
  temperature: number;
  systemInstruction?: string;
}

export interface CustomPrompt {
  id: string;
  title: string;
  promptTemplate: string;
  actionType: string;
  category: 'editing' | 'content' | 'analysis' | 'formatting';
  tone?: string;
  icon?: string;
  description?: string;
}

export interface CopilotPendingAction {
  id: string;
  action:
    | 'draft'
    | 'rewrite'
    | 'summarize'
    | 'action_items'
    | 'proofread'
    | 'table'
    | 'translate'
    | 'elaborate'
    | 'concise'
    | 'explain'
    | 'bulletize'
    | 'numbered_steps'
    | 'callout'
    | 'faq'
    | 'custom';
  prompt: string;
  label: string;
  targetTone?: string;
  outputMode?: CopilotOutputMode;
  selectedText?: string;
  autoRun?: boolean;
  metadata?: Record<string, any>;
}

export interface PromptDialogConfig {
  title?: string;
  initialPrompt?: string;
  selectedText?: string;
  actionType?: string;
  onExecute?: (prompt: string, targetTone: string, outputMode: CopilotOutputMode) => void;
}

export interface CopilotStoreState {
  // Provider / BYOK Settings
  settings: CopilotSettings;
  isSettingsOpen: boolean;
  connectionStatus: 'idle' | 'testing' | 'valid' | 'invalid';
  connectionMessage: string;

  // Customization & Workflow Preferences
  persona: CopilotPersona;
  outputMode: CopilotOutputMode;
  creativity: CopilotCreativity;
  customPrompts: CustomPrompt[];
  isCustomPromptModalOpen: boolean;

  // Interactive Prompt Dialog Modal
  isPromptDialogOpen: boolean;
  promptDialogConfig: PromptDialogConfig | null;

  // UI state
  paneWidth: number;
  activeTone: string;

  // Chat conversation & Background AI Generation State
  messages: CopilotMessage[];
  isLoading: boolean;
  generatingMessage: string;
  generatingRects: GeneratingRect[];
  generatingSelectedText: string;
  pendingAction: CopilotPendingAction | null;

  // Actions
  setSettings: (updates: Partial<CopilotSettings>) => void;
  setSettingsOpen: (open: boolean) => void;
  setConnectionStatus: (status: 'idle' | 'testing' | 'valid' | 'invalid', message?: string) => void;
  setPersona: (persona: CopilotPersona) => void;
  setOutputMode: (mode: CopilotOutputMode) => void;
  setCreativity: (creativity: CopilotCreativity) => void;
  setPaneWidth: (width: number) => void;
  setActiveTone: (tone: string) => void;

  // Custom Prompts Management
  setCustomPromptModalOpen: (open: boolean) => void;
  addCustomPrompt: (prompt: Omit<CustomPrompt, 'id'>) => void;
  updateCustomPrompt: (id: string, updates: Partial<CustomPrompt>) => void;
  deleteCustomPrompt: (id: string) => void;
  resetCustomPrompts: () => void;

  // Prompt Dialog Management
  openPromptDialog: (config: PromptDialogConfig) => void;
  closePromptDialog: () => void;

  // Messages & Actions
  addMessage: (msg: Omit<CopilotMessage, 'id' | 'timestamp'>) => string;
  updateMessage: (id: string, updates: Partial<CopilotMessage>) => void;
  clearMessages: () => void;
  setIsLoading: (loading: boolean, message?: string, rects?: GeneratingRect[]) => void;
  startGenerating: (message?: string, rects?: GeneratingRect[], selectedText?: string) => void;
  stopGenerating: () => void;
  triggerAction: (action: CopilotPendingAction) => void;
  clearPendingAction: () => void;
  resetSettings: () => void;
}

const STORAGE_KEY = 'wordcraft_copilot_settings';
const WIDTH_STORAGE_KEY = 'wordcraft_copilot_pane_width';
const CUSTOM_PROMPTS_KEY = 'wordcraft_copilot_custom_prompts';
const PERSONA_KEY = 'wordcraft_copilot_persona';
const OUTPUT_MODE_KEY = 'wordcraft_copilot_output_mode';
const CREATIVITY_KEY = 'wordcraft_copilot_creativity';

const DEFAULT_SETTINGS: CopilotSettings = {
  provider: 'gemini',
  apiKey: '',
  model: 'gemini-2.5-flash',
  customEndpoint: 'http://localhost:11434/v1',
  temperature: 0.7,
  systemInstruction:
    'You are an expert native Signet Word writing assistant. Return clean, well-formatted HTML snippets using <p>, <h1>, <h2>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <table>, <tr>, <th>, <td>, <blockquote> suitable for inserting into a document canvas. Do not wrap output in ```html code fences.',
};

export const DEFAULT_CUSTOM_PROMPTS: CustomPrompt[] = [];

const LEGACY_PRELOADED_IDS = new Set([
  'takeaways',
  'eli5',
  'faq-converter',
  'exec-memo',
  'metrics-table',
  'persuasive-pitch',
]);

function loadStoredSettings(): CopilotSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.model === 'gemini-3.8-flash') {
        parsed.model = 'gemini-2.5-flash';
      }
      const merged = { ...DEFAULT_SETTINGS, ...parsed };
      if (!merged.apiKey) {
        const suiteAi = readSuiteSettingsFromLocalStorage()?.ai;
        if (suiteAi?.apiKey) {
          return {
            ...merged,
            provider: suiteAi.provider || merged.provider,
            apiKey: suiteAi.apiKey,
            model: suiteAi.model || merged.model,
            customEndpoint: suiteAi.customEndpoint || merged.customEndpoint,
            temperature: suiteAi.temperature ?? merged.temperature,
          };
        }
      }
      return merged;
    }
    const suiteAi = readSuiteSettingsFromLocalStorage()?.ai;
    if (suiteAi) {
      return {
        ...DEFAULT_SETTINGS,
        provider: suiteAi.provider || DEFAULT_SETTINGS.provider,
        apiKey: suiteAi.apiKey || '',
        model: suiteAi.model || DEFAULT_SETTINGS.model,
        customEndpoint: suiteAi.customEndpoint || DEFAULT_SETTINGS.customEndpoint,
        temperature: suiteAi.temperature ?? DEFAULT_SETTINGS.temperature,
      };
    }
  } catch (err) {
    console.warn('Failed to load copilot settings from localStorage', err);
  }
  return DEFAULT_SETTINGS;
}

function loadStoredCustomPrompts(): CustomPrompt[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PROMPTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((p: any) => p && p.id && !LEGACY_PRELOADED_IDS.has(p.id));
      }
    }
  } catch {}
  return [];
}

function loadStoredWidth(): number {
  try {
    const raw = localStorage.getItem(WIDTH_STORAGE_KEY);
    if (raw) {
      const val = parseInt(raw, 10);
      if (!isNaN(val) && val >= 300 && val <= 700) {
        return val;
      }
    }
  } catch {}
  return 384;
}

function loadStoredPersona(): CopilotPersona {
  try {
    const raw = localStorage.getItem(PERSONA_KEY);
    if (raw && ['general', 'executive', 'academic', 'creative', 'legal', 'technical'].includes(raw)) {
      return raw as CopilotPersona;
    }
  } catch {}
  return 'general';
}

function loadStoredOutputMode(): CopilotOutputMode {
  try {
    const raw = localStorage.getItem(OUTPUT_MODE_KEY);
    if (raw && ['replace', 'insert', 'sidepane'].includes(raw)) {
      return raw as CopilotOutputMode;
    }
  } catch {}
  return 'replace';
}

function loadStoredCreativity(): CopilotCreativity {
  try {
    const raw = localStorage.getItem(CREATIVITY_KEY);
    if (raw && ['precise', 'balanced', 'creative'].includes(raw)) {
      return raw as CopilotCreativity;
    }
  } catch {}
  return 'balanced';
}

export const useCopilotStore = create<CopilotStoreState>((set, get) => ({
  settings: loadStoredSettings(),
  isSettingsOpen: false,
  connectionStatus: 'idle',
  connectionMessage: '',
  paneWidth: loadStoredWidth(),
  activeTone: 'Professional',
  persona: loadStoredPersona(),
  outputMode: loadStoredOutputMode(),
  creativity: loadStoredCreativity(),
  customPrompts: loadStoredCustomPrompts(),
  isCustomPromptModalOpen: false,
  isPromptDialogOpen: false,
  promptDialogConfig: null,
  messages: [],
  isLoading: false,
  generatingMessage: '',
  generatingRects: [],
  generatingSelectedText: '',
  pendingAction: null,

  setSettings: (updates: Partial<CopilotSettings>) => {
    const nextSettings = { ...get().settings, ...updates };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
    } catch (e) {
      console.warn('Failed to save copilot settings to localStorage', e);
    }
    set({ settings: nextSettings, connectionStatus: 'idle', connectionMessage: '' });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({
        ai: {
          provider: nextSettings.provider,
          apiKey: nextSettings.apiKey,
          model: nextSettings.model,
          customEndpoint: nextSettings.customEndpoint,
          temperature: nextSettings.temperature,
        },
      });
    }
  },

  setSettingsOpen: (open: boolean) => set({ isSettingsOpen: open }),

  setConnectionStatus: (status, message = '') =>
    set({ connectionStatus: status, connectionMessage: message }),

  setPersona: (persona: CopilotPersona) => {
    try {
      localStorage.setItem(PERSONA_KEY, persona);
    } catch {}
    set({ persona });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({ ai: { persona } });
    }
  },

  setOutputMode: (outputMode: CopilotOutputMode) => {
    try {
      localStorage.setItem(OUTPUT_MODE_KEY, outputMode);
    } catch {}
    set({ outputMode });
  },

  setCreativity: (creativity: CopilotCreativity) => {
    const tempMap = { precise: 0.2, balanced: 0.7, creative: 1.0 };
    const temp = tempMap[creativity] ?? 0.7;
    try {
      localStorage.setItem(CREATIVITY_KEY, creativity);
    } catch {}
    set((state) => ({
      creativity,
      settings: { ...state.settings, temperature: temp },
    }));
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({ ai: { creativity, temperature: temp } });
    }
  },

  setPaneWidth: (width: number) => {
    const clamped = Math.max(300, Math.min(width, 700));
    try {
      localStorage.setItem(WIDTH_STORAGE_KEY, clamped.toString());
    } catch {}
    set({ paneWidth: clamped });
  },

  setActiveTone: (tone: string) => set({ activeTone: tone }),

  setCustomPromptModalOpen: (open: boolean) => set({ isCustomPromptModalOpen: open }),

  addCustomPrompt: (prompt) => {
    const id = `prompt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newPrompt: CustomPrompt = { ...prompt, id };
    const updated = [...get().customPrompts, newPrompt];
    try {
      localStorage.setItem(CUSTOM_PROMPTS_KEY, JSON.stringify(updated));
    } catch {}
    set({ customPrompts: updated });
  },

  updateCustomPrompt: (id, updates) => {
    const updated = get().customPrompts.map((p) => (p.id === id ? { ...p, ...updates } : p));
    try {
      localStorage.setItem(CUSTOM_PROMPTS_KEY, JSON.stringify(updated));
    } catch {}
    set({ customPrompts: updated });
  },

  deleteCustomPrompt: (id) => {
    const updated = get().customPrompts.filter((p) => p.id !== id);
    try {
      localStorage.setItem(CUSTOM_PROMPTS_KEY, JSON.stringify(updated));
    } catch {}
    set({ customPrompts: updated });
  },

  resetCustomPrompts: () => {
    try {
      localStorage.setItem(CUSTOM_PROMPTS_KEY, JSON.stringify(DEFAULT_CUSTOM_PROMPTS));
    } catch {}
    set({ customPrompts: DEFAULT_CUSTOM_PROMPTS });
  },

  openPromptDialog: (config) => set({ isPromptDialogOpen: true, promptDialogConfig: config }),
  closePromptDialog: () => set({ isPromptDialogOpen: false, promptDialogConfig: null }),

  addMessage: (msg) => {
    const id = `copilot-msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newMsg: CopilotMessage = {
      ...msg,
      id,
      timestamp: Date.now(),
    };
    set((state) => ({ messages: [...state.messages, newMsg] }));
    return id;
  },

  updateMessage: (id, updates) => {
    set((state) => ({
      messages: state.messages.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    }));
  },

  clearMessages: () => set({ messages: [], pendingAction: null }),

  setIsLoading: (isLoading, message = 'Generating...', rects) => {
    if (isLoading) {
      let activeRects = rects || get().generatingRects;
      let selText = get().generatingSelectedText;
      if (!activeRects || activeRects.length === 0) {
        try {
          const engine = TauriDocxService.getEngine();
          if (engine) {
            const currentSelRects = engine.getSelectionRects();
            if (currentSelRects && currentSelRects.length > 0) {
              activeRects = currentSelRects.map((r) => ({
                page_index: r.page_index,
                x: r.x,
                y: r.y,
                width: r.width,
                height: r.height,
                isTableCell: r.isTableCell,
              }));
              selText = engine.getSelectedText() || '';
            } else {
              const caret = engine.getCaretRect();
              if (caret) {
                activeRects = [{
                  page_index: caret.page_index,
                  x: caret.x,
                  y: caret.y,
                  width: Math.max(120, 240),
                  height: caret.height || 20,
                }];
              }
            }
          }
        } catch (e) {
          console.warn('Could not snapshot selection rects for AI generation overlay', e);
        }
      }
      set({
        isLoading: true,
        generatingMessage: message,
        generatingRects: activeRects || [],
        generatingSelectedText: selText || '',
      });
    } else {
      set({
        isLoading: false,
        generatingMessage: '',
        generatingRects: [],
        generatingSelectedText: '',
      });
    }
  },

  startGenerating: (message = 'Generating...', rects, selectedText) => {
    get().setIsLoading(true, message, rects);
    if (selectedText) {
      set({ generatingSelectedText: selectedText });
    }
  },

  stopGenerating: () => {
    get().setIsLoading(false);
  },

  triggerAction: (action) => set({ pendingAction: action }),

  clearPendingAction: () => set({ pendingAction: null }),

  resetSettings: () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(PERSONA_KEY);
      localStorage.removeItem(OUTPUT_MODE_KEY);
      localStorage.removeItem(CREATIVITY_KEY);
    } catch {}
    set({
      settings: DEFAULT_SETTINGS,
      persona: 'general',
      outputMode: 'replace',
      creativity: 'balanced',
      connectionStatus: 'idle',
      connectionMessage: '',
    });
    if (!isApplyingExternalSuiteSync()) {
      void patchSuiteSettings({
        ai: {
          provider: DEFAULT_SETTINGS.provider,
          apiKey: '',
          model: DEFAULT_SETTINGS.model,
          customEndpoint: DEFAULT_SETTINGS.customEndpoint,
          temperature: DEFAULT_SETTINGS.temperature,
          persona: 'general',
          creativity: 'balanced',
        },
      });
    }
  },
}));
