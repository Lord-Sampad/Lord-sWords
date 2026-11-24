/**
 * markdownExport.ts
 * GitHub Flavored Markdown (.md) generator for Lord's Words.
 * Cleanly converts rich HTML document structures, tables, headings, code, and lists
 * into standard markdown format.
 */

import saveAs from 'file-saver';
import { promptSaveFileDialog } from '../services/fileDialogService';

export interface MarkdownExportOptions {
  download?: boolean;
}

export async function exportToMarkdown(
  title: string,
  htmlContent: string,
  options: MarkdownExportOptions = {}
): Promise<Blob> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(
    `<div id="__md_root">${htmlContent || `<p>${title || 'Document'}</p>`}</div>`,
    'text/html'
  );
  const root = doc.getElementById('__md_root') || doc.body;

  function renderInline(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return (node.textContent || '').replace(/[\r\n]+/g, ' ');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'br') {
      return '  \n';
    }

    if (tag === 'a') {
      const href = el.getAttribute('href') || '#';
      const inner = Array.from(el.childNodes).map(renderInline).join('').trim();
      return `[${inner || href}](${href})`;
    }

    if (tag === 'img') {
      const src = el.getAttribute('src') || '';
      const alt = el.getAttribute('alt') || 'image';
      return `![${alt}](${src})`;
    }

    const inner = Array.from(el.childNodes).map(renderInline).join('');

    const isBold = tag === 'b' || tag === 'strong' || el.style.fontWeight === 'bold';
    const isItalic = tag === 'i' || tag === 'em' || el.style.fontStyle === 'italic';
    const isStrike = tag === 's' || tag === 'strike' || tag === 'del' || el.style.textDecoration?.includes('line-through');
    const isCode = tag === 'code';

    let result = inner;
    if (isCode) {
      result = `\`${result.replace(/`/g, '\\`')}\``;
    }
    if (isBold) {
      result = `**${result}**`;
    }
    if (isItalic) {
      result = `*${result}*`;
    }
    if (isStrike) {
      result = `~~${result}~~`;
    }

    return result;
  }

  function renderBlock(node: Node, depth = 0): string {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent || '').trim();
      return text ? `${text}\n\n` : '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    // Headings
    if (/^h[1-6]$/.test(tag)) {
      const level = parseInt(tag.substring(1), 10);
      const prefix = '#'.repeat(level);
      const inner = Array.from(el.childNodes).map(renderInline).join('').trim();
      return `${prefix} ${inner}\n\n`;
    }

    // Horizontal Rule
    if (tag === 'hr') {
      return '---\n\n';
    }

    // Code Block
    if (tag === 'pre') {
      const text = el.textContent || '';
      return `\`\`\`\n${text}\n\`\`\`\n\n`;
    }

    // Blockquote
    if (tag === 'blockquote') {
      const inner = Array.from(el.childNodes).map(renderInline).join('').trim();
      return `> ${inner}\n\n`;
    }

    // Unordered & Ordered Lists
    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(el.querySelectorAll(':scope > li'));
      let listMd = '';
      items.forEach((li, idx) => {
        const bullet = tag === 'ol' ? `${idx + 1}. ` : '- ';
        const indent = '  '.repeat(depth);
        const inner = Array.from(li.childNodes).map(renderInline).join('').trim();
        listMd += `${indent}${bullet}${inner}\n`;
      });
      return `${listMd}\n`;
    }

    // Tables
    if (tag === 'table') {
      const rows = Array.from(el.querySelectorAll('tr'));
      if (rows.length === 0) return '';
      let tableMd = '';

      // Determine max columns
      let maxCols = 0;
      rows.forEach((r) => {
        const c = r.querySelectorAll('td, th').length;
        if (c > maxCols) maxCols = c;
      });
      if (maxCols === 0) return '';

      rows.forEach((r, rIdx) => {
        const cells = Array.from(r.querySelectorAll(':scope > td, :scope > th'));
        const cellTexts: string[] = [];
        for (let c = 0; c < maxCols; c++) {
          const cell = cells[c];
          if (cell) {
            const raw = Array.from(cell.childNodes).map(renderInline).join('').trim();
            cellTexts.push(raw.replace(/\|/g, '\\|') || ' ');
          } else {
            cellTexts.push(' ');
          }
        }
        tableMd += `| ${cellTexts.join(' | ')} |\n`;

        // Add delimiter row after header row (row 0)
        if (rIdx === 0) {
          const dividers = Array.from({ length: maxCols }, () => '---');
          tableMd += `| ${dividers.join(' | ')} |\n`;
        }
      });

      return `${tableMd}\n`;
    }

    // Paragraphs / Generic Containers
    if (tag === 'p' || tag === 'div' || tag === 'section') {
      const hasBlockChildren = Array.from(el.children).some((c) =>
        ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'ul', 'ol', 'blockquote', 'pre', 'hr'].includes(
          c.tagName.toLowerCase()
        )
      );
      if (hasBlockChildren) {
        return Array.from(el.childNodes).map((c) => renderBlock(c, depth)).join('');
      }

      const inner = Array.from(el.childNodes).map(renderInline).join('').trim();
      return inner ? `${inner}\n\n` : '';
    }

    // Fallback inline container
    const inner = Array.from(el.childNodes).map(renderInline).join('').trim();
    return inner ? `${inner}\n\n` : '';
  }

  const markdownBody = Array.from(root.childNodes).map((c) => renderBlock(c)).join('').trim();
  const finalMarkdown = `# ${title || 'Untitled document'}\n\n${markdownBody}\n`;

  const blob = new Blob([finalMarkdown], { type: 'text/markdown;charset=utf-8' });
  const sanitizedTitle = (title || 'Untitled document').trim();

  if (options.download !== false) {
    await promptSaveFileDialog({
      defaultName: `${sanitizedTitle}.md`,
      extension: 'md',
      filterDescription: 'Markdown Document',
      mimeType: 'text/markdown;charset=utf-8',
      data: finalMarkdown,
    });
  }

  return blob;
}
