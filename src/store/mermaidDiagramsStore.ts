import { create } from 'zustand';
import { useCurlyTemplatesStore } from './curlyTemplatesStore';

export type MermaidThemeId = 'ocean' | 'emerald' | 'slate' | 'amber';
export type MermaidDpiScale = 2 | 3 | 4;

const DEFAULT_MERMAID_SOURCE = `flowchart TD
    A([Draft Document]) --> B{Ready for Review?}
    B -->|Yes| C[Export .docx & PDF]
    B -->|Needs Edits| D[Edit in Signet Word]
    D --> B
    C --> E((Done))`;

interface MermaidDiagramsState {
  isPaneOpen: boolean;
  editingIllustrationId: string | null;
  source: string;
  theme: MermaidThemeId;
  exportDpiScale: MermaidDpiScale;

  setPaneOpen: (open: boolean) => void;
  setEditingIllustrationId: (id: string | null) => void;
  setSource: (source: string) => void;
  setTheme: (theme: MermaidThemeId) => void;
  setExportDpiScale: (scale: MermaidDpiScale) => void;
  openNewDiagram: () => void;
  openForIllustration: (
    illustrationId: string,
    payload: { source?: string; theme?: MermaidThemeId; scale?: MermaidDpiScale }
  ) => void;
}

export const useMermaidDiagramsStore = create<MermaidDiagramsState>((set) => ({
  isPaneOpen: false,
  editingIllustrationId: null,
  source: DEFAULT_MERMAID_SOURCE,
  theme: 'ocean',
  exportDpiScale: 3,

  setPaneOpen: (isPaneOpen) => {
    if (isPaneOpen) {
      useCurlyTemplatesStore.getState().setTaskPaneOpen(false);
    }
    set({ isPaneOpen });
  },
  setEditingIllustrationId: (editingIllustrationId) => set({ editingIllustrationId }),
  setSource: (source) => set({ source }),
  setTheme: (theme) => set({ theme }),
  setExportDpiScale: (exportDpiScale) => set({ exportDpiScale }),
  openNewDiagram: () => {
    useCurlyTemplatesStore.getState().setTaskPaneOpen(false);
    set({
      isPaneOpen: true,
      editingIllustrationId: null,
    });
  },
  openForIllustration: (illustrationId, payload) => {
    useCurlyTemplatesStore.getState().setTaskPaneOpen(false);
    set((s) => ({
      isPaneOpen: true,
      editingIllustrationId: illustrationId,
      source: payload.source ?? s.source,
      theme: payload.theme ?? s.theme,
      exportDpiScale: payload.scale ?? s.exportDpiScale,
    }));
  },
}));
