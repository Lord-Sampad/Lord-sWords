import { create } from 'zustand';
import {
  DocumentMetadata,
  ActiveFormatting,
  RibbonTab,
  PageMargins,
  PageOrientation,
  PageSize,
  RecentDocumentItem,
  PageNumberFormat,
  PageNumberPosition,
  BackstageSection,
} from '../types/document';
import { DOCUMENT_TEMPLATES } from '../lib/templates';

interface DocumentState {
  // Document data
  metadata: DocumentMetadata;
  content: string;
  hasUnsavedChanges: boolean;

  // History for Undo / Redo
  history: string[];
  historyIndex: number;

  // UI state
  activeTab: RibbonTab;
  isBackstageOpen: boolean;
  backstageActiveSection: BackstageSection;
  isCopilotOpen: boolean;
  isFindReplaceOpen: boolean;
  isStatsOpen: boolean;
  isDesktopModalOpen: boolean;
  isRulerVisible: boolean;
  isDarkCanvas: boolean;
  isReadMode: boolean;
  setReadMode: (enabled: boolean) => void;
  toggleReadMode: () => void;
  findQuery: string;
  replaceQuery: string;

  // Formatting state of current cursor selection
  activeFormatting: ActiveFormatting;

  // Recent files library stored locally
  recentDocuments: RecentDocumentItem[];
  isPageNumberModalOpen: boolean;

  // Ribbon Collapse State
  isRibbonCollapsed: boolean;
  toggleRibbonCollapsed: () => void;
  setRibbonCollapsed: (collapsed: boolean) => void;

  // Formatting Marks ¶
  showFormattingMarks: boolean;
  toggleFormattingMarks: () => void;

  // Format Painter
  isFormatPainterActive: boolean;
  copiedStyle: Record<string, string> | null;
  setFormatPainter: (active: boolean, style?: Record<string, string> | null) => void;

  // Dialog states for corner launchers (Clipboard, Font, Paragraph, Styles)
  isClipboardDialogOpen: boolean;
  setClipboardDialogOpen: (open: boolean) => void;
  isFontDialogOpen: boolean;
  setFontDialogOpen: (open: boolean) => void;
  isParagraphDialogOpen: boolean;
  setParagraphDialogOpen: (open: boolean) => void;
  isStylesPaneOpen: boolean;
  setStylesPaneOpen: (open: boolean) => void;

  // Real-time Spellcheck & Proofing
  isSpellCheckEnabled: boolean;
  spellErrorCount: number;
  isSpellingDialogOpen: boolean;
  setSpellCheckEnabled: (enabled: boolean) => void;
  toggleSpellCheck: () => void;
  setSpellErrorCount: (count: number) => void;
  setSpellingDialogOpen: (open: boolean) => void;
  replaceDocumentWord: (oldWord: string, newWord: string, replaceAll?: boolean) => void;

  // Actions
  setContent: (content: string, addToHistory?: boolean) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  setTitle: (title: string) => void;
  setZoom: (zoom: number) => void;
  setMargins: (margins: PageMargins) => void;
  setOrientation: (orientation: PageOrientation) => void;
  setPageSize: (size: PageSize) => void;
  setPageNumberFormat: (format: PageNumberFormat) => void;
  setPageNumberPosition: (pos: PageNumberPosition) => void;

  setActiveTab: (tab: RibbonTab) => void;
  setBackstageOpen: (open: boolean, section?: BackstageSection) => void;
  setCopilotOpen: (open: boolean) => void;
  setFindReplaceOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  setDesktopModalOpen: (open: boolean) => void;
  setPageNumberModalOpen: (open: boolean) => void;
  toggleRuler: () => void;
  toggleDarkCanvas: () => void;

  setFindQuery: (q: string) => void;
  setReplaceQuery: (q: string) => void;

  setActiveFormatting: (formatting: Partial<ActiveFormatting>) => void;

  // Auto-Save Configuration & State
  isAutoSaveEnabled: boolean;
  lastAutoSavedAt: string | null;
  isAutoSaving: boolean;
  autoSaveCountdownSeconds: number;
  setAutoSaveEnabled: (enabled: boolean) => void;
  toggleAutoSave: () => void;
  setIsAutoSaving: (isSaving: boolean) => void;
  setAutoSaveCountdown: (seconds: number) => void;

  loadTemplate: (templateId: string) => void;
  loadDocument: (title: string, htmlContent: string) => void;
  saveDocumentLocally: (isAutoSave?: boolean) => void;
  deleteRecentDocument: (id: string) => void;
}

const STORAGE_KEY_RECENT = 'docuword_recent_docs_v1';
const STORAGE_KEY_CURRENT = 'docuword_current_doc_v1';
const STORAGE_KEY_AUTOSAVE_BACKUP = 'docuword_autosave_backup_v1';

// Calculate text statistics from HTML
function computeStats(html: string) {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  const text = (tempDiv.innerText || tempDiv.textContent || '').trim();
  const words = text ? text.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const charCount = text.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  return { wordCount, charCount, readingTimeMinutes };
}

// Load recents from localStorage
function loadInitialRecents(): RecentDocumentItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RECENT);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load recent documents:', e);
  }
  return [
    {
      id: 'template-exec',
      title: 'Quarterly Strategic Performance Report',
      updatedAt: new Date(Date.now() - 3600000 * 2).toLocaleDateString(),
      wordCount: 284,
      previewSnippet: 'Prepared by Executive Strategy Team · Confidential · Microsoft Word Format...',
    },
    {
      id: 'template-academic',
      title: 'Deterministic Local Document Computation',
      updatedAt: new Date(Date.now() - 86400000).toLocaleDateString(),
      wordCount: 195,
      previewSnippet: 'Modern cloud-dependent word processors introduce latency, privacy concerns...',
    },
  ];
}

// Load previously saved document from localStorage if available
function loadInitialCurrentDoc(): { metadata: DocumentMetadata; content: string; savedAt?: string } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CURRENT);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.content === 'string' && parsed.metadata) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load initial current document:', e);
  }
  return null;
}

const savedDoc = loadInitialCurrentDoc();
const initialTemplate = DOCUMENT_TEMPLATES.find((t) => t.id === 'executive_report') || DOCUMENT_TEMPLATES[0];
const initialContent = savedDoc ? savedDoc.content : initialTemplate.htmlContent;
const initialStats = computeStats(initialContent);

const defaultMetadata: DocumentMetadata = {
  id: 'doc-initial',
  title: 'Quarterly Strategic Performance Report',
  author: 'Executive User',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  wordCount: initialStats.wordCount,
  charCount: initialStats.charCount,
  readingTimeMinutes: initialStats.readingTimeMinutes,
  pageSize: 'a4',
  orientation: 'portrait',
  margins: { top: 1, bottom: 1, left: 1, right: 1 },
  zoom: 100,
  pageNumberFormat: 'page_x_of_y',
  pageNumberPosition: 'right',
};

const initialMetadata: DocumentMetadata = savedDoc?.metadata
  ? {
      ...defaultMetadata,
      ...savedDoc.metadata,
      wordCount: initialStats.wordCount,
      charCount: initialStats.charCount,
      readingTimeMinutes: initialStats.readingTimeMinutes,
      pageNumberFormat: savedDoc.metadata.pageNumberFormat || 'page_x_of_y',
      pageNumberPosition: savedDoc.metadata.pageNumberPosition || 'right',
      pageSize: savedDoc.metadata.pageSize || 'a4',
      orientation: savedDoc.metadata.orientation || 'portrait',
      margins: {
        top: savedDoc.metadata.margins?.top ?? 1,
        bottom: savedDoc.metadata.margins?.bottom ?? 1,
        left: savedDoc.metadata.margins?.left ?? 1,
        right: savedDoc.metadata.margins?.right ?? 1,
      },
    }
  : defaultMetadata;

export const useDocumentStore = create<DocumentState>((set, get) => ({
  metadata: initialMetadata,
  content: initialContent,
  hasUnsavedChanges: false,

  history: [initialContent],
  historyIndex: 0,

  // Auto-Save Management
  isAutoSaveEnabled: true,
  lastAutoSavedAt: savedDoc?.savedAt || null,
  isAutoSaving: false,
  autoSaveCountdownSeconds: 30,
  setAutoSaveEnabled: (enabled: boolean) => set({ isAutoSaveEnabled: enabled }),
  toggleAutoSave: () => set((state) => ({ isAutoSaveEnabled: !state.isAutoSaveEnabled })),
  setIsAutoSaving: (isSaving: boolean) => set({ isAutoSaving: isSaving }),
  setAutoSaveCountdown: (seconds: number) => set({ autoSaveCountdownSeconds: seconds }),

  activeTab: 'home',
  isRibbonCollapsed: false,
  showFormattingMarks: false,
  isFormatPainterActive: false,
  copiedStyle: null,
  isClipboardDialogOpen: false,
  isFontDialogOpen: false,
  isParagraphDialogOpen: false,
  isStylesPaneOpen: false,
  isBackstageOpen: false,
  backstageActiveSection: 'info',
  isCopilotOpen: false,
  isFindReplaceOpen: false,
  isStatsOpen: false,
  isDesktopModalOpen: false,
  isPageNumberModalOpen: false,
  isRulerVisible: true,
  isDarkCanvas: false,
  isReadMode: false,
  isSpellCheckEnabled: true,
  spellErrorCount: 0,
  isSpellingDialogOpen: false,
  findQuery: '',
  replaceQuery: '',

  activeFormatting: {
    fontName: 'Calibri',
    fontSize: '11pt',
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    subscript: false,
    superscript: false,
    color: '#000000',
    highlight: 'transparent',
    align: 'left',
    isBulletList: false,
    isOrderedList: false,
    lineSpacing: '1.15',
    heading: 'Normal',
  },

  recentDocuments: loadInitialRecents(),

  setContent: (newContent: string, addToHistory = true) => {
    const stats = computeStats(newContent);
    const state = get();

    let newHistory = state.history;
    let newIndex = state.historyIndex;

    if (addToHistory && newContent !== state.content) {
      // Truncate future if branched
      const historySlice = state.history.slice(0, state.historyIndex + 1);
      newHistory = [...historySlice, newContent].slice(-50); // limit 50 steps
      newIndex = newHistory.length - 1;
    }

    set({
      content: newContent,
      history: newHistory,
      historyIndex: newIndex,
      hasUnsavedChanges: true,
      metadata: {
        ...state.metadata,
        updatedAt: new Date().toISOString(),
        wordCount: stats.wordCount,
        charCount: stats.charCount,
        readingTimeMinutes: stats.readingTimeMinutes,
      },
    });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const prevContent = history[prevIndex];
      const stats = computeStats(prevContent);

      set({
        content: prevContent,
        historyIndex: prevIndex,
        hasUnsavedChanges: true,
        metadata: {
          ...get().metadata,
          updatedAt: new Date().toISOString(),
          wordCount: stats.wordCount,
          charCount: stats.charCount,
          readingTimeMinutes: stats.readingTimeMinutes,
        },
      });
    }
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextContent = history[nextIndex];
      const stats = computeStats(nextContent);

      set({
        content: nextContent,
        historyIndex: nextIndex,
        hasUnsavedChanges: true,
        metadata: {
          ...get().metadata,
          updatedAt: new Date().toISOString(),
          wordCount: stats.wordCount,
          charCount: stats.charCount,
          readingTimeMinutes: stats.readingTimeMinutes,
        },
      });
    }
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

  setTitle: (title: string) => {
    const current = get();
    set({
      metadata: { ...current.metadata, title, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setZoom: (zoom: number) => {
    const clamped = Math.min(200, Math.max(50, zoom));
    set({
      metadata: { ...get().metadata, zoom: clamped },
    });
  },

  setMargins: (margins: PageMargins) => {
    set({
      metadata: { ...get().metadata, margins, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setOrientation: (orientation: PageOrientation) => {
    set({
      metadata: { ...get().metadata, orientation, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setPageSize: (pageSize: PageSize) => {
    set({
      metadata: { ...get().metadata, pageSize, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setPageNumberFormat: (format: PageNumberFormat) => {
    set({
      metadata: { ...get().metadata, pageNumberFormat: format, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setPageNumberPosition: (pos: PageNumberPosition) => {
    set({
      metadata: { ...get().metadata, pageNumberPosition: pos, updatedAt: new Date().toISOString() },
      hasUnsavedChanges: true,
    });
  },

  setActiveTab: (activeTab: RibbonTab) => set({ activeTab }),

  setBackstageOpen: (isBackstageOpen: boolean, section: BackstageSection = 'info') =>
    set({ isBackstageOpen, backstageActiveSection: section }),

  setCopilotOpen: (isCopilotOpen: boolean) => set({ isCopilotOpen }),

  setFindReplaceOpen: (isFindReplaceOpen: boolean) => set({ isFindReplaceOpen }),

  setStatsOpen: (isStatsOpen: boolean) => set({ isStatsOpen }),

  setDesktopModalOpen: (isDesktopModalOpen: boolean) => set({ isDesktopModalOpen }),

  setPageNumberModalOpen: (isPageNumberModalOpen: boolean) => set({ isPageNumberModalOpen }),

  toggleRuler: () => set((s) => ({ isRulerVisible: !s.isRulerVisible })),

  toggleDarkCanvas: () => set((s) => ({ isDarkCanvas: !s.isDarkCanvas })),

  setReadMode: (isReadMode: boolean) => set({ isReadMode }),
  toggleReadMode: () => set((s) => ({ isReadMode: !s.isReadMode })),

  toggleRibbonCollapsed: () => set((s) => ({ isRibbonCollapsed: !s.isRibbonCollapsed })),
  setRibbonCollapsed: (isRibbonCollapsed: boolean) => set({ isRibbonCollapsed }),

  toggleFormattingMarks: () => set((s) => ({ showFormattingMarks: !s.showFormattingMarks })),

  setFormatPainter: (isFormatPainterActive: boolean, copiedStyle: Record<string, string> | null = null) =>
    set({ isFormatPainterActive, copiedStyle }),

  setClipboardDialogOpen: (isClipboardDialogOpen: boolean) => set({ isClipboardDialogOpen }),
  setFontDialogOpen: (isFontDialogOpen: boolean) => set({ isFontDialogOpen }),
  setParagraphDialogOpen: (isParagraphDialogOpen: boolean) => set({ isParagraphDialogOpen }),
  setStylesPaneOpen: (isStylesPaneOpen: boolean) => set({ isStylesPaneOpen }),

  setSpellCheckEnabled: (isSpellCheckEnabled: boolean) => set({ isSpellCheckEnabled }),
  toggleSpellCheck: () => set((s) => ({ isSpellCheckEnabled: !s.isSpellCheckEnabled })),
  setSpellErrorCount: (spellErrorCount: number) => set({ spellErrorCount }),
  setSpellingDialogOpen: (isSpellingDialogOpen: boolean) => set({ isSpellingDialogOpen }),

  replaceDocumentWord: (oldWord: string, newWord: string, replaceAll = false) => {
    const state = get();
    const flags = replaceAll ? 'gi' : 'i';
    const escaped = oldWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, flags);
    const newContent = state.content.replace(regex, newWord);
    state.setContent(newContent, true);
  },

  setFindQuery: (findQuery: string) => set({ findQuery }),

  setReplaceQuery: (replaceQuery: string) => set({ replaceQuery }),

  setActiveFormatting: (partial: Partial<ActiveFormatting>) =>
    set((s) => ({ activeFormatting: { ...s.activeFormatting, ...partial } })),

  loadTemplate: (templateId: string) => {
    const template = DOCUMENT_TEMPLATES.find((t) => t.id === templateId) || DOCUMENT_TEMPLATES[0];
    const stats = computeStats(template.htmlContent);

    set({
      content: template.htmlContent,
      history: [template.htmlContent],
      historyIndex: 0,
      hasUnsavedChanges: false,
      isBackstageOpen: false,
      metadata: {
        ...get().metadata,
        id: `doc-${Date.now()}`,
        title: template.name,
        updatedAt: new Date().toISOString(),
        wordCount: stats.wordCount,
        charCount: stats.charCount,
        readingTimeMinutes: stats.readingTimeMinutes,
      },
    });
  },

  loadDocument: (title: string, htmlContent: string) => {
    const stats = computeStats(htmlContent);
    const newDocId = `doc-${Date.now()}`;

    set({
      content: htmlContent,
      history: [htmlContent],
      historyIndex: 0,
      hasUnsavedChanges: false,
      isBackstageOpen: false,
      metadata: {
        ...get().metadata,
        id: newDocId,
        title,
        updatedAt: new Date().toISOString(),
        wordCount: stats.wordCount,
        charCount: stats.charCount,
        readingTimeMinutes: stats.readingTimeMinutes,
      },
    });

    // Add to recents
    const newItem: RecentDocumentItem = {
      id: newDocId,
      title,
      updatedAt: new Date().toLocaleDateString(),
      wordCount: stats.wordCount,
      previewSnippet: htmlContent.replace(/<[^>]*>?/gm, ' ').slice(0, 100),
    };
    const recents = [newItem, ...get().recentDocuments.filter((d) => d.title !== title)].slice(0, 10);
    try {
      localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(recents));
    } catch (e) {}
    set({ recentDocuments: recents });
  },

  saveDocumentLocally: (isAutoSave = false) => {
    const { metadata, content, recentDocuments } = get();
    const stats = computeStats(content);
    const nowIso = new Date().toISOString();

    const updatedMetadata: DocumentMetadata = {
      ...metadata,
      updatedAt: nowIso,
      wordCount: stats.wordCount,
      charCount: stats.charCount,
      readingTimeMinutes: stats.readingTimeMinutes,
    };

    const updatedItem: RecentDocumentItem = {
      id: metadata.id,
      title: metadata.title,
      updatedAt: new Date().toLocaleDateString(),
      wordCount: stats.wordCount,
      previewSnippet: content.replace(/<[^>]*>?/gm, ' ').slice(0, 100),
    };

    const newRecents = [updatedItem, ...recentDocuments.filter((d) => d.id !== metadata.id)].slice(0, 10);
    try {
      localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(newRecents));
      localStorage.setItem(
        STORAGE_KEY_CURRENT,
        JSON.stringify({
          metadata: updatedMetadata,
          content,
          savedAt: nowIso,
          isAutoSave,
        })
      );
      // Create backup recovery snapshot
      localStorage.setItem(
        STORAGE_KEY_AUTOSAVE_BACKUP,
        JSON.stringify({
          metadata: updatedMetadata,
          content,
          savedAt: nowIso,
        })
      );
    } catch (e) {
      console.error('Failed to serialize document to localStorage:', e);
    }

    set({
      metadata: updatedMetadata,
      hasUnsavedChanges: false,
      lastAutoSavedAt: nowIso,
      isAutoSaving: false,
      autoSaveCountdownSeconds: 30,
      recentDocuments: newRecents,
    });
  },

  deleteRecentDocument: (id: string) => {
    const updated = get().recentDocuments.filter((d) => d.id !== id);
    try {
      localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(updated));
    } catch (e) {}
    set({ recentDocuments: updated });
  },
}));

// Helper to format page numbers according to selected format
export function formatPageNumber(
  format: PageNumberFormat = 'page_x_of_y',
  currentPage: number = 1,
  totalPages: number = 1
): string {
  switch (format) {
    case 'page_x_of_y':
      return `Page ${currentPage} of ${totalPages}`;
    case 'page_x':
      return `Page ${currentPage}`;
    case 'number_only':
      return `${currentPage}`;
    case 'roman': {
      const toRoman = (num: number) => {
        const romanMap: [number, string][] = [
          [10, 'X'],
          [9, 'IX'],
          [5, 'V'],
          [4, 'IV'],
          [1, 'I'],
        ];
        let n = num;
        let res = '';
        for (const [val, sym] of romanMap) {
          while (n >= val) {
            res += sym;
            n -= val;
          }
        }
        return res || 'I';
      };
      return `Page ${toRoman(currentPage)} of ${toRoman(totalPages)}`;
    }
    case 'dashes':
      return `- ${currentPage} -`;
    case 'none':
    default:
      return '';
  }
}

