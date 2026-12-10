import { create } from 'zustand';
import { useMermaidDiagramsStore } from './mermaidDiagramsStore';
import { usePluginStore } from './pluginStore';

export type CurlyTagType = 'text' | 'number' | 'date' | 'currency' | 'multiline' | 'boolean';

export interface CurlyTagFormat {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string;
  highlightColor?: string;
  fontSize?: number;
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
}

export interface CurlyTagDef {
  id: string;
  name: string;
  label: string;
  type: CurlyTagType;
  defaultValue: string;
  description?: string;
  format?: CurlyTagFormat;
}

export type CurlyDataRecord = Record<string, string>;

export interface SavedCurlyTemplate {
  id: string;
  name: string;
  description: string;
  htmlContent: string;
  tags: CurlyTagDef[];
  filenamePattern: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY_SAVED_CURLY_TEMPLATES = 'signet_word_curly_templates_v1';
const LEGACY_STORAGE_KEY_CURLY_TAGS = 'signet_word_curly_tag_defs_v1';

// Ensure legacy cross-session tag definitions from older builds never leak into newly opened documents.
if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY_CURLY_TAGS);
  } catch {}
}

function loadSavedTemplates(): SavedCurlyTemplate[] {
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SAVED_CURLY_TEMPLATES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
  }
  return [];
}

function persistSavedTemplates(templates: SavedCurlyTemplate[]) {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_SAVED_CURLY_TEMPLATES, JSON.stringify(templates));
    } catch {}
  }
}

export interface CurlyDocSnapshot {
  tagDefs: CurlyTagDef[];
  tagFormats: Record<string, CurlyTagFormat>;
  detectedTags: string[];
  fillValues: Record<string, string>;
  datasetRows: CurlyDataRecord[];
  activeRecordIndex: number;
  filenamePattern: string;
  isPreviewFilled: boolean;
}

function createEmptyDocSnapshot(): CurlyDocSnapshot {
  return {
    tagDefs: [],
    tagFormats: {},
    detectedTags: [],
    fillValues: {},
    datasetRows: [],
    activeRecordIndex: 0,
    filenamePattern: '',
    isPreviewFilled: false,
  };
}

function snapshotFromState(s: CurlyTemplatesState): CurlyDocSnapshot {
  return {
    tagDefs: s.tagDefs,
    tagFormats: s.tagFormats,
    detectedTags: s.detectedTags,
    fillValues: s.fillValues,
    datasetRows: s.datasetRows,
    activeRecordIndex: s.activeRecordIndex,
    filenamePattern: s.filenamePattern,
    isPreviewFilled: false,
  };
}

export function sanitizeCurlyTagName(raw: string): string {
  return raw
    .trim()
    .replace(/[{}]/g, '')
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_.-]/g, '')
    .replace(/^[^a-zA-Z_]+/, '');
}

export interface CurlyTemplatesState {
  activeDocId: string;
  docStates: Record<string, CurlyDocSnapshot>;
  tagDefs: CurlyTagDef[];
  tagFormats: Record<string, CurlyTagFormat>;
  detectedTags: string[];
  fillValues: Record<string, string>;
  datasetRows: CurlyDataRecord[];
  activeRecordIndex: number;
  filenamePattern: string;
  isPreviewFilled: boolean;
  isTaskPaneOpen: boolean;
  isFloatingPaletteOpen: boolean;

  isCreateTagOpen: boolean;
  isEditTagsOpen: boolean;
  isIfElseOpen: boolean;
  isDataCreatorOpen: boolean;
  isDataImportOpen: boolean;
  isSendDialogOpen: boolean;
  isExportDialogOpen: boolean;

  savedTemplates: SavedCurlyTemplate[];

  activateDocument: (docId: string, htmlContent?: string) => void;
  pruneDocumentStates: (validDocIds: string[]) => void;

  setTaskPaneOpen: (open: boolean) => void;
  setFloatingPaletteOpen: (open: boolean) => void;
  setPreviewFilled: (preview: boolean) => void;
  setCreateTagOpen: (open: boolean) => void;
  setEditTagsOpen: (open: boolean) => void;
  setIfElseOpen: (open: boolean) => void;
  setDataCreatorOpen: (open: boolean) => void;
  setDataImportOpen: (open: boolean) => void;
  setSendDialogOpen: (open: boolean) => void;
  setExportDialogOpen: (open: boolean) => void;

  setFilenamePattern: (pattern: string) => void;
  setFillValue: (tagName: string, value: string) => void;
  setFillValues: (values: Record<string, string>) => void;
  resetFillValues: () => void;

  setDatasetRows: (rows: CurlyDataRecord[]) => void;
  setActiveRecordIndex: (idx: number) => void;
  addCurrentFillSnapshot: () => number;
  stepPreview: (direction: -1 | 1) => void;

  setTagFormat: (tagName: string, partial: Partial<CurlyTagFormat>) => void;
  resetTagFormat: (tagName: string) => void;

  upsertTagDef: (def: Omit<CurlyTagDef, 'id'> & { id?: string }) => CurlyTagDef;
  removeTagDef: (tagName: string) => void;
  renameTagState: (oldName: string, newName: string) => void;
  syncTagsFromContent: (htmlContent: string) => string[];

  saveTemplate: (params: {
    id?: string;
    name: string;
    description?: string;
    htmlContent: string;
    filenamePattern?: string;
  }) => SavedCurlyTemplate;
  deleteSavedTemplate: (id: string) => void;
  closeAllCurlyUI: () => void;
}

export const useCurlyTemplatesStore = create<CurlyTemplatesState>((set, get) => ({
  activeDocId: '__uninitialized__',
  docStates: {},
  ...createEmptyDocSnapshot(),
  isTaskPaneOpen: false,
  isFloatingPaletteOpen: false,

  isCreateTagOpen: false,
  isEditTagsOpen: false,
  isIfElseOpen: false,
  isDataCreatorOpen: false,
  isDataImportOpen: false,
  isSendDialogOpen: false,
  isExportDialogOpen: false,

  savedTemplates: loadSavedTemplates(),

  activateDocument: (docId, htmlContent) => {
    const cleanDocId = docId || 'doc-initial';
    const current = get();
    if (current.activeDocId === cleanDocId) {
      if (typeof htmlContent === 'string') {
        current.syncTagsFromContent(htmlContent);
      }
      return;
    }

    const nextDocStates = { ...current.docStates };
    if (current.activeDocId && current.activeDocId !== '__uninitialized__') {
      nextDocStates[current.activeDocId] = snapshotFromState(current);
    }

    const targetSnapshot = nextDocStates[cleanDocId] || createEmptyDocSnapshot();
    set({
      activeDocId: cleanDocId,
      docStates: nextDocStates,
      ...targetSnapshot,
      isPreviewFilled: false,
      isCreateTagOpen: false,
      isEditTagsOpen: false,
      isIfElseOpen: false,
      isDataCreatorOpen: false,
      isDataImportOpen: false,
      isSendDialogOpen: false,
      isExportDialogOpen: false,
    });

    if (typeof htmlContent === 'string') {
      get().syncTagsFromContent(htmlContent);
    }
  },

  pruneDocumentStates: (validDocIds) => {
    const valid = new Set(validDocIds);
    set((s) => {
      let changed = false;
      const next: Record<string, CurlyDocSnapshot> = {};
      for (const [id, snap] of Object.entries(s.docStates)) {
        if (valid.has(id) || id === s.activeDocId) {
          next[id] = snap;
        } else {
          changed = true;
        }
      }
      return changed ? { docStates: next } : {};
    });
  },

  setTaskPaneOpen: (isTaskPaneOpen) => {
    if (isTaskPaneOpen) {
      useMermaidDiagramsStore.getState().setPaneOpen(false);
    }
    set({ isTaskPaneOpen });
  },
  setFloatingPaletteOpen: (isFloatingPaletteOpen) => set({ isFloatingPaletteOpen }),
  setPreviewFilled: (isPreviewFilled) => set({ isPreviewFilled }),
  setCreateTagOpen: (isCreateTagOpen) => set({ isCreateTagOpen }),
  setEditTagsOpen: (isEditTagsOpen) => set({ isEditTagsOpen }),
  setIfElseOpen: (isIfElseOpen) => set({ isIfElseOpen }),
  setDataCreatorOpen: (isDataCreatorOpen) => set({ isDataCreatorOpen }),
  setDataImportOpen: (isDataImportOpen) => set({ isDataImportOpen }),
  setSendDialogOpen: (isSendDialogOpen) => set({ isSendDialogOpen }),
  setExportDialogOpen: (isExportDialogOpen) => set({ isExportDialogOpen }),

  setFilenamePattern: (filenamePattern) => set({ filenamePattern }),

  setFillValue: (tagName, value) =>
    set((s) => ({
      fillValues: { ...s.fillValues, [tagName]: value },
    })),

  setFillValues: (values) => set({ fillValues: { ...values } }),

  resetFillValues: () =>
    set((s) => {
      const next: Record<string, string> = {};
      for (const def of s.tagDefs) {
        next[def.name] = def.defaultValue || '';
      }
      for (const tag of s.detectedTags) {
        if (!(tag in next)) next[tag] = '';
      }
      return { fillValues: next };
    }),

  setDatasetRows: (rows) =>
    set((s) => {
      const nextIdx = rows.length > 0 ? Math.min(s.activeRecordIndex, rows.length - 1) : 0;
      const firstRow = rows[nextIdx];
      return {
        datasetRows: rows,
        activeRecordIndex: nextIdx,
        fillValues: firstRow ? { ...s.fillValues, ...firstRow } : s.fillValues,
      };
    }),

  setActiveRecordIndex: (idx) =>
    set((s) => {
      if (s.datasetRows.length === 0) return { activeRecordIndex: 0 };
      const clamped = Math.max(0, Math.min(s.datasetRows.length - 1, idx));
      const row = s.datasetRows[clamped] || {};
      return {
        activeRecordIndex: clamped,
        fillValues: { ...s.fillValues, ...row },
      };
    }),

  addCurrentFillSnapshot: () => {
    const s = get();
    const snapshot: CurlyDataRecord = { ...s.fillValues };
    const nextRows = [...s.datasetRows, snapshot];
    const nextIdx = nextRows.length - 1;
    set({
      datasetRows: nextRows,
      activeRecordIndex: nextIdx,
    });
    return nextRows.length;
  },

  stepPreview: (direction) =>
    set((s) => {
      if (s.datasetRows.length === 0) {
        return { isPreviewFilled: direction > 0 };
      }
      if (!s.isPreviewFilled) {
        if (direction > 0) {
          const idx = Math.max(0, Math.min(s.datasetRows.length - 1, s.activeRecordIndex));
          const row = s.datasetRows[idx] || {};
          return {
            isPreviewFilled: true,
            activeRecordIndex: idx,
            fillValues: { ...s.fillValues, ...row },
          };
        }
        return {};
      }
      if (direction < 0) {
        if (s.activeRecordIndex > 0) {
          const nextIdx = s.activeRecordIndex - 1;
          const row = s.datasetRows[nextIdx] || {};
          return {
            activeRecordIndex: nextIdx,
            fillValues: { ...s.fillValues, ...row },
          };
        }
        return { isPreviewFilled: false };
      }
      if (s.activeRecordIndex < s.datasetRows.length - 1) {
        const nextIdx = s.activeRecordIndex + 1;
        const row = s.datasetRows[nextIdx] || {};
        return {
          activeRecordIndex: nextIdx,
          fillValues: { ...s.fillValues, ...row },
        };
      }
      return {};
    }),

  setTagFormat: (tagName, partial) => {
    const cleanName = sanitizeCurlyTagName(tagName) || tagName;
    if (!cleanName) return;
    set((s) => {
      const existingDef = s.tagDefs.find((t) => t.name.toLowerCase() === cleanName.toLowerCase());
      const prevFmt = existingDef?.format || s.tagFormats[cleanName] || {};
      const nextFmt: CurlyTagFormat = { ...prevFmt, ...partial };
      const updatedDef: CurlyTagDef = existingDef
        ? { ...existingDef, format: nextFmt }
        : {
            id: `ctag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: cleanName,
            label: cleanName,
            type: 'text',
            defaultValue: '',
            format: nextFmt,
          };
      const nextDefs = existingDef
        ? s.tagDefs.map((t) => (t.id === existingDef.id ? updatedDef : t))
        : [...s.tagDefs, updatedDef];
      return {
        tagDefs: nextDefs,
        tagFormats: { ...s.tagFormats, [cleanName]: nextFmt },
      };
    });
  },

  resetTagFormat: (tagName) => {
    const cleanName = sanitizeCurlyTagName(tagName) || tagName;
    set((s) => {
      const nextFormats = { ...s.tagFormats };
      delete nextFormats[cleanName];
      const nextDefs = s.tagDefs.map((t) =>
        t.name.toLowerCase() === cleanName.toLowerCase() ? { ...t, format: undefined } : t
      );
      return { tagDefs: nextDefs, tagFormats: nextFormats };
    });
  },

  upsertTagDef: (def) => {
    const cleanName = sanitizeCurlyTagName(def.name) || 'Tag';
    const current = get().tagDefs;
    const existing = current.find(
      (t) => t.name.toLowerCase() === cleanName.toLowerCase() || (def.id && t.id === def.id)
    );
    const mergedFormat = def.format ?? existing?.format;
    const updatedItem: CurlyTagDef = {
      id: existing?.id || def.id || `ctag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      label: def.label?.trim() || cleanName,
      type: def.type || existing?.type || 'text',
      defaultValue: def.defaultValue ?? existing?.defaultValue ?? '',
      description: def.description ?? existing?.description ?? '',
      ...(mergedFormat ? { format: mergedFormat } : {}),
    };

    const nextDefs = existing
      ? current.map((t) => (t.id === existing.id ? updatedItem : t))
      : [...current, updatedItem];

    set((s) => ({
      tagDefs: nextDefs,
      tagFormats: mergedFormat ? { ...s.tagFormats, [cleanName]: mergedFormat } : s.tagFormats,
      fillValues:
        !(cleanName in s.fillValues) && updatedItem.defaultValue
          ? { ...s.fillValues, [cleanName]: updatedItem.defaultValue }
          : s.fillValues,
    }));
    return updatedItem;
  },

  removeTagDef: (tagName) => {
    const nextDefs = get().tagDefs.filter(
      (t) => t.name.toLowerCase() !== tagName.toLowerCase()
    );
    set((s) => ({
      tagDefs: nextDefs,
      detectedTags: s.detectedTags.filter((t) => t.toLowerCase() !== tagName.toLowerCase()),
    }));
  },

  renameTagState: (oldName, newName) => {
    const cleanNew = sanitizeCurlyTagName(newName);
    if (!cleanNew) return;
    set((s) => {
      const nextDefs = s.tagDefs.map((t) =>
        t.name === oldName ? { ...t, name: cleanNew, label: t.label === oldName ? cleanNew : t.label } : t
      );

      const nextFill = { ...s.fillValues };
      if (oldName in nextFill) {
        nextFill[cleanNew] = nextFill[oldName];
        delete nextFill[oldName];
      }

      const nextRows = s.datasetRows.map((row) => {
        if (!(oldName in row)) return row;
        const copy = { ...row, [cleanNew]: row[oldName] };
        delete copy[oldName];
        return copy;
      });

      const nextDetected = s.detectedTags.map((t) => (t === oldName ? cleanNew : t));
      const nextFormats = { ...s.tagFormats };
      if (oldName in nextFormats) {
        nextFormats[cleanNew] = nextFormats[oldName];
        delete nextFormats[oldName];
      }

      return {
        tagDefs: nextDefs,
        tagFormats: nextFormats,
        fillValues: nextFill,
        datasetRows: nextRows,
        detectedTags: Array.from(new Set(nextDetected)),
      };
    });
  },

  syncTagsFromContent: (htmlContent) => {
    const rt = usePluginStore.getState().getCurlyRuntime();
    if (!rt) return [];
    const extracted = rt.extractCurlyTags(htmlContent);
    set((s) => {
      const nextFill = { ...s.fillValues };
      for (const tagName of extracted) {
        if (!(tagName in nextFill)) {
          const def = s.tagDefs.find((d) => d.name.toLowerCase() === tagName.toLowerCase());
          nextFill[tagName] = def?.defaultValue || '';
        }
      }
      return {
        detectedTags: extracted,
        fillValues: nextFill,
      };
    });
    return extracted;
  },

  saveTemplate: ({ id, name, description, htmlContent, filenamePattern }) => {
    const existing = get().savedTemplates;
    const nowIso = new Date().toISOString();
    const cleanName = name.trim() || 'Untitled Template';
    const match = id
      ? existing.find((t) => t.id === id)
      : existing.find((t) => t.name.toLowerCase() === cleanName.toLowerCase());

    const rt = usePluginStore.getState().getCurlyRuntime();
    const docTags = rt ? rt.extractCurlyTags(htmlContent) : [];
    const tagDefs = get().tagDefs;
    const relevantDefs = docTags.map((tName) => {
      const found = tagDefs.find((d) => d.name.toLowerCase() === tName.toLowerCase());
      return (
        found || {
          id: `ctag-${tName}`,
          name: tName,
          label: tName,
          type: 'text' as CurlyTagType,
          defaultValue: '',
        }
      );
    });

    const record: SavedCurlyTemplate = {
      id: match?.id || `ctpl-${Date.now()}`,
      name: cleanName,
      description:
        description?.trim() ||
        `Reusable template with ${relevantDefs.length} curly tag${relevantDefs.length === 1 ? '' : 's'}.`,
      htmlContent,
      tags: relevantDefs,
      filenamePattern: filenamePattern ?? get().filenamePattern,
      createdAt: match?.createdAt || nowIso,
      updatedAt: nowIso,
    };

    const next = match
      ? existing.map((t) => (t.id === match.id ? record : t))
      : [record, ...existing];
    persistSavedTemplates(next);
    set({ savedTemplates: next });
    return record;
  },

  deleteSavedTemplate: (id) => {
    const next = get().savedTemplates.filter((t) => t.id !== id);
    persistSavedTemplates(next);
    set({ savedTemplates: next });
  },

  closeAllCurlyUI: () =>
    set({
      isPreviewFilled: false,
      isTaskPaneOpen: false,
      isFloatingPaletteOpen: false,
      isCreateTagOpen: false,
      isEditTagsOpen: false,
      isIfElseOpen: false,
      isDataCreatorOpen: false,
      isDataImportOpen: false,
      isSendDialogOpen: false,
      isExportDialogOpen: false,
    }),
}));
