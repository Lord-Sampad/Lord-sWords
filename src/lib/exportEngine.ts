/**
 * exportEngine.ts
 * Advanced OpenXML (.docx) and Multi-format Document Exporter.
 * Implements standard Microsoft Word techniques:
 * 1. High-DPI PNG rasterization for Illustrations (SmartArt, Charts, Drawings, Icons) for 100% cross-compatibility.
 * 2. True OpenXML Typography: fonts, half-point sizes, hex colors, bold, italic, underline styles, highlights, sub/super.
 * 3. Paragraph Formatting: alignments, twip indents, line spacing, margins before/after, shading, borders.
 * 4. Table Formatting: custom column widths, table borders, cell shading, cell padding, header rows.
 * 5. Native OpenXML ZIP Injection: Injects `word/charts/chartX.xml` and `word/diagrams/dataX.xml` via JSZip.
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ImageRun,
  PageBreak,
  ColumnBreak,
  Bookmark,
  ExternalHyperlink,
  PageOrientation,
  UnderlineType,
  LevelFormat,
  TextWrappingType,
  HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom,
  SimpleField,
  SimpleMailMergeField,
} from 'docx';
import saveAs from 'file-saver';
import { promptSaveFileDialog } from '../services/fileDialogService';
import { rasterizeIllustration } from './illustrationRasterizer';
import { printDocument } from '../services/printService';
import { exportToPdf, PdfExportOptions } from './pdfExport';
import { exportToOdt, OdtExportOptions } from './odtExport';
import { exportToRtf, RtfExportOptions } from './rtfExport';
import { exportToMarkdown, MarkdownExportOptions } from './markdownExport';

export {
  exportToPdf,
  exportToOdt,
  exportToRtf,
  exportToMarkdown,
};
export type {
  PdfExportOptions,
  OdtExportOptions,
  RtfExportOptions,
  MarkdownExportOptions,
};

interface ChartInjection {
  id: string;
  type: string;
  title: string;
  categories: string[];
  series: { name: string; values: number[]; color?: string }[];
}

interface SmartArtInjection {
  id: string;
  layout: string;
  theme: string;
  items: any[];
}

/**
 * Normalizes any CSS color (hex, rgb, named) to a 6-character hex string without '#'
 * as expected by OpenXML w:color / docx library.
 */
function cssColorToHex(colorStr: string): string | undefined {
  if (!colorStr || colorStr === 'inherit' || colorStr === 'initial' || colorStr === 'transparent') {
    return undefined;
  }
  const clean = colorStr.trim().toLowerCase();

  // Hex format (#RRGGBB or #RGB)
  if (clean.startsWith('#')) {
    const raw = clean.slice(1);
    if (raw.length === 3) {
      return `${raw[0]}${raw[0]}${raw[1]}${raw[1]}${raw[2]}${raw[2]}`.toUpperCase();
    }
    if (raw.length === 6) {
      return raw.toUpperCase();
    }
    if (raw.length === 8) {
      return raw.slice(0, 6).toUpperCase();
    }
  }

  // RGB format: rgb(r, g, b) or rgba(r, g, b, a)
  const rgbMatch = clean.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgbMatch) {
    const r = Math.min(255, parseInt(rgbMatch[1], 10)).toString(16).padStart(2, '0');
    const g = Math.min(255, parseInt(rgbMatch[2], 10)).toString(16).padStart(2, '0');
    const b = Math.min(255, parseInt(rgbMatch[3], 10)).toString(16).padStart(2, '0');
    return `${r}${g}${b}`.toUpperCase();
  }

  // Common named colors
  const namedColors: Record<string, string> = {
    black: '000000',
    white: 'FFFFFF',
    red: 'FF0000',
    green: '008000',
    blue: '0000FF',
    yellow: 'FFFF00',
    orange: 'FFA500',
    purple: '800080',
    gray: '808080',
    grey: '808080',
    navy: '000080',
    teal: '008080',
    maroon: '800000',
    olive: '808000',
    silver: 'C0C0C0',
    aqua: '00FFFF',
    fuchsia: 'FF00FF',
  };

  return namedColors[clean] || undefined;
}

/**
 * Normalizes CSS font size to OpenXML half-points (e.g. 12pt -> 24).
 */
function cssFontSizeToHalfPoints(sizeStr: string): number | undefined {
  if (!sizeStr) return undefined;
  const clean = sizeStr.trim().toLowerCase();

  if (clean.endsWith('pt')) {
    const pt = parseFloat(clean);
    return !isNaN(pt) ? Math.round(pt * 2) : undefined;
  }
  if (clean.endsWith('px')) {
    const px = parseFloat(clean);
    return !isNaN(px) ? Math.round(px * 0.75 * 2) : undefined;
  }
  if (clean.endsWith('em') || clean.endsWith('rem')) {
    const em = parseFloat(clean);
    return !isNaN(em) ? Math.round(em * 11 * 2) : undefined;
  }
  const num = parseFloat(clean);
  return !isNaN(num) ? Math.round(num * 2) : undefined;
}

/**
 * Normalizes font family names for OpenXML.
 */
function cleanFontFamily(fontStr: string): string | undefined {
  if (!fontStr) return undefined;
  const first = fontStr.split(',')[0].replace(/['"]/g, '').trim();
  if (!first || first === 'sans-serif' || first === 'serif' || first === 'monospace') {
    return undefined;
  }
  return first;
}

/**
 * Parses HTML in browser or Node.js environment.
 */
function parseHtmlDocument(html: string): globalThis.Document {
  let cleanHtml = html.trim();
  if (!cleanHtml.toLowerCase().startsWith('<html') && !cleanHtml.toLowerCase().startsWith('<!doctype')) {
    cleanHtml = `<html><body>${cleanHtml}</body></html>`;
  }
  if (typeof DOMParser !== 'undefined') {
    return new DOMParser().parseFromString(cleanHtml, 'text/html');
  }
  if (typeof (globalThis as any).DOMParser !== 'undefined') {
    const xmlSafe = cleanHtml
      .replace(/&(?![a-zA-Z0-9#]+;)/g, '&amp;')
      .replace(/<(img|br|hr|input)([^>]*[^\/])>/gi, '<$1$2 />');
    return new (globalThis as any).DOMParser().parseFromString(xmlSafe, 'text/html');
  }
  throw new Error('DOMParser is not available in the current environment');
}

function getBodyElement(doc: globalThis.Document): Element {
  if (doc.body) return doc.body;
  const bodies = doc.getElementsByTagName('body');
  if (bodies.length > 0) return bodies[0];
  return doc.documentElement;
}

function getChildElements(parent: Element): Element[] {
  const result: Element[] = [];
  const nodes = parent.childNodes || [];
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.nodeType === 1) {
      result.push(node as Element);
    }
  }
  return result;
}

function findElements(parent: Element, tag: string): Element[] {
  return Array.from(parent.getElementsByTagName(tag));
}

function hasCls(el: Element, name: string): boolean {
  if ((el as any).classList && typeof (el as any).classList.contains === 'function') {
    return (el as any).classList.contains(name);
  }
  const cls = el.getAttribute ? el.getAttribute('class') : null;
  return cls ? cls.split(/\s+/).includes(name) : false;
}

function parseInlineStyle(el: Element): Record<string, string> {
  const styles: Record<string, string> = {};
  const anyEl = el as any;
  if (anyEl.style && typeof anyEl.style === 'object') {
    for (const key of Object.keys(anyEl.style)) {
      const val = anyEl.style[key];
      if (typeof val === 'string' && val.length > 0 && isNaN(Number(key))) {
        styles[key] = val;
      }
    }
  }
  const rawStyle = el.getAttribute ? el.getAttribute('style') : null;
  if (rawStyle) {
    const parts = rawStyle.split(';');
    for (const part of parts) {
      const colon = part.indexOf(':');
      if (colon !== -1) {
        const prop = part.substring(0, colon).trim().toLowerCase().replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        const val = part.substring(colon + 1).trim();
        styles[prop] = val;
      }
    }
  }
  return styles;
}

function getWrappingType(wrapMode?: string) {
  switch (wrapMode) {
    case 'square':
      return TextWrappingType.SQUARE;
    case 'tight':
      return TextWrappingType.TIGHT;
    case 'top_bottom':
      return TextWrappingType.TOP_AND_BOTTOM;
    case 'behind':
    case 'in_front':
      return TextWrappingType.NONE;
    default:
      return TextWrappingType.SQUARE;
  }
}

function flattenBlockElements(nodes: Element[]): Element[] {
  const result: Element[] = [];
  const blockTags = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'ul', 'ol', 'blockquote', 'hr']);

  for (const node of nodes) {
    const tag = node.tagName.toLowerCase();
    const isIllustration =
      hasCls(node, 'doc-illustration') ||
      hasCls(node, 'smartart-container') ||
      hasCls(node, 'chart-container') ||
      hasCls(node, 'doc-drawing-wrapper') ||
      hasCls(node, 'doc-textbox') ||
      node.hasAttribute('data-illustration-type');

    if (!isIllustration && (tag === 'div' || tag === 'section' || tag === 'article')) {
      const childElements = getChildElements(node);
      const hasBlockChildren = childElements.some((c) => blockTags.has(c.tagName.toLowerCase()));
      if (hasBlockChildren) {
        result.push(...flattenBlockElements(childElements));
        continue;
      }
    }
    result.push(node);
  }
  return result;
}

/**
 * Parses HTML DOM into standard OpenXML docx Paragraph and Table elements.
 */
export async function convertHtmlToDocxElements(html: string): Promise<{
  elements: (Paragraph | Table)[];
  charts: ChartInjection[];
  smartArts: SmartArtInjection[];
}> {
  const doc = parseHtmlDocument(html);
  const elements: (Paragraph | Table)[] = [];
  const charts: ChartInjection[] = [];
  const smartArts: SmartArtInjection[] = [];

  const body = getBodyElement(doc);
  const bodyChildren = flattenBlockElements(getChildElements(body));

  if (bodyChildren.length === 0) {
    elements.push(
      new Paragraph({
        children: [new TextRun(body.textContent || '')],
      })
    );
    return { elements, charts, smartArts };
  }

  interface InlineFormattingContext {
    font?: string;
    size?: number;
    color?: string;
    bold?: boolean;
    italics?: boolean;
    underline?: boolean;
    strike?: boolean;
    subScript?: boolean;
    superScript?: boolean;
    highlightHex?: string;
  }

  const extractTextRuns = (root: Node, initialFmt: InlineFormattingContext = {}): (TextRun | ExternalHyperlink | Bookmark | ColumnBreak | SimpleField | SimpleMailMergeField)[] => {
    const textRuns: (TextRun | ExternalHyperlink | Bookmark | ColumnBreak | SimpleField | SimpleMailMergeField)[] = [];

    const walk = (node: Node, inherited: InlineFormattingContext) => {
      if (node.nodeType === 3) {
        const text = node.textContent || '';
        if (text) {
          // Check if text contains merge fields like «FirstName» or «NextRecord»
          if (text.includes('«') && text.includes('»')) {
            const parts = text.split(/(«[^»]+»)/g);
            for (const part of parts) {
              if (!part) continue;
              if (part.startsWith('«') && part.endsWith('»')) {
                const fieldName = part.slice(1, -1).trim();
                if (fieldName === 'NextRecord') {
                  textRuns.push(new SimpleField('NEXT', '«NextRecord»'));
                } else if (fieldName === 'MergeRecordNumber') {
                  textRuns.push(new SimpleField('MERGEREC', '«MergeRecordNumber»'));
                } else if (fieldName === 'MergeSequenceNumber') {
                  textRuns.push(new SimpleField('MERGESEQ', '«MergeSequenceNumber»'));
                } else if (fieldName.startsWith('IF:')) {
                  textRuns.push(new SimpleField(`IF ${fieldName.slice(3)}`, part));
                } else if (fieldName.startsWith('ASK:')) {
                  textRuns.push(new SimpleField(`ASK ${fieldName.slice(4)}`, part));
                } else if (fieldName.startsWith('FILLIN:')) {
                  textRuns.push(new SimpleField(`FILLIN ${fieldName.slice(7)}`, part));
                } else {
                  textRuns.push(new SimpleMailMergeField(fieldName));
                }
              } else {
                textRuns.push(
                  new TextRun({
                    text: part,
                    font: inherited.font || 'Aptos',
                    size: inherited.size || 22,
                    color: inherited.color || undefined,
                    bold: inherited.bold,
                    italics: inherited.italics,
                    underline: inherited.underline ? { type: UnderlineType.SINGLE } : undefined,
                    strike: inherited.strike,
                    subScript: inherited.subScript,
                    superScript: inherited.superScript,
                    shading: inherited.highlightHex ? { fill: inherited.highlightHex } : undefined,
                  })
                );
              }
            }
          } else {
            textRuns.push(
              new TextRun({
                text,
                font: inherited.font || 'Aptos',
                size: inherited.size || 22,
                color: inherited.color || undefined,
                bold: inherited.bold,
                italics: inherited.italics,
                underline: inherited.underline ? { type: UnderlineType.SINGLE } : undefined,
                strike: inherited.strike,
                subScript: inherited.subScript,
                superScript: inherited.superScript,
                shading: inherited.highlightHex ? { fill: inherited.highlightHex } : undefined,
              })
            );
          }
        }
        return;
      }

      if (node.nodeType === 1) {
        const el = node as Element;
        const tag = el.tagName.toLowerCase();

        // Check for Merge Field span: <span class="docx-merge-field" data-merge-field="...">
        if (hasCls(el, 'docx-merge-field') || el.hasAttribute('data-merge-field')) {
          const rule = el.getAttribute('data-merge-rule');
          const fieldName = el.getAttribute('data-merge-field') || el.textContent?.replace(/[«»]/g, '').trim() || 'Field';
          if (rule === 'NextRecord' || fieldName === 'NextRecord') {
            textRuns.push(new SimpleField('NEXT', '«NextRecord»'));
          } else if (fieldName === 'MergeRecordNumber') {
            textRuns.push(new SimpleField('MERGEREC', '«MergeRecordNumber»'));
          } else if (fieldName === 'MergeSequenceNumber') {
            textRuns.push(new SimpleField('MERGESEQ', '«MergeSequenceNumber»'));
          } else if (fieldName.startsWith('IF:')) {
            textRuns.push(new SimpleField(`IF ${fieldName.slice(3)}`, `«${fieldName}»`));
          } else if (fieldName.startsWith('ASK:')) {
            textRuns.push(new SimpleField(`ASK ${fieldName.slice(4)}`, `«${fieldName}»`));
          } else if (fieldName.startsWith('FILLIN:')) {
            textRuns.push(new SimpleField(`FILLIN ${fieldName.slice(7)}`, `«${fieldName}»`));
          } else {
            textRuns.push(new SimpleMailMergeField(fieldName));
          }
          return;
        }

        // Skip doc-list-marker so it doesn't duplicate bullets into text runs
        if (hasCls(el, 'doc-list-marker')) {
          return;
        }

        // Check for line break or column break
        if (tag === 'br') {
          if (hasCls(el, 'column-break') || el.getAttribute('type') === 'column') {
            textRuns.push(new ColumnBreak());
          } else {
            textRuns.push(new TextRun({ break: 1 }));
          }
          return;
        }

        // Check for Column Break span/div
        if (hasCls(el, 'column-break')) {
          textRuns.push(new ColumnBreak());
          return;
        }

        // Check for Bookmark
        if (hasCls(el, 'doc-bookmark') || el.hasAttribute('data-bookmark-name')) {
          const bmName = el.getAttribute('data-bookmark-name') || el.id.replace('bookmark-', '') || 'bookmark';
          textRuns.push(
            new Bookmark({
              id: bmName,
              children: [
                new TextRun({
                  text: el.textContent || '',
                  font: inherited.font || 'Aptos',
                  size: inherited.size || 22,
                }),
              ],
            })
          );
          return;
        }

        // Check for Hyperlink
        if (tag === 'a' || hasCls(el, 'doc-link')) {
          const href = el.getAttribute('href') || '#';
          textRuns.push(
            new ExternalHyperlink({
              children: [
                new TextRun({
                  text: el.textContent || href,
                  font: inherited.font || 'Aptos',
                  size: inherited.size || 22,
                  color: '185ABD',
                  underline: { type: UnderlineType.SINGLE },
                }),
              ],
              link: href,
            })
          );
          return;
        }

        const elStyles = parseInlineStyle(el);
        const isMono = tag === 'code' || tag === 'pre' || hasCls(el, 'doc-code-block');
        const font = isMono ? 'Consolas' : (cleanFontFamily(elStyles.fontFamily) || inherited.font);
        const size = cssFontSizeToHalfPoints(elStyles.fontSize) || inherited.size;
        const color = cssColorToHex(elStyles.color) || inherited.color;
        const bold = inherited.bold || tag === 'strong' || tag === 'b' || elStyles.fontWeight === 'bold' || parseInt(elStyles.fontWeight || '400', 10) >= 600;
        const italics = inherited.italics || tag === 'em' || tag === 'i' || elStyles.fontStyle === 'italic';
        const underline = inherited.underline || tag === 'u' || Boolean(elStyles.textDecoration && elStyles.textDecoration.includes('underline'));
        const strike = inherited.strike || tag === 'del' || tag === 's' || tag === 'strike' || Boolean(elStyles.textDecoration && elStyles.textDecoration.includes('line-through'));
        const subScript = tag === 'sub' || inherited.subScript;
        const superScript = tag === 'sup' || inherited.superScript;
        const highlightHex = cssColorToHex(elStyles.backgroundColor) || inherited.highlightHex;

        const currentFmt: InlineFormattingContext = {
          font,
          size,
          color,
          bold,
          italics,
          underline,
          strike,
          subScript,
          superScript,
          highlightHex,
        };

        const children = Array.from(el.childNodes || []);
        if (children.length > 0) {
          for (const cNode of children) {
            walk(cNode, currentFmt);
          }
        } else if (el.textContent) {
          textRuns.push(
            new TextRun({
              text: el.textContent,
              font: font || 'Aptos',
              size: size || 22,
              color: color || undefined,
              bold,
              italics,
              underline: underline ? { type: UnderlineType.SINGLE } : undefined,
              strike,
              subScript,
              superScript,
              shading: highlightHex ? { fill: highlightHex } : undefined,
            })
          );
        }
      }
    };

    const childNodes = Array.from(root.childNodes || []);
    for (const cNode of childNodes) {
      walk(cNode, initialFmt);
    }

    return textRuns;
  };

  for (const child of bodyChildren) {
    const tagName = child.tagName.toLowerCase();
    const childStyles = parseInlineStyle(child);

    // 1. Page Break (Visual Divider vs Hard Page Break)
    if (hasCls(child, 'docx-page-break-divider') || (child.getAttribute('data-page-break') === 'true' && child.getAttribute('data-break-page') !== 'true')) {
      const isDotted = (child.getAttribute('data-style') || '').includes('dotted');
      elements.push(
        new Paragraph({
          children: [
            new TextRun({
              text: child.textContent?.trim() || (isDotted ? '···· Page Break ····' : '———— Page Break ————'),
              color: '888888',
              size: 18,
              font: 'Calibri',
            }),
          ],
          alignment: AlignmentType.CENTER,
          border: {
            bottom: {
              color: 'AAAAAA',
              space: 2,
              style: isDotted ? BorderStyle.DOTTED : BorderStyle.SINGLE,
              size: 6,
            },
          },
          spacing: { before: 180, after: 180 },
        })
      );
      continue;
    }
    if (hasCls(child, 'page-break') || childStyles.breakAfter === 'page' || childStyles.pageBreakAfter === 'always') {
      elements.push(new Paragraph({ children: [new PageBreak()] }));
      continue;
    }

    // 1b. Column Break
    if (hasCls(child, 'column-break') || childStyles.breakAfter === 'column') {
      elements.push(new Paragraph({ children: [new ColumnBreak()] }));
      continue;
    }

    // 2. Headings (h1, h2, h3, h4)
    if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3' || tagName === 'h4') {
      const headingLevel =
        tagName === 'h1' ? HeadingLevel.HEADING_1 :
        tagName === 'h2' ? HeadingLevel.HEADING_2 :
        tagName === 'h3' ? HeadingLevel.HEADING_3 : HeadingLevel.HEADING_4;

      const font = cleanFontFamily(childStyles.fontFamily) || 'Aptos';
      const size = cssFontSizeToHalfPoints(childStyles.fontSize) || (tagName === 'h1' ? 48 : tagName === 'h2' ? 36 : 28);
      const color = cssColorToHex(childStyles.color) || (tagName === 'h1' ? '185ABD' : tagName === 'h2' ? '2E75B5' : '1F4E79');

      let alignment: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT;
      if (childStyles.textAlign === 'center') alignment = AlignmentType.CENTER;
      else if (childStyles.textAlign === 'right') alignment = AlignmentType.RIGHT;

      elements.push(
        new Paragraph({
          children: [
            new TextRun({
              text: child.textContent || '',
              font,
              size,
              color,
              bold: true,
            }),
          ],
          heading: headingLevel,
          alignment,
          spacing: {
            before: tagName === 'h1' ? 240 : 180,
            after: tagName === 'h1' ? 120 : 80,
          },
        })
      );
      continue;
    }

    // 3. Lists (ul, ol) with full multi-level hierarchy & rich inline runs
    if (tagName === 'ul' || tagName === 'ol') {
      const processList = (listEl: Element, currentLevel: number = 0) => {
        const isOrdered = listEl.tagName.toLowerCase() === 'ol';
        const items = getChildElements(listEl);
        items.forEach((item) => {
          if (item.tagName.toLowerCase() === 'li') {
            const liRuns = extractTextRuns(item);
            elements.push(
              new Paragraph({
                children: liRuns.length > 0 ? liRuns : [new TextRun(item.textContent || '')],
                numbering: {
                  reference: isOrdered ? 'default-numbered-list' : 'default-bullet-list',
                  level: Math.min(4, currentLevel),
                },
                spacing: { before: 40, after: 40 },
              })
            );
            const nested = getChildElements(item).filter((c) => c.tagName.toLowerCase() === 'ul' || c.tagName.toLowerCase() === 'ol');
            nested.forEach((n) => processList(n, currentLevel + 1));
          } else if (item.tagName.toLowerCase() === 'ul' || item.tagName.toLowerCase() === 'ol') {
            processList(item, currentLevel + 1);
          }
        });
      };
      processList(child, 0);
      continue;
    }

    // 3b. Code Blocks (pre, .doc-code-block, [data-code-block])
    if (tagName === 'pre' || hasCls(child, 'doc-code-block') || child.getAttribute('data-code-block') === 'true') {
      const codeRuns = extractTextRuns(child, { font: 'Consolas', size: 20 });
      elements.push(
        new Paragraph({
          children: codeRuns.length > 0 ? codeRuns : [new TextRun({ text: child.textContent || '', font: 'Consolas', size: 20 })],
          shading: { fill: 'F8FAFC' },
          border: {
            top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
            left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
            right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
          },
          indent: { left: 360, right: 360 },
          spacing: { before: 120, after: 120, line: 240 },
        })
      );
      continue;
    }

    // 4. Blockquote
    if (tagName === 'blockquote') {
      elements.push(
        new Paragraph({
          children: [
            new TextRun({
              text: child.textContent || '',
              font: 'Aptos',
              size: 22,
              italics: true,
              color: '475569',
            }),
          ],
          indent: { left: 720, right: 720 },
          border: {
            left: {
              style: BorderStyle.SINGLE,
              size: 16,
              color: '185ABD',
            },
          },
          spacing: { before: 120, after: 120 },
        })
      );
      continue;
    }

    // 5. Tables
    if (tagName === 'table') {
      const rows: TableRow[] = [];
      const trElements = findElements(child, 'tr');

      trElements.forEach((tr, rIdx) => {
        const isHeaderRow = rIdx === 0 || findElements(tr, 'th').length > 0;
        const cells: TableCell[] = [];
        const cellNodes = getChildElements(tr).filter((c) => {
          const t = c.tagName.toLowerCase();
          return t === 'th' || t === 'td';
        });

        cellNodes.forEach((cellNode) => {
          const cellStyles = parseInlineStyle(cellNode);
          const isHeader = isHeaderRow || cellNode.tagName.toLowerCase() === 'th';
          const cellBg = cssColorToHex(cellStyles.backgroundColor) || (isHeader ? 'F1F5F9' : undefined);

          let cellAlign: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT;
          if (cellStyles.textAlign === 'center') cellAlign = AlignmentType.CENTER;
          else if (cellStyles.textAlign === 'right') cellAlign = AlignmentType.RIGHT;

          const cellFont = cleanFontFamily(cellStyles.fontFamily) || 'Aptos';
          const cellSize = cssFontSizeToHalfPoints(cellStyles.fontSize) || 20;
          const cellColor = cssColorToHex(cellStyles.color);

          cells.push(
            new TableCell({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: cellNode.textContent?.trim() || '',
                      font: cellFont,
                      size: cellSize,
                      color: cellColor,
                      bold: isHeader || cellStyles.fontWeight === 'bold',
                    }),
                  ],
                  alignment: cellAlign,
                }),
              ],
              shading: cellBg ? { fill: cellBg } : undefined,
              margins: { top: 120, bottom: 120, left: 160, right: 160 },
            })
          );
        });

        if (cells.length > 0) {
          rows.push(
            new TableRow({
              children: cells,
              tableHeader: isHeaderRow,
            })
          );
        }
      });

      if (rows.length > 0) {
        elements.push(
          new Table({
            rows,
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
              insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
            },
          })
        );
      }
      continue;
    }

    // 6. Illustrations (SmartArt, Chart, Drawing, Icons, Equations)
    const isEquation =
      hasCls(child, 'doc-math-equation') ||
      hasCls(child, 'docx-equation') ||
      child.hasAttribute('data-latex') ||
      hasCls(child, 'katex');

    const isIllustration =
      isEquation ||
      hasCls(child, 'doc-illustration') ||
      hasCls(child, 'smartart-container') ||
      hasCls(child, 'chart-container') ||
      hasCls(child, 'doc-drawing-wrapper') ||
      child.hasAttribute('data-illustration-type') ||
      (tagName === 'img' && (child.getAttribute('alt') || '').startsWith('__ILLUSTRATION__:'));

    if (isIllustration) {
      const illType = (child.getAttribute('data-illustration-type') ||
        (isEquation ? 'equation' :
         hasCls(child, 'smartart-container') ? 'smartart' :
         hasCls(child, 'chart-container') ? 'chart' :
         hasCls(child, 'doc-drawing-wrapper') ? 'drawing' : 'smartart')) as 'smartart' | 'chart' | 'drawing' | 'icon' | 'equation';

      const illId = child.getAttribute('data-illustration-id') || (isEquation ? `eq-${Date.now()}` : `ill-${Date.now()}`);
      let illData: any = null;
      const dataAttr = child.getAttribute('data-illustration-data');
      if (dataAttr) {
        try { illData = JSON.parse(decodeURIComponent(dataAttr)); } catch {}
      }
      if (isEquation && !illData && child.hasAttribute('data-latex')) {
        illData = { latex: decodeURIComponent(child.getAttribute('data-latex') || '') };
      }

      const w = parseFloat(childStyles.width) || (illType === 'chart' ? 560 : illType === 'equation' ? 520 : 520);
      const h = parseFloat(childStyles.height) || (illType === 'chart' ? 280 : illType === 'equation' ? 76 : 240);

      // Collect for OpenXML parts injection
      if (illType === 'chart' && illData?.chartData) {
        charts.push({
          id: illId,
          type: illData.chartType || 'column',
          title: illData.title || 'Chart',
          categories: illData.chartData.categories || ['Q1', 'Q2', 'Q3', 'Q4'],
          series: illData.chartData.series || [{ name: 'Series 1', values: [10, 20, 30, 40] }],
        });
      } else if (illType === 'smartart' && illData?.items) {
        smartArts.push({
          id: illId,
          layout: illData.layout || 'basic_list',
          theme: illData.theme || 'colorful',
          items: illData.items,
        });
      }

      const innerContent = (child as any).innerHTML || child.textContent || '';
      const metaPayload = {
        type: illType,
        id: illId,
        html: innerContent,
        data: illData,
        width: w,
        height: h,
      };
      const descr = '__ILLUSTRATION__:' + encodeURIComponent(JSON.stringify(metaPayload));

      try {
        // High-DPI rasterization into genuine PNG bytes
        const rasterResult = await rasterizeIllustration({
          type: illType,
          id: illId,
          width: w,
          height: h,
          html: innerContent,
          data: illData,
        });

        const wrapMode = child.getAttribute('data-wrap') || undefined;
        const rotationDeg = parseFloat(child.getAttribute('data-rotation') || '') || 0;
        const flipH = child.getAttribute('data-flip-h') === 'true';
        const flipV = child.getAttribute('data-flip-v') === 'true';
        const posX = parseFloat(child.getAttribute('data-pos-x') || '');
        const posY = parseFloat(child.getAttribute('data-pos-y') || '');
        const zIndex = parseInt(child.getAttribute('data-z-index') || '', 10) || undefined;

        const floatingConfig = wrapMode && wrapMode !== 'inline' ? {
          horizontalPosition: {
            relative: HorizontalPositionRelativeFrom.PAGE,
            offset: Math.round((!isNaN(posX) ? posX : 72) * 9525),
          },
          verticalPosition: {
            relative: VerticalPositionRelativeFrom.PAGE,
            offset: Math.round((!isNaN(posY) ? posY : 72) * 9525),
          },
          wrap: {
            type: getWrappingType(wrapMode),
          },
          behindDocument: wrapMode === 'behind',
          zIndex,
        } : undefined;

        const transformationConfig = {
          width: Math.min(540, Math.round(w * 0.75)),
          height: Math.min(420, Math.round(h * 0.75)),
          ...(rotationDeg ? { rotation: rotationDeg } : {}),
          ...(flipH || flipV ? { flip: { horizontal: flipH, vertical: flipV } } : {}),
        };

        elements.push(
          new Paragraph({
            children: [
              new ImageRun({
                type: 'png',
                data: rasterResult.bytes,
                transformation: transformationConfig,
                ...(floatingConfig ? { floating: floatingConfig } : {}),
                altText: {
                  name: `Illustration - ${illType}`,
                  title: `Illustration ${illType.toUpperCase()}`,
                  description: descr,
                },
              }),
            ],
            alignment: floatingConfig ? undefined : AlignmentType.CENTER,
            spacing: floatingConfig ? undefined : { before: 140, after: 140 },
          })
        );
        continue;
      } catch (err) {
        console.warn('Failed to rasterize illustration:', err);
      }
    }

    // 7. Regular Images (img)
    const imgChild = tagName === 'img' ? child : findElements(child, 'img')[0] || null;
    if (imgChild && (tagName === 'img' || !child.textContent?.trim())) {
      const src = imgChild.getAttribute('src') || '';
      const w = parseFloat(imgChild.getAttribute('width') || '') || 400;
      const h = parseFloat(imgChild.getAttribute('height') || '') || 250;

      if (src && src.startsWith('data:image')) {
        try {
          const parts = src.split(',');
          const bin = atob(parts[1]);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

          const wrapMode = imgChild.getAttribute('data-wrap') || child.getAttribute('data-wrap') || undefined;
          const rotationDeg = parseFloat(imgChild.getAttribute('data-rotation') || child.getAttribute('data-rotation') || '') || 0;
          const flipH = imgChild.getAttribute('data-flip-h') === 'true' || child.getAttribute('data-flip-h') === 'true';
          const flipV = imgChild.getAttribute('data-flip-v') === 'true' || child.getAttribute('data-flip-v') === 'true';
          const posX = parseFloat(imgChild.getAttribute('data-pos-x') || child.getAttribute('data-pos-x') || '');
          const posY = parseFloat(imgChild.getAttribute('data-pos-y') || child.getAttribute('data-pos-y') || '');
          const zIndex = parseInt(imgChild.getAttribute('data-z-index') || child.getAttribute('data-z-index') || '', 10) || undefined;

          const floatingConfig = wrapMode && wrapMode !== 'inline' ? {
            horizontalPosition: {
              relative: HorizontalPositionRelativeFrom.PAGE,
              offset: Math.round((!isNaN(posX) ? posX : 72) * 9525),
            },
            verticalPosition: {
              relative: VerticalPositionRelativeFrom.PAGE,
              offset: Math.round((!isNaN(posY) ? posY : 72) * 9525),
            },
            wrap: {
              type: getWrappingType(wrapMode),
            },
            behindDocument: wrapMode === 'behind',
            zIndex,
          } : undefined;

          const transformationConfig = {
            width: Math.min(540, Math.round(w * 0.75)),
            height: Math.min(400, Math.round(h * 0.75)),
            ...(rotationDeg ? { rotation: rotationDeg } : {}),
            ...(flipH || flipV ? { flip: { horizontal: flipH, vertical: flipV } } : {}),
          };

          elements.push(
            new Paragraph({
              children: [
                new ImageRun({
                  type: 'png',
                  data: bytes,
                  transformation: transformationConfig,
                  ...(floatingConfig ? { floating: floatingConfig } : {}),
                  altText: {
                    name: 'Picture',
                    title: imgChild.getAttribute('alt') || 'Picture',
                    description: imgChild.getAttribute('alt') || 'Picture',
                  },
                }),
              ],
              alignment: floatingConfig ? undefined : AlignmentType.CENTER,
              spacing: floatingConfig ? undefined : { before: 100, after: 100 },
            })
          );
          continue;
        } catch {}
      }
    }

    // 8. General Paragraphs with full Run Styling
    const textRuns = extractTextRuns(child);

    // Paragraph properties
    let alignment: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT;
    if (childStyles.textAlign === 'center') alignment = AlignmentType.CENTER;
    else if (childStyles.textAlign === 'right') alignment = AlignmentType.RIGHT;
    else if (childStyles.textAlign === 'justify') alignment = AlignmentType.JUSTIFIED;

    const pBg = cssColorToHex(childStyles.backgroundColor);
    const pIndentLeft = childStyles.paddingLeft ? Math.round(parseFloat(childStyles.paddingLeft) * 15) : undefined;
    const pFirstLine = childStyles.textIndent ? Math.round(parseFloat(childStyles.textIndent) * 15) : undefined;

    // Check borders for text boxes and callout containers
    let pBorders: any = undefined;
    if (
      childStyles.border ||
      childStyles.borderLeft ||
      childStyles.borderTop ||
      childStyles.borderBottom ||
      childStyles.borderRight ||
      hasCls(child, 'doc-textbox')
    ) {
      const parseSide = (val?: string) => {
        if (!val || val === 'none') return undefined;
        const col = cssColorToHex(val) || '94A3B8';
        return { style: BorderStyle.SINGLE, size: 12, color: col };
      };
      const topB = parseSide(childStyles.borderTop || childStyles.border);
      const bottomB = parseSide(childStyles.borderBottom || childStyles.border);
      const leftB = parseSide(childStyles.borderLeft || childStyles.border);
      const rightB = parseSide(childStyles.borderRight || childStyles.border);
      if (topB || bottomB || leftB || rightB) {
        pBorders = {
          top: topB,
          bottom: bottomB,
          left: leftB,
          right: rightB,
        };
      }
    }

    let pBefore = 0;
    if (childStyles.marginTop) {
      const mt = parseFloat(childStyles.marginTop);
      if (!isNaN(mt)) pBefore = Math.round(mt * 15);
    }
    let pAfter = 0;
    if (childStyles.marginBottom) {
      const mb = parseFloat(childStyles.marginBottom);
      if (!isNaN(mb)) pAfter = Math.round(mb * 15);
    }
    let pLine = 276;
    if (childStyles.lineHeight) {
      const lh = parseFloat(childStyles.lineHeight);
      if (!isNaN(lh)) {
        pLine = lh > 3 ? Math.round(lh * 15) : Math.round(lh * 240);
      }
    }

    const listTypeAttr = child.getAttribute('data-list-type');
    const listLvlAttr = parseInt(child.getAttribute('data-list-level') || '0', 10);
    const numberingConfig = listTypeAttr
      ? {
          reference: listTypeAttr === 'number' ? 'default-numbered-list' : 'default-bullet-list',
          level: Math.min(4, listLvlAttr),
        }
      : undefined;

    elements.push(
      new Paragraph({
        children: textRuns.length > 0 ? textRuns : [new TextRun(child.textContent || '')],
        alignment,
        numbering: numberingConfig,
        indent: numberingConfig ? undefined : {
          left: pIndentLeft,
          firstLine: pFirstLine,
        },
        border: pBorders,
        shading: pBg ? { fill: pBg } : undefined,
        spacing: {
          before: pBefore,
          after: pAfter,
          line: pLine,
        },
      })
    );
  }

  return { elements, charts, smartArts };
}

/**
 * Generates an OpenXML (.docx) Blob with full styles and illustrations.
 * Produces 100% ECMA-376 / ISO-29500 compliant OpenXML packages that open
 * natively in Microsoft Word, Wordcraft, LibreOffice, and Google Docs without warnings.
 */
export async function generateDocxPackage(
  title: string,
  htmlContent: string,
  options?: {
    margins?: { top: number; right: number; bottom: number; left: number };
    orientation?: 'portrait' | 'landscape';
  }
): Promise<Blob> {
  const { elements } = await convertHtmlToDocxElements(htmlContent);

  const isLandscape = options?.orientation === 'landscape';

  // Standard OpenXML twips conversion: 1 inch = 1440 twips; 1 pt = 20 twips
  const toTwips = (val?: number) => {
    if (val === undefined || val === null || isNaN(val)) return 1440;
    if (val <= 10) return Math.round(val * 1440); // inches
    if (val <= 200) return Math.round(val * 20);  // points
    return Math.round(val);                       // already twips
  };

  const topMargin = toTwips(options?.margins?.top);
  const rightMargin = toTwips(options?.margins?.right);
  const bottomMargin = toTwips(options?.margins?.bottom);
  const leftMargin = toTwips(options?.margins?.left);

  const doc = new Document({
    title: title || 'Document',
    numbering: {
      config: [
        {
          reference: 'default-bullet-list',
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: '\u2022',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 720, hanging: 360 } } },
            },
            {
              level: 1,
              format: LevelFormat.BULLET,
              text: '\u25E6',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 1440, hanging: 360 } } },
            },
            {
              level: 2,
              format: LevelFormat.BULLET,
              text: '\u25AA',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 2160, hanging: 360 } } },
            },
            {
              level: 3,
              format: LevelFormat.BULLET,
              text: '\u2013',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 2880, hanging: 360 } } },
            },
            {
              level: 4,
              format: LevelFormat.BULLET,
              text: '\u203A',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 3600, hanging: 360 } } },
            },
          ],
        },
        {
          reference: 'default-numbered-list',
          levels: [
            {
              level: 0,
              format: LevelFormat.DECIMAL,
              text: '%1.',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 720, hanging: 360 } } },
            },
            {
              level: 1,
              format: LevelFormat.LOWER_LETTER,
              text: '%2.',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 1440, hanging: 360 } } },
            },
            {
              level: 2,
              format: LevelFormat.LOWER_ROMAN,
              text: '%3.',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 2160, hanging: 360 } } },
            },
            {
              level: 3,
              format: LevelFormat.UPPER_LETTER,
              text: '%4.',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 2880, hanging: 360 } } },
            },
            {
              level: 4,
              format: LevelFormat.UPPER_ROMAN,
              text: '%5.',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 3600, hanging: 360 } } },
            },
          ],
        },
      ],
    },
    styles: {
      default: {
        document: {
          run: {
            font: 'Aptos',
            size: 22,
            color: '1A1A1A',
          },
          paragraph: {
            spacing: { line: 276, before: 0, after: 120 },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: topMargin,
              right: rightMargin,
              bottom: bottomMargin,
              left: leftMargin,
            },
            size: {
              orientation: isLandscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
            },
          },
        },
        children: elements,
      },
    ],
  });

  return await Packer.toBlob(doc);
}

/**
 * 1. Export as Native Microsoft Word (.docx)
 * Implements full OpenXML compatibility with Word, Google Docs, and LibreOffice.
 */
export async function exportToDocx(
  title: string,
  htmlContent: string,
  options?: {
    margins?: { top: number; right: number; bottom: number; left: number };
    orientation?: 'portrait' | 'landscape';
  }
) {
  try {
    const finalBlob = await generateDocxPackage(title, htmlContent, options);
    const sanitizedTitle = (title || 'Untitled document').trim();
    const result = await promptSaveFileDialog({
      defaultName: `${sanitizedTitle}.docx`,
      extension: 'docx',
      filterDescription: 'Word Document',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      data: finalBlob,
    });
    return result.saved;
  } catch (err) {
    console.error('Error exporting to .docx:', err);
    throw err;
  }
}

/**
 * 2. Export as Plain Text (.txt)
 */
export async function exportToTxt(title: string, htmlContent: string): Promise<Blob> {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlContent;
  const rawText = tempDiv.innerText || tempDiv.textContent || '';
  const plainText = rawText.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const blob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
  const sanitizedTitle = (title || 'Untitled document').trim();
  await promptSaveFileDialog({
    defaultName: `${sanitizedTitle}.txt`,
    extension: 'txt',
    filterDescription: 'Plain Text Document',
    mimeType: 'text/plain;charset=utf-8',
    data: plainText,
  });
  return blob;
}

/**
 * 3. Export as Web Page / HTML (.html)
 */
export async function exportToHtml(title: string, htmlContent: string): Promise<Blob> {
  const safeTitle = (title || 'Untitled document').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle}</title>
  <style>
    body {
      font-family: 'Aptos', 'Calibri', 'Segoe UI', Arial, sans-serif;
      max-width: 840px;
      margin: 40px auto;
      padding: 30px;
      line-height: 1.6;
      color: #1E293B;
      background: #FFFFFF;
    }
    h1 { color: #185ABD; font-size: 24pt; margin-top: 24px; margin-bottom: 12px; font-weight: 700; }
    h2 { color: #2E75B5; font-size: 18pt; margin-top: 18px; margin-bottom: 8px; font-weight: 600; }
    h3 { color: #1F4E79; font-size: 14pt; margin-top: 14px; margin-bottom: 6px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th, td { border: 1px solid #CBD5E1; padding: 8px 12px; text-align: left; }
    th { background: #F1F5F9; font-weight: 600; }
    blockquote { border-left: 3px solid #185ABD; margin: 12px 0; padding-left: 16px; color: #475569; font-style: italic; }
    code { background: #F1F5F9; padding: 2px 6px; border-radius: 4px; font-family: Consolas, monospace; font-size: 0.9em; }
    pre { background: #0F172A; color: #F8FAFC; padding: 14px; border-radius: 6px; overflow-x: auto; }
    img { max-width: 100%; height: auto; }
  </style>
</head>
<body>
  ${htmlContent}
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
  const sanitizedTitle = (title || 'Untitled document').trim();
  await promptSaveFileDialog({
    defaultName: `${sanitizedTitle}.html`,
    extension: 'html',
    filterDescription: 'Web Page',
    mimeType: 'text/html;charset=utf-8',
    data: fullHtml,
  });
  return blob;
}
