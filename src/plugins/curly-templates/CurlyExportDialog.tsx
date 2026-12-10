import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Download,
  FileArchive,
  FileText,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useCurlyTemplatesStore } from '../../store/curlyTemplatesStore';
import { useDocumentStore } from '../../store/documentStore';
import {
  BatchFolderMode,
  BatchOutputMode,
  CurlyExportFormat,
  exportBatchFilledDocuments,
  exportSingleFilledDocument,
  getActiveDocumentHtml,
  getCurlyPluginSettings,
  resolveFilledFilenameWithPattern,
} from './CurlyExportHelper';

const SINGLE_FORMATS: { id: CurlyExportFormat; label: string; ext: string }[] = [
  { id: 'docx', label: 'Signet Word (.docx)', ext: 'docx' },
  { id: 'pdf', label: 'PDF (.pdf)', ext: 'pdf' },
  { id: 'odt', label: 'OpenDocument (.odt)', ext: 'odt' },
  { id: 'rtf', label: 'Rich Text (.rtf)', ext: 'rtf' },
  { id: 'html', label: 'Web Page (.html)', ext: 'html' },
  { id: 'txt', label: 'Plain Text (.txt)', ext: 'txt' },
  { id: 'md', label: 'Markdown (.md)', ext: 'md' },
];

const BATCH_FORMATS: { id: BatchOutputMode; label: string; ext: string }[] = [
  { id: 'docx_pdf_pairs', label: '.docx + .pdf Pairs (Paired Archive)', ext: 'docx + .pdf' },
  { id: 'email_ready', label: 'Email-Ready Bundle (.eml + .docx + .pdf)', ext: 'eml + .docx + .pdf' },
  { id: 'docx', label: 'Word Documents (.docx)', ext: 'docx' },
  { id: 'pdf', label: 'PDF Documents (.pdf)', ext: 'pdf' },
  { id: 'html', label: 'Web Pages (.html)', ext: 'html' },
  { id: 'txt', label: 'Plain Text (.txt)', ext: 'txt' },
  { id: 'md', label: 'Markdown (.md)', ext: 'md' },
];

export const CurlyExportDialog: React.FC<{
  onShowToast?: (msg: string) => void;
}> = ({ onShowToast }) => {
  const {
    isExportDialogOpen,
    setExportDialogOpen,
    tagDefs,
    detectedTags,
    fillValues,
    datasetRows,
    activeRecordIndex,
    filenamePattern,
    setFilenamePattern,
    syncTagsFromContent,
  } = useCurlyTemplatesStore();

  const pluginSettings = getCurlyPluginSettings();

  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [format, setFormat] = useState<CurlyExportFormat>(pluginSettings.defaultExportFormat);
  const [batchFormat, setBatchFormat] = useState<BatchOutputMode>(
    pluginSettings.defaultExportFormat === 'pdf' ? 'pdf' : 'docx'
  );
  const [folderMode, setFolderMode] = useState<BatchFolderMode>('per_record_folders');
  const [emailSubjectDraft, setEmailSubjectDraft] = useState(pluginSettings.sendDefaultSubject);
  const [patternDraft, setPatternDraft] = useState('');
  const [spaceMode, setSpaceMode] = useState<'underscore' | 'dash' | 'preserve'>(
    pluginSettings.filenameSpaceMode
  );
  const [fillContent, setFillContent] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (!isExportDialogOpen) return;
    syncTagsFromContent(getActiveDocumentHtml());
    setMode(datasetRows.length > 1 ? 'batch' : 'single');
    setFormat(pluginSettings.defaultExportFormat);
    setBatchFormat(pluginSettings.defaultExportFormat === 'pdf' ? 'pdf' : 'docx');
    setFolderMode('per_record_folders');
    setEmailSubjectDraft(pluginSettings.sendDefaultSubject);
    setPatternDraft(filenamePattern.trim() || pluginSettings.defaultFilenamePattern);
    setSpaceMode(pluginSettings.filenameSpaceMode);
    setFillContent(true);
    setIsExporting(false);
  }, [isExportDialogOpen]);

  const allAvailableTags = useMemo(() => {
    const names = new Set<string>(['Title', 'Date', 'Index']);
    for (const t of detectedTags) names.add(t);
    for (const d of tagDefs) names.add(d.name);
    for (const r of datasetRows) {
      for (const k of Object.keys(r)) names.add(k);
    }
    return Array.from(names);
  }, [detectedTags, tagDefs, datasetRows]);

  if (!isExportDialogOpen) return null;

  const activeSingleValues =
    datasetRows.length > 0 ? datasetRows[activeRecordIndex] || fillValues : fillValues;

  const effectivePattern = patternDraft.trim() || pluginSettings.defaultFilenamePattern;
  const effectiveBatchFolder: BatchFolderMode =
    batchFormat === 'docx_pdf_pairs' || batchFormat === 'email_ready'
      ? folderMode
      : folderMode === 'per_record_folders' && batchFormat !== 'docx'
      ? folderMode
      : folderMode;

  const formatPreviewSample = (base: string): string[] => {
    const mkPath = (ext: string) =>
      effectiveBatchFolder === 'per_record_folders'
        ? `${base}/${base}.${ext}`
        : effectiveBatchFolder === 'by_format_folders'
        ? `${ext === 'eml' ? 'emails' : ext}/${base}.${ext}`
        : `${base}.${ext}`;
    if (batchFormat === 'docx_pdf_pairs') return [mkPath('docx'), mkPath('pdf')];
    if (batchFormat === 'email_ready') return [mkPath('eml'), mkPath('docx'), mkPath('pdf')];
    return [mkPath(batchFormat)];
  };

  const previewNames =
    mode === 'batch' && datasetRows.length > 0
      ? datasetRows.slice(0, 3).flatMap((row, idx) => {
          const base = resolveFilledFilenameWithPattern(effectivePattern, row, idx, spaceMode);
          return formatPreviewSample(base);
        })
      : [
          `${resolveFilledFilenameWithPattern(
            effectivePattern,
            activeSingleValues,
            activeRecordIndex,
            spaceMode
          )}.${format}`,
        ];

  const handleAppendTag = (tag: string) => {
    const sep = patternDraft && !/[_\-\s]$/.test(patternDraft) ? '_' : '';
    setPatternDraft(`${patternDraft}${sep}{{${tag}}}`);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      setFilenamePattern(effectivePattern);
      if (mode === 'batch' && datasetRows.length > 0) {
        const res = await exportBatchFilledDocuments(datasetRows, {
          format: batchFormat,
          folderMode: effectiveBatchFolder,
          filenamePattern: effectivePattern,
          spaceMode,
          emailSubjectPattern: emailSubjectDraft,
        });
        setExportDialogOpen(false);
        onShowToast?.(
          `Exported ${res.fileCount} files (${res.count} records) into "${res.zipName}".`
        );
      } else {
        const res = await exportSingleFilledDocument(activeSingleValues, {
          format,
          filenamePattern: effectivePattern,
          spaceMode,
          recordIndex: activeRecordIndex,
          fillContent,
        });
        setExportDialogOpen(false);
        onShowToast?.(`Exported "${res.filename}". Your source {{tags}} template remains untouched.`);
      }
    } catch (err: any) {
      if (!String(err?.message || '').toLowerCase().includes('cancelled')) {
        useDocumentStore.getState().showMessageBox({
          title: 'Export Error',
          message: err?.message || 'Could not export filled file.',
          type: 'error',
        });
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="curly-export-dialog"
      className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
      onClick={() => setExportDialogOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden text-xs flex flex-col max-h-[88vh]"
      >
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-brand-primary" />
            <span className="font-semibold">Export Filled Document(s) with {'{{tags}}'}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportDialogOpen(false)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Export Mode Switch */}
          {datasetRows.length > 0 && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-dialog-panel-bg border border-dialog-border">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`py-1.5 px-3 rounded-md font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  mode === 'single'
                    ? 'bg-brand-primary text-white shadow-xs'
                    : 'text-dialog-text-muted hover:text-dialog-text'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Current Record (#{activeRecordIndex + 1})</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('batch')}
                className={`py-1.5 px-3 rounded-md font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  mode === 'batch'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-dialog-text-muted hover:text-dialog-text'
                }`}
              >
                <FileArchive className="w-3.5 h-3.5" />
                <span>All {datasetRows.length} Records (.zip)</span>
              </button>
            </div>
          )}

          {/* Filename Composer */}
          <div className="space-y-2">
            <label className="block font-semibold">Output Filename Pattern</label>
            <input
              type="text"
              data-testid="curly-export-pattern-input"
              value={patternDraft}
              onChange={(e) => setPatternDraft(e.target.value)}
              placeholder="{{Title}}_{{ClientName}}"
              className="w-full bg-input-bg border border-input-border rounded-lg px-3 py-2 font-mono text-xs text-input-text focus:border-brand-primary focus:outline-none"
            />
            <div className="space-y-1">
              <span className="text-[10.5px] text-dialog-text-muted block">
                Click any {'{{tag}}'} to insert it into the exported filename:
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {allAvailableTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    data-testid={`curly-export-chip-${tag}`}
                    onClick={() => handleAppendTag(tag)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-800 dark:text-amber-200 font-mono text-[10.5px] cursor-pointer transition"
                  >
                    <Tag className="w-2.5 h-2.5" />
                    <span>{`{{${tag}}}`}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Format & Space Handling */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Export Format</label>
              <select
                data-testid="curly-export-format-select"
                value={mode === 'batch' ? batchFormat : format}
                onChange={(e) => {
                  const val = e.target.value;
                  if (mode === 'batch') {
                    setBatchFormat(val as BatchOutputMode);
                  } else {
                    setFormat(val as CurlyExportFormat);
                  }
                }}
                className="w-full bg-input-bg border border-input-border rounded-lg px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
              >
                {(mode === 'batch' ? BATCH_FORMATS : SINGLE_FORMATS).map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">Spaces in Filename</label>
              <select
                value={spaceMode}
                onChange={(e) => setSpaceMode(e.target.value as any)}
                className="w-full bg-input-bg border border-input-border rounded-lg px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
              >
                <option value="underscore">Replace with Underscore (_)</option>
                <option value="dash">Replace with Hyphen (-)</option>
                <option value="preserve">Keep Spaces</option>
              </select>
            </div>
          </div>

          {mode === 'batch' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Folder Organization (.zip)</label>
                <select
                  data-testid="curly-batch-folder-select"
                  value={folderMode}
                  onChange={(e) => setFolderMode(e.target.value as BatchFolderMode)}
                  className="w-full bg-input-bg border border-input-border rounded-lg px-2.5 py-1.5 text-input-text focus:border-brand-primary focus:outline-none"
                >
                  <option value="per_record_folders">Per-Record Folders (Name/file.*)</option>
                  <option value="by_format_folders">By Format Folders (docx/, pdf/, emails/)</option>
                  <option value="flat">Single Flat Folder</option>
                </select>
              </div>
              {batchFormat === 'email_ready' && (
                <div>
                  <label className="block font-semibold mb-1">Email Subject Pattern</label>
                  <input
                    type="text"
                    data-testid="curly-batch-subject-input"
                    value={emailSubjectDraft}
                    onChange={(e) => setEmailSubjectDraft(e.target.value)}
                    placeholder="{{Title}} - {{ClientName}}"
                    className="w-full bg-input-bg border border-input-border rounded-lg px-2.5 py-1.5 text-input-text font-mono focus:border-brand-primary focus:outline-none"
                  />
                </div>
              )}
            </div>
          )}

          {mode === 'single' && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={fillContent}
                onChange={(e) => setFillContent(e.target.checked)}
                className="rounded text-brand-primary cursor-pointer"
              />
              <span>Fill document {'{{tags}}'} and evaluate IF-ELSE logic inside exported file</span>
            </label>
          )}

          {/* Resolved Preview Box */}
          <div className="p-3 rounded-lg bg-dialog-panel-bg border border-dialog-panel-border space-y-1.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase text-dialog-text-muted">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>
                {mode === 'batch'
                  ? `Preview of Generated Filenames (${datasetRows.length} total)`
                  : 'Resolved Output Filename'}
              </span>
            </div>
            <div className="space-y-1">
              {previewNames.map((name, idx) => (
                <div
                  key={idx}
                  data-testid={idx === 0 ? 'curly-export-preview-name' : undefined}
                  className="font-mono text-[11px] font-semibold text-brand-primary break-all"
                >
                  {name}
                </div>
              ))}
              {mode === 'batch' && datasetRows.length > 4 && (
                <div className="text-[10.5px] text-dialog-text-muted">
                  + {datasetRows.length - 4} more resolved files inside the archive...
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-dialog-footer-bg border-t border-dialog-footer-border px-4 py-2.5 flex justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setExportDialogOpen(false)}
            className="px-3.5 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg text-dialog-btn-secondary-text cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="curly-export-confirm-btn"
            disabled={isExporting}
            onClick={() => void handleExport()}
            className="px-4 py-1.5 rounded bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <Check className="w-3.5 h-3.5" />
            <span>
              {isExporting
                ? 'Exporting...'
                : mode === 'batch'
                ? `Export ${datasetRows.length} Files`
                : 'Export Filled File'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
