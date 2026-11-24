/**
 * rtfExport.ts
 * Standard Rich Text Format (.rtf) generator for Lord's Words.
 * Produces RTF 1.5 specification compliant files supported natively by Microsoft Word,
 * Windows WordPad, macOS TextEdit, and LibreOffice.
 */

import saveAs from 'file-saver';
import { promptSaveFileDialog } from '../services/fileDialogService';

export interface RtfExportOptions {
  download?: boolean;
}

/**
 * Escapes characters for RTF string format.
 * Handles backslashes, braces, and non-ASCII characters via \uN unicode escapes.
 */
function escapeRtf(str: string): string {
  if (!str) return '';
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const code = str.charCodeAt(i);
    if (char === '\\') {
      out += '\\\\';
    } else if (char === '{') {
      out += '\\{';
    } else if (char === '}') {
      out += '\\}';
    } else if (char === '\n') {
      out += '\\line ';
    } else if (code < 32) {
      // ignore control characters
    } else if (code <= 126) {
      out += char;
    } else {
      // Signed 16-bit integer for RTF \uN
      const signedCode = code > 32767 ? code - 65536 : code;
      out += `\\u${signedCode}?`;
    }
  }
  return out;
}

export async function exportToRtf(
  title: string,
  htmlContent: string,
  options: RtfExportOptions = {}
): Promise<Blob> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(
    `<div id="__rtf_root">${htmlContent || `<p>${title || 'Document'}</p>`}</div>`,
    'text/html'
  );
  const root = doc.getElementById('__rtf_root') || doc.body;

  let rtfBody = '';

  function renderInline(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeRtf(node.textContent || '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'br') {
      return '\\line ';
    }

    const inner = Array.from(el.childNodes).map(renderInline).join('');

    const isBold = tag === 'b' || tag === 'strong' || el.style.fontWeight === 'bold';
    const isItalic = tag === 'i' || tag === 'em' || el.style.fontStyle === 'italic';
    const isUnderline = tag === 'u' || el.style.textDecoration?.includes('underline');
    const isStrike = tag === 's' || tag === 'strike' || tag === 'del' || el.style.textDecoration?.includes('line-through');
    const isCode = tag === 'code';

    let prefix = '';
    let suffix = '';

    if (isBold) {
      prefix += '\\b ';
      suffix = '\\b0 ' + suffix;
    }
    if (isItalic) {
      prefix += '\\i ';
      suffix = '\\i0 ' + suffix;
    }
    if (isUnderline) {
      prefix += '\\ul ';
      suffix = '\\ulnone ' + suffix;
    }
    if (isStrike) {
      prefix += '\\strike ';
      suffix = '\\strike0 ' + suffix;
    }
    if (isCode) {
      prefix += '{\\f3\\fs19 ';
      suffix = '}' + suffix;
    }

    return `${prefix}${inner}${suffix}`;
  }

  function renderBlock(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent || '').trim();
      return text ? `\\pard\\sa120\\sl276\\slmult1\\f0\\fs22\\cf3 ${escapeRtf(text)}\\par\n` : '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    // Headings
    if (tag === 'h1') {
      const inner = Array.from(el.childNodes).map(renderInline).join('');
      return `\\pard\\sa180\\sb120\\b\\fs40\\cf1 ${inner}\\b0\\fs22\\par\n`;
    }
    if (tag === 'h2') {
      const inner = Array.from(el.childNodes).map(renderInline).join('');
      return `\\pard\\sa140\\sb100\\b\\fs32\\cf2 ${inner}\\b0\\fs22\\par\n`;
    }
    if (tag === 'h3') {
      const inner = Array.from(el.childNodes).map(renderInline).join('');
      return `\\pard\\sa120\\sb80\\b\\fs26\\cf2 ${inner}\\b0\\fs22\\par\n`;
    }
    if (/^h[4-6]$/.test(tag)) {
      const inner = Array.from(el.childNodes).map(renderInline).join('');
      return `\\pard\\sa100\\sb60\\b\\fs22\\cf2 ${inner}\\b0\\fs22\\par\n`;
    }

    // Blockquote
    if (tag === 'blockquote') {
      const inner = Array.from(el.childNodes).map(renderInline).join('');
      return `\\pard\\li720\\ri720\\sa140\\i\\cf4 ${inner}\\i0\\cf3\\par\n`;
    }

    // Lists
    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(el.querySelectorAll(':scope > li'));
      let listRtf = '';
      items.forEach((li, idx) => {
        const bullet = tag === 'ol' ? `${idx + 1}.\\tab ` : '\\bullet\\tab ';
        const inner = Array.from(li.childNodes).map(renderInline).join('');
        listRtf += `\\pard\\fi-360\\li720\\sa80\\sl276\\slmult1\\f0\\fs22\\cf3 ${bullet}${inner}\\par\n`;
      });
      return listRtf;
    }

    // Tables
    if (tag === 'table') {
      const rows = Array.from(el.querySelectorAll('tr'));
      if (rows.length === 0) return '';
      let tableRtf = '';
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        const cells = Array.from(row.querySelectorAll(':scope > td, :scope > th'));
        if (cells.length === 0) continue;

        let rowDef = '\\trowd\\trgaph108\\trleft0';
        const colWidth = Math.floor(9000 / cells.length);
        for (let c = 0; c < cells.length; c++) {
          const isHdr = cells[c].tagName.toLowerCase() === 'th' || r === 0;
          if (isHdr) {
            rowDef += '\\clcbpat5';
          }
          rowDef += `\\cellx${(c + 1) * colWidth}`;
        }
        rowDef += '\n';

        let cellsContent = '';
        for (let c = 0; c < cells.length; c++) {
          const cell = cells[c];
          const isHdr = cell.tagName.toLowerCase() === 'th' || r === 0;
          const inner = Array.from(cell.childNodes).map(renderInline).join('');
          const styledInner = isHdr ? `\\b ${inner}\\b0` : inner;
          cellsContent += `\\intbl\\f0\\fs22\\cf3 ${styledInner}\\cell\n`;
        }
        tableRtf += `${rowDef}${cellsContent}\\row\n`;
      }
      return `${tableRtf}\\pard\\sa120\n`;
    }

    // Paragraphs / Generic Containers
    if (tag === 'p' || tag === 'div' || tag === 'section') {
      const hasBlockChildren = Array.from(el.children).some((c) =>
        ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'ul', 'ol', 'blockquote'].includes(
          c.tagName.toLowerCase()
        )
      );
      if (hasBlockChildren) {
        return Array.from(el.childNodes).map(renderBlock).join('');
      }

      let alignCtrl = '\\ql';
      if (el.style.textAlign === 'center') alignCtrl = '\\qc';
      else if (el.style.textAlign === 'right' || el.style.textAlign === 'end') alignCtrl = '\\qr';
      else if (el.style.textAlign === 'justify') alignCtrl = '\\qj';

      const inner = Array.from(el.childNodes).map(renderInline).join('');
      return `\\pard${alignCtrl}\\sa120\\sl276\\slmult1\\f0\\fs22\\cf3 ${inner || ' '}\\par\n`;
    }

    // Fallback inline container
    const inner = Array.from(el.childNodes).map(renderInline).join('');
    return inner ? `\\pard\\sa120\\sl276\\slmult1\\f0\\fs22\\cf3 ${inner}\\par\n` : '';
  }

  rtfBody = Array.from(root.childNodes).map(renderBlock).join('');

  const fullRtf = `{\\rtf1\\ansi\\ansicpg1252\\deff0\\nouicompat
{\\fonttbl{\\f0\\fnil\\fcharset0 Calibri;}{\\f1\\fnil\\fcharset0 Aptos;}{\\f2\\fnil\\fcharset0 Arial;}{\\f3\\fmodern\\fcharset0 Consolas;}}
{\\colortbl ;\\red0\\green0\\blue0;\\red24\\green90\\blue189;\\red46\\green117\\blue181;\\red71\\green85\\blue105;\\red241\\green245\\blue249;}
{\\*\\generator Lord's Words Word Processor 2.0;}
\\viewkind4\\uc1
\\pard\\sl276\\slmult1\\f0\\fs22\\cf3
${rtfBody}
}`;

  const blob = new Blob([fullRtf], { type: 'application/rtf;charset=utf-8' });
  const sanitizedTitle = (title || 'Untitled document').trim();

  if (options.download !== false) {
    await promptSaveFileDialog({
      defaultName: `${sanitizedTitle}.rtf`,
      extension: 'rtf',
      filterDescription: 'Rich Text Format',
      mimeType: 'application/rtf',
      data: fullRtf,
    });
  }

  return blob;
}
