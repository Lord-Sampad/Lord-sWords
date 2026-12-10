import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Table as TableIcon,
  UploadCloud,
  Plus,
  Trash2,
  X,
  Check,
  Sparkles,
  Copy,
  FileSpreadsheet,
} from 'lucide-react';
import {
  CurlyDataRecord,
  sanitizeCurlyTagName,
  useCurlyTemplatesStore,
} from '../../store/curlyTemplatesStore';
import { usePluginStore } from '../../store/pluginStore';
import { ParsedSpreadsheet, parseSpreadsheetFile } from '../../lib/spreadsheetImporter';
import { getActiveDocumentHtml } from './CurlyExportHelper';

export const CurlyDataCreatorDialog: React.FC<{
  onShowToast?: (msg: string) => void;
}> = ({ onShowToast }) => {
  const {
    isDataCreatorOpen,
    setDataCreatorOpen,
    tagDefs,
    detectedTags,
    datasetRows,
    setDatasetRows,
    upsertTagDef,
    syncTagsFromContent,
    setTaskPaneOpen,
  } = useCurlyTemplatesStore();
  const runtime = usePluginStore((s) => s.getCurlyRuntime());

  const [columns, setColumns] = useState<string[]>([]);
  const [rows, setRows] = useState<CurlyDataRecord[]>([]);
  const [newColName, setNewColName] = useState('');

  useEffect(() => {
    if (!isDataCreatorOpen) return;
    const synced = syncTagsFromContent(getActiveDocumentHtml());
    const colSet = new Set<string>();
    for (const d of tagDefs) colSet.add(d.name);
    for (const t of synced) colSet.add(t);
    for (const r of datasetRows) {
      for (const k of Object.keys(r)) colSet.add(k);
    }
    const cols = Array.from(colSet);
    if (cols.length === 0) cols.push('ClientName', 'Date');
    setColumns(cols);
    setRows(
      datasetRows.length > 0
        ? datasetRows.map((r) => ({ ...r }))
        : [Object.fromEntries(cols.map((c) => [c, '']))]
    );
    setNewColName('');
  }, [isDataCreatorOpen]);

  if (!isDataCreatorOpen) return null;

  const handleAddColumn = () => {
    const clean = sanitizeCurlyTagName(newColName);
    if (!clean || columns.includes(clean)) return;
    upsertTagDef({ name: clean, label: clean, type: 'text', defaultValue: '' });
    setColumns((prev) => [...prev, clean]);
    setRows((prev) => prev.map((r) => ({ ...r, [clean]: '' })));
    setNewColName('');
  };

  const handleAddRow = () => {
    setRows((prev) => [...prev, Object.fromEntries(columns.map((c) => [c, '']))]);
  };

  const handleGenerateSamples = () => {
    const defs = columns.map((c) => {
      const existing = tagDefs.find((d) => d.name === c);
      return existing || { name: c, type: 'text' };
    });
    const generated = runtime
      ? runtime.buildSampleDataset(defs, 3)
      : [
          Object.fromEntries(columns.map((c, idx) => [c, `${c} Sample ${idx + 1}`])),
          Object.fromEntries(columns.map((c, idx) => [c, `${c} Example ${idx + 2}`])),
        ];
    setRows(generated);
  };

  const handleApply = () => {
    setDatasetRows(rows);
    setDataCreatorOpen(false);
    setTaskPaneOpen(true);
    onShowToast?.(`Loaded ${rows.length} dataset record${rows.length === 1 ? '' : 's'} into Task Pane.`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="curly-data-creator-dialog"
      className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
      onClick={() => setDataCreatorOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden text-xs flex flex-col max-h-[85vh]"
      >
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <TableIcon className="w-4 h-4 text-brand-primary" />
            <span className="font-semibold">Curly Data Creator ({rows.length} rows)</span>
          </div>
          <button
            type="button"
            onClick={() => setDataCreatorOpen(false)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 overflow-hidden flex-1 flex flex-col">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={newColName}
                onChange={(e) => setNewColName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddColumn();
                  }
                }}
                placeholder="Add {tag} column..."
                className="w-44 bg-input-bg border border-input-border rounded px-2.5 py-1 text-input-text font-mono text-[11px]"
              />
              <button
                type="button"
                onClick={handleAddColumn}
                className="px-2.5 py-1 rounded border border-dialog-border bg-surface-primary hover:bg-surface-hover font-medium cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>Column</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="curly-creator-sample-btn"
                onClick={handleGenerateSamples}
                className="px-2.5 py-1 rounded border border-dialog-border bg-surface-primary hover:bg-surface-hover font-medium cursor-pointer flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>Fill Sample Rows</span>
              </button>
              <button
                type="button"
                data-testid="curly-creator-add-row-btn"
                onClick={handleAddRow}
                className="px-2.5 py-1 rounded bg-brand-primary/10 border border-brand-primary/30 text-brand-primary font-semibold cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>Add Row</span>
              </button>
            </div>
          </div>

          {/* Grid */}
          <div className="border border-dialog-border rounded-lg overflow-auto flex-1">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 bg-dialog-panel-bg border-b border-dialog-border text-[10.5px] font-semibold">
                <tr>
                  <th className="py-2 px-2.5 w-10 text-center text-dialog-text-muted">#</th>
                  {columns.map((col) => (
                    <th key={col} className="py-2 px-2.5 min-w-[140px]">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-amber-700 dark:text-amber-300">{`{${col}}`}</span>
                        {columns.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setColumns((prev) => prev.filter((c) => c !== col));
                              setRows((prev) =>
                                prev.map((r) => {
                                  const next = { ...r };
                                  delete next[col];
                                  return next;
                                })
                              );
                            }}
                            className="text-dialog-text-muted hover:text-rose-500 cursor-pointer"
                            title="Remove column"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="py-2 px-2 w-16 text-right">Row</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dialog-border">
                {rows.map((row, rowIdx) => (
                  <tr key={rowIdx} data-creator-row={rowIdx} className="hover:bg-surface-hover/40">
                    <td className="py-1.5 px-2.5 text-center font-mono text-dialog-text-muted">
                      {rowIdx + 1}
                    </td>
                    {columns.map((col) => (
                      <td key={col} className="p-1">
                        <input
                          type="text"
                          data-creator-cell={`${rowIdx}:${col}`}
                          value={row[col] ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setRows((prev) =>
                              prev.map((r, i) => (i === rowIdx ? { ...r, [col]: val } : r))
                            );
                          }}
                          className="w-full bg-input-bg border border-input-border rounded px-2 py-1 text-[11px] text-input-text focus:border-brand-primary focus:outline-none"
                        />
                      </td>
                    ))}
                    <td className="py-1.5 px-2 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setRows((prev) => [...prev, { ...row }])}
                          title="Duplicate row"
                          className="p-1 rounded hover:bg-surface-hover text-dialog-text-muted cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        {rows.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setRows((prev) => prev.filter((_, i) => i !== rowIdx))}
                            title="Delete row"
                            className="p-1 rounded hover:bg-rose-500/10 text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-dialog-footer-bg border-t border-dialog-footer-border px-4 py-2.5 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-dialog-text-muted">
            Each row can fill the document and export with a distinct resolved filename.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDataCreatorOpen(false)}
              className="px-3.5 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg text-dialog-btn-secondary-text cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              data-testid="curly-creator-apply-btn"
              onClick={handleApply}
              className="px-4 py-1.5 rounded bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Use Dataset ({rows.length})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CurlyDataImportDialog: React.FC<{
  onShowToast?: (msg: string) => void;
}> = ({ onShowToast }) => {
  const {
    isDataImportOpen,
    setDataImportOpen,
    tagDefs,
    detectedTags,
    setDatasetRows,
    upsertTagDef,
    syncTagsFromContent,
    setTaskPaneOpen,
  } = useCurlyTemplatesStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsedSheet, setParsedSheet] = useState<ParsedSpreadsheet | null>(null);
  const [rawJsonRows, setRawJsonRows] = useState<Record<string, string>[] | null>(null);
  const [jsonHeaders, setJsonHeaders] = useState<string[]>([]);
  const [fileName, setFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [columnMap, setColumnMap] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isDataImportOpen) {
      syncTagsFromContent(getActiveDocumentHtml());
      setErrorMsg(null);
    }
  }, [isDataImportOpen, syncTagsFromContent]);

  const docTags = useMemo(() => {
    const s = new Set<string>();
    for (const d of tagDefs) s.add(d.name);
    for (const t of detectedTags) s.add(t);
    return Array.from(s);
  }, [tagDefs, detectedTags]);

  if (!isDataImportOpen) return null;

  const currentHeaders: string[] = parsedSheet
    ? parsedSheet.headers
    : jsonHeaders;

  const previewRows: Record<string, string>[] = (() => {
    if (parsedSheet) {
      return parsedSheet.rawRows.slice(0, 5).map((r) => {
        const obj: Record<string, string> = {};
        parsedSheet.headers.forEach((h, i) => {
          obj[h] = r[i] == null ? '' : String(r[i]);
        });
        return obj;
      });
    }
    return (rawJsonRows || []).slice(0, 5);
  })();

  const buildSuggestedMapping = (headers: string[]) => {
    const map: Record<string, string> = {};
    for (const header of headers) {
      const cleanHeader = sanitizeCurlyTagName(header);
      const exactDocTag = docTags.find(
        (t) => t.toLowerCase() === header.trim().toLowerCase() || t.toLowerCase() === cleanHeader.toLowerCase()
      );
      map[header] = exactDocTag || cleanHeader || header;
    }
    setColumnMap(map);
  };

  const handleFilePicked = async (file: File) => {
    setErrorMsg(null);
    setFileName(file.name);
    try {
      if (file.name.toLowerCase().endsWith('.json')) {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        if (!Array.isArray(arr) || arr.length === 0 || typeof arr[0] !== 'object') {
          throw new Error('JSON file must contain an object or an array of row objects.');
        }
        const headers = Array.from(new Set(arr.flatMap((item) => Object.keys(item || {}))));
        const normalizedRows = arr.map((item) =>
          Object.fromEntries(headers.map((h) => [h, item?.[h] == null ? '' : String(item[h])]))
        );
        setParsedSheet(null);
        setRawJsonRows(normalizedRows);
        setJsonHeaders(headers);
        buildSuggestedMapping(headers);
      } else {
        const sheet = await parseSpreadsheetFile(file, undefined, true);
        setRawJsonRows(null);
        setJsonHeaders([]);
        setParsedSheet(sheet);
        buildSuggestedMapping(sheet.headers);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to parse data file.');
    }
  };

  const handleImportCommit = () => {
    const mappedRecords: CurlyDataRecord[] = [];
    if (parsedSheet) {
      for (const row of parsedSheet.rawRows) {
        const rec: CurlyDataRecord = {};
        parsedSheet.headers.forEach((h, i) => {
          const targetTag = sanitizeCurlyTagName(columnMap[h] || h);
          if (targetTag) {
            rec[targetTag] = row[i] == null ? '' : String(row[i]);
          }
        });
        mappedRecords.push(rec);
      }
    } else if (rawJsonRows) {
      for (const row of rawJsonRows) {
        const rec: CurlyDataRecord = {};
        for (const h of jsonHeaders) {
          const targetTag = sanitizeCurlyTagName(columnMap[h] || h);
          if (targetTag) {
            rec[targetTag] = row[h] ?? '';
          }
        }
        mappedRecords.push(rec);
      }
    }

    for (const colTag of Object.values(columnMap)) {
      const clean = sanitizeCurlyTagName(colTag);
      if (clean && !docTags.includes(clean)) {
        upsertTagDef({ name: clean, label: clean, type: 'text', defaultValue: '' });
      }
    }

    setDatasetRows(mappedRecords);
    setDataImportOpen(false);
    setTaskPaneOpen(true);
    onShowToast?.(`Imported ${mappedRecords.length} record${mappedRecords.length === 1 ? '' : 's'} from ${fileName}.`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="curly-data-import-dialog"
      className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-[1px] flex items-center justify-center p-4 no-print"
      onClick={() => setDataImportOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-dialog-bg text-dialog-text border border-dialog-border rounded-xl shadow-2xl overflow-hidden text-xs flex flex-col max-h-[85vh]"
      >
        <div className="bg-dialog-header-bg text-dialog-header-text px-4 py-2.5 border-b border-dialog-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">Import Data for Curly Templates</span>
          </div>
          <button
            type="button"
            onClick={() => setDataImportOpen(false)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <input
            ref={fileInputRef}
            type="file"
            data-testid="curly-import-file-input"
            accept=".xlsx,.xls,.csv,.tsv,.ods,.json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFilePicked(file);
              e.target.value = '';
            }}
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-dialog-border hover:border-brand-primary rounded-xl p-5 text-center cursor-pointer transition bg-dialog-panel-bg/60"
          >
            <UploadCloud className="w-7 h-7 text-brand-primary mx-auto mb-1.5" />
            <p className="font-semibold">
              {fileName ? `Loaded: ${fileName}` : 'Choose a spreadsheet or JSON dataset'}
            </p>
            <p className="text-[11px] text-dialog-text-muted mt-0.5">
              Supports Excel (.xlsx, .xls), CSV, TSV, OpenDocument (.ods), and JSON arrays
            </p>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded border border-rose-300 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {currentHeaders.length > 0 && (
            <>
              <div className="space-y-2">
                <h4 className="font-semibold text-[11px] uppercase text-dialog-text-muted">
                  Map Columns to {'{tags}'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentHeaders.map((h) => (
                    <div key={h} className="flex items-center gap-2 p-2 rounded border border-dialog-border bg-surface-primary">
                      <span className="font-medium truncate flex-1">{h}</span>
                      <span className="text-dialog-text-muted">→</span>
                      <input
                        type="text"
                        list="curly-import-tag-targets"
                        value={columnMap[h] ?? ''}
                        onChange={(e) =>
                          setColumnMap((prev) => ({ ...prev, [h]: e.target.value }))
                        }
                        className="w-32 bg-input-bg border border-input-border rounded px-2 py-1 font-mono text-[11px]"
                      />
                    </div>
                  ))}
                </div>
                <datalist id="curly-import-tag-targets">
                  {docTags.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              </div>

              {previewRows.length > 0 && (
                <div className="border border-dialog-border rounded-lg overflow-auto max-h-40">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead className="bg-dialog-panel-bg border-b border-dialog-border">
                      <tr>
                        {currentHeaders.map((h) => (
                          <th key={h} className="py-1.5 px-2.5 font-semibold">
                            {`{${sanitizeCurlyTagName(columnMap[h] || h) || h}}`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dialog-border">
                      {previewRows.map((row, idx) => (
                        <tr key={idx}>
                          {currentHeaders.map((h) => (
                            <td key={h} className="py-1 px-2.5 truncate max-w-[160px]">
                              {row[h]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>

        <div className="bg-dialog-footer-bg border-t border-dialog-footer-border px-4 py-2.5 flex justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setDataImportOpen(false)}
            className="px-3.5 py-1.5 rounded border border-dialog-btn-secondary-border bg-dialog-btn-secondary-bg text-dialog-btn-secondary-text cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="curly-import-commit-btn"
            disabled={currentHeaders.length === 0}
            onClick={handleImportCommit}
            className="px-4 py-1.5 rounded bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <Check className="w-3.5 h-3.5" />
            <span>
              Import {parsedSheet ? parsedSheet.rawRows.length : rawJsonRows?.length || 0} Records
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
