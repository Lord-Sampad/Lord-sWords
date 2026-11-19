import { create } from 'zustand';

export type CopilotProvider = 'gemini' | 'openai' | 'custom';
export type CopilotPersona = 'general' | 'executive' | 'academic' | 'creative' | 'legal' | 'technical';
export type CopilotOutputMode = 'replace' | 'insert' | 'sidepane';
export type CopilotCreativity = 'precise' | 'balanced' | 'creative';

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

  // Chat conversation
  messages: CopilotMessage[];
  isLoading: boolean;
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
  setIsLoading: (loading: boolean) => void;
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
    'You are an expert native Microsoft Word Copilot assistant. Return clean, well-formatted HTML snippets using <p>, <h1>, <h2>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <table>, <tr>, <th>, <td>, <blockquote> suitable for inserting into a document canvas. Do not wrap output in ```html code fences.',
};

export const DEFAULT_CUSTOM_PROMPTS: CustomPrompt[] = [
  {
    id: 'takeaways',
    title: 'Key Takeaways Callout',
    description: 'Extract 3-5 high-impact bulleted takeaways in a blue callout card',
    category: 'analysis',
    actionType: 'callout',
    tone: 'Executive',
    promptTemplate: 'Extract the 3-5 most critical executive takeaways and action conclusions from this text, presented in a styled summary callout box with bullet points.',
  },
  {
    id: 'eli5',
    title: 'Explain Like I\'m 5',
    description: 'Demystify complex jargon and explain intuitively with an analogy',
    category: 'content',
    actionType: 'explain',
    tone: 'Casual',
    promptTemplate: 'Explain this concept in simple, accessible plain English as if explaining to a beginner, avoiding all acronyms and using an intuitive analogy.',
  },
  {
    id: 'faq-converter',
    title: 'Convert into Q&A FAQ',
    description: 'Turn narrative text into an engaging 3-question FAQ',
    category: 'formatting',
    actionType: 'faq',
    tone: 'Professional',
    promptTemplate: 'Convert the primary information in this text into a 3-question Frequently Asked Questions (FAQ) section with clear, bold questions and concise answers.',
  },
  {
    id: 'exec-memo',
    title: 'Executive Memorandum',
    description: 'Draft a formal corporate memo with Background and Next Steps',
    category: 'content',
    actionType: 'custom',
    tone: 'Executive',
    promptTemplate: 'Draft a formal Executive Memorandum (TO, FROM, DATE, SUBJECT; Background; Strategic Rationale; Recommended Decision) synthesized from this text.',
  },
  {
    id: 'metrics-table',
    title: 'Metrics & Data Matrix',
    description: 'Extract all metrics, dates, and measurable targets into an HTML table',
    category: 'analysis',
    actionType: 'table',
    tone: 'Professional',
    promptTemplate: 'Extract all numbers, percentages, financial figures, dates, and quantitative goals from this text into a structured HTML table (Metric, Value, Context, Target).',
  },
  {
    id: 'persuasive-pitch',
    title: 'Persuasive Pitch Polish',
    description: 'Sharpen text to convince executive stakeholders',
    category: 'editing',
    actionType: 'rewrite',
    tone: 'Direct',
    promptTemplate: 'Rewrite this text to be intensely persuasive and compelling for executive decision-makers, emphasizing competitive edge, risk mitigation, and clear ROI.',
  },
];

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

function loadStoredCustomPrompts(): CustomPrompt[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PROMPTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {}
  return DEFAULT_CUSTOM_PROMPTS;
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

  setPersona: (persona: CopilotPersona) => {
    try {
      localStorage.setItem(PERSONA_KEY, persona);
    } catch {}
    set({ persona });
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

  setIsLoading: (isLoading) => set({ isLoading }),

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
  },
}));
