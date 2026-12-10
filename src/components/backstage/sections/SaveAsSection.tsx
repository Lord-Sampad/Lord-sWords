import React, { useState } from 'react';
import {
  Save,
  FileDown,
  Printer,
  Check,
  Download,
  Loader2,
  Sparkles,
  Info,
  FolderOpen,
  Braces,
  Tag,
} from 'lucide-react';
import { useDocumentStore } from '../../../store/documentStore';
import { usePluginStore } from '../../../store/pluginStore';
import { useCurlyTemplatesStore } from '../../../store/curlyTemplatesStore';
import { TauriDocxService } from '../../../services/tauriDocxService';
import {
  exportToDocx,
  exportToPdf,
  exportToOdt,
  exportToRtf,
  exportToTxt,
  exportToHtml,
  exportToMarkdown,
} from '../../../lib/exportEngine';
import { printDocument } from '../../../services/printService';
import { DocxFileIcon } from '../../icons/DocxFileIcon';

export type SaveAsFormat = 'docx' | 'pdf' | 'odt' | 'rtf' | 'txt' | 'html' | 'md';

export interface SaveAsSectionProps {
  fileName: string;
  setFileName: (name: string) => void;
  format?: SaveAsFormat;
  setFormat?: (fmt: SaveAsFormat) => void;
  onSave?: () => void;
  onCancel: () => void;
  onShowToast?: (msg: string) => void;
}

interface FormatInfo {
  id: SaveAsFormat;
  name: string;
  ext: string;
  category: 'document' | 'other';
  badge: string;
  badgeBg: string;
  badgeText: string;
  desc: string;
  compatibility: string;
}

const FORMAT_LIST: FormatInfo[] = [
  {
    id: 'docx',
    name: 'Signet Word Document',
    ext: '.docx',
    category: 'document',
    badge: 'DOCX',
    badgeBg: 'bg-blue-500/10 dark:bg-blue-500/20',
    badgeText: 'text-blue-600 dark:text-blue-400',
    desc: 'Standard OpenXML document format (.docx) with portable layout and styling.',
    compatibility: 'Full formatting, typography, images, headers, and tables supported.',
  },
  {
    id: 'pdf',
    name: 'PDF Document',
    ext: '.pdf',
    category: 'document',
    badge: 'PDF',
    badgeBg: 'bg-rose-500/10 dark:bg-rose-500/20',
    badgeText: 'text-rose-600 dark:text-rose-400',
    desc: 'High-DPI fixed-layout document preserving fonts, layout, and graphics for universal viewing and printing.',
    compatibility: 'ISO 32000 PDF standard compatible with all desktop, mobile, and web readers.',
  },
  {
    id: 'odt',
    name: 'OpenDocument Text',
    ext: '.odt',
    category: 'document',
    badge: 'ODT',
    badgeBg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    badgeText: 'text-emerald-600 dark:text-emerald-400',
    desc: 'OASIS OpenDocument format fully compatible with Apache OpenOffice Writer and LibreOffice Writer.',
    compatibility: 'Complete OASIS v1.2 package (manifest, styles, content, meta).',
  },
  {
    id: 'rtf',
    name: 'Rich Text Format',
    ext: '.rtf',
    category: 'document',
    badge: 'RTF',
    badgeBg: 'bg-amber-500/10 dark:bg-amber-500/20',
    badgeText: 'text-amber-600 dark:text-amber-400',
    desc: 'Cross-platform rich text document supported natively by Windows WordPad, macOS TextEdit, and word processors.',
    compatibility: 'Text formatting, colors, alignments, bullets, and tables preserved.',
  },
  {
    id: 'txt',
    name: 'Plain Text',
    ext: '.txt',
    category: 'other',
    badge: 'TXT',
    badgeBg: 'bg-slate-500/10 dark:bg-slate-500/20',
    badgeText: 'text-slate-600 dark:text-slate-400',
    desc: 'Unformatted plain text document with clean line breaks, readable in any editor or command line.',
    compatibility: 'Universal compatibility across all operating systems and platforms.',
  },
  {
    id: 'html',
    name: 'Single File Web Page',
    ext: '.html',
    category: 'other',
    badge: 'HTML',
    badgeBg: 'bg-orange-500/10 dark:bg-orange-500/20',
    badgeText: 'text-orange-600 dark:text-orange-400',
    desc: 'Standalone HTML document with embedded Word-like typography and styles, viewable in all web browsers.',
    compatibility: 'Responsive web layout with print styling embedded.',
  },
  {
    id: 'md',
    name: 'Markdown Document',
    ext: '.md',
    category: 'other',
    badge: 'MD',
    badgeBg: 'bg-purple-500/10 dark:bg-purple-500/20',
    badgeText: 'text-purple-600 dark:text-purple-400',
    desc: 'GitHub Flavored Markdown format featuring structured headers, lists, code blocks, and markdown tables.',
    compatibility: 'Ideal for GitHub repositories, documentation, and markdown notes.',
  },
];

export const SaveAsSection: React.FC<SaveAsSectionProps> = ({
  fileName,
  setFileName,
  format: externalFormat,
  setFormat: externalSetFormat,
  onSave: externalOnSave,
  onCancel,
  onShowToast,
}) => {
  const { metadata, content, setTitle, saveDocumentLocally } = useDocumentStore();

  const [internalFormat, setInternalFormat] = useState<SaveAsFormat>('docx');
  const activeFormat = externalFormat ?? internalFormat;
  const setActiveFormat = (fmt: SaveAsFormat) => {
    if (externalSetFormat) externalSetFormat(fmt);
    else setInternalFormat(fmt);
  };

  // PDF Export Settings
  const [pdfQuality, setPdfQuality] = useState<'standard' | 'minimum'>('standard');
  const [pdfPageRange, setPdfPageRange] = useState<'all' | 'current' | 'custom'>('all');
  const [pdfCustomRange, setPdfCustomRange] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ current: number; total: number } | null>(null);

  const isCurlyActive = usePluginStore((s) => s.isPluginActive('curly-templates'));
  const curlyRuntime = usePluginStore((s) => s.getCurlyRuntime());
  const curlyTagDefs = useCurlyTemplatesStore((s) => s.tagDefs);
  const curlyDetectedTags = useCurlyTemplatesStore((s) => s.detectedTags);
  const curlyFillValues = useCurlyTemplatesStore((s) => s.fillValues);
  const curlyDatasetRows = useCurlyTemplatesStore((s) => s.datasetRows);
  const curlyActiveRecordIdx = useCurlyTemplatesStore((s) => s.activeRecordIndex);

  const totalPages = TauriDocxService.getEngine().pages?.length || 1;
  const rawEngineHtml = TauriDocxService.getEngine().toHtml() || content;
  const activeCurlyValues =
    curlyDatasetRows.length > 0
      ? curlyDatasetRows[curlyActiveRecordIdx] || curlyFillValues
      : curlyFillValues;

  const curlyAvailableTags = React.useMemo(() => {
    if (!isCurlyActive) return [];
    const set = new Set<string>(['Title', 'Date', 'Index']);
    const extracted = curlyRuntime ? curlyRuntime.extractCurlyTags(rawEngineHtml) : [];
    for (const t of extracted) set.add(t);
    for (const t of curlyDetectedTags) set.add(t);
    for (const d of curlyTagDefs) set.add(d.name);
    for (const r of curlyDatasetRows) {
      for (const k of Object.keys(r)) set.add(k);
    }
    return Array.from(set);
  }, [isCurlyActive, curlyRuntime, rawEngineHtml, curlyDetectedTags, curlyTagDefs, curlyDatasetRows]);

  const [fillCurlyOnExport, setFillCurlyOnExport] = useState(true);
  const fileNameHasCurlyTags = /\{\{[^}]+\}\}/.test(fileName || '');
  const resolvedExportName = React.useMemo(() => {
    const raw = (fileName || metadata.title || 'Untitled document').trim();
    if (!isCurlyActive || !curlyRuntime || !/\{\{[^}]+\}\}/.test(raw)) return raw;
    const settings =
      usePluginStore.getState().installedPlugins['curly-templates']?.settings || {};
    return curlyRuntime.resolveFilenamePattern(raw, activeCurlyValues, {
      spaceMode: settings.filenameSpaceMode || 'underscore',
      documentTitle: metadata.title || 'Document',
      fallbackName: metadata.title || 'Untitled document',
      recordIndex: curlyActiveRecordIdx,
    });
  }, [fileName, metadata.title, isCurlyActive, curlyRuntime, activeCurlyValues, curlyActiveRecordIdx]);

  const showToast = (msg: string) => {
    if (onShowToast) {
      onShowToast(msg);
    }
  };

  const selectedFormatInfo = FORMAT_LIST.find((f) => f.id === activeFormat) || FORMAT_LIST[0];

  const handleExecuteSave = async (overrideFormat?: SaveAsFormat) => {
    if (isExporting) return;
    const targetFormat = overrideFormat || activeFormat;
    const rawTargetName = (fileName || metadata.title || 'Untitled document').trim();
    const targetName =
      isCurlyActive && curlyRuntime && /\{\{[^}]+\}\}/.test(rawTargetName)
        ? resolvedExportName
        : rawTargetName;

    // Preserve source template title when saving with dynamic {{tag}} filename
    if (!/\{\{[^}]+\}\}/.test(rawTargetName)) {
      setTitle(targetName);
    }

    setIsExporting(true);
    if (targetFormat === 'pdf') {
      setPdfProgress({ current: 0, total: totalPages });
    }

    try {
      const rawHtml = TauriDocxService.getEngine().toHtml() || content;
      const shouldFillContent = isCurlyActive && curlyRuntime && fillCurlyOnExport;
      const tagFormats = useCurlyTemplatesStore.getState().tagFormats;
      const docHtml = shouldFillContent
        ? curlyRuntime.renderCurlyTemplate(rawHtml, activeCurlyValues, {
            isHtml: true,
            keepMissing: false,
            tagFormats,
          })
        : rawHtml;

      switch (targetFormat) {
        case 'docx':
          await exportToDocx(targetName, docHtml, {
            margins: metadata.margins,
            orientation: metadata.orientation as any,
          });
          showToast(`Saved "${targetName}.docx" successfully!`);
          break;
        case 'pdf': {
          const originalTitle = metadata.title || 'Untitled document';
          try {
            if (shouldFillContent) {
              TauriDocxService.loadHtml(docHtml, targetName);
            }
            await exportToPdf(targetName, {
              quality: pdfQuality,
              pageRange: pdfPageRange,
              customRange: pdfCustomRange,
              currentPage: 1,
              onProgress: (current, total) => {
                setPdfProgress({ current, total });
              },
            });
          } finally {
            if (shouldFillContent) {
              TauriDocxService.loadHtml(rawHtml, originalTitle);
            }
          }
          showToast(`Exported "${targetName}.pdf" successfully!`);
          break;
        }
        case 'odt':
          await exportToOdt(targetName, docHtml, {
            margins: metadata.margins,
            orientation: metadata.orientation as any,
          });
          showToast(`Saved "${targetName}.odt" successfully!`);
          break;
        case 'rtf':
          await exportToRtf(targetName, docHtml);
          showToast(`Saved "${targetName}.rtf" successfully!`);
          break;
        case 'txt': {
          const textOut = shouldFillContent
            ? curlyRuntime.renderCurlyTemplate(content, activeCurlyValues, {
                isHtml: false,
                keepMissing: false,
              })
            : content;
          await exportToTxt(targetName, textOut);
          showToast(`Saved "${targetName}.txt" successfully!`);
          break;
        }
        case 'html':
          await exportToHtml(targetName, docHtml);
          showToast(`Saved "${targetName}.html" successfully!`);
          break;
        case 'md':
          await exportToMarkdown(targetName, docHtml);
          showToast(`Saved "${targetName}.md" successfully!`);
          break;
      }

      saveDocumentLocally(false);
    } catch (err: any) {
      console.error('Save As / Export failed:', err);
      showToast(`Save failed: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsExporting(false);
      setPdfProgress(null);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="border-b border-surface-border pb-3">
        <h1 className="text-2xl font-bold text-surface-text">Save As</h1>
        <p className="text-xs text-surface-text-muted mt-0.5">
          Save a copy of your document or export it in various formats with custom settings.
        </p>
      </div>

      <div className="space-y-6">
        {/* File Name Input Card */}
        <div className="bg-backstage-card-bg border border-backstage-border rounded-xl p-5 shadow-xs space-y-3">
          <label className="block text-xs font-semibold text-surface-text">
            File Name & Destination
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full bg-input-bg border border-input-border rounded-lg pl-3 pr-16 py-2 text-xs text-input-text outline-none focus:border-brand-primary"
                placeholder="Enter file name..."
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-surface-text-muted select-none pointer-events-none">
                {selectedFormatInfo.ext}
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-2 bg-surface-primary border border-surface-border rounded-lg text-xs text-surface-text shrink-0">
              <FolderOpen className="w-4 h-4 text-brand-primary" />
              <span className="text-[11px]">Windows File Explorer</span>
            </div>
          </div>

          {isCurlyActive && (
            <div
              data-testid="saveas-curly-export-bar"
              className="pt-2.5 border-t border-surface-border/70 space-y-2 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  <Braces className="w-3.5 h-3.5" />
                  <span>Insert {'{{tag}}'} into Exported Filename</span>
                </span>
                <label className="flex items-center gap-1.5 text-[11px] text-surface-text cursor-pointer">
                  <input
                    type="checkbox"
                    data-testid="saveas-curly-fill-checkbox"
                    checked={fillCurlyOnExport}
                    onChange={(e) => setFillCurlyOnExport(e.target.checked)}
                    className="rounded text-brand-primary cursor-pointer"
                  />
                  <span>Fill {'{{tags}}'} &amp; IF-ELSE content in exported file</span>
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {curlyAvailableTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    data-testid={`saveas-curly-chip-${tag}`}
                    onClick={() => {
                      const trimmed = (fileName || '').trim();
                      const sep = trimmed && !/[_\-\s]$/.test(trimmed) ? '_' : '';
                      setFileName(`${trimmed}${sep}{{${tag}}}`);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-800 dark:text-amber-200 font-mono text-[10.5px] cursor-pointer transition"
                  >
                    <Tag className="w-2.5 h-2.5" />
                    <span>{`{{${tag}}}`}</span>
                  </button>
                ))}
              </div>
              {fileNameHasCurlyTags && (
                <div className="px-2.5 py-1.5 rounded bg-surface-primary border border-surface-border flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-surface-text-muted">Resolved Output Name:</span>
                  <code
                    data-testid="saveas-curly-resolved-preview"
                    className="font-mono font-semibold text-brand-primary break-all"
                  >
                    {`${resolvedExportName}${selectedFormatInfo.ext}`}
                  </code>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Format Selection Grid */}
        <div className="space-y-5">
          {/* Document Formats */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-surface-text uppercase tracking-wider">
              Document Formats
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {FORMAT_LIST.filter((f) => f.category === 'document').map((fmt) => {
                const isSelected = activeFormat === fmt.id;
                return (
                  <div
                    key={fmt.id}
                    onClick={() => setActiveFormat(fmt.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-brand-primary bg-brand-primary/10 ring-2 ring-brand-primary/20 shadow-xs'
                        : 'border-backstage-border bg-backstage-card-bg hover:bg-surface-hover hover:border-surface-border'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          {fmt.id === 'docx' && (
                            <DocxFileIcon className="w-4 h-4 shrink-0" active={isSelected} />
                          )}
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${fmt.badgeBg} ${fmt.badgeText}`}>
                            {fmt.badge}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExecuteSave(fmt.id);
                          }}
                          title={`Save directly as ${fmt.name}`}
                          className="p-1 rounded text-surface-text-muted hover:text-brand-primary hover:bg-surface-secondary transition cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h4 className="font-semibold text-xs text-surface-text">{fmt.name}</h4>
                      <p className="text-[11px] text-surface-text-muted mt-1 line-clamp-2">{fmt.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Web & Text Formats */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-surface-text uppercase tracking-wider">
              Web & Plain Text Formats
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {FORMAT_LIST.filter((f) => f.category === 'other').map((fmt) => {
                const isSelected = activeFormat === fmt.id;
                return (
                  <div
                    key={fmt.id}
                    onClick={() => setActiveFormat(fmt.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-brand-primary bg-brand-primary/10 ring-2 ring-brand-primary/20 shadow-xs'
                        : 'border-backstage-border bg-backstage-card-bg hover:bg-surface-hover hover:border-surface-border'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          {fmt.id === 'docx' && (
                            <DocxFileIcon className="w-4 h-4 shrink-0" active={isSelected} />
                          )}
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${fmt.badgeBg} ${fmt.badgeText}`}>
                            {fmt.badge}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExecuteSave(fmt.id);
                          }}
                          title={`Save directly as ${fmt.name}`}
                          className="p-1 rounded text-surface-text-muted hover:text-brand-primary hover:bg-surface-secondary transition cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h4 className="font-semibold text-xs text-surface-text">{fmt.name}</h4>
                      <p className="text-[11px] text-surface-text-muted mt-1 line-clamp-2">{fmt.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* PDF Specific Settings (Shown when PDF is selected) */}
        {activeFormat === 'pdf' && (
          <div className="bg-backstage-card-bg border border-backstage-border rounded-xl p-5 space-y-5 shadow-xs animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div className="flex items-center gap-2">
                <FileDown className="w-5 h-5 text-rose-500" />
                <h3 className="font-bold text-xs text-surface-text">PDF Optimization & Page Range Settings</h3>
              </div>
              <span className="text-[11px] text-surface-text-muted">Total: {totalPages} {totalPages === 1 ? 'page' : 'pages'}</span>
            </div>

            {/* Quality Settings */}
            <div>
              <label className="block text-xs font-semibold text-surface-text mb-2">Optimize for:</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition ${
                    pdfQuality === 'standard'
                      ? 'border-brand-primary bg-brand-primary/10'
                      : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                  }`}
                >
                  <input
                    type="radio"
                    name="pdf_quality"
                    checked={pdfQuality === 'standard'}
                    onChange={() => setPdfQuality('standard')}
                    className="mt-0.5 accent-brand-primary"
                  />
                  <div>
                    <span className="text-xs font-semibold text-surface-text block">
                      Standard (publishing online and printing)
                    </span>
                    <span className="text-[11px] text-surface-text-muted">
                      High-resolution 300 DPI canvas rendering for sharp vectors and print perfection.
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer transition ${
                    pdfQuality === 'minimum'
                      ? 'border-brand-primary bg-brand-primary/10'
                      : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                  }`}
                >
                  <input
                    type="radio"
                    name="pdf_quality"
                    checked={pdfQuality === 'minimum'}
                    onChange={() => setPdfQuality('minimum')}
                    className="mt-0.5 accent-brand-primary"
                  />
                  <div>
                    <span className="text-xs font-semibold text-surface-text block">
                      Minimum size (publishing online)
                    </span>
                    <span className="text-[11px] text-surface-text-muted">
                      Compressed images for web distribution, fast email delivery, and messaging.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Page Range Selection */}
            <div>
              <label className="block text-xs font-semibold text-surface-text mb-2">Page Range:</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label
                  className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition ${
                    pdfPageRange === 'all'
                      ? 'border-brand-primary bg-brand-primary/10'
                      : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                  }`}
                >
                  <input
                    type="radio"
                    name="pdf_pagerange"
                    checked={pdfPageRange === 'all'}
                    onChange={() => setPdfPageRange('all')}
                    className="accent-brand-primary"
                  />
                  <span className="text-xs font-medium text-surface-text">
                    All pages ({totalPages} {totalPages === 1 ? 'page' : 'pages'})
                  </span>
                </label>

                <label
                  className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition ${
                    pdfPageRange === 'current'
                      ? 'border-brand-primary bg-brand-primary/10'
                      : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                  }`}
                >
                  <input
                    type="radio"
                    name="pdf_pagerange"
                    checked={pdfPageRange === 'current'}
                    onChange={() => setPdfPageRange('current')}
                    className="accent-brand-primary"
                  />
                  <span className="text-xs font-medium text-surface-text">Current page</span>
                </label>

                <label
                  className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition ${
                    pdfPageRange === 'custom'
                      ? 'border-brand-primary bg-brand-primary/10'
                      : 'border-surface-border bg-surface-primary hover:bg-surface-hover'
                  }`}
                >
                  <input
                    type="radio"
                    name="pdf_pagerange"
                    checked={pdfPageRange === 'custom'}
                    onChange={() => setPdfPageRange('custom')}
                    className="accent-brand-primary"
                  />
                  <span className="text-xs font-medium text-surface-text">Custom range</span>
                </label>
              </div>

              {pdfPageRange === 'custom' && (
                <div className="mt-2.5">
                  <input
                    type="text"
                    value={pdfCustomRange}
                    onChange={(e) => setPdfCustomRange(e.target.value)}
                    placeholder="e.g., 1-2, 4"
                    className="w-full bg-input-bg border border-input-border rounded-lg px-3 py-1.5 text-xs text-input-text outline-none focus:border-brand-primary"
                  />
                  <span className="text-[10px] text-surface-text-muted mt-1 block">
                    Type page numbers and/or page ranges separated by commas counting from page 1.
                  </span>
                </div>
              )}
            </div>

            {/* Quick Print Button */}
            <div className="pt-2 flex items-center justify-between border-t border-surface-border">
              <span className="text-[11px] text-surface-text-muted flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                Preserves layout, formatting, vectors, graphics, and full-resolution illustrations.
              </span>
              <button
                onClick={() => {
                  onCancel();
                  printDocument({ title: fileName || metadata.title });
                }}
                className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-3.5 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Preview</span>
              </button>
            </div>
          </div>
        )}

        {/* Progress Indicator */}
        {isExporting && pdfProgress && (
          <div className="p-3 bg-brand-primary/10 border border-brand-primary/20 rounded-lg flex items-center gap-3">
            <Loader2 className="w-4 h-4 text-brand-primary animate-spin" />
            <span className="text-xs text-surface-text font-medium">
              Rendering page {pdfProgress.current} of {pdfProgress.total}...
            </span>
          </div>
        )}

        {/* Selected Format Summary & Action Bar */}
        <div className="bg-backstage-card-bg border border-backstage-border rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${selectedFormatInfo.badgeBg} ${selectedFormatInfo.badgeText}`}>
                {selectedFormatInfo.ext}
              </span>
              <span className="font-bold text-xs text-surface-text">{selectedFormatInfo.name}</span>
            </div>
            <p className="text-xs text-surface-text-muted max-w-lg">{selectedFormatInfo.desc}</p>
            <p className="text-[11px] text-surface-text-muted flex items-center gap-1.5 pt-0.5">
              <Info className="w-3.5 h-3.5 text-brand-primary shrink-0" />
              <span>{selectedFormatInfo.compatibility}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => handleExecuteSave()}
              disabled={isExporting}
              className="bg-brand-primary hover:bg-brand-primary-hover disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-xs font-semibold transition flex items-center gap-2 cursor-pointer shadow-xs"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save As ({selectedFormatInfo.ext})</span>
            </button>
            <button
              onClick={onCancel}
              className="bg-dialog-btn-secondary-bg hover:bg-dialog-btn-secondary-hover text-dialog-btn-secondary-text border border-dialog-btn-secondary-border px-4 py-2.5 rounded-lg text-xs font-medium transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Privacy & Offline Banner */}
        <div className="p-3.5 bg-surface-secondary/40 border border-surface-border rounded-xl text-[11px] text-surface-text-muted flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            <strong>Deterministic Local Computation:</strong> All files are created and saved directly to your device through Windows File Explorer without sending document content to any external server.
          </span>
        </div>
      </div>
    </div>
  );
};
