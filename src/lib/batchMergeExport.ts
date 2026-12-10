import JSZip from 'jszip';
import { generateDocxPackage } from './exportEngine';
import { renderHtmlToPdfBlob } from './pdfExport';
import { promptSaveFileDialog } from '../services/fileDialogService';
import { useDocumentStore } from '../store/documentStore';

export type BatchOutputMode =
  | 'docx_pdf_pairs'
  | 'docx'
  | 'pdf'
  | 'email_ready'
  | 'html'
  | 'txt'
  | 'md';

export type BatchFolderMode = 'per_record_folders' | 'by_format_folders' | 'flat';

export interface BatchMergeItem {
  baseName: string;
  htmlContent: string;
  recipientEmail?: string;
  emailSubject?: string;
  recipientName?: string;
}

export interface BatchExportOptions {
  outputMode: BatchOutputMode;
  folderMode?: BatchFolderMode;
  archivePrefix?: string;
  fromName?: string;
  onProgress?: (current: number, total: number, statusText: string) => void;
}

export function htmlToPlainTextSummary(html: string): string {
  if (typeof document !== 'undefined') {
    const div = document.createElement('div');
    div.innerHTML = html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<\/div>/gi, '\n')
      .replace(/<\/li>/gi, '\n');
    return (div.textContent || div.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
  }
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/.{76}/g, '$&\r\n');
}

function buildEmlDraft(params: {
  from: string;
  to: string;
  subject: string;
  htmlBody: string;
  plainBody: string;
  attachments: { filename: string; contentType: string; data: ArrayBuffer }[];
}): string {
  const mixedBoundary = `----SignetWordMixed_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const altBoundary = `----SignetWordAlt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const dateHeader = new Date().toUTCString();

  const lines: string[] = [
    `Date: ${dateHeader}`,
    `From: ${params.from || 'Signet Word <noreply@signetword.local>'}`,
    `To: ${params.to || 'recipient@example.com'}`,
    `Subject: ${params.subject || 'Merged Document'}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${mixedBoundary}"`,
    '',
    `--${mixedBoundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    '',
    `--${altBoundary}`,
    'Content-Type: text/plain; charset="utf-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    params.plainBody || '',
    '',
    `--${altBoundary}`,
    'Content-Type: text/html; charset="utf-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>${params.htmlBody}</body></html>`,
    '',
    `--${altBoundary}--`,
  ];

  for (const att of params.attachments) {
    lines.push(
      '',
      `--${mixedBoundary}`,
      `Content-Type: ${att.contentType}; name="${att.filename}"`,
      `Content-Disposition: attachment; filename="${att.filename}"`,
      'Content-Transfer-Encoding: base64',
      '',
      arrayBufferToBase64(att.data)
    );
  }

  lines.push('', `--${mixedBoundary}--`, '');
  return lines.join('\r\n');
}

function resolveArchivePath(
  baseName: string,
  ext: string,
  folderMode: BatchFolderMode
): string {
  const fileName = `${baseName}.${ext}`;
  if (folderMode === 'per_record_folders') {
    return `${baseName}/${fileName}`;
  }
  if (folderMode === 'by_format_folders') {
    const dir = ext === 'eml' ? 'emails' : ext;
    return `${dir}/${fileName}`;
  }
  return fileName;
}

/**
 * Shared batch export utility supporting single-format archives, `.docx` + `.pdf` pairs
 * organized into folders, and email-ready `.eml` bundles with attached merged files.
 */
export async function exportBatchMergeArchive(
  items: BatchMergeItem[],
  options: BatchExportOptions
): Promise<{
  count: number;
  fileCount: number;
  zipName: string;
  filenames: string[];
}> {
  const meta = useDocumentStore.getState().metadata;
  const zip = new JSZip();
  const usedNames = new Map<string, number>();
  const generatedPaths: string[] = [];
  const manifestRecords: any[] = [];
  const folderMode: BatchFolderMode = options.folderMode || 'per_record_folders';

  const sectionMeta = {
    pageSize: meta.pageSize,
    orientation: meta.orientation,
    margins: meta.margins,
  };

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const cleanBase = (item.baseName || `Record_${i + 1}`)
      .replace(/[<>:"/\\|?*]+/g, '_')
      .trim() || `Record_${i + 1}`;
    const seen = usedNames.get(cleanBase.toLowerCase()) || 0;
    usedNames.set(cleanBase.toLowerCase(), seen + 1);
    const uniqueBase = seen > 0 ? `${cleanBase}_${seen + 1}` : cleanBase;

    options.onProgress?.(i + 1, items.length, `Generating ${uniqueBase}...`);

    const needsDocx =
      options.outputMode === 'docx' ||
      options.outputMode === 'docx_pdf_pairs' ||
      options.outputMode === 'email_ready';
    const needsPdf =
      options.outputMode === 'pdf' ||
      options.outputMode === 'docx_pdf_pairs' ||
      options.outputMode === 'email_ready';

    let docxBuffer: ArrayBuffer | null = null;
    let pdfBuffer: ArrayBuffer | null = null;

    if (needsDocx) {
      const docxBlob = await generateDocxPackage(uniqueBase, item.htmlContent, {
        margins: meta.margins,
        orientation: meta.orientation as any,
      });
      docxBuffer = await docxBlob.arrayBuffer();
      const docxPath = resolveArchivePath(uniqueBase, 'docx', folderMode);
      zip.file(docxPath, docxBuffer);
      generatedPaths.push(docxPath);
    }

    if (needsPdf) {
      const pdfBlob = await renderHtmlToPdfBlob(uniqueBase, item.htmlContent, {
        download: false,
        sectionMeta,
      });
      pdfBuffer = await pdfBlob.arrayBuffer();
      const pdfPath = resolveArchivePath(uniqueBase, 'pdf', folderMode);
      zip.file(pdfPath, pdfBuffer);
      generatedPaths.push(pdfPath);
    }

    if (options.outputMode === 'txt') {
      const p = resolveArchivePath(uniqueBase, 'txt', folderMode);
      zip.file(p, htmlToPlainTextSummary(item.htmlContent));
      generatedPaths.push(p);
    } else if (options.outputMode === 'html') {
      const p = resolveArchivePath(uniqueBase, 'html', folderMode);
      zip.file(
        p,
        `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${uniqueBase}</title></head><body>${item.htmlContent}</body></html>`
      );
      generatedPaths.push(p);
    } else if (options.outputMode === 'md') {
      const p = resolveArchivePath(uniqueBase, 'md', folderMode);
      zip.file(p, `# ${uniqueBase}\n\n${htmlToPlainTextSummary(item.htmlContent)}\n`);
      generatedPaths.push(p);
    } else if (options.outputMode === 'email_ready') {
      const attachments: { filename: string; contentType: string; data: ArrayBuffer }[] = [];
      if (docxBuffer) {
        attachments.push({
          filename: `${uniqueBase}.docx`,
          contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          data: docxBuffer,
        });
      }
      if (pdfBuffer) {
        attachments.push({
          filename: `${uniqueBase}.pdf`,
          contentType: 'application/pdf',
          data: pdfBuffer,
        });
      }
      const emlContent = buildEmlDraft({
        from: options.fromName || `${meta.author || 'Signet Word'} <noreply@signetword.local>`,
        to: item.recipientEmail || '',
        subject: item.emailSubject || `${meta.title || 'Document'} - ${uniqueBase}`,
        htmlBody: item.htmlContent,
        plainBody: htmlToPlainTextSummary(item.htmlContent),
        attachments,
      });
      const emlPath = resolveArchivePath(uniqueBase, 'eml', folderMode);
      zip.file(emlPath, emlContent);
      generatedPaths.push(emlPath);

      manifestRecords.push({
        index: i + 1,
        recipientName: item.recipientName || uniqueBase,
        to: item.recipientEmail || '',
        subject: item.emailSubject || `${meta.title || 'Document'} - ${uniqueBase}`,
        emlPath,
        docxPath: resolveArchivePath(uniqueBase, 'docx', folderMode),
        pdfPath: resolveArchivePath(uniqueBase, 'pdf', folderMode),
      });
    }
  }

  if (options.outputMode === 'email_ready') {
    zip.file('email_manifest.json', JSON.stringify(manifestRecords, null, 2));
    generatedPaths.push('email_manifest.json');
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const prefix = (options.archivePrefix || meta.title || 'Signet_Word_Batch')
    .replace(/[^\w.-]+/g, '_');
  const zipName = `${prefix}_Filled_Batch.zip`;

  const saveRes = await promptSaveFileDialog({
    defaultName: zipName,
    extension: 'zip',
    filterDescription: 'ZIP Archive',
    mimeType: 'application/zip',
    data: zipBlob,
  });

  if (saveRes.cancelled) {
    throw new Error('Batch export cancelled.');
  }

  return {
    count: items.length,
    fileCount: generatedPaths.length,
    zipName,
    filenames: generatedPaths,
  };
}
