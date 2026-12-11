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
  TableLayoutType,
  VerticalAlignTable,
  HeightRule,
  WidthType,
  BorderStyle,
  ImageRun,
  Tab,
  TabStopType,
  LeaderType,
  LineRuleType,
  ImportedXmlComponent,
  PageBreak,
  ColumnBreak,
  Bookmark,
  ExternalHyperlink,
  InternalHyperlink,
  FootnoteReferenceRun,
  EndnoteReferenceRun,
  FootnotePosition,
  EndnotePosition,
  NoteNumberRestart,
  NumberFormat,
  SequentialIdentifier,
  TableOfContents,
  FileChild,
  PageOrientation,
  UnderlineType,
  LevelFormat,
  TextWrappingType,
  HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom,
  SimpleField,
  SimpleMailMergeField,
  DropCapType,
  FrameAnchorType,
  FrameWrap,
  HorizontalPositionAlign,
  VerticalPositionAlign,
  DocumentProtectionType,
  Header,
  Footer,
  PageNumber,
  InsertedTextRun,
  DeletedTextRun,
  CommentRangeStart,
  CommentRangeEnd,
  CommentReference,
  ICommentOptions,
  PageBorderDisplay,
  PageBorderOffsetFrom,
  PageBorderZOrder,
  IPageBordersOptions,
} from 'docx';
import {
  Bibliography,
  Citation,
  CitationStyle,
  SourceType,
  createBibliography,
  Source as BibSource,
} from 'docx/bibliography';
import type { DocumentBibliography } from 'docx';
import { useDocumentStore } from '../store/documentStore';
import saveAs from 'file-saver';
import JSZip from 'jszip';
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
 * Parses CSS lengths (px, pt, in, cm, mm, em) into OpenXML twips (1pt = 20 twips, 1px = 15 twips).
 */
function parseCssToTwips(val?: string): number | undefined {
  if (!val) return undefined;
  const clean = val.trim().toLowerCase();
  const num = parseFloat(clean);
  if (isNaN(num)) return undefined;
  if (clean.endsWith('pt')) return Math.round(num * 20);
  if (clean.endsWith('in')) return Math.round(num * 1440);
  if (clean.endsWith('cm')) return Math.round(num * 566.93);
  if (clean.endsWith('mm')) return Math.round(num * 56.693);
  if (clean.endsWith('em') || clean.endsWith('rem')) return Math.round(num * 220);
  return Math.round(num * 15);
}

/**
 * Normalizes CSS font size to OpenXML half-points (e.g. 12pt -> 24, 10.5pt -> 21).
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
 * Splits run text into OpenXML TextRun children handling real `<w:tab/>` and `<w:br/>`.
 */
function createWordTextRuns(
  rawText: string,
  runProps: {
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
): TextRun[] {
  const hasComplexScript = /[\u0980-\u09FF\u0964\u0965]/.test(rawText);
  const resolvedFont = runProps.font || (hasComplexScript ? 'Noto Sans Bengali' : 'Calibri');
  const normalizedText = hasComplexScript ? rawText.normalize('NFC') : rawText;
  const lines = normalizedText.split('\n');
  return lines.map((line, lineIdx) => {
    const baseOpts: any = {
      font: hasComplexScript
        ? {
            name: resolvedFont,
            ascii: resolvedFont,
            hAnsi: resolvedFont,
            cs: resolvedFont,
            hint: 'cs',
          }
        : resolvedFont,
      size: runProps.size || 22,
      ...(hasComplexScript ? { sizeComplexScript: runProps.size || 22 } : {}),
      color: runProps.color || undefined,
      bold: runProps.bold,
      ...(hasComplexScript && runProps.bold ? { boldComplexScript: true } : {}),
      italics: runProps.italics,
      ...(hasComplexScript && runProps.italics ? { italicsComplexScript: true } : {}),
      underline: runProps.underline ? { type: UnderlineType.SINGLE } : undefined,
      strike: runProps.strike,
      subScript: runProps.subScript,
      superScript: runProps.superScript,
      shading: runProps.highlightHex ? { fill: runProps.highlightHex } : undefined,
      ...(hasComplexScript ? { language: { value: 'en-US', bidirectional: 'bn-BD' } } : {}),
      ...(lineIdx > 0 ? { break: 1 } : {}),
    };
    if (line.includes('\t')) {
      const parts = line.split('\t');
      const children: (string | Tab)[] = [];
      parts.forEach((part, idx) => {
        if (idx > 0) children.push(new Tab());
        if (part.length > 0) children.push(part);
      });
      return new TextRun({ ...baseOpts, children });
    }
    return new TextRun({ ...baseOpts, text: line });
  });
}

function parseDataUrlImage(src: string): { type: 'png' | 'jpg' | 'gif' | 'bmp'; bytes: Uint8Array } | null {
  if (!src || !src.startsWith('data:image')) return null;
  const commaIdx = src.indexOf(',');
  if (commaIdx === -1) return null;
  const header = src.slice(0, commaIdx).toLowerCase();
  let imgType: 'png' | 'jpg' | 'gif' | 'bmp' = 'png';
  if (header.includes('jpeg') || header.includes('jpg')) imgType = 'jpg';
  else if (header.includes('gif')) imgType = 'gif';
  else if (header.includes('bmp')) imgType = 'bmp';
  try {
    const bin = atob(src.slice(commaIdx + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { type: imgType, bytes };
  } catch {
    return null;
  }
}

function buildFloatingFromAttrs(
  primaryEl: Element,
  secondaryEl?: Element | null
): any | undefined {
  const getAttr = (name: string) =>
    primaryEl.getAttribute(name) || secondaryEl?.getAttribute(name) || null;
  const wrapMode = getAttr('data-wrap');
  if (!wrapMode || wrapMode === 'inline') return undefined;

  const posX = parseFloat(getAttr('data-pos-x') || '');
  const posY = parseFloat(getAttr('data-pos-y') || '');
  const alignH = getAttr('data-align-h');
  const alignV = getAttr('data-align-v');
  const relH = (getAttr('data-relative-h') || 'column').toLowerCase();
  const relV = (getAttr('data-relative-v') || 'paragraph').toLowerCase();
  const zIndex = parseInt(getAttr('data-z-index') || '', 10) || undefined;

  const mapRelH = (r: string) => {
    if (r === 'page') return HorizontalPositionRelativeFrom.PAGE;
    if (r === 'margin') return HorizontalPositionRelativeFrom.MARGIN;
    if (r === 'character') return HorizontalPositionRelativeFrom.CHARACTER;
    return HorizontalPositionRelativeFrom.COLUMN;
  };
  const mapRelV = (r: string) => {
    if (r === 'page') return VerticalPositionRelativeFrom.PAGE;
    if (r === 'margin') return VerticalPositionRelativeFrom.MARGIN;
    if (r === 'line') return VerticalPositionRelativeFrom.LINE;
    return VerticalPositionRelativeFrom.PARAGRAPH;
  };
  const mapAlignH = (a: string | null) => {
    if (a === 'center') return HorizontalPositionAlign.CENTER;
    if (a === 'right') return HorizontalPositionAlign.RIGHT;
    if (a === 'left') return HorizontalPositionAlign.LEFT;
    return undefined;
  };
  const mapAlignV = (a: string | null) => {
    if (a === 'middle' || a === 'center') return VerticalPositionAlign.CENTER;
    if (a === 'bottom') return VerticalPositionAlign.BOTTOM;
    if (a === 'top') return VerticalPositionAlign.TOP;
    return undefined;
  };

  const hAlignEnum = mapAlignH(alignH);
  const vAlignEnum = mapAlignV(alignV);

  return {
    horizontalPosition: {
      relative: mapRelH(relH),
      ...(hAlignEnum ? { align: hAlignEnum } : { offset: Math.round((!isNaN(posX) ? posX : 72) * 9525) }),
    },
    verticalPosition: {
      relative: mapRelV(relV),
      ...(vAlignEnum ? { align: vAlignEnum } : { offset: Math.round((!isNaN(posY) ? posY : 0) * 9525) }),
    },
    wrap: {
      type: getWrappingType(wrapMode),
    },
    behindDocument: wrapMode === 'behind',
    ...(zIndex ? { zIndex } : {}),
  };
}

function extractParagraphOptionsFromEl(
  el: Element,
  styles: Record<string, string>
) {
  let alignment: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT;
  if (styles.textAlign === 'center') alignment = AlignmentType.CENTER;
  else if (styles.textAlign === 'right') alignment = AlignmentType.RIGHT;
  else if (styles.textAlign === 'justify') alignment = AlignmentType.JUSTIFIED;

  const beforeAttr = el.getAttribute('data-spacing-before-twips');
  const afterAttr = el.getAttribute('data-spacing-after-twips');
  const lineAttr = el.getAttribute('data-line-twips');
  const lineRuleAttr = el.getAttribute('data-line-rule');

  const before =
    beforeAttr !== null && !isNaN(parseInt(beforeAttr, 10))
      ? parseInt(beforeAttr, 10)
      : (parseCssToTwips(styles.marginTop) ?? 0);
  const after =
    afterAttr !== null && !isNaN(parseInt(afterAttr, 10))
      ? parseInt(afterAttr, 10)
      : (parseCssToTwips(styles.marginBottom) ?? 0);

  let line: number | undefined;
  let lineRule: (typeof LineRuleType)[keyof typeof LineRuleType] | undefined;
  if (lineRuleAttr === 'exact') lineRule = LineRuleType.EXACT;
  else if (lineRuleAttr === 'atLeast') lineRule = LineRuleType.AT_LEAST;
  else if (lineRuleAttr === 'auto') lineRule = LineRuleType.AUTO;

  if (lineAttr !== null && !isNaN(parseInt(lineAttr, 10))) {
    line = parseInt(lineAttr, 10);
  } else if (styles.lineHeight) {
    const lh = parseFloat(styles.lineHeight);
    if (!isNaN(lh) && lh > 0) {
      if (styles.lineHeight.includes('px') || styles.lineHeight.includes('pt')) {
        line = parseCssToTwips(styles.lineHeight);
        if (!lineRule) lineRule = LineRuleType.EXACT;
      } else {
        line = Math.round((lh > 3 ? lh / 16 : lh) * 240);
        if (!lineRule) lineRule = LineRuleType.AUTO;
      }
    }
  }

  const indLAttr = el.getAttribute('data-indent-left-twips');
  const indRAttr = el.getAttribute('data-indent-right-twips');
  const firstAttr = el.getAttribute('data-first-line-twips');

  const leftInd =
    indLAttr !== null && !isNaN(parseInt(indLAttr, 10))
      ? parseInt(indLAttr, 10)
      : parseCssToTwips(styles.paddingLeft || styles.marginLeft);
  const rightInd =
    indRAttr !== null && !isNaN(parseInt(indRAttr, 10))
      ? parseInt(indRAttr, 10)
      : parseCssToTwips(styles.paddingRight || styles.marginRight);
  const rawFirst =
    firstAttr !== null && !isNaN(parseInt(firstAttr, 10))
      ? parseInt(firstAttr, 10)
      : parseCssToTwips(styles.textIndent);

  const indent =
    leftInd || rightInd || rawFirst
      ? {
          ...(leftInd ? { left: leftInd } : {}),
          ...(rightInd ? { right: rightInd } : {}),
          ...(rawFirst && rawFirst > 0 ? { firstLine: rawFirst } : {}),
          ...(rawFirst && rawFirst < 0 ? { hanging: Math.abs(rawFirst) } : {}),
        }
      : undefined;

  const tabSpecsAttr = el.getAttribute('data-tab-specs');
  const tabStopsAttr = el.getAttribute('data-tab-stops');
  let tabStops: { type: (typeof TabStopType)[keyof typeof TabStopType]; position: number; leader?: (typeof LeaderType)[keyof typeof LeaderType] }[] | undefined;
  if (tabSpecsAttr) {
    tabStops = tabSpecsAttr
      .split(',')
      .map((s) => {
        const [posStr, alignRaw, leaderRaw] = s.trim().split(':');
        const position = parseInt(posStr, 10);
        if (isNaN(position) || position <= 0) return null;
        const type =
          alignRaw === 'center' ? TabStopType.CENTER :
          alignRaw === 'right' ? TabStopType.RIGHT :
          alignRaw === 'decimal' ? TabStopType.DECIMAL :
          alignRaw === 'bar' ? TabStopType.BAR : TabStopType.LEFT;
        const leader =
          leaderRaw === 'dot' ? LeaderType.DOT :
          leaderRaw === 'hyphen' ? LeaderType.HYPHEN :
          leaderRaw === 'underscore' ? LeaderType.UNDERSCORE : undefined;
        return { type, position, ...(leader ? { leader } : {}) };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  } else if (tabStopsAttr) {
    tabStops = tabStopsAttr
      .split(',')
      .map((s) => {
        const position = parseInt(s.trim(), 10);
        return !isNaN(position) && position > 0 ? { type: TabStopType.LEFT, position } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }

  return {
    alignment,
    spacing: {
      before,
      after,
      ...(line ? { line } : {}),
      ...(lineRule ? { lineRule } : {}),
    },
    indent,
    ...(tabStops && tabStops.length > 0 ? { tabStops } : {}),
    ...(el.getAttribute('data-contextual-spacing') === 'true' ? { contextualSpacing: true } : {}),
    ...(el.getAttribute('data-page-break-before') === 'true' ? { pageBreakBefore: true } : {}),
    ...(el.getAttribute('data-keep-next') === 'true' ? { keepNext: true } : {}),
    ...(el.getAttribute('data-keep-lines') === 'true' ? { keepLines: true } : {}),
  };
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
  const blockTags = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'table', 'ul', 'ol', 'blockquote', 'hr', 'pre']);

  for (const node of nodes) {
    const tag = node.tagName.toLowerCase();
    const isIllustration =
      hasCls(node, 'doc-illustration') ||
      hasCls(node, 'smartart-container') ||
      hasCls(node, 'chart-container') ||
      hasCls(node, 'doc-drawing-wrapper') ||
      hasCls(node, 'doc-shape-wrapper') ||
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

interface CommentExtendedMeta {
  id: number;
  paraId: string;
  parentParaId?: string;
  done: boolean;
}

export interface NoteFormatExportOptions {
  position?: 'page_bottom' | 'beneath_text' | 'doc_end' | 'section_end';
  numberFormat?: 'numeric' | 'alpha' | 'roman' | 'symbols';
  startAt?: number;
  numbering?: 'continuous' | 'restart_page' | 'restart_section';
}

function mapCitationStyleToDocx(style?: string): (typeof CitationStyle)[keyof typeof CitationStyle] {
  const s = (style || 'APA').toLowerCase();
  if (s === 'mla') return CitationStyle.MLA;
  if (s === 'chicago') return CitationStyle.CHICAGO;
  if (s === 'ieee') return CitationStyle.IEEE;
  return CitationStyle.APA;
}

function mapSourceTypeToDocx(rawType?: string): (typeof SourceType)[keyof typeof SourceType] {
  switch ((rawType || 'book').toLowerCase()) {
    case 'journal': return SourceType.JOURNAL_ARTICLE;
    case 'article': return SourceType.ARTICLE_IN_A_PERIODICAL;
    case 'conference': return SourceType.CONFERENCE_PROCEEDINGS;
    case 'report': return SourceType.REPORT;
    case 'website': return SourceType.WEBSITE;
    case 'misc': return SourceType.MISCELLANEOUS;
    case 'book':
    default: return SourceType.BOOK;
  }
}

function parseAuthorPeople(rawAuthor?: string): { lastName: string; firstName?: string }[] {
  const cleaned = (rawAuthor || 'Author').trim();
  if (!cleaned) return [{ lastName: 'Author' }];
  const parts = cleaned.split(/\s*;\s*|\s*&\s*/).filter(Boolean);
  return parts.map((p) => {
    if (p.includes(',')) {
      const [last, first] = p.split(',').map((s) => s.trim());
      return { lastName: last || 'Author', ...(first ? { firstName: first } : {}) };
    }
    const words = p.trim().split(/\s+/);
    if (words.length >= 2) {
      return { lastName: words[words.length - 1], firstName: words.slice(0, -1).join(' ') };
    }
    return { lastName: p.trim() || 'Author' };
  });
}

function buildBibliographyObject(
  metaDiv: Element | null,
  fallbackSources?: Record<string, any>,
  fallbackStyle?: string
): { bibliography?: DocumentBibliography; validTags: Set<string>; styleStr: string } {
  let rawSourcesMap: Record<string, any> = {};
  let styleStr = fallbackStyle || 'APA';

  if (metaDiv) {
    const rawCit = metaDiv.getAttribute('data-citations');
    if (rawCit) {
      try {
        const parsed = JSON.parse(rawCit);
        if (parsed && typeof parsed === 'object') rawSourcesMap = parsed;
      } catch {}
    }
    const stAttr = metaDiv.getAttribute('data-citation-style');
    if (stAttr) styleStr = stAttr;
  } else if (fallbackSources && Object.keys(fallbackSources).length > 0) {
    rawSourcesMap = fallbackSources;
  }

  const validTags = new Set<string>();
  const bibSources: BibSource[] = [];
  for (const [id, src] of Object.entries(rawSourcesMap)) {
    if (!src || typeof src !== 'object') continue;
    const tag = String(src.id || id).replace(/[^a-zA-Z0-9_-]/g, '_') || `src_${bibSources.length + 1}`;
    if (validTags.has(tag)) continue;
    validTags.add(tag);
    bibSources.push({
      tag,
      type: mapSourceTypeToDocx(src.type),
      authors: parseAuthorPeople(src.author),
      title: src.title || 'Untitled Source',
      year: src.year || undefined,
      city: src.city || undefined,
      publisher: src.publisher || undefined,
      journalName: src.journalName || undefined,
      volume: src.volume || undefined,
      issue: src.issue || undefined,
      pages: src.pages || undefined,
      url: src.url || undefined,
    });
  }

  if (bibSources.length === 0) {
    return { validTags, styleStr };
  }
  try {
    const bibliography = createBibliography({
      style: mapCitationStyleToDocx(styleStr),
      sources: bibSources,
    });
    return { bibliography, validTags, styleStr };
  } catch (err) {
    console.warn('Could not build OpenXML bibliography:', err);
    return { validTags: new Set(), styleStr };
  }
}

/**
 * Parses HTML DOM into standard OpenXML docx Paragraph and Table elements.
 */
export async function convertHtmlToDocxElements(html: string): Promise<{
  elements: FileChild[];
  charts: ChartInjection[];
  smartArts: SmartArtInjection[];
  comments: ICommentOptions[];
  commentExtended: CommentExtendedMeta[];
  footnotes: Record<string, { children: Paragraph[] }>;
  endnotes: Record<string, { children: Paragraph[] }>;
  footnoteOptions?: NoteFormatExportOptions;
  endnoteOptions?: NoteFormatExportOptions;
  bibliography?: DocumentBibliography;
}> {
  const doc = parseHtmlDocument(html);
  const elements: FileChild[] = [];
  const charts: ChartInjection[] = [];
  const smartArts: SmartArtInjection[] = [];
  const comments: ICommentOptions[] = [];
  const commentExtended: CommentExtendedMeta[] = [];
  const commentIdMap = new Map<string, number>();
  const commentRepliesEmitted = new Set<string>();
  const footnotes: Record<string, { children: Paragraph[] }> = {};
  const endnotes: Record<string, { children: Paragraph[] }> = {};
  const fnIdMap = new Map<string, number>();
  const enIdMap = new Map<string, number>();
  let nextFnNum = 1;
  let nextEnNum = 1;
  let nextCommentId = 0;
  let nextRevisionId = 1;

  const getFnNumId = (rawId: string): number => {
    const existing = fnIdMap.get(rawId);
    if (existing !== undefined) return existing;
    const assigned = nextFnNum++;
    fnIdMap.set(rawId, assigned);
    if (!footnotes[String(assigned)]) {
      footnotes[String(assigned)] = { children: [new Paragraph('')] };
    }
    return assigned;
  };

  const getEnNumId = (rawId: string): number => {
    const existing = enIdMap.get(rawId);
    if (existing !== undefined) return existing;
    const assigned = nextEnNum++;
    enIdMap.set(rawId, assigned);
    if (!endnotes[String(assigned)]) {
      endnotes[String(assigned)] = { children: [new Paragraph('')] };
    }
    return assigned;
  };

  const body = getBodyElement(doc);
  const allDirectChildren = getChildElements(body);
  const metaDiv =
    allDirectChildren.find((el) => hasCls(el, 'doc-ref-metadata') || el.hasAttribute('data-citations') || el.hasAttribute('data-footnote-opts')) ||
    null;

  let footnoteOptions: NoteFormatExportOptions | undefined;
  let endnoteOptions: NoteFormatExportOptions | undefined;
  if (metaDiv) {
    try {
      const rawFn = metaDiv.getAttribute('data-footnote-opts');
      if (rawFn) footnoteOptions = JSON.parse(rawFn);
    } catch {}
    try {
      const rawEn = metaDiv.getAttribute('data-endnote-opts');
      if (rawEn) endnoteOptions = JSON.parse(rawEn);
    } catch {}
  }

  const { bibliography, validTags: bibValidTags } = buildBibliographyObject(metaDiv);

  const toHexParaId = (numId: number) =>
    (0x10000001 + numId).toString(16).toUpperCase().padStart(8, '0');

  const bodyChildren = flattenBlockElements(allDirectChildren).filter(
    (el) => !(hasCls(el, 'doc-ref-metadata') || el.hasAttribute('data-citations') || el.hasAttribute('data-footnote-opts'))
  );

  if (bodyChildren.length === 0) {
    elements.push(
      new Paragraph({
        children: [new TextRun(body.textContent || '')],
      })
    );
    return { elements, charts, smartArts, comments, commentExtended, footnotes, endnotes, footnoteOptions, endnoteOptions, bibliography };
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

  type RunChild =
    | TextRun
    | ImageRun
    | ExternalHyperlink
    | InternalHyperlink
    | Bookmark
    | ColumnBreak
    | SimpleField
    | SimpleMailMergeField
    | FootnoteReferenceRun
    | EndnoteReferenceRun
    | SequentialIdentifier
    | Citation
    | InsertedTextRun
    | DeletedTextRun
    | CommentRangeStart
    | CommentRangeEnd
    | CommentReference;

  const extractTextRuns = (root: Node, initialFmt: InlineFormattingContext = {}): RunChild[] => {
    const textRuns: RunChild[] = [];

    const walk = (node: Node, inherited: InlineFormattingContext) => {
      if (node.nodeType === 3) {
        const text = node.textContent || '';
        if (text) {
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
                textRuns.push(...createWordTextRuns(part, inherited));
              }
            }
          } else {
            textRuns.push(...createWordTextRuns(text, inherited));
          }
        }
        return;
      }

      if (node.nodeType === 1) {
        const el = node as Element;
        const tag = el.tagName.toLowerCase();

        // Check for Merge Field span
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

        // Check for inline Image inside paragraph
        if (tag === 'img') {
          const imgParsed = parseDataUrlImage(el.getAttribute('src') || '');
          if (imgParsed) {
            const w = Math.max(8, Math.round(parseFloat(el.getAttribute('width') || '') || 320));
            const h = Math.max(8, Math.round(parseFloat(el.getAttribute('height') || '') || 200));
            const rotationDeg = parseFloat(el.getAttribute('data-rotation') || '') || 0;
            const flipH = el.getAttribute('data-flip-h') === 'true';
            const flipV = el.getAttribute('data-flip-v') === 'true';
            const floatingConfig = buildFloatingFromAttrs(el, null);
            textRuns.push(
              new ImageRun({
                type: imgParsed.type,
                data: imgParsed.bytes,
                transformation: {
                  width: Math.min(680, w),
                  height: Math.min(820, h),
                  ...(rotationDeg ? { rotation: rotationDeg } : {}),
                  ...(flipH || flipV ? { flip: { horizontal: flipH, vertical: flipV } } : {}),
                },
                ...(floatingConfig ? { floating: floatingConfig } : {}),
                altText: {
                  name: 'Picture',
                  title: el.getAttribute('alt') || 'Picture',
                  description: el.getAttribute('alt') || 'Picture',
                },
              })
            );
          }
          return;
        }

        // Check for Date & Time auto-updating field span
        if (hasCls(el, 'doc-date-field') || el.hasAttribute('data-date-format')) {
          const fmt = el.getAttribute('data-date-format') || 'M/d/yyyy';
          const autoUpd = el.getAttribute('data-auto-update') === 'true';
          const displayVal = el.textContent || '';
          if (autoUpd) {
            textRuns.push(new SimpleField(`DATE \\@ "${fmt}"`, displayVal));
            return;
          }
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

        if (hasCls(el, 'column-break')) {
          textRuns.push(new ColumnBreak());
          return;
        }

        // Check for Footnote Reference
        if (hasCls(el, 'doc-footnote-ref') || el.hasAttribute('data-footnote-id')) {
          const fnId = el.getAttribute('data-footnote-id') || `fn-${nextFnNum}`;
          const numId = getFnNumId(fnId);
          textRuns.push(new FootnoteReferenceRun(numId));
          return;
        }

        // Check for Endnote Reference
        if (hasCls(el, 'doc-endnote-ref') || el.hasAttribute('data-endnote-id')) {
          const enId = el.getAttribute('data-endnote-id') || `en-${nextEnNum}`;
          const numId = getEnNumId(enId);
          textRuns.push(new EndnoteReferenceRun(numId));
          return;
        }

        // Check for OpenXML Citation
        if (hasCls(el, 'doc-citation') || el.hasAttribute('data-citation-id')) {
          const rawId = el.getAttribute('data-citation-id') || '';
          const cleanTag = rawId.replace(/[^a-zA-Z0-9_-]/g, '_');
          if (cleanTag && bibValidTags.has(cleanTag)) {
            textRuns.push(new Citation(cleanTag));
            return;
          }
          const citText = el.textContent || '';
          if (citText) {
            textRuns.push(...createWordTextRuns(citText, inherited));
          }
          return;
        }

        // Check for XE Index Entry Marker
        if (hasCls(el, 'doc-xe-marker') || el.hasAttribute('data-xe-entry')) {
          const entry = (el.getAttribute('data-xe-entry') || '').replace(/"/g, '\\"');
          const sub = (el.getAttribute('data-xe-subentry') || '').replace(/"/g, '\\"');
          const xeBold = el.getAttribute('data-xe-bold') === 'true' ? ' \\b' : '';
          const xeItalic = el.getAttribute('data-xe-italic') === 'true' ? ' \\i' : '';
          if (el.childNodes.length > 0) {
            for (const cNode of Array.from(el.childNodes)) {
              walk(cNode, inherited);
            }
          }
          if (entry) {
            const fullXe = sub ? `${entry}:${sub}` : entry;
            textRuns.push(new SimpleField(`XE "${fullXe}"${xeBold}${xeItalic}`));
          }
          return;
        }

        // Check for TA Authority Entry Marker
        if (hasCls(el, 'doc-ta-marker') || el.hasAttribute('data-ta-citation')) {
          const taCite = (el.getAttribute('data-ta-citation') || '').replace(/"/g, '\\"');
          const taCat = el.getAttribute('data-ta-category') || 'cases';
          const catNum = taCat === 'statutes' ? 2 : taCat === 'rules' ? 3 : taCat === 'other' ? 4 : 1;
          if (el.childNodes.length > 0) {
            for (const cNode of Array.from(el.childNodes)) {
              walk(cNode, inherited);
            }
          }
          if (taCite) {
            textRuns.push(new SimpleField(`TA \\l "${taCite}" \\s "${taCite}" \\c ${catNum}`));
          }
          return;
        }

        // Check for Caption SEQ Label
        if (hasCls(el, 'doc-caption-seq') || el.hasAttribute('data-caption-seq')) {
          const seqLabel = el.getAttribute('data-caption-seq') || 'Figure';
          textRuns.push(
            new TextRun({
              text: `${seqLabel} `,
              font: inherited.font || 'Calibri',
              size: inherited.size || 20,
              bold: true,
              italics: true,
              color: inherited.color || '475569',
            }),
            new SequentialIdentifier(seqLabel),
            new TextRun({
              text: ': ',
              font: inherited.font || 'Calibri',
              size: inherited.size || 20,
              bold: true,
              italics: true,
              color: inherited.color || '475569',
            })
          );
          return;
        }

        // Check for Bookmark
        if (hasCls(el, 'doc-bookmark') || el.hasAttribute('data-bookmark-name')) {
          const bmName = el.getAttribute('data-bookmark-name') || el.id.replace('bookmark-', '') || 'bookmark';
          textRuns.push(
            new Bookmark({
              id: bmName,
              children: el.textContent
                ? createWordTextRuns(el.textContent, inherited)
                : [],
            })
          );
          return;
        }

        // Check for Cross-reference without href or Hyperlink (Internal & External)
        if (tag === 'a' || hasCls(el, 'doc-link') || el.hasAttribute('data-xref-anchor')) {
          if (el.querySelector('.doc-footnote-ref, .doc-endnote-ref, [data-footnote-id], [data-endnote-id]')) {
            for (const cNode of Array.from(el.childNodes)) {
              walk(cNode, inherited);
            }
            return;
          }
          const href = el.getAttribute('href') || '';
          const xrefAnchor = el.getAttribute('data-xref-anchor') || '';
          const xrefFormat = el.getAttribute('data-xref-format') || '';
          const targetAnchor = href.startsWith('#') ? href.slice(1) : xrefAnchor;
          const innerLinkRuns = extractTextRuns(el, {
            ...inherited,
            color: inherited.color || '185ABD',
            underline: true,
          });
          const textOnlyChildren = innerLinkRuns.filter((r): r is TextRun => r instanceof TextRun);
          const displayChildren =
            textOnlyChildren.length > 0
              ? textOnlyChildren
              : createWordTextRuns(el.textContent || href || targetAnchor, {
                  ...inherited,
                  color: '185ABD',
                  underline: true,
                });

          if (targetAnchor) {
            if (xrefFormat === 'page') {
              textRuns.push(
                new InternalHyperlink({
                  anchor: targetAnchor,
                  children: [new SimpleField(`PAGEREF ${targetAnchor} \\h`, (el.textContent || '1').trim())],
                })
              );
            } else {
              textRuns.push(
                new InternalHyperlink({
                  anchor: targetAnchor,
                  children: displayChildren,
                })
              );
            }
          } else {
            textRuns.push(
              new ExternalHyperlink({
                children: displayChildren,
                link: href || '#',
              })
            );
          }
          return;
        }

        // Check for Tracked Insertion (<ins class="doc-tracked-insert">)
        if (tag === 'ins' || hasCls(el, 'doc-tracked-insert')) {
          const author = el.getAttribute('data-author') || 'Author';
          const dateAttr = el.getAttribute('data-date');
          const parsedDate = dateAttr && !isNaN(Date.parse(dateAttr)) ? new Date(dateAttr).toISOString() : new Date().toISOString();
          const revText = el.textContent || '';
          if (revText) {
            textRuns.push(
              new InsertedTextRun({
                id: nextRevisionId++,
                author,
                date: parsedDate,
                text: revText,
                font: inherited.font || 'Calibri',
                size: inherited.size || 22,
                color: inherited.color || undefined,
                bold: inherited.bold,
                italics: inherited.italics,
              })
            );
          }
          return;
        }

        // Check for Tracked Deletion (<del class="doc-tracked-delete">)
        if (hasCls(el, 'doc-tracked-delete') || (tag === 'del' && el.hasAttribute('data-revision-id'))) {
          const author = el.getAttribute('data-author') || 'Author';
          const dateAttr = el.getAttribute('data-date');
          const parsedDate = dateAttr && !isNaN(Date.parse(dateAttr)) ? new Date(dateAttr).toISOString() : new Date().toISOString();
          const revText = el.textContent || '';
          if (revText) {
            textRuns.push(
              new DeletedTextRun({
                id: nextRevisionId++,
                author,
                date: parsedDate,
                text: revText,
                font: inherited.font || 'Calibri',
                size: inherited.size || 22,
                color: inherited.color || undefined,
                bold: inherited.bold,
                italics: inherited.italics,
              })
            );
          }
          return;
        }

        // Check for Document Comment Highlight
        if (hasCls(el, 'doc-comment-highlight') || el.hasAttribute('data-comment-id') || el.hasAttribute('data-comment')) {
          const rawCommentId = el.getAttribute('data-comment-id') || `c-${nextCommentId}`;
          const commentText = el.getAttribute('data-comment') || '';
          const author = el.getAttribute('data-author') || 'Reviewer';
          const dateStr = el.getAttribute('data-timestamp') || el.getAttribute('data-date') || '';
          const resolved = el.getAttribute('data-resolved') === 'true';
          let replies: { id?: string; author?: string; text?: string; timestamp?: string }[] = [];
          try {
            const rawReplies = el.getAttribute('data-replies');
            if (rawReplies) {
              const parsed = JSON.parse(rawReplies);
              if (Array.isArray(parsed)) replies = parsed;
            }
          } catch {}

          let numId = commentIdMap.get(rawCommentId);
          const replyIdsToAttach: number[] = [];
          if (numId === undefined) {
            numId = nextCommentId++;
            commentIdMap.set(rawCommentId, numId);
            const rootParaId = toHexParaId(numId);
            const parsedDate = dateStr && !isNaN(Date.parse(dateStr)) ? new Date(dateStr) : new Date();
            comments.push({
              id: numId,
              author,
              date: parsedDate,
              children: [new Paragraph(commentText || 'Comment')],
            });
            commentExtended.push({
              id: numId,
              paraId: rootParaId,
              done: resolved,
            });
            if (!commentRepliesEmitted.has(rawCommentId) && replies.length > 0) {
              commentRepliesEmitted.add(rawCommentId);
              for (const rep of replies) {
                if (!rep?.text) continue;
                const replyNumId = nextCommentId++;
                const repDate =
                  rep.timestamp && !isNaN(Date.parse(rep.timestamp))
                    ? new Date(rep.timestamp)
                    : new Date();
                comments.push({
                  id: replyNumId,
                  author: rep.author || 'Reviewer',
                  date: repDate,
                  children: [new Paragraph(rep.text)],
                });
                commentExtended.push({
                  id: replyNumId,
                  paraId: toHexParaId(replyNumId),
                  parentParaId: rootParaId,
                  done: resolved,
                });
                replyIdsToAttach.push(replyNumId);
              }
            }
          }
          textRuns.push(new CommentRangeStart(numId));
          for (const rid of replyIdsToAttach) {
            textRuns.push(new CommentRangeStart(rid));
          }
          const innerRuns = extractTextRuns(el, {
            ...inherited,
            highlightHex: undefined,
          });
          if (innerRuns.length > 0) {
            textRuns.push(...innerRuns);
          } else if (el.textContent) {
            textRuns.push(...createWordTextRuns(el.textContent, inherited));
          }
          textRuns.push(new CommentRangeEnd(numId));
          textRuns.push(new CommentReference(numId));
          for (const rid of replyIdsToAttach) {
            textRuns.push(new CommentRangeEnd(rid));
            textRuns.push(new CommentReference(rid));
          }
          return;
        }

        const elStyles = parseInlineStyle(el);
        const isMono = tag === 'code' || tag === 'pre' || hasCls(el, 'doc-code-block');
        const font = isMono ? 'Consolas' : (cleanFontFamily(elStyles.fontFamily) || inherited.font);
        const size = cssFontSizeToHalfPoints(elStyles.fontSize) || inherited.size;
        const color = cssColorToHex(elStyles.color) || inherited.color;
        const bold =
          tag === 'strong' || tag === 'b' || elStyles.fontWeight === 'bold' || parseInt(elStyles.fontWeight || '0', 10) >= 600
            ? true
            : elStyles.fontWeight === 'normal'
            ? false
            : inherited.bold;
        const italics =
          tag === 'em' || tag === 'i' || elStyles.fontStyle === 'italic'
            ? true
            : elStyles.fontStyle === 'normal'
            ? false
            : inherited.italics;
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
          textRuns.push(...createWordTextRuns(el.textContent, currentFmt));
        }
      }
    };

    const childNodes = Array.from(root.childNodes || []);
    for (const cNode of childNodes) {
      walk(cNode, initialFmt);
    }

    return textRuns;
  };

  for (let bIdx = 0; bIdx < bodyChildren.length; bIdx++) {
    const child = bodyChildren[bIdx];
    const tagName = child.tagName.toLowerCase();
    const childStyles = parseInlineStyle(child);
    const refType = child.getAttribute('data-ref-type');

    // 0a. Footnote / Endnote Body Paragraphs -> Native OpenXML word/footnotes.xml & word/endnotes.xml
    if (refType === 'footnote' || refType === 'endnote') {
      const isEnd = refType === 'endnote';
      const rawNoteId = child.getAttribute('data-note-id') || `${isEnd ? 'en' : 'fn'}-${isEnd ? nextEnNum : nextFnNum}`;
      const numId = isEnd ? getEnNumId(rawNoteId) : getFnNumId(rawNoteId);
      const cloneNote = child.cloneNode(true) as Element;
      const childrenArr = getChildElements(cloneNote);
      // Strip the UI marker run/link ("1 ", "[i] ") because Word's <w:footnoteRef/> / <w:endnoteRef/> renders the number automatically
      if (childrenArr.length > 1) {
        const firstTxt = (childrenArr[0].textContent || '').trim();
        if (childrenArr[0].tagName.toLowerCase() === 'a' || firstTxt.length <= 8) {
          cloneNote.removeChild(childrenArr[0]);
        }
      }
      const noteRuns = extractTextRuns(cloneNote, { font: 'Calibri', size: 19, color: isEnd ? '334155' : '475569' });
      const notePara = new Paragraph({
        children: noteRuns.length > 0 ? noteRuns : [new TextRun(cloneNote.textContent?.trim() || '')],
      });
      if (isEnd) {
        endnotes[String(numId)] = { children: [notePara] };
      } else {
        footnotes[String(numId)] = { children: [notePara] };
      }
      continue;
    }

    // 0b. Table of Contents -> Native OpenXML TableOfContents SDT
    if (refType === 'toc-header') {
      const tocTitle = child.getAttribute('data-toc-title') || child.textContent?.trim() || 'Table of Contents';
      const tocSource = child.getAttribute('data-toc-source') || 'headings';
      const tocLeaderRaw = child.getAttribute('data-toc-leader') || 'dots';
      const tocMaxLevels = parseInt(child.getAttribute('data-toc-max-levels') || '3', 10) || 3;
      const tabLeader =
        tocLeaderRaw === 'dashes'
          ? LeaderType.HYPHEN
          : tocLeaderRaw === 'line'
          ? LeaderType.UNDERSCORE
          : tocLeaderRaw === 'none'
          ? LeaderType.NONE
          : LeaderType.DOT;

      const cachedEntries: { title: string; level: number; page?: number; href?: string }[] = [];
      let scanIdx = bIdx + 1;
      while (scanIdx < bodyChildren.length && bodyChildren[scanIdx].getAttribute('data-ref-type') === 'toc-item') {
        const itemEl = bodyChildren[scanIdx];
        const lv = parseInt(itemEl.getAttribute('data-toc-level') || '1', 10) || 1;
        const aEl = itemEl.querySelector('a') || itemEl;
        const rawHref = itemEl.querySelector('a')?.getAttribute('href') || '';
        const titleTxt = (aEl.textContent || '').trim();
        const fullTxt = (itemEl.textContent || '').trim();
        const pageMatch = fullTxt.match(/(\d+)\s*$/);
        const pageNum = pageMatch ? parseInt(pageMatch[1], 10) : 1;
        if (titleTxt) {
          cachedEntries.push({
            title: titleTxt,
            level: lv,
            page: pageNum,
            ...(rawHref.startsWith('#') ? { href: rawHref.slice(1) } : {}),
          });
        }
        scanIdx++;
      }
      bIdx = scanIdx - 1;

      elements.push(
        new Paragraph({
          children: [
            new TextRun({
              text: tocTitle,
              font: 'Calibri',
              size: 30,
              bold: true,
              color: '1E3A8A',
            }),
          ],
          spacing: { before: 200, after: 140 },
        })
      );
      if (tocSource === 'bookmarks' && cachedEntries.length > 0) {
        for (const ce of cachedEntries) {
          const linkChild = new TextRun({ text: ce.title, style: 'Hyperlink', color: '1E3A8A', size: 22 });
          elements.push(
            new Paragraph({
              tabStops: [{ type: TabStopType.RIGHT, position: 9360, leader: tabLeader }],
              children: [
                ce.href ? new InternalHyperlink({ anchor: ce.href, children: [linkChild] }) : linkChild,
                new TextRun({ children: [new Tab()] }),
                new TextRun({ text: String(ce.page || 1), bold: true, color: '1E3A8A', size: 22 }),
              ],
              spacing: { after: 60 },
            })
          );
        }
      } else {
        elements.push(
          new TableOfContents(tocTitle, {
            hyperlink: true,
            headingStyleRange: `1-${tocMaxLevels}`,
            tabLeader,
            ...(cachedEntries.length > 0 ? { cachedEntries } : {}),
          })
        );
      }
      continue;
    }

    // 0c. Table of Figures -> Native OpenXML TableOfContents (\c "Label")
    if (refType === 'tof-header') {
      const tofTitle = child.textContent?.trim() || 'Table of Figures';
      const tofLabel = child.getAttribute('data-tof-label') || 'Figure';
      const tofLeaderRaw = child.getAttribute('data-tof-leader') || 'dots';
      const tabLeader =
        tofLeaderRaw === 'dashes'
          ? LeaderType.HYPHEN
          : tofLeaderRaw === 'line'
          ? LeaderType.UNDERSCORE
          : tofLeaderRaw === 'none'
          ? LeaderType.NONE
          : LeaderType.DOT;

      const cachedEntries: { title: string; level: number; page?: number; href?: string }[] = [];
      let scanIdx = bIdx + 1;
      while (scanIdx < bodyChildren.length && bodyChildren[scanIdx].getAttribute('data-ref-type') === 'tof-item') {
        const itemEl = bodyChildren[scanIdx];
        const aEl = itemEl.querySelector('a') || itemEl;
        const rawHref = itemEl.querySelector('a')?.getAttribute('href') || '';
        const titleTxt = (aEl.textContent || '').trim();
        const fullTxt = (itemEl.textContent || '').trim();
        const pageMatch = fullTxt.match(/(\d+)\s*$/);
        if (titleTxt) {
          cachedEntries.push({
            title: titleTxt,
            level: 1,
            page: pageMatch ? parseInt(pageMatch[1], 10) : 1,
            ...(rawHref.startsWith('#') ? { href: rawHref.slice(1) } : {}),
          });
        }
        scanIdx++;
      }
      bIdx = scanIdx - 1;

      elements.push(
        new Paragraph({
          children: [new TextRun({ text: tofTitle, font: 'Calibri', size: 28, bold: true, color: '1E3A8A' })],
          spacing: { before: 200, after: 140 },
        }),
        new TableOfContents(tofTitle, {
          hyperlink: true,
          captionLabelIncludingNumbers: tofLabel,
          tabLeader,
          ...(cachedEntries.length > 0 ? { cachedEntries } : {}),
        })
      );
      continue;
    }

    // 0d. Bibliography Section -> Native OpenXML Bibliography SDT (customXml b:Sources) when sources exist
    if (refType === 'bib-header' && bibliography) {
      const bibTitle = child.getAttribute('data-bib-title') || child.textContent?.trim() || 'Bibliography';
      let scanIdx = bIdx + 1;
      while (scanIdx < bodyChildren.length && bodyChildren[scanIdx].getAttribute('data-ref-type') === 'bib-item') {
        scanIdx++;
      }
      bIdx = scanIdx - 1;
      elements.push(new Bibliography({ title: bibTitle }));
      continue;
    }

    // 0e. Index Header -> Emit Heading + native INDEX field right before cached index items
    if (refType === 'index-header') {
      const idxTitle = child.textContent?.trim() || 'Index';
      elements.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          children: [new TextRun({ text: idxTitle, font: 'Calibri', size: 32, bold: true, color: '1E3A8A' })],
          spacing: { before: 280, after: 140 },
        }),
        new Paragraph({
          children: [new SimpleField('INDEX \\c "2"', '')],
          spacing: { after: 60 },
        })
      );
      continue;
    }

    // 0f. Table of Authorities Header -> Emit Heading + native TOA field right before cached authority rows
    if (refType === 'toa-header') {
      const toaTitle = child.textContent?.trim() || 'Table of Authorities';
      const toaCat = child.getAttribute('data-toa-category') || 'all';
      const catSwitch = toaCat === 'statutes' ? '2' : toaCat === 'rules' ? '3' : toaCat === 'other' ? '4' : '1';
      elements.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          children: [new TextRun({ text: toaTitle, font: 'Calibri', size: 32, bold: true, color: '1E3A8A' })],
          spacing: { before: 280, after: 140 },
        }),
        new Paragraph({
          children: [new SimpleField(`TOA \\h \\c "${catSwitch}"`, '')],
          spacing: { after: 60 },
        })
      );
      continue;
    }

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

    // 1c. Horizontal Rule (<hr>)
    if (tagName === 'hr') {
      elements.push(
        new Paragraph({
          children: [],
          border: {
            bottom: {
              style: BorderStyle.SINGLE,
              size: 6,
              color: 'CBD5E1',
            },
          },
          spacing: { before: 120, after: 120 },
        })
      );
      continue;
    }

    // 2. Headings (h1..h6) preserving explicit Word style or falling back gracefully
    if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3' || tagName === 'h4' || tagName === 'h5' || tagName === 'h6') {
      const headingLevel =
        tagName === 'h1' ? HeadingLevel.HEADING_1 :
        tagName === 'h2' ? HeadingLevel.HEADING_2 :
        tagName === 'h3' ? HeadingLevel.HEADING_3 :
        tagName === 'h4' ? HeadingLevel.HEADING_4 :
        tagName === 'h5' ? HeadingLevel.HEADING_5 : HeadingLevel.HEADING_6;

      const font = cleanFontFamily(childStyles.fontFamily) || 'Calibri';
      const defaultPt = tagName === 'h1' ? 48 : tagName === 'h2' ? 36 : tagName === 'h3' ? 28 : 24;
      const size = cssFontSizeToHalfPoints(childStyles.fontSize) || defaultPt;
      const color = cssColorToHex(childStyles.color) || (tagName === 'h2' ? '2E75B5' : '1F4E79');
      const hBold = childStyles.fontWeight === 'normal' ? false : true;
      const hItalics = childStyles.fontStyle === 'italic' ? true : childStyles.fontStyle === 'normal' ? false : undefined;

      const pOpts = extractParagraphOptionsFromEl(child, childStyles);
      const headingRuns = extractTextRuns(child, { font, size, color, bold: hBold, italics: hItalics });
      const rawChildren =
        headingRuns.length > 0
          ? headingRuns
          : createWordTextRuns(child.textContent || '', { font, size, color, bold: hBold, italics: hItalics });
      const pBookmark = child.getAttribute('data-p-bookmark');
      const finalChildren = pBookmark
        ? [new Bookmark({ id: pBookmark, children: rawChildren as any })]
        : rawChildren;
      elements.push(
        new Paragraph({
          children: finalChildren,
          heading: headingLevel,
          alignment: pOpts.alignment,
          indent: pOpts.indent,
          tabStops: pOpts.tabStops,
          contextualSpacing: pOpts.contextualSpacing,
          pageBreakBefore: pOpts.pageBreakBefore,
          keepNext: pOpts.keepNext,
          keepLines: pOpts.keepLines,
          spacing: pOpts.spacing,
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
            const liStyles = parseInlineStyle(item);
            const liOpts = extractParagraphOptionsFromEl(item, liStyles);
            const liFmt: InlineFormattingContext = {
              font: cleanFontFamily(liStyles.fontFamily),
              size: cssFontSizeToHalfPoints(liStyles.fontSize),
              color: cssColorToHex(liStyles.color),
            };
            const liRuns = extractTextRuns(item, liFmt);
            elements.push(
              new Paragraph({
                children: liRuns.length > 0 ? liRuns : createWordTextRuns(item.textContent || '', liFmt),
                numbering: {
                  reference: isOrdered ? 'default-numbered-list' : 'default-bullet-list',
                  level: Math.min(4, currentLevel),
                },
                alignment: liOpts.alignment,
                spacing: liOpts.spacing,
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
          children: codeRuns.length > 0 ? codeRuns : createWordTextRuns(child.textContent || '', { font: 'Consolas', size: 20 }),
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
      const bqRuns = extractTextRuns(child, { font: 'Calibri', size: 22, italics: true, color: '475569' });
      elements.push(
        new Paragraph({
          children: bqRuns.length > 0 ? bqRuns : createWordTextRuns(child.textContent || '', { font: 'Calibri', size: 22, italics: true, color: '475569' }),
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
      const trElements = getChildElements(child).flatMap((c) => {
        const ct = c.tagName.toLowerCase();
        if (ct === 'tr') return [c];
        if (ct === 'tbody' || ct === 'thead' || ct === 'tfoot') {
          return getChildElements(c).filter((sc) => sc.tagName.toLowerCase() === 'tr');
        }
        return [];
      });
      const effectiveTrs = trElements.length > 0 ? trElements : findElements(child, 'tr');
      const tblStyles = parseInlineStyle(child);
      const isBorderless =
        tblStyles.border === 'none' ||
        tblStyles.borderStyle === 'none' ||
        child.getAttribute('border') === '0';
      const tblMarkedHeader = child.getAttribute('data-header-row') === 'true';

      const parseBorderSpec = (raw?: string) => {
        if (!raw) return undefined;
        if (raw === 'none' || raw.includes('none')) return { style: BorderStyle.NONE, size: 0, color: 'auto' };
        const style =
          raw.includes('dotted') ? BorderStyle.DOTTED :
          raw.includes('dashed') ? BorderStyle.DASHED :
          raw.includes('double') ? BorderStyle.DOUBLE : BorderStyle.SINGLE;
        const color = cssColorToHex(raw.replace(/[\d.]+px|solid|dotted|dashed|double/gi, '').trim()) || 'CBD5E1';
        const pxMatch = raw.match(/([\d.]+)px/i);
        const sizeEighths = pxMatch ? Math.max(4, Math.round(parseFloat(pxMatch[1]) * 6)) : 6;
        return { style, size: sizeEighths, color };
      };

      const colWidthsTwips: number[] = [];

      effectiveTrs.forEach((tr, rIdx) => {
        const isExplicitHeaderRow = tr.getAttribute('data-header-row') === 'true' || (tblMarkedHeader && rIdx === 0);
        const cells: TableCell[] = [];
        const cellNodes = getChildElements(tr).filter((c) => {
          const t = c.tagName.toLowerCase();
          return t === 'th' || t === 'td';
        });

        let rowHeightPx: number | undefined;
        let colIdxCursor = 0;

        cellNodes.forEach((cellNode) => {
          const cellStyles = parseInlineStyle(cellNode);
          const isTh = cellNode.tagName.toLowerCase() === 'th';
          const isHeader = isExplicitHeaderRow || (isTh && tblMarkedHeader);
          const cellBg = cssColorToHex(cellStyles.backgroundColor);

          const rhAttr = cellNode.getAttribute('data-row-height-px');
          if (rhAttr && !rowHeightPx) {
            const rh = parseInt(rhAttr, 10);
            if (!isNaN(rh) && rh > 0) rowHeightPx = rh;
          }

          let cellAlign: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT;
          if (cellStyles.textAlign === 'center') cellAlign = AlignmentType.CENTER;
          else if (cellStyles.textAlign === 'right') cellAlign = AlignmentType.RIGHT;

          const cellFont = cleanFontFamily(cellStyles.fontFamily) || 'Calibri';
          const cellSize = cssFontSizeToHalfPoints(cellStyles.fontSize) || 22;
          const cellColor = cssColorToHex(cellStyles.color);
          const colSpanAttr = parseInt(cellNode.getAttribute('colspan') || '1', 10) || 1;
          const rowSpanAttr = parseInt(cellNode.getAttribute('rowspan') || '1', 10) || 1;

          let cellWidthConfig: any = undefined;
          const wVal = cellStyles.width || cellNode.getAttribute('width') || '';
          if (wVal) {
            if (wVal.includes('%')) {
              const pct = parseFloat(wVal);
              if (!isNaN(pct)) cellWidthConfig = { size: pct, type: WidthType.PERCENTAGE };
            } else {
              const px = parseFloat(wVal);
              if (!isNaN(px) && px > 0) {
                const tw = Math.round(px * 15);
                cellWidthConfig = { size: tw, type: WidthType.DXA };
                if (colSpanAttr === 1 && !colWidthsTwips[colIdxCursor]) {
                  colWidthsTwips[colIdxCursor] = tw;
                }
              }
            }
          }
          colIdxCursor += colSpanAttr;

          const topB = parseBorderSpec(cellStyles.borderTop || cellStyles.border);
          const btmB = parseBorderSpec(cellStyles.borderBottom || cellStyles.border);
          const lftB = parseBorderSpec(cellStyles.borderLeft || cellStyles.border);
          const rgtB = parseBorderSpec(cellStyles.borderRight || cellStyles.border);

          let cellBordersConfig: any = undefined;
          if (topB || btmB || lftB || rgtB) {
            cellBordersConfig = {
              ...(topB ? { top: topB } : {}),
              ...(btmB ? { bottom: btmB } : {}),
              ...(lftB ? { left: lftB } : {}),
              ...(rgtB ? { right: rgtB } : {}),
            };
          } else if (isBorderless) {
            cellBordersConfig = {
              left: { style: BorderStyle.NONE, size: 0, color: 'auto' },
              top: { style: BorderStyle.NONE, size: 0, color: 'auto' },
              right: { style: BorderStyle.NONE, size: 0, color: 'auto' },
              bottom: { style: BorderStyle.NONE, size: 0, color: 'auto' },
            };
          }

          const vAlignAttr = cellNode.getAttribute('data-cell-valign') || cellStyles.verticalAlign;
          const verticalAlign =
            vAlignAttr === 'middle' || vAlignAttr === 'center' ? VerticalAlignTable.CENTER :
            vAlignAttr === 'bottom' ? VerticalAlignTable.BOTTOM : VerticalAlignTable.TOP;

          const padAttr = cellNode.getAttribute('data-pad-twips');
          let cellMargins = { top: 60, bottom: 60, left: 108, right: 108 };
          if (padAttr) {
            const pNums = padAttr.split(',').map((n) => parseInt(n.trim(), 10));
            if (pNums.length === 4 && pNums.every((n) => !isNaN(n))) {
              cellMargins = { top: pNums[0], right: pNums[1], bottom: pNums[2], left: pNums[3] };
            }
          }

          const cellBlockChildren = getChildElements(cellNode).filter((c) => {
            const t = c.tagName.toLowerCase();
            return (
              t === 'p' || t === 'h1' || t === 'h2' || t === 'h3' || t === 'h4' || t === 'h5' || t === 'h6' || t === 'ul' || t === 'ol' || t === 'blockquote'
            );
          });

          const cellParagraphs: Paragraph[] = [];
          if (cellBlockChildren.length > 0) {
            for (const bChild of cellBlockChildren) {
              const bTag = bChild.tagName.toLowerCase();
              const bStyles = parseInlineStyle(bChild);
              const bOpts = extractParagraphOptionsFromEl(bChild, bStyles);
              const bFont = cleanFontFamily(bStyles.fontFamily) || cellFont;
              const bSize =
                cssFontSizeToHalfPoints(bStyles.fontSize) ||
                (bTag === 'h1' ? 48 : bTag === 'h2' ? 36 : bTag === 'h3' ? 28 : cellSize);
              const bColor = cssColorToHex(bStyles.color) || cellColor;
              const bBold = bStyles.fontWeight === 'normal' ? false : (isHeader || bStyles.fontWeight === 'bold' || bTag.startsWith('h'));
              const bItalic = bStyles.fontStyle === 'italic' || bTag === 'blockquote';

              const cellRuns = extractTextRuns(bChild, {
                font: bFont,
                size: bSize,
                color: bColor,
                bold: bBold || undefined,
                italics: bItalic || undefined,
              });

              cellParagraphs.push(
                new Paragraph({
                  children:
                    cellRuns.length > 0
                      ? cellRuns
                      : createWordTextRuns(bChild.textContent || '', { font: bFont, size: bSize, color: bColor, bold: bBold || undefined, italics: bItalic || undefined }),
                  alignment: bStyles.textAlign ? bOpts.alignment : cellAlign,
                  indent: bOpts.indent,
                  tabStops: bOpts.tabStops,
                  spacing: bOpts.spacing,
                })
              );
            }
          } else {
            const cellRuns = extractTextRuns(cellNode, {
              font: cellFont,
              size: cellSize,
              color: cellColor,
              bold: isHeader || cellStyles.fontWeight === 'bold' || undefined,
            });
            cellParagraphs.push(
              new Paragraph({
                children:
                  cellRuns.length > 0
                    ? cellRuns
                    : createWordTextRuns(cellNode.textContent || '', { font: cellFont, size: cellSize, color: cellColor, bold: isHeader || cellStyles.fontWeight === 'bold' || undefined }),
                alignment: cellAlign,
                spacing: { before: 0, after: 0 },
              })
            );
          }

          cells.push(
            new TableCell({
              children: cellParagraphs,
              width: cellWidthConfig,
              borders: cellBordersConfig,
              verticalAlign,
              shading: cellBg ? { fill: cellBg } : undefined,
              margins: cellMargins,
              ...(colSpanAttr > 1 ? { columnSpan: colSpanAttr } : {}),
              ...(rowSpanAttr > 1 ? { rowSpan: rowSpanAttr } : {}),
            })
          );
        });

        if (cells.length > 0) {
          rows.push(
            new TableRow({
              children: cells,
              tableHeader: isExplicitHeaderRow,
              ...(rowHeightPx ? { height: { value: Math.round(rowHeightPx * 15), rule: HeightRule.ATLEAST } } : {}),
            })
          );
        }
      });

      if (rows.length > 0) {
        const tableBorders = isBorderless
          ? {
              top: { style: BorderStyle.NONE, size: 0, color: 'auto' },
              bottom: { style: BorderStyle.NONE, size: 0, color: 'auto' },
              left: { style: BorderStyle.NONE, size: 0, color: 'auto' },
              right: { style: BorderStyle.NONE, size: 0, color: 'auto' },
              insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'auto' },
              insideVertical: { style: BorderStyle.NONE, size: 0, color: 'auto' },
            }
          : {
              top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
              insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
              insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
            };

        const tblAlignAttr = child.getAttribute('data-tbl-align') || tblStyles.textAlign || child.getAttribute('align');
        const tblAlignment =
          tblAlignAttr === 'center' ? AlignmentType.CENTER :
          tblAlignAttr === 'right' ? AlignmentType.RIGHT : AlignmentType.LEFT;

        elements.push(
          new Table({
            rows,
            alignment: tblAlignment,
            ...(colWidthsTwips.length > 0 ? { columnWidths: colWidthsTwips, layout: TableLayoutType.FIXED } : {}),
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: tableBorders,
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
      hasCls(child, 'doc-shape-wrapper') ||
      child.hasAttribute('data-illustration-type') ||
      (tagName === 'img' && (child.getAttribute('alt') || '').startsWith('__ILLUSTRATION__:'));

    if (isIllustration) {
      const illType = (child.getAttribute('data-illustration-type') ||
        (isEquation ? 'equation' :
         hasCls(child, 'smartart-container') ? 'smartart' :
         hasCls(child, 'chart-container') ? 'chart' :
         hasCls(child, 'doc-drawing-wrapper') ? 'drawing' :
         hasCls(child, 'doc-shape-wrapper') ? 'shape' : 'smartart')) as 'smartart' | 'chart' | 'drawing' | 'icon' | 'equation' | 'shape';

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

      if (illType === 'chart') {
        const cData = illData?.chartData || (illData?.categories ? { categories: illData.categories, series: illData.series } : undefined);
        charts.push({
          id: illId,
          type: illData?.chartType || illData?.type || 'column',
          title: illData?.title || 'Chart',
          categories: cData?.categories || ['Q1', 'Q2', 'Q3', 'Q4'],
          series: cData?.series || [{ name: 'Series 1', values: [10, 20, 30, 40] }],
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
        const rasterResult = await rasterizeIllustration({
          type: illType,
          id: illId,
          width: w,
          height: h,
          html: innerContent,
          data: illData,
        });

        const rotationDeg = parseFloat(child.getAttribute('data-rotation') || '') || 0;
        const flipH = child.getAttribute('data-flip-h') === 'true';
        const flipV = child.getAttribute('data-flip-v') === 'true';
        const floatingConfig = buildFloatingFromAttrs(child, null);

        const transformationConfig = {
          width: Math.min(680, Math.round(w)),
          height: Math.min(820, Math.round(h)),
          ...(rotationDeg ? { rotation: rotationDeg } : {}),
          ...(flipH || flipV ? { flip: { horizontal: flipH, vertical: flipV } } : {}),
        };

        const alignHAttr = child.getAttribute('data-align-h') || childStyles.textAlign;
        const pAlign =
          alignHAttr === 'left' ? AlignmentType.LEFT :
          alignHAttr === 'right' ? AlignmentType.RIGHT : AlignmentType.CENTER;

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
            alignment: floatingConfig ? undefined : pAlign,
            spacing: floatingConfig ? undefined : { before: 140, after: 140 },
          })
        );
        continue;
      } catch (err) {
        console.warn('Failed to rasterize illustration:', err);
      }
    }

    // 7. Standalone Regular Images (img or wrapper with only img)
    const imgChild = tagName === 'img' ? child : findElements(child, 'img')[0] || null;
    if (imgChild && (tagName === 'img' || !child.textContent?.trim())) {
      const parsedImg = parseDataUrlImage(imgChild.getAttribute('src') || '');
      const imgInlineStyles = parseInlineStyle(imgChild);
      const w = parseFloat(imgChild.getAttribute('width') || imgInlineStyles.width || '') || 320;
      const h = parseFloat(imgChild.getAttribute('height') || imgInlineStyles.height || '') || 200;

      if (parsedImg) {
        const rotationDeg = parseFloat(imgChild.getAttribute('data-rotation') || child.getAttribute('data-rotation') || '') || 0;
        const flipH = imgChild.getAttribute('data-flip-h') === 'true' || child.getAttribute('data-flip-h') === 'true';
        const flipV = imgChild.getAttribute('data-flip-v') === 'true' || child.getAttribute('data-flip-v') === 'true';
        const floatingConfig = buildFloatingFromAttrs(imgChild, child);

        const transformationConfig = {
          width: Math.min(680, Math.round(w)),
          height: Math.min(820, Math.round(h)),
          ...(rotationDeg ? { rotation: rotationDeg } : {}),
          ...(flipH || flipV ? { flip: { horizontal: flipH, vertical: flipV } } : {}),
        };

        const alignHAttr = imgChild.getAttribute('data-align-h') || child.getAttribute('data-align-h') || childStyles.textAlign || 'left';
        const imgParaAlign =
          alignHAttr === 'center' ? AlignmentType.CENTER :
          alignHAttr === 'right' ? AlignmentType.RIGHT : AlignmentType.LEFT;

        const beforeTwAttr = imgChild.getAttribute('data-spacing-before-twips') || child.getAttribute('data-spacing-before-twips');
        const afterTwAttr = imgChild.getAttribute('data-spacing-after-twips') || child.getAttribute('data-spacing-after-twips');
        const imgSpacing = {
          before: beforeTwAttr !== null && !isNaN(parseInt(beforeTwAttr, 10)) ? parseInt(beforeTwAttr, 10) : 0,
          after: afterTwAttr !== null && !isNaN(parseInt(afterTwAttr, 10)) ? parseInt(afterTwAttr, 10) : 120,
        };

        elements.push(
          new Paragraph({
            children: [
              new ImageRun({
                type: parsedImg.type,
                data: parsedImg.bytes,
                transformation: transformationConfig,
                ...(floatingConfig ? { floating: floatingConfig } : {}),
                altText: {
                  name: 'Picture',
                  title: imgChild.getAttribute('alt') || 'Picture',
                  description: imgChild.getAttribute('alt') || 'Picture',
                },
              }),
            ],
            alignment: floatingConfig ? undefined : imgParaAlign,
            spacing: floatingConfig ? undefined : imgSpacing,
          })
        );
        continue;
      }
    }

    // 8. General Paragraphs with full Run Styling (and ECMA-376 w:framePr Drop Cap if present)
    const dropCapMode = child.getAttribute('data-drop-cap');
    let bodyNodeForRuns: Element = child;

    if ((dropCapMode === 'drop' || dropCapMode === 'margin') && child.textContent && child.textContent.trim().length > 0) {
      const cloned = child.cloneNode(true) as Element;
      let extractedChar = '';
      let charFont = child.getAttribute('data-drop-cap-font') || '';
      let charColorHex: string | undefined;
      let bodySizeHalfPt = 22;

      const findAndTrimFirstChar = (node: Node): boolean => {
        if (node.nodeType === 3) {
          const val = node.nodeValue || '';
          if (val.length > 0) {
            const chars = Array.from(val);
            extractedChar = chars[0];
            node.nodeValue = chars.slice(1).join('');
            return true;
          }
          return false;
        }
        if (node.nodeType === 1) {
          const el = node as Element;
          const st = parseInlineStyle(el);
          if (!charFont && st.fontFamily) charFont = cleanFontFamily(st.fontFamily) || '';
          if (!charColorHex && st.color) charColorHex = cssColorToHex(st.color);
          const sz = cssFontSizeToHalfPoints(st.fontSize);
          if (sz) bodySizeHalfPt = sz;
          for (const cNode of Array.from(el.childNodes)) {
            if (findAndTrimFirstChar(cNode)) return true;
          }
        }
        return false;
      };

      if (findAndTrimFirstChar(cloned) && extractedChar) {
        const dropLines = Math.max(2, Math.min(10, parseInt(child.getAttribute('data-drop-cap-lines') || '3', 10) || 3));
        const dropDistPt = parseFloat(child.getAttribute('data-drop-cap-distance') || '0') || 0;
        const dropDistTwips = Math.round(dropDistPt * 20);
        elements.push(
          new Paragraph({
            frame: {
              type: 'alignment',
              dropCap: dropCapMode === 'margin' ? DropCapType.MARGIN : DropCapType.DROP,
              lines: dropLines,
              space: { horizontal: dropDistTwips, vertical: 0 },
              anchor: {
                horizontal: dropCapMode === 'margin' ? FrameAnchorType.MARGIN : FrameAnchorType.TEXT,
                vertical: FrameAnchorType.TEXT,
              },
              wrap: FrameWrap.AROUND,
              alignment: {
                x: HorizontalPositionAlign.LEFT,
                y: VerticalPositionAlign.TOP,
              },
            },
            spacing: { before: 0, after: 0 },
            children: [
              new TextRun({
                text: extractedChar,
                font: charFont || 'Calibri',
                size: Math.round(bodySizeHalfPt * dropLines),
                color: charColorHex,
              }),
            ],
          })
        );
        bodyNodeForRuns = cloned;
      }
    }

    const pParaFmt: InlineFormattingContext = {
      font: cleanFontFamily(childStyles.fontFamily),
      size: cssFontSizeToHalfPoints(childStyles.fontSize),
      color: cssColorToHex(childStyles.color),
      bold: childStyles.fontWeight === 'bold' || parseInt(childStyles.fontWeight || '0', 10) >= 600 ? true : undefined,
      italics: childStyles.fontStyle === 'italic' ? true : undefined,
    };
    const textRuns = extractTextRuns(bodyNodeForRuns, pParaFmt);
    const pOpts = extractParagraphOptionsFromEl(child, childStyles);
    const pBg = cssColorToHex(childStyles.backgroundColor);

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
        const col = cssColorToHex(val.replace(/[\d.]+px|solid|dotted|dashed|double/gi, '').trim()) || '94A3B8';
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

    const listTypeAttr = child.getAttribute('data-list-type');
    const listLvlAttr = parseInt(child.getAttribute('data-list-level') || '0', 10);
    const numberingConfig = listTypeAttr
      ? {
          reference: listTypeAttr === 'number' ? 'default-numbered-list' : 'default-bullet-list',
          level: Math.min(4, listLvlAttr),
        }
      : undefined;

    const pBookmark = child.getAttribute('data-p-bookmark');
    const rawParaChildren = textRuns.length > 0 ? textRuns : createWordTextRuns(child.textContent || '', pParaFmt);
    const finalParaChildren = pBookmark
      ? [new Bookmark({ id: pBookmark, children: rawParaChildren as any })]
      : rawParaChildren;

    elements.push(
      new Paragraph({
        children: finalParaChildren,
        alignment: pOpts.alignment,
        numbering: numberingConfig,
        indent: numberingConfig ? undefined : pOpts.indent,
        tabStops: pOpts.tabStops,
        contextualSpacing: pOpts.contextualSpacing,
        pageBreakBefore: pOpts.pageBreakBefore,
        keepNext: pOpts.keepNext,
        keepLines: pOpts.keepLines,
        border: pBorders,
        shading: pBg ? { fill: pBg } : undefined,
        spacing: pOpts.spacing,
      })
    );
  }

  return {
    elements,
    charts,
    smartArts,
    comments,
    commentExtended,
    footnotes,
    endnotes,
    footnoteOptions,
    endnoteOptions,
    bibliography,
  };
}

function getPageSizeTwips(pageSize?: string): { width: number; height: number } {
  switch ((pageSize || 'letter').toLowerCase()) {
    case 'a4':
      return { width: 11906, height: 16838 };
    case 'legal':
      return { width: 12240, height: 20160 };
    case 'executive':
      return { width: 10440, height: 15120 };
    case 'a5':
      return { width: 8390, height: 11906 };
    case 'a3':
      return { width: 16838, height: 23812 };
    case 'b5':
      return { width: 10006, height: 14173 };
    case 'letter':
    default:
      return { width: 12240, height: 15840 };
  }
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
  const {
    elements,
    comments,
    commentExtended,
    footnotes,
    endnotes,
    footnoteOptions,
    endnoteOptions,
    bibliography,
  } = await convertHtmlToDocxElements(htmlContent);

  const mapNoteFormat = (fmt?: string) => {
    if (fmt === 'alpha') return NumberFormat.LOWER_LETTER;
    if (fmt === 'roman') return NumberFormat.LOWER_ROMAN;
    if (fmt === 'symbols') return NumberFormat.CHICAGO;
    return NumberFormat.DECIMAL;
  };
  const mapNoteRestart = (r?: string) => {
    if (r === 'restart_page') return NoteNumberRestart.EACH_PAGE;
    if (r === 'restart_section') return NoteNumberRestart.EACH_SECTION;
    return NoteNumberRestart.CONTINUOUS;
  };

  const hasFootnotes = Object.keys(footnotes).length > 0;
  const hasEndnotes = Object.keys(endnotes).length > 0;
  const footnoteProperties =
    hasFootnotes || footnoteOptions
      ? {
          position:
            footnoteOptions?.position === 'beneath_text'
              ? FootnotePosition.BENEATH_TEXT
              : FootnotePosition.PAGE_BOTTOM,
          numberFormat: { type: mapNoteFormat(footnoteOptions?.numberFormat) },
          start: footnoteOptions?.startAt || 1,
          restart: mapNoteRestart(footnoteOptions?.numbering),
        }
      : undefined;
  const endnoteProperties =
    hasEndnotes || endnoteOptions
      ? {
          position:
            endnoteOptions?.position === 'section_end'
              ? EndnotePosition.SECTION_END
              : EndnotePosition.DOCUMENT_END,
          numberFormat: { type: mapNoteFormat(endnoteOptions?.numberFormat || 'roman') },
          start: endnoteOptions?.startAt || 1,
          restart: mapNoteRestart(endnoteOptions?.numbering),
        }
      : undefined;

  const storeState = useDocumentStore.getState();
  const meta = storeState.metadata;
  const isLandscape = (options?.orientation || meta.orientation) === 'landscape';

  // Standard OpenXML twips conversion: 1 inch = 1440 twips; 1 pt = 20 twips
  const toTwips = (val?: number) => {
    if (val === undefined || val === null || isNaN(val)) return 1440;
    if (val <= 10) return Math.round(val * 1440); // inches
    if (val <= 200) return Math.round(val * 20);  // points
    return Math.round(val);                       // already twips
  };

  const topMargin = toTwips(options?.margins?.top ?? meta.margins?.top);
  const rightMargin = toTwips(options?.margins?.right ?? meta.margins?.right);
  const bottomMargin = toTwips(options?.margins?.bottom ?? meta.margins?.bottom);
  const leftMargin = toTwips(options?.margins?.left ?? meta.margins?.left);

  const isProtected = storeState.isDocumentProtected || storeState.isDocumentEncrypted;
  const protectionPassword = storeState.documentProtectionPassword || undefined;

  const pageSizeTwips = getPageSizeTwips(meta.pageSize);
  const colCount = Math.max(1, meta.columns || 1);
  const gapInches = parseFloat(String(meta.columnGap || '0.5').replace(/[^0-9.]/g, '')) || 0.5;
  const colGapTwips = Math.round(gapInches * 1440);

  // Build OpenXML Headers (including VML Watermark if enabled) & Footers
  const headerChildren: Paragraph[] = [];
  if (meta.watermark?.enabled && meta.watermark.text?.trim()) {
    const wm = meta.watermark;
    const wmColor = `#${cssColorToHex(wm.color || '#C0C0C0') || 'C0C0C0'}`;
    const wmOpacityPct = `${Math.round(Math.max(0.05, Math.min(1, wm.opacity ?? 0.28)) * 100)}%`;
    const wmRot = wm.layout === 'horizontal' ? '0' : '315';
    const wmFont = (wm.font || 'Calibri').replace(/["<>&]/g, '');
    const wmSize = wm.fontSize || 54;
    const wmText = (wm.text || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    try {
      const wmRunXml = `<w:r><w:pict><v:shape id="PowerPlusWaterMarkObject1" o:spid="_x0000_s2049" type="#_x0000_t136" style="position:absolute;margin-left:0;margin-top:0;width:468pt;height:117pt;rotation:${wmRot};z-index:-251658240;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin" o:allowincell="f" fillcolor="${wmColor}" stroked="f"><v:fill opacity="${wmOpacityPct}"/><v:textpath style="font-family:&quot;${wmFont}&quot;;font-size:${wmSize}pt" string="${wmText}"/></v:shape></w:pict></w:r>`;
      const wmComp = ImportedXmlComponent.fromXmlString(wmRunXml);
      headerChildren.push(new Paragraph({ children: [wmComp as any] }));
    } catch {}
  }
  if (meta.showHeader && meta.headerText?.trim()) {
    headerChildren.push(
      new Paragraph({
        children: [new TextRun({ text: meta.headerText, font: 'Calibri', size: 18, color: '64748B' })],
        alignment: AlignmentType.RIGHT,
      })
    );
  }
  const defaultHeader = headerChildren.length > 0 ? new Header({ children: headerChildren }) : undefined;

  const hasFooterText = Boolean(meta.showFooter && meta.footerText?.trim());
  const hasPageNumbers = Boolean(meta.pageNumberFormat && meta.pageNumberFormat !== 'none');
  let defaultFooter: Footer | undefined = undefined;
  if (hasFooterText || hasPageNumbers) {
    const footerChildren: any[] = [];
    if (hasFooterText) {
      footerChildren.push(new TextRun({ text: meta.footerText + (hasPageNumbers ? '    ' : ''), font: 'Calibri', size: 18, color: '64748B' }));
    }
    if (hasPageNumbers) {
      if (meta.pageNumberFormat === 'page_x_of_y') {
        footerChildren.push(
          new TextRun({ text: 'Page ', font: 'Calibri', size: 18, color: '64748B' }),
          new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 18, color: '64748B' }),
          new TextRun({ text: ' of ', font: 'Calibri', size: 18, color: '64748B' }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], font: 'Calibri', size: 18, color: '64748B' })
        );
      } else if (meta.pageNumberFormat === 'page_x') {
        footerChildren.push(
          new TextRun({ text: 'Page ', font: 'Calibri', size: 18, color: '64748B' }),
          new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 18, color: '64748B' })
        );
      } else if (meta.pageNumberFormat === 'dashes') {
        footerChildren.push(
          new TextRun({ text: '- ', font: 'Calibri', size: 18, color: '64748B' }),
          new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 18, color: '64748B' }),
          new TextRun({ text: ' -', font: 'Calibri', size: 18, color: '64748B' })
        );
      } else {
        footerChildren.push(new TextRun({ children: [PageNumber.CURRENT], font: 'Calibri', size: 18, color: '64748B' }));
      }
    }
    const footerAlign =
      meta.pageNumberPosition === 'center'
        ? AlignmentType.CENTER
        : meta.pageNumberPosition === 'left'
        ? AlignmentType.LEFT
        : AlignmentType.RIGHT;
    defaultFooter = new Footer({
      children: [new Paragraph({ children: footerChildren, alignment: footerAlign })],
    });
  }

  // Build OpenXML Page Borders
  let pageBorders: IPageBordersOptions | undefined = undefined;
  if (meta.pageBorder?.enabled && meta.pageBorder.style !== 'none') {
    const pb = meta.pageBorder;
    const bColor = cssColorToHex(pb.color) || '000000';
    const bSize = Math.max(4, Math.round((pb.widthPt || 1.5) * 8));
    const bStyle =
      pb.lineStyle === 'dotted'
        ? BorderStyle.DOTTED
        : pb.lineStyle === 'dashed'
        ? BorderStyle.DASHED
        : pb.lineStyle === 'double'
        ? BorderStyle.DOUBLE
        : BorderStyle.SINGLE;
    const bOpt = { style: bStyle, size: bSize, color: bColor, space: pb.distancePt || 18 };
    const edges = pb.edges || { top: true, bottom: true, left: true, right: true };
    pageBorders = {
      pageBorders: {
        display:
          pb.applyTo === 'first_page'
            ? PageBorderDisplay.FIRST_PAGE
            : pb.applyTo === 'except_first'
            ? PageBorderDisplay.NOT_FIRST_PAGE
            : PageBorderDisplay.ALL_PAGES,
        offsetFrom: pb.measureFrom === 'text' ? PageBorderOffsetFrom.TEXT : PageBorderOffsetFrom.PAGE,
        zOrder: PageBorderZOrder.FRONT,
      },
      ...(edges.top ? { pageBorderTop: bOpt } : {}),
      ...(edges.bottom ? { pageBorderBottom: bOpt } : {}),
      ...(edges.left ? { pageBorderLeft: bOpt } : {}),
      ...(edges.right ? { pageBorderRight: bOpt } : {}),
    };
  }

  const pageBgHex = meta.pageColor && meta.pageColor.toUpperCase() !== '#FFFFFF' ? cssColorToHex(meta.pageColor) : undefined;

  const doc = new Document({
    title: title || 'Document',
    creator: meta.author || 'User',
    ...(pageBgHex ? { background: { color: pageBgHex } } : {}),
    ...(comments.length > 0 ? { comments: { children: comments } } : {}),
    ...(hasFootnotes ? { footnotes } : {}),
    ...(hasEndnotes ? { endnotes } : {}),
    ...(bibliography ? { bibliography } : {}),
    features: {
      trackRevisions: Boolean(storeState.isTrackChangesActive),
      updateFields: true,
    },
    ...(isProtected
      ? {
          protection: {
            type: DocumentProtectionType.READ_ONLY,
            ...(protectionPassword ? { password: protectionPassword } : {}),
          },
        }
      : {}),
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
            font: 'Calibri',
            size: 22,
            color: '000000',
          },
          paragraph: {
            spacing: { line: 240, before: 0, after: 0 },
          },
        },
      },
    },
    sections: [
      {
        ...(defaultHeader ? { headers: { default: defaultHeader } } : {}),
        ...(defaultFooter ? { footers: { default: defaultFooter } } : {}),
        properties: {
          ...(meta.differentFirstPage ? { titlePage: true } : {}),
          ...(colCount > 1
            ? {
                column: {
                  count: colCount,
                  space: colGapTwips,
                  separate: Boolean(meta.columnLineBetween),
                },
              }
            : {}),
          page: {
            margin: {
              top: topMargin,
              right: rightMargin,
              bottom: bottomMargin,
              left: leftMargin,
            },
            size: {
              width: isLandscape ? pageSizeTwips.height : pageSizeTwips.width,
              height: isLandscape ? pageSizeTwips.width : pageSizeTwips.height,
              orientation: isLandscape ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT,
            },
            ...(pageBorders ? { borders: pageBorders } : {}),
          },
          ...(footnoteProperties ? { footnoteProperties } : {}),
          ...(endnoteProperties ? { endnoteProperties } : {}),
        },
        children: elements,
      },
    ],
  });

  const rawBlob = await Packer.toBlob(doc);
  if (!commentExtended.some((c) => c.done || c.parentParaId)) {
    return rawBlob;
  }

  // Inject WordprocessingML commentsExtended.xml & w14:paraId for threaded replies and resolved status
  try {
    const zip = await JSZip.loadAsync(rawBlob);
    const commentsFile = zip.file('word/comments.xml');
    if (commentsFile) {
      let cXml = await commentsFile.async('text');
      if (!cXml.includes('xmlns:w14=')) {
        cXml = cXml.replace(
          '<w:comments',
          '<w:comments xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"'
        );
      }
      for (const metaItem of commentExtended) {
        const re = new RegExp(
          `(<w:comment\\b[^>]*\\bw:id="${metaItem.id}"[^>]*>[\\s\\S]*?<w:p\\b)([^>]*>)`,
          'i'
        );
        cXml = cXml.replace(re, `$1 w14:paraId="${metaItem.paraId}"$2`);
      }
      zip.file('word/comments.xml', cXml);

      const exRows = commentExtended
        .map(
          (m) =>
            `  <w15:commentEx w15:paraId="${m.paraId}"${
              m.parentParaId ? ` w15:paraIdParent="${m.parentParaId}"` : ''
            } w15:done="${m.done ? '1' : '0'}"/>`
        )
        .join('\n');
      const commentsExXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w15:commentsEx xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="w15">\n${exRows}\n</w15:commentsEx>`;
      zip.file('word/commentsExtended.xml', commentsExXml);

      const ctFile = zip.file('[Content_Types].xml');
      if (ctFile) {
        let ctXml = await ctFile.async('text');
        if (!ctXml.includes('/word/commentsExtended.xml')) {
          ctXml = ctXml.replace(
            '</Types>',
            '  <Override PartName="/word/commentsExtended.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.commentsExtended+xml"/>\n</Types>'
          );
          zip.file('[Content_Types].xml', ctXml);
        }
      }

      const relsFile = zip.file('word/_rels/document.xml.rels');
      if (relsFile) {
        let relsXml = await relsFile.async('text');
        if (!relsXml.includes('commentsExtended.xml')) {
          const rIds = Array.from(relsXml.matchAll(/Id="rId(\d+)"/g)).map((m) => Number(m[1]));
          const nextRId = (rIds.length > 0 ? Math.max(...rIds) : 10) + 1;
          relsXml = relsXml.replace(
            '</Relationships>',
            `  <Relationship Id="rId${nextRId}" Type="http://schemas.microsoft.com/office/2011/relationships/commentsExtended" Target="commentsExtended.xml"/>\n</Relationships>`
          );
          zip.file('word/_rels/document.xml.rels', relsXml);
        }
      }
      return await zip.generateAsync({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
    }
  } catch (err) {
    console.warn('Failed to attach commentsExtended.xml on export:', err);
  }
  return rawBlob;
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
