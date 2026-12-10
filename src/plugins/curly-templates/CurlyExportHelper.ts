import { useDocumentStore } from '../../store/documentStore';
import { usePluginStore } from '../../store/pluginStore';
import { CurlyDataRecord, useCurlyTemplatesStore } from '../../store/curlyTemplatesStore';
import { TauriDocxService } from '../../services/tauriDocxService';
import {
  exportToDocx,
  exportToHtml,
  exportToMarkdown,
  exportToOdt,
  exportToRtf,
  exportToTxt,
} from '../../lib/exportEngine';
import { renderHtmlToPdfBlob } from '../../lib/pdfExport';
import {
  BatchFolderMode,
  BatchMergeItem,
  BatchOutputMode,
  exportBatchMergeArchive,
  htmlToPlainTextSummary,
} from '../../lib/batchMergeExport';
import { promptSaveFileDialog } from '../../services/fileDialogService';

export type { BatchFolderMode, BatchOutputMode };

export type CurlyExportFormat = 'docx' | 'pdf' | 'odt' | 'rtf' | 'txt' | 'html' | 'md';

function upgradeLegacyFilenamePattern(val: string | undefined, fallback: string): string {
  const raw = (val || '').trim();
  if (!raw) return fallback;
  if (raw === '{Title}_{ClientName}') return '{{Title}}_{{ClientName}}';
  if (raw === '{Title}_{Date}') return '{{Title}}_{{Date}}';
  if (raw === '{Title} - {ClientName}') return '{{Title}} - {{ClientName}}';
  return val!;
}

export function getCurlyPluginSettings() {
  const pluginRecord = usePluginStore.getState().installedPlugins['curly-templates'];
  const defaults = pluginRecord?.manifest?.defaultSettings || {};
  const settings = pluginRecord?.settings || {};
  return {
    defaultFilenamePattern: upgradeLegacyFilenamePattern(
      settings.defaultFilenamePattern ?? defaults.defaultFilenamePattern,
      '{{Title}}_{{ClientName}}'
    ),
    defaultExportFormat:
      (settings.defaultExportFormat ?? defaults.defaultExportFormat ?? 'docx') as 'docx' | 'pdf',
    filenameSpaceMode:
      (settings.filenameSpaceMode ?? defaults.filenameSpaceMode ?? 'underscore') as
        | 'underscore'
        | 'dash'
        | 'preserve',
    highlightTagsOnCanvas:
      settings.highlightTagsOnCanvas ?? defaults.highlightTagsOnCanvas ?? true,
    autoSaveTemplateOnNormalSave:
      settings.autoSaveTemplateOnNormalSave ?? defaults.autoSaveTemplateOnNormalSave ?? true,
    sendDefaultSubject: upgradeLegacyFilenamePattern(
      settings.sendDefaultSubject ?? defaults.sendDefaultSubject,
      '{{Title}} - {{ClientName}}'
    ),
  };
}

export function getActiveDocumentHtml(): string {
  try {
    const engineHtml = TauriDocxService.getEngine().toHtml();
    if (engineHtml && engineHtml.trim()) return engineHtml;
  } catch {}
  return useDocumentStore.getState().content || '<p></p>';
}

export function resolveFilledFilenameWithPattern(
  patternOverride: string | undefined,
  values: Record<string, any>,
  recordIndex = 0,
  spaceModeOverride?: 'underscore' | 'dash' | 'preserve'
): string {
  const rt = usePluginStore.getState().getCurlyRuntime();
  const docTitle = useDocumentStore.getState().metadata.title || 'Document';
  const curly = useCurlyTemplatesStore.getState();
  const pluginSettings = getCurlyPluginSettings();
  const pattern =
    (patternOverride ?? '').trim() ||
    curly.filenamePattern.trim() ||
    pluginSettings.defaultFilenamePattern ||
    '{{Title}}_{{Date}}';

  if (rt) {
    return rt.resolveFilenamePattern(pattern, values, {
      spaceMode: spaceModeOverride || pluginSettings.filenameSpaceMode,
      documentTitle: docTitle,
      fallbackName: `${docTitle}_${recordIndex + 1}`,
      recordIndex,
    });
  }
  return `${docTitle}_${recordIndex + 1}`;
}

export function resolveFilledOutputFilename(
  values: Record<string, any>,
  recordIndex = 0
): string {
  return resolveFilledFilenameWithPattern(undefined, values, recordIndex);
}

export function renderFilledDocumentHtml(values: Record<string, any>): string {
  const rt = usePluginStore.getState().getCurlyRuntime();
  const rawHtml = getActiveDocumentHtml();
  if (!rt) return rawHtml;
  const tagFormats = useCurlyTemplatesStore.getState().tagFormats;
  return rt.renderCurlyTemplate(rawHtml, values, {
    isHtml: true,
    keepMissing: false,
    tagFormats,
  });
}

export function htmlToPlainText(html: string): string {
  return htmlToPlainTextSummary(html);
}

export async function exportDocumentWithHtmlAndFormat(
  resolvedBaseName: string,
  targetHtml: string,
  ext: CurlyExportFormat
): Promise<{ filename: string; ext: CurlyExportFormat }> {
  const meta = useDocumentStore.getState().metadata;

  switch (ext) {
    case 'pdf': {
      const blob = await renderHtmlToPdfBlob(resolvedBaseName, targetHtml, {
        download: false,
        sectionMeta: {
          pageSize: meta.pageSize,
          orientation: meta.orientation,
          margins: meta.margins,
        },
      });
      await promptSaveFileDialog({
        defaultName: `${resolvedBaseName}.pdf`,
        extension: 'pdf',
        filterDescription: 'PDF Document',
        mimeType: 'application/pdf',
        data: blob,
      });
      break;
    }
    case 'odt':
      await exportToOdt(resolvedBaseName, targetHtml, {
        margins: meta.margins,
        orientation: meta.orientation as any,
      });
      break;
    case 'rtf':
      await exportToRtf(resolvedBaseName, targetHtml);
      break;
    case 'txt':
      await exportToTxt(resolvedBaseName, htmlToPlainText(targetHtml));
      break;
    case 'html':
      await exportToHtml(resolvedBaseName, targetHtml);
      break;
    case 'md':
      await exportToMarkdown(resolvedBaseName, targetHtml);
      break;
    case 'docx':
    default:
      await exportToDocx(resolvedBaseName, targetHtml, {
        margins: meta.margins,
        orientation: meta.orientation as any,
      });
      break;
  }

  return { filename: `${resolvedBaseName}.${ext}`, ext };
}

/**
 * Exports a single filled document using a resolved filename containing any {{tags}}.
 */
export async function exportSingleFilledDocument(
  values: Record<string, string>,
  formatOrOptions?:
    | CurlyExportFormat
    | {
        format?: CurlyExportFormat;
        filenamePattern?: string;
        spaceMode?: 'underscore' | 'dash' | 'preserve';
        recordIndex?: number;
        fillContent?: boolean;
      },
  recordIndex = 0
): Promise<{ filename: string; ext: CurlyExportFormat }> {
  const settings = getCurlyPluginSettings();
  const opts =
    typeof formatOrOptions === 'string'
      ? { format: formatOrOptions, recordIndex, fillContent: true }
      : formatOrOptions || {};

  const ext = (opts.format || settings.defaultExportFormat || 'docx') as CurlyExportFormat;
  const idx = opts.recordIndex ?? recordIndex;
  const resolvedBase = resolveFilledFilenameWithPattern(
    opts.filenamePattern,
    values,
    idx,
    opts.spaceMode
  );
  const targetHtml =
    opts.fillContent === false ? getActiveDocumentHtml() : renderFilledDocumentHtml(values);

  return exportDocumentWithHtmlAndFormat(resolvedBase, targetHtml, ext);
}

/**
 * Exports all rows from the loaded Data Creator / Data Import dataset into distinct filled files
 * (supporting .docx, .pdf, paired .docx + .pdf folders, and email-ready .eml drafts inside .zip).
 */
export async function exportBatchFilledDocuments(
  rows: CurlyDataRecord[],
  options?: {
    format?: BatchOutputMode;
    folderMode?: BatchFolderMode;
    filenamePattern?: string;
    spaceMode?: 'underscore' | 'dash' | 'preserve';
    emailSubjectPattern?: string;
    onProgress?: (current: number, total: number, statusText: string) => void;
  }
): Promise<{ count: number; fileCount: number; zipName: string; filenames: string[] }> {
  const meta = useDocumentStore.getState().metadata;
  const rawHtml = getActiveDocumentHtml();
  const rt = usePluginStore.getState().getCurlyRuntime();
  const tagFormats = useCurlyTemplatesStore.getState().tagFormats;
  const settings = getCurlyPluginSettings();
  const docTitle = meta.title || 'Document';
  const outputMode: BatchOutputMode = options?.format || 'docx';
  const folderMode: BatchFolderMode =
    options?.folderMode ||
    (outputMode === 'docx_pdf_pairs' || outputMode === 'email_ready'
      ? 'per_record_folders'
      : 'flat');

  const items: BatchMergeItem[] = rows.map((row, i) => {
    const baseName = resolveFilledFilenameWithPattern(
      options?.filenamePattern,
      row,
      i,
      options?.spaceMode
    );
    const filledHtml = rt
      ? rt.renderCurlyTemplate(rawHtml, row, { isHtml: true, keepMissing: false, tagFormats })
      : rawHtml;

    const emailKey = Object.keys(row).find((k) => /mail/i.test(k));
    const recipientEmail = emailKey ? String(row[emailKey] || '').trim() : '';
    const subjPattern = (options?.emailSubjectPattern || settings.sendDefaultSubject || '{{Title}}').trim();
    const emailSubject = rt
      ? rt.renderCurlyTemplate(subjPattern, { Title: docTitle, ...row }, { isHtml: false, keepMissing: false })
      : `${docTitle} - ${baseName}`;

    return {
      baseName,
      htmlContent: filledHtml,
      recipientEmail,
      emailSubject,
      recipientName: row.ClientName || row.CustomerName || row.Name || baseName,
    };
  });

  return exportBatchMergeArchive(items, {
    outputMode,
    folderMode,
    archivePrefix: meta.title || 'Curly_Templates',
    onProgress: options?.onProgress,
  });
}
