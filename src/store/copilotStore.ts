import { create } from 'zustand';

export type CopilotProvider = 'gemini' | 'openai' | 'custom';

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
    | 'custom';
  prompt: string;
  label: string;
  targetTone?: string;
  autoRun?: boolean;
  metadata?: Record<string, any>;
}

export interface CopilotStoreState {
  // Provider / BYOK Settings
  settings: CopilotSettings;
  isSettingsOpen: boolean;
  connectionStatus: 'idle' | 'testing' | 'valid' | 'invalid';
  connectionMessage: string;

  // UI state
  paneWidth: number;
  activeTone: string;

  // Chat conversation
  messages: CopilotMessage[];
  isLoading: boolean;
  pendingAction: CopilotPendingAction | null;

  // Actions
  setSettings: (updates: Partial<CopilotSettings>) => void;
  setSettingsOpen: (open: boolean) => void;
  setConnectionStatus: (status: 'idle' | 'testing' | 'valid' | 'invalid', message?: string) => void;
  setPaneWidth: (width: number) => void;
  setActiveTone: (tone: string) => void;
  addMessage: (msg: Omit<CopilotMessage, 'id' | 'timestamp'>) => string;
  updateMessage: (id: string, updates: Partial<CopilotMessage>) => void;
  clearMessages: () => void;
  setIsLoading: (loading: boolean) => void;
  triggerAction: (action: CopilotPendingAction) => void;
  clearPendingAction: () => void;
  resetSettings: () => void;
}

const STORAGE_KEY = 'wordcraft_copilot_settings';
const WIDTH_STORAGE_KEY = 'wordcraft_copilot_pane_width';

const DEFAULT_SETTINGS: CopilotSettings = {
  provider: 'gemini',
  apiKey: '',
  model: 'gemini-2.5-flash',
  customEndpoint: 'http://localhost:11434/v1',
  temperature: 0.7,
  systemInstruction:
    'You are an expert native Microsoft Word Copilot assistant. Return clean, well-formatted HTML snippets using <p>, <h1>, <h2>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <table>, <tr>, <th>, <td>, <blockquote> suitable for inserting into a document canvas. Do not wrap output in ```html code fences.',
};

function loadStoredSettings(): CopilotSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.model === 'gemini-3.8-flash') {
        parsed.model = 'gemini-2.5-flash';
      }
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (err) {
    console.warn('Failed to load copilot settings from localStorage', err);
  }
  return DEFAULT_SETTINGS;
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
  return 384; // standard w-96
}

export const useCopilotStore = create<CopilotStoreState>((set, get) => ({
  settings: loadStoredSettings(),
  isSettingsOpen: false,
  connectionStatus: 'idle',
  connectionMessage: '',
  paneWidth: loadStoredWidth(),
  activeTone: 'Professional',
  messages: [],
  isLoading: false,
  pendingAction: null,

  setSettings: (updates: Partial<CopilotSettings>) => {
    const nextSettings = { ...get().settings, ...updates };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
    } catch (e) {
      console.warn('Failed to save copilot settings to localStorage', e);
    }
    set({ settings: nextSettings, connectionStatus: 'idle', connectionMessage: '' });
  },

  setSettingsOpen: (open: boolean) => set({ isSettingsOpen: open }),

  setConnectionStatus: (status, message = '') =>
    set({ connectionStatus: status, connectionMessage: message }),

  setPaneWidth: (width: number) => {
    const clamped = Math.max(300, Math.min(width, 700));
    try {
      localStorage.setItem(WIDTH_STORAGE_KEY, clamped.toString());
    } catch {}
    set({ paneWidth: clamped });
  },

  setActiveTone: (tone: string) => set({ activeTone: tone }),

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

  setIsLoading: (isLoading) => set({ isLoading }),

  triggerAction: (action) => set({ pendingAction: action }),

  clearPendingAction: () => set({ pendingAction: null }),

  resetSettings: () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    set({
      settings: DEFAULT_SETTINGS,
      connectionStatus: 'idle',
      connectionMessage: '',
    });
  },
}));
