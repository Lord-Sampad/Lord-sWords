import mammoth from 'mammoth';
import { parseOpenXmlDocx } from './docxOpenXmlImporter';

export interface ImportResult {
  title: string;
  htmlContent: string;
  rawText: string;
  metadata?: {
    margins?: { top: number; right: number; bottom: number; left: number };
    orientation?: 'portrait' | 'landscape';
    pageSize?: string;
    columns?: number;
    columnGap?: string;
    columnLineBetween?: boolean;
    headerText?: string;
    showHeader?: boolean;
    footerText?: string;
    showFooter?: boolean;
    pageNumberFormat?: 'none' | 'number_only' | 'page_x' | 'page_x_of_y' | 'dashes' | 'roman';
    pageNumberPosition?: 'left' | 'center' | 'right';
    pageColor?: string;
    watermark?: {
      enabled: boolean;
      text: string;
      font: string;
      fontSize: number;
      color: string;
      layout: 'diagonal' | 'horizontal';
      opacity: number;
    };
    isProtected?: boolean;
    pageBorder?: any;
  };
}

export function buildDocumentMetadataFromImport(metadata?: ImportResult['metadata'], filePath?: string) {
  return {
    ...(metadata?.margins ? { margins: metadata.margins } : {}),
    ...(metadata?.orientation ? { orientation: metadata.orientation } : {}),
    ...(metadata?.pageSize ? { pageSize: metadata.pageSize as any } : {}),
    ...(metadata?.columns ? { columns: metadata.columns } : {}),
    ...(metadata?.columnGap ? { columnGap: metadata.columnGap } : {}),
    ...(metadata?.columnLineBetween !== undefined ? { columnLineBetween: metadata.columnLineBetween } : {}),
    ...(metadata?.headerText !== undefined ? { headerText: metadata.headerText, showHeader: true } : {}),
    ...(metadata?.footerText !== undefined ? { footerText: metadata.footerText, showFooter: true } : {}),
    ...(metadata?.pageNumberFormat ? { pageNumberFormat: metadata.pageNumberFormat } : {}),
    ...(metadata?.pageNumberPosition ? { pageNumberPosition: metadata.pageNumberPosition } : {}),
    ...(metadata?.pageColor ? { pageColor: metadata.pageColor } : {}),
    ...(metadata?.watermark ? { watermark: metadata.watermark } : {}),
    ...(metadata?.pageBorder ? { pageBorder: metadata.pageBorder } : {}),
    ...(filePath ? { filePath } : {}),
  };
}

// 1. Import from .docx (Word OpenXML)
export async function importFromDocx(file: File): Promise<ImportResult> {
  // Primary: Native high-fidelity OpenXML parser implementing Microsoft Word techniques
  try {
    const openXmlResult = await parseOpenXmlDocx(file, file.name);
    if (openXmlResult.htmlContent && openXmlResult.htmlContent.trim().length > 0) {
      return openXmlResult;
    }
  } catch (err) {
    console.warn('Native OpenXML parsing encountered error, falling back to mammoth:', err);
  }

  // Graceful fallback to mammoth
  const arrayBuffer = await file.arrayBuffer();
  const options = {
    styleMap: [
      "p[style-name='Heading 1'] => h1:fresh",
      "p[style-name='Heading 2'] => h2:fresh",
      "p[style-name='Heading 3'] => h3:fresh",
    ],
  };

  const result = await mammoth.convertToHtml({ arrayBuffer }, options);
  let htmlContent = result.value || '<p></p>';

  // Rehydrate illustrations from mammoth images if alt metadata exists
  try {
    const tempDoc = new DOMParser().parseFromString(htmlContent, 'text/html');
    const imgs = Array.from(tempDoc.querySelectorAll('img'));
    for (const img of imgs) {
      const alt = img.getAttribute('alt') || '';
      if (alt.startsWith('__ILLUSTRATION__:')) {
        try {
          const metaStr = decodeURIComponent(alt.slice('__ILLUSTRATION__:'.length));
          const meta = JSON.parse(metaStr);
          const div = tempDoc.createElement('div');
          div.className = `doc-illustration ${meta.type === 'smartart' ? 'smartart-container' : meta.type === 'chart' ? 'chart-container' : 'doc-drawing-wrapper'}`;
          div.setAttribute('data-illustration-type', meta.type);
          div.setAttribute('data-illustration-id', meta.id || `ill-${Date.now()}`);
          div.setAttribute('data-illustration-data', encodeURIComponent(JSON.stringify(meta.data || {})));
          div.style.width = `${meta.width || 540}px`;
          div.style.height = `${meta.height || 240}px`;
          div.innerHTML = meta.html || `<img src="${img.src}" alt="${meta.type}" />`;
          img.parentNode?.replaceChild(div, img);
        } catch (e) {
          console.warn('Failed to rehydrate illustration from docx image alt:', e);
        }
      } else if (alt.includes('Drawing Canvas')) {
        const div = tempDoc.createElement('div');
        div.className = 'doc-illustration doc-drawing-wrapper';
        div.setAttribute('data-illustration-type', 'drawing');
        div.setAttribute('data-illustration-id', `drawing-${Date.now()}`);
        div.style.width = '500px';
        div.style.height = '300px';
        div.innerHTML = `<img src="${img.src}" alt="Drawing Canvas" style="max-width:100%;height:auto;border-radius:4px;" />`;
        img.parentNode?.replaceChild(div, img);
      }
    }
    htmlContent = tempDoc.body.innerHTML;
  } catch (err) {
    console.warn('Error during illustration rehydration:', err);
  }

  // Derive plain text
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlContent;
  const rawText = tempDiv.innerText || tempDiv.textContent || '';

  const cleanTitle = file.name.replace(/\.[^/.]+$/, '');

  return {
    title: cleanTitle,
    htmlContent,
    rawText,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderMarkdownInline(raw: string): string {
  // Extract inline code spans first so markers inside backticks stay literal
  const codeTokens: string[] = [];
  let text = raw.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeTokens.length;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `\uE000CODE${idx}\uE001`;
  });

  // Extract markdown links before escaping
  const linkTokens: string[] = [];
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const cleanUrl = url.trim();
    const isSafeUrl = /^(https?:\/\/|mailto:|#)/i.test(cleanUrl);
    const idx = linkTokens.length;
    linkTokens.push(
      isSafeUrl
        ? `<a href="${escapeHtml(cleanUrl)}">${escapeHtml(label)}</a>`
        : escapeHtml(label)
    );
    return `\uE000LINK${idx}\uE001`;
  });

  text = escapeHtml(text);
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  text = text.replace(/_([^_]+)_/g, '<em>$1</em>');
  text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  text = text.replace(/\uE000LINK(\d+)\uE001/g, (_, idx) => linkTokens[Number(idx)] || '');
  text = text.replace(/\uE000CODE(\d+)\uE001/g, (_, idx) => codeTokens[Number(idx)] || '');
  return text;
}

export async function importFromMarkdown(file: File): Promise<ImportResult> {
  const mdText = await file.text();
  const lines = mdText.replace(/\r\n?/g, '\n').split('\n');
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // Horizontal rule
    if (/^(?:---+|___+|\*\*\*+)$/.test(trimmed)) {
      blocks.push('<hr/>');
      i++;
      continue;
    }

    // Headings (# to ######)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = Math.min(4, headingMatch[1].length);
      blocks.push(`<h${level}>${renderMarkdownInline(headingMatch[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // Pipe table (header + divider row)
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
    ) {
      const parseRow = (rowLine: string) =>
        rowLine
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        bodyRows.push(parseRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderMarkdownInline(h)}</th>`).join('')}</tr></thead>`;
      const tbody =
        bodyRows.length > 0
          ? `<tbody>${bodyRows
              .map(
                (r) =>
                  `<tr>${headers
                    .map((_, colIdx) => `<td>${renderMarkdownInline(r[colIdx] || '')}</td>`)
                    .join('')}</tr>`
              )
              .join('')}</tbody>`
          : '';
      blocks.push(`<table>${thead}${tbody}</table>`);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(`<blockquote><p>${quoteLines.map(renderMarkdownInline).join('<br/>')}</p></blockquote>`);
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(`<li>${renderMarkdownInline(lines[i].trim().replace(/^[-*+]\s+/, ''))}</li>`);
        i++;
      }
      blocks.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderMarkdownInline(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
        i++;
      }
      blocks.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Paragraph (coalesce consecutive non-block lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6}\s+|```|>|[-*+]\s+|\d+\.\s+|---|___|\*\*\*)/.test(lines[i].trim())
    ) {
      paraLines.push(renderMarkdownInline(lines[i].trim()));
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push(`<p>${paraLines.join('<br/>')}</p>`);
    }
  }

  const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
  return {
    title: cleanTitle,
    htmlContent: blocks.join('') || '<p></p>',
    rawText: mdText,
  };
}

// 2. Import from Plain Text (.txt)
export async function importFromText(file: File): Promise<ImportResult> {
  const text = await file.text();
  // Convert double-newline blocks into paragraphs safely escaped for HTML
  const paragraphs = text
    .split(/\r?\n\r?\n/)
    .filter((para) => para.trim().length > 0)
    .map((para) => `<p>${escapeHtml(para).replace(/\r?\n/g, '<br/>')}</p>`)
    .join('');

  const cleanTitle = file.name.replace(/\.[^/.]+$/, '');

  return {
    title: cleanTitle,
    htmlContent: paragraphs || `<p>${escapeHtml(text)}</p>`,
    rawText: text,
  };
}

// 3. Import from HTML (.html or .htm)
export async function importFromHtml(file: File): Promise<ImportResult> {
  const fullHtml = await file.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(fullHtml, 'text/html');

  const title = doc.querySelector('title')?.textContent || file.name.replace(/\.[^/.]+$/, '');
  const htmlContent = doc.body.innerHTML || '<p></p>';
  const rawText = doc.body.innerText || doc.body.textContent || '';

  return {
    title,
    htmlContent,
    rawText,
  };
}

// Universal Import Dispatcher
export async function importDocumentFile(file: File): Promise<ImportResult> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.docx') || lowerName.endsWith('.docm') || lowerName.endsWith('.dotx')) {
    return await importFromDocx(file);
  } else if (lowerName.endsWith('.md') || lowerName.endsWith('.markdown')) {
    return await importFromMarkdown(file);
  } else if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) {
    return await importFromHtml(file);
  } else if (lowerName.endsWith('.txt') || lowerName.endsWith('.odt') || lowerName.endsWith('.rtf')) {
    return await importFromText(file);
  }

  throw new Error(
    'Unsupported file format. Supported document formats: .docx, .md, .txt, .html.'
  );
}
