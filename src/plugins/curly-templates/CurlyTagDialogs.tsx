import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Plus,
  Edit3,
  Tag,
  Trash2,
  Check,
  Braces,
  ArrowRight,
} from 'lucide-react';
import {
  CurlyTagType,
  sanitizeCurlyTagName,
  useCurlyTemplatesStore,
} from '../../store/curlyTemplatesStore';
import { useDocumentStore } from '../../store/documentStore';
import { getActiveDocumentHtml } from './CurlyExportHelper';

interface CurlyTagDialogsProps {
  selectedText?: string;
  onInsertText: (text: string) => void;
  onReplaceDocumentHtml: (html: string) => void;
}

const TAG_TYPES: { id: CurlyTagType; label: string }[] = [
  { id: 'text', label: 'Text' },
  { id: 'number', label: 'Number' },
  { id: 'currency', label: 'Currency' },
  { id: 'date', label: 'Date' },
  { id: 'multiline', label: 'Multiline Text' },
  { id: 'boolean', label: 'Yes / No (Boolean)' },
];

export const CurlyTagDialogs: React.FC<CurlyTagDialogsProps> = ({
  selectedText = '',
  onInsertText,
  onReplaceDocumentHtml,
}) => {
  const {
    isCreateTagOpen,
    setCreateTagOpen,
    isEditTagsOpen,
    setEditTagsOpen,
    tagDefs,
    detectedTags,
    upsertTagDef,
    removeTagDef,
    renameTagState,
    syncTagsFromContent,
    setTaskPaneOpen,
  } = useCurlyTemplatesStore();

  // Create Tag modal state
  const [nameInput, setNameInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [typeInput, setTypeInput] = useState<CurlyTagType>('text');
  const [defaultInput, setDefaultInput] = useState('');
  const [insertIntoDoc, setInsertIntoDoc] = useState(true);

  useEffect(() => {
    if (isCreateTagOpen) {
      const trimmedSel = selectedText.trim();
      const suggestedName = trimmedSel
        ? sanitizeCurlyTagName(trimmedSel.slice(0, 32))
        : '';
      setNameInput(suggestedName);
      setLabelInput(trimmedSel.slice(0, 48));
      setDefaultInput(trimmedSel);
      setTypeInput('text');
      setInsertIntoDoc(true);
    }
  }, [isCreateTagOpen, selectedText]);

  // Edit Tags modal state
  const [editingTagName, setEditingTagName] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [typeDraft, setTypeDraft] = useState<CurlyTagType>('text');
  const [defaultDraft, setDefaultDraft] = useState('');
  const [labelDraft, setLabelDraft] = useState('');

  useEffect(() => {
    if (isEditTagsOpen) {
      syncTagsFromContent(getActiveDocumentHtml());
      setEditingTagName(null);
    }
  }, [isEditTagsOpen, syncTagsFromContent]);

  const content = useDocumentStore((s) => s.content);

  const combinedTags = useMemo(() => {
    const map = new Map<
      string,
      { name: string; label: string; type: CurlyTagType; defaultValue: string; count: number; defined: boolean }
    >();

    for (const def of tagDefs) {
      map.set(def.name.toLowerCase(), {
        name: def.name,
        label: def.label || def.name,
        type: def.type,
        defaultValue: def.defaultValue,
        count: 0,
        defined: true,
      });
    }

    const activeHtml = getActiveDocumentHtml() || content || '';
    for (const tagName of detectedTags) {
      const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const matches = activeHtml.match(new RegExp(`\\{\\{${escaped}\\}\\}`, 'g'));
      const ifMatches = activeHtml.match(new RegExp(`\\{#if\\s+${escaped}\\b`, 'gi'));
      const count = (matches?.length || 0) + (ifMatches?.length || 0);
      const existing = map.get(tagName.toLowerCase());
      if (existing) {
        existing.count = count;
      } else {
        map.set(tagName.toLowerCase(), {
          name: tagName,
          label: tagName,
          type: 'text',
          defaultValue: '',
          count,
          defined: false,
        });
      }
    }

    return Array.from(map.values());
  }, [tagDefs, detectedTags, content]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeCurlyTagName(nameInput);
    if (!clean) return;
    const saved = upsertTagDef({
      name: clean,
      label: labelInput.trim() || clean,
      type: typeInput,
      defaultValue: defaultInput,
    });
    if (insertIntoDoc) {
      onInsertText(`{{${saved.name}}}`);
    }
    syncTagsFromContent(getActiveDocumentHtml());
    setCreateTagOpen(false);
    setTaskPaneOpen(true);
  };

  const startEditRow = (item: (typeof combinedTags)[number]) => {
    setEditingTagName(item.name);
    setRenameDraft(item.name);
    setLabelDraft(item.label);
    setTypeDraft(item.type);
    setDefaultDraft(item.defaultValue);
  };

  const commitEditRow = (oldName: string) => {
    const cleanNew = sanitizeCurlyTagName(renameDraft) || oldName;
    if (cleanNew !== oldName) {
      const html = getActiveDocumentHtml();
      const escOld = oldName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const updatedHtml = html
        .replace(new RegExp(`\\{\\{${escOld}\\}\\}`, 'g'), `{{${cleanNew}}}`)
        .replace(new RegExp(`(\\{#if\\s+)${escOld}(\\b)`, 'gi'), `$1${cleanNew}$2`);
      onReplaceDocumentHtml(updatedHtml);
      renameTagState(oldName, cleanNew);
    }
    upsertTagDef({
      name: cleanNew,
      label: labelDraft.trim() || cleanNew,
      type: typeDraft,
      defaultValue: defaultDraft,
    });
    syncTagsFromContent(getActiveDocumentHtml());
    setEditingTagName(null);
  };

  const stripAndRemoveTag = (tagName: string) => {
    const html = getActiveDocumentHtml();
    const esc = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const updatedHtml = html.replace(new RegExp(`\\{\\{${esc}\\}\\}`, 'g'), '');
    if (updatedHtml !== html) {
      onReplaceDocumentHtml(updatedHtml);
    }
    removeTagDef(tagName);
    syncTagsFromContent(updatedHtml);
  };

  return (
    <>
      {/* 1. CREATE TAG DIALOG */}
      {isCreateTagOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="curly-create-tag-dialog"
          className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
          onClick={() => setCreateTagOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden text-xs"
          >
            <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Braces className="w-4 h-4 text-amber-500" />
                <span className="font-semibold">Create Curly Tag</span>
              </div>
              <button
                type="button"
                onClick={() => setCreateTagOpen(false)}
                className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-3.5">
              <div>
                <label className="block font-semibold mb-1">Tag Key Name</label>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">{'{{'}</span>
                  <input
                    type="text"
                    autoFocus
                    data-testid="curly-tag-name-input"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="ClientName, InvoiceNo, Amount..."
                    className="flex-1 bg-input-bg border border-input-border rounded px-2.5 py-1.5 font-mono text-input-text focus:border-brand-primary focus:outline-none"
                  />
                  <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">{'}}'}</span>
                </div>
                {nameInput && (
                  <p className="text-[11px] text-dialog-text-muted mt-1">
                    Token inserted: <code className="font-mono text-amber-700 dark:text-amber-300">{`{{${sanitizeCurlyTagName(nameInput) || '...'}}}`}</code>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Display Label</label>
                  <input
                    type="text"
                    value={labelInput}
                    onChange={(e) => setLabelInput(e.target.value)}
                    placeholder="Client Full Name"
                    className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Input Type</label>
                  <select
                    value={typeInput}
                    onChange={(e) => setTypeInput(e.target.value as CurlyTagType)}
                    className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
                  >
                    {TAG_TYPES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Default Value (Optional)</label>
                <input
                  type="text"
                  data-testid="curly-tag-default-input"
                  value={defaultInput}
                  onChange={(e) => setDefaultInput(e.target.value)}
                  placeholder="Default fill value..."
                  className="w-full bg-input-bg border border-input-border rounded px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={insertIntoDoc}
                  onChange={(e) => setInsertIntoDoc(e.target.checked)}
                  className="rounded text-brand-primary cursor-pointer"
                />
                <span>
                  {selectedText.trim()
                    ? 'Replace selected text in document with this {{tag}}'
                    : 'Insert {{tag}} at cursor immediately'}
                </span>
              </label>

              <div className="pt-3 border-t border-dialog-border flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateTagOpen(false)}
                  className="px-3.5 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg text-dialog-btn-secondary-text cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="curly-create-tag-submit"
                  disabled={!sanitizeCurlyTagName(nameInput)}
                  className="px-4 py-1.5 rounded bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{insertIntoDoc ? 'Create & Insert' : 'Save to Palette'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. EDIT TAGS DIALOG */}
      {isEditTagsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-testid="curly-edit-tags-dialog"
          className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
          onClick={() => setEditTagsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden text-xs flex flex-col max-h-[82vh]"
          >
            <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-brand-primary" />
                <span className="font-semibold">Edit Curly Tags ({combinedTags.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setEditTagsOpen(false)}
                className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] text-dialog-text-muted">
                  Rename tags across the document, change field types, or insert existing tags at the cursor.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditTagsOpen(false);
                    setCreateTagOpen(true);
                  }}
                  className="px-2.5 py-1 rounded bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  <span>New Tag</span>
                </button>
              </div>

              {combinedTags.length === 0 ? (
                <div className="p-8 rounded-lg border border-dashed border-dialog-border text-center text-dialog-text-muted">
                  No curly tags created or detected in this document yet.
                </div>
              ) : (
                <div className="border border-dialog-border rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-dialog-panel-bg border-b border-dialog-border text-[10.5px] text-dialog-text-muted uppercase">
                      <tr>
                        <th className="py-2 px-3">Tag Token</th>
                        <th className="py-2 px-3">Label & Type</th>
                        <th className="py-2 px-3">Default</th>
                        <th className="py-2 px-3 w-16 text-center">Uses</th>
                        <th className="py-2 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dialog-border">
                      {combinedTags.map((item) => {
                        const isEditing = editingTagName === item.name;
                        return (
                          <tr key={item.name} data-edit-tag-row={item.name} className="hover:bg-surface-hover/50">
                            <td className="py-2 px-3 align-middle">
                              {isEditing ? (
                                <input
                                  type="text"
                                  data-testid={`curly-rename-input-${item.name}`}
                                  value={renameDraft}
                                  onChange={(e) => setRenameDraft(e.target.value)}
                                  className="w-36 bg-input-bg border border-input-border rounded px-2 py-1 font-mono text-[11px]"
                                />
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100/80 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/60 font-mono text-[11px]">
                                  <Tag className="w-2.5 h-2.5" />
                                  {`{{${item.name}}}`}
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 align-middle">
                              {isEditing ? (
                                <div className="flex flex-col gap-1">
                                  <input
                                    type="text"
                                    value={labelDraft}
                                    onChange={(e) => setLabelDraft(e.target.value)}
                                    className="bg-input-bg border border-input-border rounded px-2 py-0.5 text-[11px]"
                                  />
                                  <select
                                    value={typeDraft}
                                    onChange={(e) => setTypeDraft(e.target.value as CurlyTagType)}
                                    className="bg-input-bg border border-input-border rounded px-2 py-0.5 text-[11px]"
                                  >
                                    {TAG_TYPES.map((t) => (
                                      <option key={t.id} value={t.id}>
                                        {t.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              ) : (
                                <div>
                                  <div className="font-medium">{item.label}</div>
                                  <div className="text-[10px] text-dialog-text-muted capitalize">{item.type}</div>
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-3 align-middle">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={defaultDraft}
                                  onChange={(e) => setDefaultDraft(e.target.value)}
                                  className="w-28 bg-input-bg border border-input-border rounded px-2 py-1 text-[11px]"
                                />
                              ) : (
                                <span className="text-dialog-text-muted truncate max-w-[110px] block">
                                  {item.defaultValue || '—'}
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 align-middle text-center font-mono">
                              {item.count}
                            </td>
                            <td className="py-2 px-3 align-middle text-right">
                              <div className="inline-flex items-center gap-1">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      data-testid={`curly-save-edit-${item.name}`}
                                      onClick={() => commitEditRow(item.name)}
                                      className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-semibold cursor-pointer inline-flex items-center gap-1"
                                    >
                                      <Check className="w-3 h-3" />
                                      <span>Apply</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingTagName(null)}
                                      className="px-2 py-1 rounded border border-dialog-border text-[10px] cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => onInsertText(`{{${item.name}}}`)}
                                      title="Insert at cursor"
                                      className="px-2 py-1 rounded border border-dialog-border hover:bg-surface-hover text-[10px] font-medium cursor-pointer inline-flex items-center gap-1"
                                    >
                                      <ArrowRight className="w-2.5 h-2.5" />
                                      <span>Insert</span>
                                    </button>
                                    <button
                                      type="button"
                                      data-testid={`curly-edit-btn-${item.name}`}
                                      onClick={() => startEditRow(item)}
                                      className="px-2 py-1 rounded border border-dialog-border hover:bg-surface-hover text-[10px] cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => stripAndRemoveTag(item.name)}
                                      title="Remove tag"
                                      className="p-1 rounded text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-dialog-footer-bg border-t border-dialog-footer-border px-4 py-2.5 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setEditTagsOpen(false)}
                className="px-4 py-1.5 rounded bg-brand-primary text-white font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
