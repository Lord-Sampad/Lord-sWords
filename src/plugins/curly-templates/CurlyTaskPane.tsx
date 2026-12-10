import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bold,
  Braces,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Eye,
  EyeOff,
  FileArchive,
  FilePlus,
  Italic,
  Plus,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Type,
  Underline,
  X,
} from 'lucide-react';
import { CurlyTagFormat, useCurlyTemplatesStore } from '../../store/curlyTemplatesStore';
import { useDocumentStore } from '../../store/documentStore';
import { usePluginStore } from '../../store/pluginStore';
import {
  DesktopContextMenu,
  useDesktopContextMenu,
} from '../../components/shared/DesktopContextMenu';
import {
  CurlyExportFormat,
  exportBatchFilledDocuments,
  exportSingleFilledDocument,
  getActiveDocumentHtml,
  getCurlyPluginSettings,
  resolveFilledFilenameWithPattern,
} from './CurlyExportHelper';

export const CurlyTaskPane: React.FC<{
  onShowToast?: (msg: string) => void;
}> = ({ onShowToast }) => {
  const {
    isTaskPaneOpen,
    setTaskPaneOpen,
    tagDefs,
    tagFormats,
    detectedTags,
    fillValues,
    setFillValue,
    setFillValues,
    resetFillValues,
    datasetRows,
    activeRecordIndex,
    addCurrentFillSnapshot,
    stepPreview,
    setTagFormat,
    resetTagFormat,
    filenamePattern,
    setFilenamePattern,
    isPreviewFilled,
    setPreviewFilled,
    setSendDialogOpen,
    setExportDialogOpen,
    setCreateTagOpen,
    setEditTagsOpen,
    removeTagDef,
    syncTagsFromContent,
    saveTemplate,
  } = useCurlyTemplatesStore();
  const { menuState: taskMenu, openMenu: openTaskMenu, closeMenu: closeTaskMenu } =
    useDesktopContextMenu<{ name: string; type: string }>();

  const runtime = usePluginStore((s) => s.getCurlyRuntime());
  const content = useDocumentStore((s) => s.content);
  const docTitle = useDocumentStore((s) => s.metadata.title || 'Document');

  const pluginSettings = getCurlyPluginSettings();
  const [quickFormat, setQuickFormat] = useState<'docx' | 'pdf'>(pluginSettings.defaultExportFormat);
  const [tagSearch, setTagSearch] = useState('');
  const [expandedFormatTag, setExpandedFormatTag] = useState<string | null>(null);
  const [isFilenameExpanded, setIsFilenameExpanded] = useState(false);

  useEffect(() => {
    if (isTaskPaneOpen) {
      syncTagsFromContent(getActiveDocumentHtml() || content);
      setQuickFormat(pluginSettings.defaultExportFormat);
    }
  }, [isTaskPaneOpen, content, syncTagsFromContent]);

  useEffect(() => {
    if (isTaskPaneOpen && !filenamePattern) {
      setFilenamePattern(pluginSettings.defaultFilenamePattern);
    }
  }, [isTaskPaneOpen, filenamePattern, pluginSettings.defaultFilenamePattern, setFilenamePattern]);

  const activeFields = useMemo(() => {
    const names = new Set<string>(detectedTags);
    for (const d of tagDefs) names.add(d.name);
    return Array.from(names).map((name) => {
      const def = tagDefs.find((d) => d.name.toLowerCase() === name.toLowerCase());
      return {
        name,
        label: def?.label || name,
        type: def?.type || 'text',
        defaultValue: def?.defaultValue || '',
      };
    });
  }, [detectedTags, tagDefs]);

  const filteredFields = useMemo(() => {
    const q = tagSearch.trim().toLowerCase();
    if (!q) return activeFields;
    return activeFields.filter(
      (f) => f.name.toLowerCase().includes(q) || f.label.toLowerCase().includes(q)
    );
  }, [activeFields, tagSearch]);

  const filenameTagChips = useMemo(() => {
    const set = new Set<string>(['Title', 'Date', 'Index']);
    for (const f of activeFields) set.add(f.name);
    for (const r of datasetRows) {
      for (const k of Object.keys(r)) set.add(k);
    }
    return Array.from(set);
  }, [activeFields, datasetRows]);

  const syntaxStatus = useMemo(() => {
    if (!isTaskPaneOpen || !runtime) return null;
    return runtime.validateTemplateSyntax(getActiveDocumentHtml() || content || '');
  }, [isTaskPaneOpen, runtime, content]);

  if (!isTaskPaneOpen) return null;

  const filledCount = activeFields.filter(
    (f) => String(fillValues[f.name] ?? '').trim().length > 0
  ).length;

  const resolvedPreviewName = `${resolveFilledFilenameWithPattern(
    filenamePattern,
    fillValues,
    activeRecordIndex
  )}.${quickFormat}`;

  const handleSampleFill = () => {
    if (activeFields.length === 0) return;
    const sample = runtime
      ? runtime.buildSampleDataset(activeFields, 1)[0] || {}
      : Object.fromEntries(activeFields.map((f) => [f.name, f.defaultValue || `${f.name} Demo`]));
    const next = { ...fillValues };
    for (const f of activeFields) {
      if (!String(next[f.name] || '').trim()) {
        next[f.name] = f.defaultValue || sample[f.name] || `${f.name} Sample`;
      }
    }
    setFillValues(next);
    onShowToast?.('Populated empty fields with sample data for quick preview.');
  };

  const handleSaveFilled = async () => {
    try {
      const res = await exportSingleFilledDocument(fillValues, {
        format: quickFormat as CurlyExportFormat,
        filenamePattern,
        recordIndex: activeRecordIndex,
      });
      onShowToast?.(`Exported filled file "${res.filename}"`);
    } catch (err: any) {
      useDocumentStore.getState().showMessageBox({
        title: 'Export Error',
        message: err?.message || 'Could not export filled document.',
        type: 'error',
      });
    }
  };

  const handleBatchExport = async () => {
    if (datasetRows.length === 0) return;
    try {
      const res = await exportBatchFilledDocuments(datasetRows, {
        filenamePattern,
      });
      onShowToast?.(`Exported ${res.count} filled files into "${res.zipName}"`);
    } catch (err: any) {
      if (String(err?.message || '').toLowerCase().includes('cancelled')) return;
      useDocumentStore.getState().showMessageBox({
        title: 'Batch Export Error',
        message: err?.message || 'Could not export dataset batch.',
        type: 'error',
      });
    }
  };

  const handleSaveReusableTemplate = () => {
    const html = getActiveDocumentHtml();
    const tpl = saveTemplate({
      name: docTitle,
      htmlContent: html,
      filenamePattern: filenamePattern || pluginSettings.defaultFilenamePattern,
    });
    onShowToast?.(`Saved "${tpl.name}" to Reusable Curly Templates.`);
  };

  return (
    <aside
      data-testid="curly-task-pane"
      className="w-80 shrink-0 bg-surface-primary text-surface-text border-l border-surface-border flex flex-col h-full select-none no-print z-20 shadow-lg"
    >
      {/* 1. Compact Header */}
      <div className="px-3.5 py-2.5 border-b border-surface-border flex items-center justify-between bg-surface-secondary/50 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Braces className="w-3.5 h-3.5" />
          </div>
          <span className="font-semibold text-xs truncate">Curly Templates</span>
          {activeFields.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-surface-secondary border border-surface-border text-[10px] font-medium text-surface-text-muted">
              {filledCount}/{activeFields.length}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setTaskPaneOpen(false)}
          className="p-1 rounded hover:bg-surface-hover text-surface-text-muted cursor-pointer"
          title="Close Task Pane"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2. Sleek Preview Toggle + Back/Forward Bar */}
      <div
        data-testid="curly-preview-bar"
        className="px-3 py-2 border-b border-surface-border bg-surface-secondary/25 flex items-center justify-between gap-2 text-xs shrink-0"
      >
        <button
          type="button"
          data-testid="curly-preview-toggle-btn"
          onClick={() => setPreviewFilled(!isPreviewFilled)}
          className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
            isPreviewFilled
              ? 'bg-brand-primary text-white border-brand-primary shadow-2xs'
              : 'bg-surface-primary border-surface-border hover:bg-surface-hover text-surface-text'
          }`}
          title="Toggle live preview between raw {{tags}} and filled data"
        >
          {isPreviewFilled ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-brand-primary" />}
          <span>{isPreviewFilled ? 'Preview On' : 'Preview'}</span>
        </button>

        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            data-testid="curly-prev-record-btn"
            disabled={!isPreviewFilled}
            onClick={() => stepPreview(-1)}
            className="p-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover disabled:opacity-35 cursor-pointer"
            title={
              datasetRows.length > 0 && activeRecordIndex > 0
                ? 'Previous record'
                : 'Back to raw {{tags}}'
            }
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span
            data-testid="curly-preview-status-label"
            className="text-[11px] font-medium text-surface-text-muted px-1.5 truncate max-w-[78px] text-center"
          >
            {datasetRows.length > 0
              ? isPreviewFilled
                ? `${activeRecordIndex + 1} / ${datasetRows.length}`
                : `Raw (${datasetRows.length})`
              : isPreviewFilled
              ? 'Data'
              : 'Raw'}
          </span>
          <button
            type="button"
            data-testid="curly-next-record-btn"
            disabled={
              datasetRows.length > 0
                ? isPreviewFilled && activeRecordIndex >= datasetRows.length - 1
                : isPreviewFilled
            }
            onClick={() => stepPreview(1)}
            className="p-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover disabled:opacity-35 cursor-pointer"
            title={!isPreviewFilled ? 'Forward to preview inputted data' : 'Next record'}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-testid="curly-save-snapshot-btn"
            onClick={() => {
              const count = addCurrentFillSnapshot();
              setPreviewFilled(true);
              onShowToast?.(`Saved entry #${count} for quick Back/Forward preview.`);
            }}
            className="p-1 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover text-brand-primary cursor-pointer"
            title="Add current data as a preview entry"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Syntax Status Warning (only when needed) */}
      {syntaxStatus && !syntaxStatus.valid && (
        <div className="px-3 py-1.5 border-b border-amber-400/40 bg-amber-50/90 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 text-[11px] flex items-start gap-1.5 shrink-0">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
          <span className="leading-snug">{syntaxStatus.warnings[0]}</span>
        </div>
      )}

      {/* 3. Generous, Uncluttered Tag Form Area */}
      <div className="flex-1 overflow-y-auto px-3 py-2.5 space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-[10.5px] uppercase tracking-wider text-surface-text-muted flex items-center gap-1">
            <span>Tags ({activeFields.length})</span>
            {syntaxStatus?.valid && activeFields.length > 0 && (
              <span title="All syntax blocks valid" className="inline-flex items-center">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              </span>
            )}
          </span>
          {activeFields.length > 0 && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                data-testid="curly-sample-fill-btn"
                onClick={handleSampleFill}
                className="text-[11px] text-brand-primary hover:underline flex items-center gap-0.5 cursor-pointer font-medium"
                title="Fill empty fields with sample data"
              >
                <Sparkles className="w-3 h-3" />
                <span>Sample</span>
              </button>
              <button
                type="button"
                onClick={resetFillValues}
                className="text-[11px] text-surface-text-muted hover:text-surface-text flex items-center gap-0.5 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>

        {activeFields.length > 4 && (
          <div className="relative">
            <Search className="w-3 h-3 text-surface-text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={tagSearch}
              onChange={(e) => setTagSearch(e.target.value)}
              placeholder="Filter tags..."
              className="w-full bg-input-bg border border-input-border rounded-md pl-7 pr-2.5 py-1 text-[11px] text-input-text focus:border-brand-primary focus:outline-none"
            />
          </div>
        )}

        {activeFields.length === 0 ? (
          <div className="p-5 rounded-xl border border-dashed border-surface-border text-center space-y-2 text-[11px] text-surface-text-muted bg-surface-secondary/25">
            <p>
              No <code className="font-mono text-amber-600 dark:text-amber-400">{'{{tags}}'}</code> in this document yet.
            </p>
            <button
              type="button"
              onClick={() => setCreateTagOpen(true)}
              className="px-3 py-1.5 rounded-md bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold text-[11px] cursor-pointer"
            >
              + Create First Tag
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredFields.map((field) => {
              const val = fillValues[field.name] ?? '';
              const fmt: CurlyTagFormat = tagFormats[field.name] || {};
              const hasCustomFmt = Boolean(
                fmt.bold ||
                  fmt.italic ||
                  fmt.underline ||
                  fmt.color ||
                  (fmt.textTransform && fmt.textTransform !== 'none')
              );
              const isFormatOpen = expandedFormatTag === field.name;

              const previewInputStyle: React.CSSProperties = {
                fontWeight: fmt.bold ? 700 : undefined,
                fontStyle: fmt.italic ? 'italic' : undefined,
                textDecoration: fmt.underline ? 'underline' : undefined,
                color: fmt.color || undefined,
                textTransform:
                  fmt.textTransform && fmt.textTransform !== 'none'
                    ? fmt.textTransform
                    : undefined,
              };

              return (
                <div
                  key={field.name}
                  data-curly-field-card={field.name}
                  onContextMenu={(e) => {
                    const el = e.target as HTMLElement | null;
                    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
                    openTaskMenu(e, { name: field.name, type: field.type });
                  }}
                  className="rounded-lg border border-surface-border/80 bg-surface-secondary/20 px-2.5 py-2 space-y-1.5 transition hover:border-surface-border"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <label className="font-medium text-surface-text truncate text-[11.5px]">
                      {field.label}
                    </label>
                    <div className="flex items-center gap-1 shrink-0">
                      <code className="text-[10px] font-mono text-amber-700 dark:text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded">
                        {`{{${field.name}}}`}
                      </code>
                      {field.type !== 'boolean' && (
                        <button
                          type="button"
                          data-curly-fmt-toggle={field.name}
                          onClick={() =>
                            setExpandedFormatTag(isFormatOpen ? null : field.name)
                          }
                          className={`p-1 rounded border text-[10px] transition cursor-pointer ${
                            isFormatOpen || hasCustomFmt
                              ? 'border-brand-primary/50 bg-brand-primary/10 text-brand-primary'
                              : 'border-transparent hover:bg-surface-hover text-surface-text-muted'
                          }`}
                          title="Format tag data (Bold, Italic, Color, Case)"
                        >
                          <Type className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {field.type === 'boolean' ? (
                    <label className="flex items-center gap-2 px-2.5 py-1.5 rounded border border-input-border bg-input-bg cursor-pointer">
                      <input
                        type="checkbox"
                        data-curly-fill-input={field.name}
                        checked={val === 'true' || val === 'yes' || val === '1'}
                        onChange={(e) =>
                          setFillValue(field.name, e.target.checked ? 'true' : 'false')
                        }
                        className="rounded text-brand-primary cursor-pointer"
                      />
                      <span className="text-[11px]">Enabled / True</span>
                    </label>
                  ) : field.type === 'multiline' ? (
                    <textarea
                      rows={2}
                      data-curly-fill-input={field.name}
                      value={val}
                      style={previewInputStyle}
                      onChange={(e) => setFillValue(field.name, e.target.value)}
                      placeholder={field.defaultValue || `Enter ${field.label}...`}
                      className="w-full bg-input-bg border border-input-border rounded-md px-2.5 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                    />
                  ) : (
                    <input
                      type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text'}
                      data-curly-fill-input={field.name}
                      value={val}
                      style={previewInputStyle}
                      onChange={(e) => setFillValue(field.name, e.target.value)}
                      placeholder={field.defaultValue || `Enter ${field.label}...`}
                      className="w-full bg-input-bg border border-input-border rounded-md px-2.5 py-1.5 text-xs text-input-text focus:border-brand-primary focus:outline-none"
                    />
                  )}

                  {/* Collapsible Per-Tag Formatting Bar */}
                  {field.type !== 'boolean' && isFormatOpen && (
                    <div
                      data-curly-format-bar={field.name}
                      className="flex items-center justify-between gap-1 pt-1 border-t border-surface-border/60 animate-in fade-in duration-100"
                    >
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          data-curly-fmt-bold={field.name}
                          onClick={() => setTagFormat(field.name, { bold: !fmt.bold })}
                          className={`p-1 rounded border transition cursor-pointer ${
                            fmt.bold
                              ? 'bg-brand-primary text-white border-brand-primary'
                              : 'bg-surface-primary border-surface-border hover:bg-surface-hover text-surface-text-muted'
                          }`}
                          title="Bold"
                        >
                          <Bold className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          data-curly-fmt-italic={field.name}
                          onClick={() => setTagFormat(field.name, { italic: !fmt.italic })}
                          className={`p-1 rounded border transition cursor-pointer ${
                            fmt.italic
                              ? 'bg-brand-primary text-white border-brand-primary'
                              : 'bg-surface-primary border-surface-border hover:bg-surface-hover text-surface-text-muted'
                          }`}
                          title="Italic"
                        >
                          <Italic className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          data-curly-fmt-underline={field.name}
                          onClick={() => setTagFormat(field.name, { underline: !fmt.underline })}
                          className={`p-1 rounded border transition cursor-pointer ${
                            fmt.underline
                              ? 'bg-brand-primary text-white border-brand-primary'
                              : 'bg-surface-primary border-surface-border hover:bg-surface-hover text-surface-text-muted'
                          }`}
                          title="Underline"
                        >
                          <Underline className="w-3 h-3" />
                        </button>
                        <label
                          className="inline-flex items-center p-0.5 rounded border border-surface-border bg-surface-primary hover:bg-surface-hover cursor-pointer"
                          title="Text color"
                        >
                          <input
                            type="color"
                            data-curly-fmt-color={field.name}
                            value={fmt.color || '#185ABD'}
                            onChange={(e) => setTagFormat(field.name, { color: e.target.value })}
                            className="w-3.5 h-3.5 p-0 border-0 bg-transparent cursor-pointer"
                          />
                        </label>
                      </div>

                      <div className="flex items-center gap-1">
                        <select
                          aria-label={`Case format for ${field.name}`}
                          data-curly-fmt-case={field.name}
                          value={fmt.textTransform || 'none'}
                          onChange={(e) =>
                            setTagFormat(field.name, {
                              textTransform: e.target.value as CurlyTagFormat['textTransform'],
                            })
                          }
                          className="bg-surface-primary border border-surface-border rounded px-1 py-0.5 text-[10px] text-surface-text cursor-pointer"
                          title="Case transform"
                        >
                          <option value="none">As Typed</option>
                          <option value="uppercase">UPPER</option>
                          <option value="lowercase">lower</option>
                          <option value="capitalize">Title Case</option>
                        </select>
                        {hasCustomFmt && (
                          <button
                            type="button"
                            onClick={() => resetTagFormat(field.name)}
                            className="p-0.5 rounded text-surface-text-muted hover:text-rose-500 cursor-pointer"
                            title="Clear formatting"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Clean Output Filename & Export Footer */}
      <div className="p-3 border-t border-surface-border bg-surface-secondary/50 space-y-2 text-xs shrink-0">
        {/* Compact Output Filename Row (expands pattern composer on click) */}
        <div className="rounded-lg border border-surface-border bg-surface-primary overflow-hidden">
          <button
            type="button"
            data-testid="curly-toggle-filename-editor"
            onClick={() => setIsFilenameExpanded((p) => !p)}
            className="w-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-left hover:bg-surface-hover/50 transition cursor-pointer"
          >
            <div className="min-w-0 flex-1">
              <span className="text-[10px] text-surface-text-muted uppercase tracking-wide block leading-tight">
                Output File
              </span>
              <code
                data-testid="curly-resolved-filename"
                className="font-mono text-[11px] font-semibold text-brand-primary truncate block"
              >
                {resolvedPreviewName}
              </code>
            </div>
            {isFilenameExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-surface-text-muted shrink-0" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-surface-text-muted shrink-0" />
            )}
          </button>

          {isFilenameExpanded && (
            <div className="px-2.5 pb-2.5 pt-1.5 border-t border-surface-border/70 space-y-1.5 bg-surface-secondary/30">
              <input
                type="text"
                data-testid="curly-filename-pattern-input"
                value={filenamePattern}
                onChange={(e) => setFilenamePattern(e.target.value)}
                placeholder="{{Title}}_{{ClientName}}"
                className="w-full bg-input-bg border border-input-border rounded px-2 py-1 font-mono text-[11px] text-input-text focus:border-brand-primary focus:outline-none"
              />
              <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto">
                {filenameTagChips.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setFilenamePattern(
                        `${filenamePattern}${filenamePattern && !/[_\-\s]$/.test(filenamePattern) ? '_' : ''}{{${tag}}}`
                      )
                    }
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-surface-primary hover:bg-surface-hover border border-surface-border font-mono text-[10px] cursor-pointer"
                  >
                    <Tag className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                    <span>{`{{${tag}}}`}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Primary Export & Send Row */}
        <div className="flex items-center gap-1.5">
          <select
            aria-label="Quick export format"
            value={quickFormat}
            onChange={(e) => setQuickFormat(e.target.value as 'docx' | 'pdf')}
            className="bg-input-bg border border-input-border rounded-md px-1.5 py-1.5 text-[11px] font-semibold text-input-text focus:border-brand-primary focus:outline-none cursor-pointer"
          >
            <option value="docx">.DOCX</option>
            <option value="pdf">.PDF</option>
          </select>
          <button
            type="button"
            data-testid="curly-save-filled-btn"
            onClick={() => void handleSaveFilled()}
            className="flex-1 py-1.5 px-2.5 rounded-md bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold flex items-center justify-center gap-1 cursor-pointer shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save Filled</span>
          </button>
          <button
            type="button"
            data-testid="curly-open-export-dialog-btn"
            onClick={() => setExportDialogOpen(true)}
            className="p-1.5 rounded-md border border-surface-border bg-surface-primary hover:bg-surface-hover cursor-pointer"
            title="Export with custom {{tag}} pattern & format..."
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-testid="curly-send-filled-btn"
            onClick={() => setSendDialogOpen(true)}
            className="py-1.5 px-2.5 rounded-md border border-surface-border bg-surface-primary hover:bg-surface-hover font-medium flex items-center justify-center gap-1 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5 text-brand-primary" />
            <span>Send</span>
          </button>
        </div>

        {/* Batch & Template Footer */}
        <div className="flex items-center gap-1.5">
          {datasetRows.length > 0 && (
            <button
              type="button"
              data-testid="curly-batch-export-btn"
              onClick={() => void handleBatchExport()}
              className="flex-1 py-1 px-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold flex items-center justify-center gap-1 cursor-pointer text-[11px]"
            >
              <FileArchive className="w-3.5 h-3.5" />
              <span>Batch ({datasetRows.length})</span>
            </button>
          )}
          <button
            type="button"
            data-testid="curly-save-template-btn"
            onClick={handleSaveReusableTemplate}
            className="flex-1 py-1 px-2 rounded-md border border-surface-border bg-surface-primary hover:bg-surface-hover text-[11px] text-surface-text-muted hover:text-surface-text flex items-center justify-center gap-1 cursor-pointer"
          >
            <FilePlus className="w-3 h-3" />
            <span>Save Template</span>
          </button>
        </div>
      </div>
      <DesktopContextMenu
        isOpen={taskMenu.isOpen}
        x={taskMenu.x}
        y={taskMenu.y}
        onClose={closeTaskMenu}
        testId="curly-taskpane-context-menu"
        ariaLabel="Curly Field Context Menu"
        items={
          taskMenu.payload
            ? [
                { type: 'header', label: `{{${taskMenu.payload.name}}}` },
                {
                  type: 'item',
                  id: 'ctask-copy-token',
                  label: `Copy {{${taskMenu.payload.name}}}`,
                  onSelect: () =>
                    navigator.clipboard
                      ?.writeText(`{{${taskMenu.payload!.name}}}`)
                      .catch(() => {}),
                },
                ...(taskMenu.payload.type !== 'boolean'
                  ? [
                      {
                        type: 'item' as const,
                        id: 'ctask-format',
                        label: 'Format Tag Style...',
                        onSelect: () =>
                          setExpandedFormatTag((prev) =>
                            prev === taskMenu.payload!.name ? null : taskMenu.payload!.name
                          ),
                      },
                    ]
                  : []),
                {
                  type: 'item',
                  id: 'ctask-edit',
                  label: 'Edit / Rename Tags...',
                  onSelect: () => setEditTagsOpen(true),
                },
                { type: 'divider' },
                {
                  type: 'item',
                  id: 'ctask-delete',
                  label: 'Remove Tag Definition',
                  danger: true,
                  onSelect: () => removeTagDef(taskMenu.payload!.name),
                },
              ]
            : []
        }
      />
    </aside>
  );
};
