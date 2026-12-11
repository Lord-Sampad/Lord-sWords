/**
 * docxOpenXmlImporter.ts
 * Native OpenXML (.docx) parser that implements standard Microsoft Word OpenXML techniques.
 * Directly reads OpenXML ZIP packages (using JSZip) to extract:
 * 1. Illustrations: SmartArt, Charts, Drawings, Shapes, and Images with full data & vector views.
 * 2. Formattings: Fonts, sizes, colors, highlights, bold, italic, underline, strikethrough, sub/sup.
 * 3. Paragraphs: Alignments, indents, line spacing, space before/after, headings, shading, borders.
 * 4. Tables: Rows, cells, borders, cell shading, alignments, column widths.
 * 5. Page Setup: Margins, page sizes, orientation.
 */

import JSZip from 'jszip';
import { generateChartHtml, generateSmartArtHtml } from './graphicsGenerators';
import { findShapeDefinition, renderShapeSvg } from './shapeLibrary';
import { buildSignatureLineHtml, SignatureLineConfig } from './signatureLine';

export interface OpenXmlImportResult {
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
    pageBorder?: {
      enabled: boolean;
      style: string;
      lineStyle: string;
      color: string;
      widthPt: number;
      edges: { top: boolean; bottom: boolean; left: boolean; right: boolean };
      artStyle: string;
      distancePt: number;
      measureFrom?: 'page' | 'text';
      applyTo: 'all_pages' | 'first_page' | 'except_first';
    };
  };
}

interface CommentMeta {
  id: string;
  author: string;
  date: string;
  text: string;
  paraId?: string;
  resolved?: boolean;
  isReply?: boolean;
  replies?: { id: string; author: string; text: string; timestamp: string }[];
}

interface Relationship {
  id: string;
  type: string;
  target: string;
  external?: boolean;
}

interface ChartDataModel {
  type: 'column' | 'bar' | 'line' | 'pie' | 'doughnut' | 'area';
  title: string;
  categories: string[];
  series: { name: string; values: number[]; color: string }[];
  showLegend: boolean;
  legendPosition: string;
}

interface SmartArtDataModel {
  layout: string;
  theme: string;
  items: { id: string; text: string; level: number }[];
}

export interface TabStopSpec {
  posTwips: number;
  align: 'left' | 'center' | 'right' | 'decimal' | 'bar';
  leader?: 'none' | 'dot' | 'hyphen' | 'underscore';
}

interface NumberingFormatResult {
  prefix: string;
  isBullet: boolean;
  listStyle: 'bullet' | 'circle' | 'square' | 'dash' | 'arrow' | 'decimal' | 'lower-alpha' | 'upper-alpha' | 'lower-roman' | 'upper-roman';
  start: number;
  indentLeftTwips?: number;
  firstLineTwips?: number;
  numId: string;
}

interface NumberingDefs {
  formatFor: (numId: string, ilvl: number, pPrInd?: { left?: number; first?: number }) => NumberingFormatResult;
}

interface ThemeData {
  major: string;
  minor: string;
  majorEa?: string;
  minorEa?: string;
  majorCs?: string;
  minorCs?: string;
  colors: Record<string, string>;
}

interface ResolvedParaProps {
  alignment?: 'left' | 'center' | 'right' | 'justify';
  beforeTwips?: number;
  afterTwips?: number;
  lineTwips?: number;
  lineRule?: 'auto' | 'exact' | 'atLeast';
  indentLeftTwips?: number;
  indentRightTwips?: number;
  firstLineTwips?: number;
  tabStopsTwips?: number[];
  tabStops?: TabStopSpec[];
  clearedTabPositions?: number[];
  contextualSpacing?: boolean;
  pageBreakBefore?: boolean;
  keepNext?: boolean;
  keepLines?: boolean;
  numId?: string;
  ilvl?: number;
}

interface ResolvedRunProps {
  fontFamily?: string;
  fontSizePt?: number;
  color?: string;
  backgroundColor?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  rStyle?: string;
}

interface TableBorderDef {
  style: string;
  sizePt: number;
  color: string;
}

interface ResolvedTableStyle {
  tblBorders?: {
    top?: TableBorderDef | 'none';
    bottom?: TableBorderDef | 'none';
    left?: TableBorderDef | 'none';
    right?: TableBorderDef | 'none';
    insideH?: TableBorderDef | 'none';
    insideV?: TableBorderDef | 'none';
  };
  tblCellMar?: { top?: number; bottom?: number; left?: number; right?: number };
  firstRowShading?: string;
  firstRowRPr?: ResolvedRunProps;
  band1HorzShading?: string;
}

interface StyleEntry {
  styleId: string;
  type: string;
  basedOn?: string;
  isDefault?: boolean;
  pPr: ResolvedParaProps;
  rPr: ResolvedRunProps;
  tableStyle?: ResolvedTableStyle;
}

interface StyleRegistry {
  themeFonts: ThemeData;
  docDefaultsPPr: ResolvedParaProps;
  docDefaultsRPr: ResolvedRunProps;
  styles: Map<string, StyleEntry>;
  defaultParagraphStyleId: string;
  resolveParagraph: (styleId?: string) => { pPr: ResolvedParaProps; rPr: ResolvedRunProps };
  resolveRun: (rStyleId?: string) => ResolvedRunProps;
  resolveTable: (tblStyleId?: string) => ResolvedTableStyle;
}

function applyTintShade(hex: string, tintStr?: string | null, shadeStr?: string | null): string {
  const clean = hex.replace(/^#/, '');
  if (clean.length !== 6) return `#${clean}`;
  let r = parseInt(clean.slice(0, 2), 16);
  let g = parseInt(clean.slice(2, 4), 16);
  let b = parseInt(clean.slice(4, 6), 16);
  if (tintStr) {
    const t = parseInt(tintStr, 16) / 255;
    if (!isNaN(t) && t > 0 && t < 1) {
      r = Math.round(r + (255 - r) * (1 - t));
      g = Math.round(g + (255 - g) * (1 - t));
      b = Math.round(b + (255 - b) * (1 - t));
    }
  }
  if (shadeStr) {
    const s = parseInt(shadeStr, 16) / 255;
    if (!isNaN(s) && s > 0 && s < 1) {
      r = Math.round(r * s);
      g = Math.round(g * s);
      b = Math.round(b * s);
    }
  }
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase();
}

function resolveWordColorEl(el: Element | null, theme: ThemeData, attrName = 'val'): string | undefined {
  if (!el) return undefined;
  const val = getAttr(el, attrName);
  const themeKey = getAttr(el, 'themeColor');
  const tint = getAttr(el, 'themeTint');
  const shade = getAttr(el, 'themeShade');
  if (themeKey) {
    const mapped = theme.colors[themeKey] || theme.colors[themeKey.toLowerCase()];
    if (mapped) return applyTintShade(mapped, tint, shade);
  }
  if (val && val !== 'auto' && val !== 'none') {
    const hex = val.replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(hex)) return `#${hex.toUpperCase()}`;
  }
  return undefined;
}

function resolveFontFromRFonts(
  rFonts: Element | null,
  themeFonts: ThemeData,
  preferComplexScript: boolean = false
): string {
  if (!rFonts) return '';
  const hint = getAttr(rFonts, 'hint');
  const csFont = getAttr(rFonts, 'cs');
  if ((preferComplexScript || hint === 'cs') && csFont) {
    return csFont;
  }
  const direct = getAttr(rFonts, 'ascii') || getAttr(rFonts, 'hAnsi') || getAttr(rFonts, 'eastAsia') || csFont;
  if (direct) return direct;
  const themeAttr = getAttr(rFonts, 'asciiTheme') || getAttr(rFonts, 'hAnsiTheme') || getAttr(rFonts, 'eastAsiaTheme') || getAttr(rFonts, 'cstheme') || '';
  if (/major/i.test(themeAttr)) {
    if (/eastAsia/i.test(themeAttr) && themeFonts.majorEa) return themeFonts.majorEa;
    if (/bidi/i.test(themeAttr) && themeFonts.majorCs) return themeFonts.majorCs;
    return themeFonts.major;
  }
  if (/minor/i.test(themeAttr)) {
    if (/eastAsia/i.test(themeAttr) && themeFonts.minorEa) return themeFonts.minorEa;
    if (/bidi/i.test(themeAttr) && themeFonts.minorCs) return themeFonts.minorCs;
    return themeFonts.minor;
  }
  return '';
}

function extractRPrFromEl(rPrEl: Element | null, themeFonts: ThemeData): ResolvedRunProps {
  const out: ResolvedRunProps = {};
  if (!rPrEl) return out;
  const rStyleEl = findChild(rPrEl, 'rStyle');
  const rStyle = getAttr(rStyleEl, 'val');
  if (rStyle) out.rStyle = rStyle;

  const langEl = findChild(rPrEl, 'lang');
  const bidiLang = getAttr(langEl, 'bidi') || '';
  const preferCs = /^bn/i.test(bidiLang);

  const rFonts = findChild(rPrEl, 'rFonts');
  const font = resolveFontFromRFonts(rFonts, themeFonts, preferCs);
  if (font) out.fontFamily = font;

  const sz = findChild(rPrEl, 'sz');
  const szCs = !sz ? findChild(rPrEl, 'szCs') : null;
  const szEl = sz || szCs;
  if (szEl) {
    const val = parseInt(getAttr(szEl, 'val') || '', 10);
    if (!isNaN(val) && val > 0) out.fontSizePt = val / 2;
  }

  const col = resolveWordColorEl(findChild(rPrEl, 'color'), themeFonts, 'val');
  if (col) out.color = col;

  const shdEl = findChild(rPrEl, 'shd');
  if (shdEl) {
    const fill = resolveWordColorEl(shdEl, themeFonts, 'fill');
    if (fill && fill !== '#FFFFFF') out.backgroundColor = fill;
  }

  const b = findChild(rPrEl, 'b') || (preferCs ? findChild(rPrEl, 'bCs') : null);
  if (b) out.bold = getAttr(b, 'val') !== '0' && getAttr(b, 'val') !== 'false';

  const i = findChild(rPrEl, 'i') || (preferCs ? findChild(rPrEl, 'iCs') : null);
  if (i) out.italic = getAttr(i, 'val') !== '0' && getAttr(i, 'val') !== 'false';

  const u = findChild(rPrEl, 'u');
  if (u) {
    const uVal = getAttr(u, 'val');
    out.underline = uVal !== 'none';
  }

  const strike = findChild(rPrEl, 'strike') || findChild(rPrEl, 'dstrike');
  if (strike) out.strike = getAttr(strike, 'val') !== '0' && getAttr(strike, 'val') !== 'false';

  return out;
}

function extractPPrFromEl(pPrEl: Element | null): ResolvedParaProps {
  const out: ResolvedParaProps = {};
  if (!pPrEl) return out;

  const jc = getAttr(findChild(pPrEl, 'jc'), 'val');
  if (jc === 'center') out.alignment = 'center';
  else if (jc === 'right' || jc === 'end') out.alignment = 'right';
  else if (jc === 'both' || jc === 'distribute') out.alignment = 'justify';
  else if (jc === 'left' || jc === 'start') out.alignment = 'left';

  const spacing = findChild(pPrEl, 'spacing');
  if (spacing) {
    const beforeAttr = getAttr(spacing, 'before');
    if (beforeAttr !== null) {
      const b = parseInt(beforeAttr, 10);
      if (!isNaN(b)) out.beforeTwips = b;
    } else if (getAttr(spacing, 'beforeAutospacing') === '1' || getAttr(spacing, 'beforeAutospacing') === 'true') {
      out.beforeTwips = 240;
    }

    const afterAttr = getAttr(spacing, 'after');
    if (afterAttr !== null) {
      const a = parseInt(afterAttr, 10);
      if (!isNaN(a)) out.afterTwips = a;
    } else if (getAttr(spacing, 'afterAutospacing') === '1' || getAttr(spacing, 'afterAutospacing') === 'true') {
      out.afterTwips = 240;
    }

    const lineAttr = getAttr(spacing, 'line');
    if (lineAttr !== null) {
      const l = parseInt(lineAttr, 10);
      if (!isNaN(l) && l > 0) out.lineTwips = l;
    }
    const lineRuleAttr = getAttr(spacing, 'lineRule');
    if (lineRuleAttr === 'exact' || lineRuleAttr === 'atLeast' || lineRuleAttr === 'auto') {
      out.lineRule = lineRuleAttr;
    }
  }

  const contextualEl = findChild(pPrEl, 'contextualSpacing');
  if (contextualEl) {
    const cv = getAttr(contextualEl, 'val');
    out.contextualSpacing = cv !== '0' && cv !== 'false';
  }
  const pbBefore = findChild(pPrEl, 'pageBreakBefore');
  if (pbBefore) {
    const pv = getAttr(pbBefore, 'val');
    if (pv !== '0' && pv !== 'false') out.pageBreakBefore = true;
  }
  const keepNext = findChild(pPrEl, 'keepNext');
  if (keepNext) {
    const kv = getAttr(keepNext, 'val');
    if (kv !== '0' && kv !== 'false') out.keepNext = true;
  }
  const keepLines = findChild(pPrEl, 'keepLines');
  if (keepLines) {
    const klv = getAttr(keepLines, 'val');
    if (klv !== '0' && klv !== 'false') out.keepLines = true;
  }

  const numPr = findChild(pPrEl, 'numPr');
  if (numPr) {
    const nId = getAttr(findChild(numPr, 'numId'), 'val');
    const lvl = getAttr(findChild(numPr, 'ilvl'), 'val');
    if (nId) out.numId = nId;
    if (lvl !== null) {
      const parsedLvl = parseInt(lvl, 10);
      if (!isNaN(parsedLvl)) out.ilvl = parsedLvl;
    }
  }

  const ind = findChild(pPrEl, 'ind');
  if (ind) {
    const leftAttr = getAttr(ind, 'left') || getAttr(ind, 'start');
    if (leftAttr !== null) {
      const l = parseInt(leftAttr, 10);
      if (!isNaN(l)) out.indentLeftTwips = l;
    }
    const rightAttr = getAttr(ind, 'right') || getAttr(ind, 'end');
    if (rightAttr !== null) {
      const r = parseInt(rightAttr, 10);
      if (!isNaN(r)) out.indentRightTwips = r;
    }
    const firstAttr = getAttr(ind, 'firstLine');
    const hangingAttr = getAttr(ind, 'hanging');
    if (firstAttr !== null) {
      const f = parseInt(firstAttr, 10);
      if (!isNaN(f)) out.firstLineTwips = f;
    } else if (hangingAttr !== null) {
      const h = parseInt(hangingAttr, 10);
      if (!isNaN(h)) out.firstLineTwips = -h;
    }
  }

  const tabsEl = findChild(pPrEl, 'tabs');
  if (tabsEl) {
    const tabStops: TabStopSpec[] = [];
    const cleared: number[] = [];
    for (const tabEl of findChildren(tabsEl, 'tab')) {
      const val = (getAttr(tabEl, 'val') || 'left').toLowerCase();
      const pos = parseInt(getAttr(tabEl, 'pos') || '', 10);
      if (isNaN(pos) || pos <= 0) continue;
      if (val === 'clear') {
        cleared.push(pos);
        continue;
      }
      const leaderRaw = (getAttr(tabEl, 'leader') || 'none').toLowerCase();
      const align: TabStopSpec['align'] =
        val === 'center' || val === 'right' || val === 'decimal' || val === 'bar' ? val : 'left';
      const leader: TabStopSpec['leader'] =
        leaderRaw === 'dot' || leaderRaw === 'hyphen' || leaderRaw === 'underscore' ? leaderRaw : 'none';
      tabStops.push({ posTwips: pos, align, leader });
    }
    if (cleared.length > 0) out.clearedTabPositions = cleared;
    if (tabStops.length > 0) {
      tabStops.sort((a, b) => a.posTwips - b.posTwips);
      out.tabStops = tabStops;
      out.tabStopsTwips = tabStops.map((t) => t.posTwips);
    }
  }

  return out;
}

const DEFAULT_THEME_COLORS: Record<string, string> = {
  dk1: '#000000',
  lt1: '#FFFFFF',
  dk2: '#44546A',
  lt2: '#E7E6E6',
  accent1: '#4472C4',
  accent2: '#ED7D31',
  accent3: '#A5A5A5',
  accent4: '#FFC000',
  accent5: '#5B9BD5',
  accent6: '#70AD47',
  hlink: '#0563C1',
  folHlink: '#954F72',
  text1: '#000000',
  background1: '#FFFFFF',
  text2: '#44546A',
  background2: '#E7E6E6',
};

const defaultThemeData: ThemeData = {
  major: 'Calibri Light',
  minor: 'Calibri',
  colors: { ...DEFAULT_THEME_COLORS },
};

const defaultStyleRegistry: StyleRegistry = {
  themeFonts: defaultThemeData,
  docDefaultsPPr: { afterTwips: 160, lineTwips: 259, lineRule: 'auto' },
  docDefaultsRPr: { fontFamily: 'Calibri', fontSizePt: 11 },
  styles: new Map(),
  defaultParagraphStyleId: 'Normal',
  resolveParagraph: () => ({
    pPr: { afterTwips: 160, lineTwips: 259, lineRule: 'auto' },
    rPr: { fontFamily: 'Calibri', fontSizePt: 11 },
  }),
  resolveRun: () => ({}),
  resolveTable: () => ({}),
};

function parseThemeXml(doc: Document): ThemeData {
  const colors: Record<string, string> = { ...DEFAULT_THEME_COLORS };
  const clrScheme = findDescendant(doc, 'clrScheme');
  if (clrScheme) {
    for (const child of Array.from(clrScheme.childNodes || [])) {
      if (child.nodeType !== 1) continue;
      const el = child as Element;
      const name = (el.localName || el.nodeName).toLowerCase().replace(/^a:/, '');
      const srgb = findDescendant(el, 'srgbClr');
      const sys = findDescendant(el, 'sysClr');
      const val = getAttr(srgb, 'val') || getAttr(sys, 'lastClr');
      if (val && /^[0-9a-fA-F]{6}$/.test(val)) {
        colors[name] = `#${val.toUpperCase()}`;
      }
    }
    if (colors.dk1) colors.text1 = colors.dk1;
    if (colors.lt1) colors.background1 = colors.lt1;
    if (colors.dk2) colors.text2 = colors.dk2;
    if (colors.lt2) colors.background2 = colors.lt2;
  }
  const majorEl = findDescendant(doc, 'majorFont');
  const minorEl = findDescendant(doc, 'minorFont');
  const majorLatin = majorEl ? findChild(majorEl, 'latin') : null;
  const minorLatin = minorEl ? findChild(minorEl, 'latin') : null;
  const majorEa = majorEl ? findChild(majorEl, 'ea') : null;
  const minorEa = minorEl ? findChild(minorEl, 'ea') : null;
  const majorCs = majorEl ? findChild(majorEl, 'cs') : null;
  const minorCs = minorEl ? findChild(minorEl, 'cs') : null;
  return {
    major: getAttr(majorLatin, 'typeface') || 'Calibri Light',
    minor: getAttr(minorLatin, 'typeface') || 'Calibri',
    majorEa: getAttr(majorEa, 'typeface') || undefined,
    minorEa: getAttr(minorEa, 'typeface') || undefined,
    majorCs: getAttr(majorCs, 'typeface') || undefined,
    minorCs: getAttr(minorCs, 'typeface') || undefined,
    colors,
  };
}

function parseTableBorderSideEl(sideEl: Element | null, theme: ThemeData): TableBorderDef | 'none' | undefined {
  if (!sideEl) return undefined;
  const val = (getAttr(sideEl, 'val') || 'single').toLowerCase();
  if (val === 'none' || val === 'nil') return 'none';
  const szEighths = parseInt(getAttr(sideEl, 'sz') || '4', 10);
  const col = resolveWordColorEl(sideEl, theme, 'color') || '#000000';
  const cssStyle =
    val === 'dotted' ? 'dotted' :
    val === 'dashed' || val === 'dashsmallgap' || val === 'dotdash' ? 'dashed' :
    val === 'double' ? 'double' : 'solid';
  return {
    style: cssStyle,
    sizePt: Math.max(0.5, Math.round((szEighths / 8) * 10) / 10),
    color: col,
  };
}

function extractTableBordersFromEl(bordersEl: Element | null, theme: ThemeData) {
  if (!bordersEl) return undefined;
  const out: NonNullable<ResolvedTableStyle['tblBorders']> = {};
  const t = parseTableBorderSideEl(findChild(bordersEl, 'top'), theme);
  const b = parseTableBorderSideEl(findChild(bordersEl, 'bottom'), theme);
  const l = parseTableBorderSideEl(findChild(bordersEl, 'left') || findChild(bordersEl, 'start'), theme);
  const r = parseTableBorderSideEl(findChild(bordersEl, 'right') || findChild(bordersEl, 'end'), theme);
  const ih = parseTableBorderSideEl(findChild(bordersEl, 'insideH'), theme);
  const iv = parseTableBorderSideEl(findChild(bordersEl, 'insideV'), theme);
  if (t) out.top = t;
  if (b) out.bottom = b;
  if (l) out.left = l;
  if (r) out.right = r;
  if (ih) out.insideH = ih;
  if (iv) out.insideV = iv;
  return Object.keys(out).length > 0 ? out : undefined;
}

function extractCellMarginsFromEl(marEl: Element | null) {
  if (!marEl) return undefined;
  const out: { top?: number; bottom?: number; left?: number; right?: number } = {};
  const getSide = (name: string) => {
    const el = findChild(marEl, name);
    if (!el) return undefined;
    const w = parseInt(getAttr(el, 'w') || '', 10);
    return !isNaN(w) ? w : undefined;
  };
  const top = getSide('top');
  const bottom = getSide('bottom');
  const left = getSide('left') ?? getSide('start');
  const right = getSide('right') ?? getSide('end');
  if (top !== undefined) out.top = top;
  if (bottom !== undefined) out.bottom = bottom;
  if (left !== undefined) out.left = left;
  if (right !== undefined) out.right = right;
  return Object.keys(out).length > 0 ? out : undefined;
}

function mergeTabStops(
  base: TabStopSpec[] | undefined,
  incoming: TabStopSpec[] | undefined,
  cleared: number[] | undefined
): TabStopSpec[] | undefined {
  let list = base ? [...base] : [];
  if (cleared && cleared.length > 0) {
    list = list.filter((t) => !cleared.some((c) => Math.abs(c - t.posTwips) < 20));
  }
  if (incoming && incoming.length > 0) {
    for (const item of incoming) {
      const idx = list.findIndex((t) => Math.abs(t.posTwips - item.posTwips) < 20);
      if (idx >= 0) list[idx] = item;
      else list.push(item);
    }
    list.sort((a, b) => a.posTwips - b.posTwips);
  }
  return list.length > 0 ? list : undefined;
}

function parseStylesXml(doc: Document, themeFonts: ThemeData): StyleRegistry {
  const docDefaultsEl = findDescendant(doc, 'docDefaults');
  const pPrDefContainer = docDefaultsEl ? findChild(docDefaultsEl, 'pPrDefault') : null;
  const rPrDefContainer = docDefaultsEl ? findChild(docDefaultsEl, 'rPrDefault') : null;
  const docDefaultsPPr = extractPPrFromEl(pPrDefContainer ? findChild(pPrDefContainer, 'pPr') : null);
  const docDefaultsRPr = extractRPrFromEl(rPrDefContainer ? findChild(rPrDefContainer, 'rPr') : null, themeFonts);

  const styles = new Map<string, StyleEntry>();
  let defaultParagraphStyleId = 'Normal';

  for (const sEl of findDescendants(doc, 'style')) {
    const styleId = getAttr(sEl, 'styleId') || '';
    const type = getAttr(sEl, 'type') || 'paragraph';
    if (!styleId) continue;
    const isDefault = getAttr(sEl, 'default') === '1' || getAttr(sEl, 'default') === 'true';
    if (type === 'paragraph' && isDefault) {
      defaultParagraphStyleId = styleId;
    }
    const basedOnEl = findChild(sEl, 'basedOn');
    const basedOn = getAttr(basedOnEl, 'val') || undefined;
    const pPr = extractPPrFromEl(findChild(sEl, 'pPr'));
    const rPr = extractRPrFromEl(findChild(sEl, 'rPr'), themeFonts);

    let tableStyle: ResolvedTableStyle | undefined;
    if (type === 'table') {
      tableStyle = {};
      const tblPrEl = findChild(sEl, 'tblPr');
      if (tblPrEl) {
        tableStyle.tblBorders = extractTableBordersFromEl(findChild(tblPrEl, 'tblBorders'), themeFonts);
        tableStyle.tblCellMar = extractCellMarginsFromEl(findChild(tblPrEl, 'tblCellMar'));
      }
      const tcPrEl = findChild(sEl, 'tcPr');
      if (tcPrEl && !tableStyle.tblCellMar) {
        tableStyle.tblCellMar = extractCellMarginsFromEl(findChild(tcPrEl, 'tcMar'));
      }
      for (const tblStylePr of findChildren(sEl, 'tblStylePr')) {
        const condType = getAttr(tblStylePr, 'type');
        const condTcPr = findChild(tblStylePr, 'tcPr');
        const condShd = condTcPr ? resolveWordColorEl(findChild(condTcPr, 'shd'), themeFonts, 'fill') : undefined;
        const condRPr = extractRPrFromEl(findChild(tblStylePr, 'rPr'), themeFonts);
        if (condType === 'firstRow') {
          if (condShd) tableStyle.firstRowShading = condShd;
          if (Object.keys(condRPr).length > 0) tableStyle.firstRowRPr = condRPr;
        } else if (condType === 'band1Horz' && condShd) {
          tableStyle.band1HorzShading = condShd;
        }
      }
    }

    styles.set(styleId, { styleId, type, basedOn, isDefault, pPr, rPr, tableStyle });
  }

  const resolveChain = (targetId: string): StyleEntry[] => {
    const chain: StyleEntry[] = [];
    const visited = new Set<string>();
    let curId: string | undefined = targetId;
    while (curId && !visited.has(curId)) {
      visited.add(curId);
      const entry = styles.get(curId);
      if (!entry) break;
      chain.unshift(entry);
      curId = entry.basedOn;
    }
    return chain;
  };

  const resolveParagraph = (styleId?: string): { pPr: ResolvedParaProps; rPr: ResolvedRunProps } => {
    const targetId = styleId || defaultParagraphStyleId;
    const chain = resolveChain(targetId);
    if (chain.length === 0 && styles.has(defaultParagraphStyleId)) {
      chain.push(styles.get(defaultParagraphStyleId)!);
    }

    const pPr: ResolvedParaProps = { ...docDefaultsPPr };
    const rPr: ResolvedRunProps = { ...docDefaultsRPr };
    for (const entry of chain) {
      const mergedTabs = mergeTabStops(pPr.tabStops, entry.pPr.tabStops, entry.pPr.clearedTabPositions);
      Object.assign(pPr, entry.pPr);
      pPr.tabStops = mergedTabs;
      pPr.tabStopsTwips = mergedTabs ? mergedTabs.map((t) => t.posTwips) : undefined;
      Object.assign(rPr, entry.rPr);
    }
    if (!rPr.fontFamily) rPr.fontFamily = themeFonts.minor;
    if (!rPr.fontSizePt) rPr.fontSizePt = 11;
    if (pPr.beforeTwips === undefined) pPr.beforeTwips = 0;
    if (pPr.afterTwips === undefined) pPr.afterTwips = 0;
    if (pPr.lineTwips === undefined) pPr.lineTwips = 240;
    if (!pPr.lineRule) pPr.lineRule = 'auto';
    return { pPr, rPr };
  };

  const resolveRun = (rStyleId?: string): ResolvedRunProps => {
    if (!rStyleId) return {};
    const chain = resolveChain(rStyleId);
    const out: ResolvedRunProps = {};
    for (const entry of chain) {
      Object.assign(out, entry.rPr);
    }
    return out;
  };

  const resolveTable = (tblStyleId?: string): ResolvedTableStyle => {
    if (!tblStyleId) return {};
    const chain = resolveChain(tblStyleId);
    const out: ResolvedTableStyle = {};
    for (const entry of chain) {
      if (!entry.tableStyle) continue;
      if (entry.tableStyle.tblBorders) {
        out.tblBorders = { ...(out.tblBorders || {}), ...entry.tableStyle.tblBorders };
      }
      if (entry.tableStyle.tblCellMar) {
        out.tblCellMar = { ...(out.tblCellMar || {}), ...entry.tableStyle.tblCellMar };
      }
      if (entry.tableStyle.firstRowShading) out.firstRowShading = entry.tableStyle.firstRowShading;
      if (entry.tableStyle.firstRowRPr) out.firstRowRPr = { ...(out.firstRowRPr || {}), ...entry.tableStyle.firstRowRPr };
      if (entry.tableStyle.band1HorzShading) out.band1HorzShading = entry.tableStyle.band1HorzShading;
    }
    return out;
  };

  return {
    themeFonts,
    docDefaultsPPr,
    docDefaultsRPr,
    styles,
    defaultParagraphStyleId,
    resolveParagraph,
    resolveRun,
    resolveTable,
  };
}

const PUA_BULLET_MAP: Record<string, { char: string; style: NumberingFormatResult['listStyle'] }> = {
  '\uF0B7': { char: '•', style: 'bullet' },
  '\uF09F': { char: '•', style: 'bullet' },
  '\uF06C': { char: '•', style: 'bullet' },
  '\uF0A7': { char: '▪', style: 'square' },
  '\uF0FE': { char: '▪', style: 'square' },
  '\uF06E': { char: '▪', style: 'square' },
  '\uF06F': { char: '◦', style: 'circle' },
  '\uF0A8': { char: '◦', style: 'circle' },
  '\uF0D8': { char: '➢', style: 'arrow' },
  '\uF0E8': { char: '➢', style: 'arrow' },
  '\uF0FC': { char: '✓', style: 'bullet' },
  '\uF02D': { char: '–', style: 'dash' },
};

function toRoman(num: number, upper: boolean): string {
  const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const syms = ['m', 'cm', 'd', 'cd', 'c', 'xc', 'l', 'xl', 'x', 'ix', 'v', 'iv', 'i'];
  let n = Math.max(1, num);
  let res = '';
  for (let i = 0; i < vals.length; i++) {
    while (n >= vals[i]) {
      res += syms[i];
      n -= vals[i];
    }
  }
  return upper ? res.toUpperCase() : res;
}

function toAlpha(num: number, upper: boolean): string {
  const n = Math.max(1, num);
  const code = (upper ? 65 : 97) + ((n - 1) % 26);
  const rep = Math.floor((n - 1) / 26) + 1;
  return String.fromCharCode(code).repeat(rep);
}

function formatNumberToken(val: number, numFmt: string): string {
  switch (numFmt.toLowerCase()) {
    case 'lowerletter':
      return toAlpha(val, false);
    case 'upperletter':
      return toAlpha(val, true);
    case 'lowerroman':
      return toRoman(val, false);
    case 'upperroman':
      return toRoman(val, true);
    case 'decimalzero':
      return val < 10 ? `0${val}` : String(val);
    default:
      return String(val);
  }
}

interface ParsedLvlDef {
  numFmt: string;
  lvlText: string;
  start: number;
  lvlRestart?: number;
  indentLeftTwips?: number;
  firstLineTwips?: number;
}

function parseNumberingXml(doc: Document): NumberingDefs {
  const abstractMap = new Map<string, Map<number, ParsedLvlDef>>();
  for (const an of findDescendants(doc, 'abstractNum')) {
    const aId = getAttr(an, 'abstractNumId') || '';
    const lvlMap = new Map<number, ParsedLvlDef>();
    for (const lvl of findDescendants(an, 'lvl')) {
      const ilvl = parseInt(getAttr(lvl, 'ilvl') || '0', 10);
      const numFmt = getAttr(findChild(lvl, 'numFmt'), 'val') || 'bullet';
      const lvlText = getAttr(findChild(lvl, 'lvlText'), 'val') || '•';
      const startVal = parseInt(getAttr(findChild(lvl, 'start'), 'val') || '1', 10);
      const restartAttr = getAttr(findChild(lvl, 'lvlRestart'), 'val');
      const lvlRestart = restartAttr !== null ? parseInt(restartAttr, 10) : undefined;
      const lvlPPr = findChild(lvl, 'pPr');
      const lvlInd = lvlPPr ? extractPPrFromEl(lvlPPr) : {};
      lvlMap.set(ilvl, {
        numFmt,
        lvlText,
        start: isNaN(startVal) ? 1 : startVal,
        lvlRestart: lvlRestart !== undefined && !isNaN(lvlRestart) ? lvlRestart : undefined,
        indentLeftTwips: lvlInd.indentLeftTwips,
        firstLineTwips: lvlInd.firstLineTwips,
      });
    }
    abstractMap.set(aId, lvlMap);
  }

  const numToAbstract = new Map<string, string>();
  const startOverrides = new Map<string, number>();
  for (const n of findDescendants(doc, 'num')) {
    const numId = getAttr(n, 'numId') || '';
    const aId = getAttr(findChild(n, 'abstractNumId'), 'val') || '';
    if (numId && aId) numToAbstract.set(numId, aId);
    for (const ov of findChildren(n, 'lvlOverride')) {
      const ilvl = parseInt(getAttr(ov, 'ilvl') || '0', 10);
      const so = parseInt(getAttr(findChild(ov, 'startOverride'), 'val') || '', 10);
      if (!isNaN(so)) startOverrides.set(`${numId}_${ilvl}`, so);
    }
  }

  const counters = new Map<string, number>();

  return {
    formatFor: (numId: string, ilvl: number, _pPrInd?: { left?: number; first?: number }): NumberingFormatResult => {
      const aId = numToAbstract.get(numId) || numId;
      const lvlMap = abstractMap.get(aId);
      const fmt = lvlMap?.get(ilvl);
      const numFmt = (fmt?.numFmt || 'bullet').toLowerCase();
      const startNum = startOverrides.get(`${numId}_${ilvl}`) ?? fmt?.start ?? 1;

      if (numFmt === 'bullet') {
        const rawChar = fmt?.lvlText || '•';
        const pua = PUA_BULLET_MAP[rawChar];
        let bulletChar = pua?.char || (rawChar.length === 1 ? rawChar : '•');
        let listStyle: NumberingFormatResult['listStyle'] = pua?.style || 'bullet';
        if (!pua) {
          if (bulletChar === '◦' || bulletChar === 'o') listStyle = 'circle';
          else if (bulletChar === '▪' || bulletChar === '■') listStyle = 'square';
          else if (bulletChar === '–' || bulletChar === '-') listStyle = 'dash';
          else if (bulletChar === '➢' || bulletChar === '→') listStyle = 'arrow';
        }
        return {
          prefix: `${bulletChar} `,
          isBullet: true,
          listStyle,
          start: startNum,
          indentLeftTwips: fmt?.indentLeftTwips,
          firstLineTwips: fmt?.firstLineTwips,
          numId,
        };
      }

      // Reset deeper sublevels when incrementing this level
      for (let sub = ilvl + 1; sub <= 8; sub++) {
        counters.delete(`${numId}_${sub}`);
      }
      const key = `${numId}_${ilvl}`;
      const prev = counters.get(key);
      const current = prev === undefined ? startNum : prev + 1;
      counters.set(key, current);

      let prefix = `${formatNumberToken(current, numFmt)}. `;
      if (fmt?.lvlText && fmt.lvlText.includes('%')) {
        const rendered = fmt.lvlText.replace(/%([1-9])/g, (_m, idxStr) => {
          const lvlIdx = parseInt(idxStr, 10) - 1;
          const lvlDef = lvlMap?.get(lvlIdx);
          const lvlFmt = lvlDef?.numFmt || 'decimal';
          const lvlVal = counters.get(`${numId}_${lvlIdx}`) ?? (startOverrides.get(`${numId}_${lvlIdx}`) ?? lvlDef?.start ?? 1);
          return formatNumberToken(lvlVal, lvlFmt);
        });
        prefix = rendered.endsWith(' ') ? rendered : `${rendered} `;
      }

      const listStyle: NumberingFormatResult['listStyle'] =
        numFmt === 'lowerletter' ? 'lower-alpha' :
        numFmt === 'upperletter' ? 'upper-alpha' :
        numFmt === 'lowerroman' ? 'lower-roman' :
        numFmt === 'upperroman' ? 'upper-roman' : 'decimal';

      return {
        prefix,
        isBullet: false,
        listStyle,
        start: startNum,
        indentLeftTwips: fmt?.indentLeftTwips,
        firstLineTwips: fmt?.firstLineTwips,
        numId,
      };
    },
  };
}

const defaultNumberingDefs: NumberingDefs = {
  formatFor: (numId: string, _ilvl: number) => ({
    prefix: '• ',
    isBullet: true,
    listStyle: 'bullet',
    start: 1,
    numId,
  }),
};

const DEFAULT_CHART_COLORS = ['#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5', '#70AD47', '#264478', '#9E480E'];

/**
 * Universal XML Parser supporting both Browser and Node.js environments.
 */
function parseXmlDocument(xmlText: string): Document {
  if (typeof DOMParser !== 'undefined') {
    return new DOMParser().parseFromString(xmlText, 'application/xml');
  }
  if (typeof (globalThis as any).DOMParser !== 'undefined') {
    return new (globalThis as any).DOMParser().parseFromString(xmlText, 'application/xml');
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { DOMParser: NodeDomParser } = (globalThis as any).__require ? (globalThis as any).__require('@xmldom/xmldom') : undefined;
    if (NodeDomParser) {
      return new NodeDomParser().parseFromString(xmlText, 'application/xml');
    }
  } catch {
    // fallback
  }
  throw new Error('XML DOMParser is not available in the current environment');
}

/**
 * Finds direct child elements matching a tag name (ignoring XML namespace prefix).
 */
function findChildren(parent: Element | Document, tag: string): Element[] {
  const result: Element[] = [];
  const lowerTag = tag.toLowerCase();
  const children = Array.from(parent.childNodes || []);
  for (const node of children) {
    if (node.nodeType === 1) {
      const el = node as Element;
      const name = (el.localName || el.nodeName).toLowerCase();
      if (name === lowerTag || name.endsWith(':' + lowerTag)) {
        result.push(el);
      }
    }
  }
  return result;
}

/**
 * Finds the first direct child matching a tag name.
 */
function findChild(parent: Element | Document, tag: string): Element | null {
  const list = findChildren(parent, tag);
  return list.length > 0 ? list[0] : null;
}

/**
 * Finds all descendant elements matching a tag name.
 */
function findDescendants(parent: Element | Document, tag: string): Element[] {
  const lowerTag = tag.toLowerCase();
  const suffix = ':' + lowerTag;
  const all = parent.getElementsByTagName('*');
  const results: Element[] = [];
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    const name = (el.localName || el.nodeName).toLowerCase();
    if (name === lowerTag || name.endsWith(suffix)) {
      results.push(el);
    }
  }
  return results;
}

/**
 * Finds the first descendant matching a tag name.
 */
function findDescendant(parent: Element | Document, tag: string): Element | null {
  const list = findDescendants(parent, tag);
  return list.length > 0 ? list[0] : null;
}

/**
 * Gets an attribute value (ignoring XML namespace prefix).
 */
function getAttr(el: Element | null, attrName: string): string | null {
  if (!el || !el.attributes) return null;
  const lower = attrName.toLowerCase();
  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    const name = (attr.localName || attr.nodeName).toLowerCase();
    if (name === lower || name.endsWith(':' + lower)) {
      return attr.value;
    }
  }
  return null;
}

interface RefImportCollector {
  indexEntries: { id: string; mainEntry: string; subentry?: string; page: number; boldPage?: boolean; italicPage?: boolean }[];
  authorities: { id: string; citation: string; category: 'cases' | 'statutes' | 'rules' | 'other'; page: number }[];
  citationStyle?: string;
}

function unwrapStructuralElements(container: Element): Element[] {
  const out: Element[] = [];
  for (const child of Array.from(container.childNodes || [])) {
    if (child.nodeType !== 1) continue;
    const el = child as Element;
    const local = (el.localName || el.nodeName).toLowerCase().replace(/^[a-z]+:/, '');
    if (local === 'sdt') {
      const docPartGallery = findDescendant(el, 'docPartGallery');
      const galleryVal = getAttr(docPartGallery, 'val') || '';
      const hasCitation = Boolean(findDescendant(el, 'citation'));
      const sdtContent = findChild(el, 'sdtContent');
      if (sdtContent) {
        const inner = unwrapStructuralElements(sdtContent);
        if (galleryVal || hasCitation) {
          for (const item of inner) {
            try {
              if (galleryVal) item.setAttribute('data-signet-gallery', galleryVal);
              if (hasCitation) item.setAttribute('data-signet-citation', 'true');
            } catch {}
          }
        }
        out.push(...inner);
      }
      continue;
    }
    if (local === 'alternatecontent') {
      const choice = findChild(el, 'Choice') || findChild(el, 'choice');
      const fallback = findChild(el, 'Fallback') || findChild(el, 'fallback');
      const picked = choice || fallback;
      if (picked) out.push(...unwrapStructuralElements(picked));
      continue;
    }
    if (local === 'smarttag' || local === 'customxml') {
      out.push(...unwrapStructuralElements(el));
      continue;
    }
    out.push(el);
  }
  return out;
}

function parseSectionMarginsAndSize(sectPr: Element) {
  let margins = { top: 1, right: 1, bottom: 1, left: 1 };
  let orientation: 'portrait' | 'landscape' = 'portrait';
  let pageSize = 'letter';

  const pgMar = findDescendant(sectPr, 'pgMar');
  if (pgMar) {
    const topTwips = parseInt(getAttr(pgMar, 'top') || '1440', 10);
    const rightTwips = parseInt(getAttr(pgMar, 'right') || '1440', 10);
    const bottomTwips = parseInt(getAttr(pgMar, 'bottom') || '1440', 10);
    const leftTwips = parseInt(getAttr(pgMar, 'left') || '1440', 10);
    margins = {
      top: Math.round((topTwips / 1440) * 100) / 100,
      right: Math.round((rightTwips / 1440) * 100) / 100,
      bottom: Math.round((bottomTwips / 1440) * 100) / 100,
      left: Math.round((leftTwips / 1440) * 100) / 100,
    };
  }
  const pgSz = findDescendant(sectPr, 'pgSz');
  if (pgSz) {
    const orient = getAttr(pgSz, 'orient') || 'portrait';
    orientation = orient === 'landscape' ? 'landscape' : 'portrait';
    const rawW = parseInt(getAttr(pgSz, 'w') || '12240', 10);
    const rawH = parseInt(getAttr(pgSz, 'h') || '15840', 10);
    if (rawW > rawH && orient !== 'portrait') orientation = 'landscape';
    const minDim = Math.min(rawW, rawH);
    const maxDim = Math.max(rawW, rawH);
    if (Math.abs(minDim - 11906) < 120 && Math.abs(maxDim - 16838) < 120) pageSize = 'a4';
    else if (Math.abs(minDim - 12240) < 120 && Math.abs(maxDim - 20160) < 120) pageSize = 'legal';
    else if (Math.abs(minDim - 10440) < 120) pageSize = 'executive';
    else if (Math.abs(minDim - 8390) < 120) pageSize = 'a5';
    else if (Math.abs(minDim - 16838) < 120) pageSize = 'a3';
    else if (Math.abs(minDim - 10006) < 120) pageSize = 'b5';
    else pageSize = 'letter';
  }
  return { margins, orientation, pageSize };
}

function extractHeaderFooterInfo(doc: Document): {
  text: string;
  align: 'left' | 'center' | 'right';
  pageNumberFormat?: 'none' | 'number_only' | 'page_x' | 'page_x_of_y' | 'dashes' | 'roman';
  watermark?: NonNullable<OpenXmlImportResult['metadata']>['watermark'];
} {
  let watermark: NonNullable<OpenXmlImportResult['metadata']>['watermark'] | undefined;
  const shapes = findDescendants(doc, 'shape');
  for (const shape of shapes) {
    const idAttr = getAttr(shape, 'id') || '';
    const textpath = findDescendant(shape, 'textpath');
    if (textpath || /PowerPlusWaterMark/i.test(idAttr)) {
      const wmText = getAttr(textpath, 'string') || '';
      if (wmText.trim()) {
        const styleAttr = getAttr(shape, 'style') || '';
        const rotMatch = styleAttr.match(/rotation\s*:\s*(-?\d+)/i);
        const rotDeg = rotMatch ? Math.abs(parseInt(rotMatch[1], 10)) : 315;
        const fillCol = getAttr(shape, 'fillcolor') || '#C0C0C0';
        const fillEl = findDescendant(shape, 'fill');
        const opStr = getAttr(fillEl, 'opacity');
        let opacity = 0.28;
        if (opStr) {
          const parsedOp = parseFloat(opStr);
          if (!isNaN(parsedOp)) opacity = opStr.includes('%') ? parsedOp / 100 : parsedOp > 1 ? parsedOp / 65536 : parsedOp;
        }
        const fontStyle = getAttr(textpath, 'style') || '';
        const ffMatch = fontStyle.match(/font-family\s*:\s*"?([^";]+)"?/i);
        const fsMatch = fontStyle.match(/font-size\s*:\s*(\d+)/i);
        watermark = {
          enabled: true,
          text: wmText,
          font: ffMatch ? ffMatch[1].trim() : 'Calibri',
          fontSize: fsMatch ? parseInt(fsMatch[1], 10) : 54,
          color: fillCol.startsWith('#') ? fillCol : `#${fillCol.replace(/^#/, '')}`,
          layout: rotDeg === 0 || rotDeg === 180 ? 'horizontal' : 'diagonal',
          opacity: Math.max(0.05, Math.min(1, opacity)),
        };
        break;
      }
    }
  }

  let hasPageField = false;
  let hasNumPagesField = false;
  const staticParts: string[] = [];
  let align: 'left' | 'center' | 'right' = 'right';

  const jcEl = findDescendant(doc, 'jc');
  const jcVal = getAttr(jcEl, 'val');
  if (jcVal === 'center') align = 'center';
  else if (jcVal === 'left' || jcVal === 'start') align = 'left';

  for (const p of findDescendants(doc, 'p')) {
    if (findDescendant(p, 'textpath')) continue;
    let inFld = false;
    let inRes = false;
    let fldInstr = '';
    const pText: string[] = [];
    for (const child of unwrapStructuralElements(p)) {
      const local = (child.localName || child.nodeName).toLowerCase().replace(/^[a-z]+:/, '');
      if (local === 'fldsimple') {
        const instr = (getAttr(child, 'instr') || '').toUpperCase();
        if (instr.includes('NUMPAGES')) hasNumPagesField = true;
        else if (instr.includes('PAGE')) hasPageField = true;
        else pText.push(findDescendants(child, 't').map((t) => t.textContent || '').join(''));
      } else if (local === 'r') {
        const fc = findChild(child, 'fldChar');
        if (fc) {
          const ft = getAttr(fc, 'fldCharType');
          if (ft === 'begin') { inFld = true; inRes = false; fldInstr = ''; continue; }
          if (ft === 'separate') { inRes = true; continue; }
          if (ft === 'end') {
            const up = fldInstr.toUpperCase();
            if (up.includes('NUMPAGES')) hasNumPagesField = true;
            else if (up.includes('PAGE')) hasPageField = true;
            inFld = false; inRes = false; fldInstr = '';
            continue;
          }
        }
        if (inFld && !inRes) {
          const instrEl = findChild(child, 'instrText');
          if (instrEl?.textContent) fldInstr += instrEl.textContent;
          continue;
        }
        if (inFld && inRes && (fldInstr.toUpperCase().includes('PAGE') || fldInstr.toUpperCase().includes('NUMPAGES'))) {
          continue;
        }
        for (const t of findDescendants(child, 't')) {
          if (t.textContent) pText.push(t.textContent);
        }
      }
    }
    const line = pText.join('').trim();
    if (line && !/^page\s*(of)?$/i.test(line)) {
      staticParts.push(line);
    }
  }

  let pageNumberFormat: 'none' | 'number_only' | 'page_x' | 'page_x_of_y' | 'dashes' | 'roman' = 'none';
  if (hasPageField && hasNumPagesField) pageNumberFormat = 'page_x_of_y';
  else if (hasPageField) {
    const rawAll = findDescendants(doc, 't').map((t) => t.textContent || '').join('');
    pageNumberFormat = /\bPage\b/i.test(rawAll) ? 'page_x' : /-\s*\d*\s*-/.test(rawAll) ? 'dashes' : 'number_only';
  }

  return {
    text: staticParts.join(' | ').trim(),
    align,
    pageNumberFormat,
    watermark,
  };
}

/**
 * Parses a .docx File or ArrayBuffer using native OpenXML techniques.
 */
export async function parseOpenXmlDocx(input: File | ArrayBuffer, fileName = 'Document'): Promise<OpenXmlImportResult> {
  const arrayBuffer = input instanceof File ? await input.arrayBuffer() : input;
  const zip = await JSZip.loadAsync(arrayBuffer);

  // 1. Parse Relationships (word/_rels/document.xml.rels)
  const relsMap = new Map<string, Relationship>();
  const relsFile = zip.file('word/_rels/document.xml.rels');
  if (relsFile) {
    const relsXmlText = await relsFile.async('text');
    const relsDoc = parseXmlDocument(relsXmlText);
    const relElements = findDescendants(relsDoc, 'Relationship');
    for (const rel of relElements) {
      const id = getAttr(rel, 'Id') || '';
      const type = getAttr(rel, 'Type') || '';
      const targetMode = (getAttr(rel, 'TargetMode') || '').toLowerCase();
      let target = getAttr(rel, 'Target') || '';
      const isExternal = targetMode === 'external' || /^(https?:|mailto:|tel:|ftp:|#)/i.test(target);
      if (!isExternal) {
        if (target.startsWith('../')) {
          target = target.replace(/^(\.\.\/)+/, '');
        }
        if (!target.startsWith('/') && !target.startsWith('word/')) {
          target = `word/${target}`;
        } else if (target.startsWith('/')) {
          target = target.substring(1);
        }
      }
      relsMap.set(id, { id, type, target, external: isExternal });
    }
  }

  // 2. Extract Media Files (word/media/*) in parallel for fast loading
  const mediaMap = new Map<string, string>();
  await Promise.all(
    Object.entries(zip.files)
      .filter(([path, file]) => path.startsWith('word/media/') && !file.dir)
      .map(async ([path, file]) => {
        const ext = path.split('.').pop()?.toLowerCase() || 'png';
        const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' :
                     ext === 'svg' ? 'image/svg+xml' :
                     ext === 'gif' ? 'image/gif' :
                     ext === 'webp' ? 'image/webp' :
                     ext === 'bmp' ? 'image/bmp' : 'image/png';
        const base64 = await file.async('base64');
        const dataUrl = `data:${mime};base64,${base64}`;
        mediaMap.set(path, dataUrl);
        mediaMap.set(path.replace(/^word\//, ''), dataUrl);
      })
  );

  // 3. Pre-parse Chart Files (word/charts/chart*.xml) in parallel
  const chartModels = new Map<string, ChartDataModel>();
  await Promise.all(
    Object.entries(zip.files)
      .filter(([path]) => path.startsWith('word/charts/') && path.endsWith('.xml'))
      .map(async ([path, file]) => {
        try {
          const chartXmlText = await file.async('text');
          const chartDoc = parseXmlDocument(chartXmlText);
          const model = parseChartXml(chartDoc);
          chartModels.set(path, model);
          chartModels.set(path.replace(/^word\//, ''), model);
        } catch (err) {
          console.warn('Failed to parse chart XML in:', path, err);
        }
      })
  );

  // 4. Pre-parse Diagram Files (word/diagrams/data*.xml) in parallel
  const diagramModels = new Map<string, SmartArtDataModel>();
  await Promise.all(
    Object.entries(zip.files)
      .filter(([path]) => path.startsWith('word/diagrams/') && path.endsWith('.xml') && path.includes('data'))
      .map(async ([path, file]) => {
        try {
          const diagramXmlText = await file.async('text');
          const diagDoc = parseXmlDocument(diagramXmlText);
          const model = parseDiagramXml(diagDoc);

          const layoutPath = path.replace('data', 'layout');
          const layoutFile = zip.file(layoutPath) || zip.file(layoutPath.replace(/^word\//, ''));
          if (layoutFile) {
            const lXml = await layoutFile.async('text');
            const uidMatch = lXml.match(/uniqueId="[^"]*layout\/([^"]+)"/i) || lXml.match(/title="([^"]+)"/i);
            if (uidMatch && uidMatch[1]) {
              model.layout = uidMatch[1].replace(/-/g, '_').toLowerCase();
            }
          }

          const colorsPath = path.replace('data', 'colors');
          const colorsFile = zip.file(colorsPath) || zip.file(colorsPath.replace(/^word\//, ''));
          if (colorsFile) {
            const cXml = await colorsFile.async('text');
            const uidMatch = cXml.match(/uniqueId="[^"]*colors\/([^"]+)"/i) || cXml.match(/title="([^"]+)"/i);
            if (uidMatch && uidMatch[1]) {
              model.theme = uidMatch[1].replace(/-/g, '_').toLowerCase();
            }
          }

          diagramModels.set(path, model);
          diagramModels.set(path.replace(/^word\//, ''), model);
        } catch (err) {
          console.warn('Failed to parse diagram XML in:', path, err);
        }
      })
  );

  // 4a. Parse Comments (word/comments.xml & word/commentsExtended.xml) & Footnotes/Endnotes
  const commentsMap = new Map<string, CommentMeta>();
  const paraIdToCommentId = new Map<string, string>();
  const commentsFile = zip.file('word/comments.xml');
  if (commentsFile) {
    try {
      const cXmlText = await commentsFile.async('text');
      const cDoc = parseXmlDocument(cXmlText);
      for (const cEl of findDescendants(cDoc, 'comment')) {
        const cid = getAttr(cEl, 'id');
        if (cid !== null) {
          const author = getAttr(cEl, 'author') || 'Reviewer';
          const date = getAttr(cEl, 'date') || '';
          const cpList = findDescendants(cEl, 'p');
          const lastCp = cpList.length > 0 ? cpList[cpList.length - 1] : null;
          const paraId = lastCp ? getAttr(lastCp, 'paraId') || undefined : undefined;
          const pTexts = cpList
            .map((cp) => findDescendants(cp, 't').map((t) => t.textContent || '').join(''))
            .filter(Boolean);
          const text = (pTexts.length > 0
            ? pTexts.join('\n')
            : findDescendants(cEl, 't').map((t) => t.textContent || '').join('')
          ).trim();
          commentsMap.set(cid, {
            id: cid,
            author,
            date,
            text,
            paraId,
            resolved: false,
            replies: [],
          });
          if (paraId) {
            paraIdToCommentId.set(paraId, cid);
          }
        }
      }

      const commentsExtFile = zip.file('word/commentsExtended.xml');
      if (commentsExtFile) {
        const extDoc = parseXmlDocument(await commentsExtFile.async('text'));
        const parentParaByChildPara = new Map<string, string>();
        for (const exEl of findDescendants(extDoc, 'commentEx')) {
          const paraId = getAttr(exEl, 'paraId');
          if (!paraId) continue;
          const doneAttr = getAttr(exEl, 'done');
          const parentPara = getAttr(exEl, 'paraIdParent');
          const cid = paraIdToCommentId.get(paraId);
          if (cid && (doneAttr === '1' || doneAttr === 'true')) {
            const cMeta = commentsMap.get(cid);
            if (cMeta) cMeta.resolved = true;
          }
          if (parentPara) {
            parentParaByChildPara.set(paraId, parentPara);
          }
        }
        // Attach threaded reply comments onto their root comment
        for (const [childPara, directParentPara] of parentParaByChildPara.entries()) {
          const childCid = paraIdToCommentId.get(childPara);
          const childMeta = childCid ? commentsMap.get(childCid) : undefined;
          if (!childMeta) continue;
          let rootPara = directParentPara;
          const visited = new Set<string>([childPara]);
          while (parentParaByChildPara.has(rootPara) && !visited.has(rootPara)) {
            visited.add(rootPara);
            rootPara = parentParaByChildPara.get(rootPara)!;
          }
          const rootCid = paraIdToCommentId.get(rootPara);
          const rootMeta = rootCid ? commentsMap.get(rootCid) : undefined;
          if (rootMeta && rootCid !== childCid) {
            childMeta.isReply = true;
            if (!rootMeta.replies) rootMeta.replies = [];
            rootMeta.replies.push({
              id: `reply-${childMeta.id}`,
              author: childMeta.author,
              text: childMeta.text,
              timestamp: childMeta.date || new Date().toISOString(),
            });
          }
        }
      }
    } catch (err) {
      console.warn('Failed to parse comments XML in docx:', err);
    }
  }

  const footnotesMap = new Map<string, string>();
  const endnotesMap = new Map<string, string>();
  const loadNotesMap = async (fileNameZip: string, tagName: string, targetMap: Map<string, string>) => {
    const f = zip.file(fileNameZip);
    if (!f) return;
    try {
      const nDoc = parseXmlDocument(await f.async('text'));
      for (const noteEl of findDescendants(nDoc, tagName)) {
        const nid = getAttr(noteEl, 'id');
        const nType = getAttr(noteEl, 'type');
        if (!nid || nType === 'separator' || nType === 'continuationSeparator') continue;
        const txt = findDescendants(noteEl, 't').map((t) => t.textContent || '').join('').trim();
        if (txt) targetMap.set(nid, txt);
      }
    } catch {}
  };

  // Parse customXml Bibliography Sources (<b:Sources>)
  const importedCitations: Record<string, any> = {};
  let importedCitationStyle: string | undefined;
  const parseBibliographyCustomXml = async () => {
    const itemFiles = zip.file(/^customXml\/item\d+\.xml$/i);
    for (const f of itemFiles) {
      try {
        const xmlText = await f.async('text');
        if (!xmlText.includes('Sources') && !xmlText.includes('Source')) continue;
        const bDoc = parseXmlDocument(xmlText);
        const sourcesRoot = findDescendant(bDoc, 'Sources') || bDoc.documentElement;
        const styleNameAttr = getAttr(sourcesRoot, 'StyleName') || getAttr(sourcesRoot, 'SelectedStyle') || '';
        if (styleNameAttr) {
          const upper = styleNameAttr.toUpperCase();
          if (upper.includes('MLA')) importedCitationStyle = 'MLA';
          else if (upper.includes('CHICAGO')) importedCitationStyle = 'Chicago';
          else if (upper.includes('IEEE')) importedCitationStyle = 'IEEE';
          else if (upper.includes('APA')) importedCitationStyle = 'APA';
        }
        const getChildText = (parent: Element, name: string): string => {
          const el = findDescendant(parent, name);
          return el?.textContent?.trim() || '';
        };
        const mapBackSourceType = (sType: string): string => {
          const l = sType.toLowerCase();
          if (l.includes('journal')) return 'journal';
          if (l.includes('periodical')) return 'article';
          if (l.includes('conference')) return 'conference';
          if (l.includes('report')) return 'report';
          if (l.includes('internet') || l.includes('website')) return 'website';
          if (l.includes('misc')) return 'misc';
          return 'book';
        };
        for (const srcEl of findDescendants(bDoc, 'Source')) {
          const tag = getChildText(srcEl, 'Tag');
          const title = getChildText(srcEl, 'Title');
          if (!tag && !title) continue;
          const id = tag || `src-${Object.keys(importedCitations).length + 1}`;
          const persons = findDescendants(srcEl, 'Person');
          const authorStr =
            persons.length > 0
              ? persons
                  .map((pe) => {
                    const last = getChildText(pe, 'Last');
                    const first = getChildText(pe, 'First');
                    return first ? `${last}, ${first}` : last;
                  })
                  .filter(Boolean)
                  .join(' & ')
              : getChildText(srcEl, 'Corporate') || 'Author';
          importedCitations[id] = {
            id,
            type: mapBackSourceType(getChildText(srcEl, 'SourceType')),
            author: authorStr,
            title: title || 'Untitled Source',
            year: getChildText(srcEl, 'Year') || '',
            city: getChildText(srcEl, 'City') || undefined,
            publisher: getChildText(srcEl, 'Publisher') || undefined,
            journalName: getChildText(srcEl, 'JournalName') || undefined,
            volume: getChildText(srcEl, 'Volume') || undefined,
            issue: getChildText(srcEl, 'Issue') || undefined,
            pages: getChildText(srcEl, 'Pages') || undefined,
            url: getChildText(srcEl, 'URL') || undefined,
          };
        }
      } catch {}
    }
  };

  // 4b. Parse numbering definitions, theme, styles, notes, bibliography, and protection settings
  let numberingDefs: NumberingDefs = defaultNumberingDefs;
  let styleRegistry: StyleRegistry = defaultStyleRegistry;
  let themeFonts: ThemeData = defaultThemeData;
  let isProtected = false;
  const numFile = zip.file('word/numbering.xml');
  const settingsFile = zip.file('word/settings.xml');
  const themeFile = zip.file('word/theme/theme1.xml');
  const stylesFile = zip.file('word/styles.xml');
  await Promise.all([
    loadNotesMap('word/footnotes.xml', 'footnote', footnotesMap),
    loadNotesMap('word/endnotes.xml', 'endnote', endnotesMap),
    parseBibliographyCustomXml(),
    numFile
      ? numFile.async('text').then((numXmlText) => {
          try {
            numberingDefs = parseNumberingXml(parseXmlDocument(numXmlText));
          } catch (err) {
            console.warn('Failed to parse numbering XML in docx:', err);
          }
        })
      : Promise.resolve(),
    themeFile
      ? themeFile.async('text').then((themeXmlText) => {
          try {
            themeFonts = parseThemeXml(parseXmlDocument(themeXmlText));
          } catch {}
        })
      : Promise.resolve(),
    settingsFile
      ? settingsFile.async('text').then((settingsXmlText) => {
          try {
            const settingsDoc = parseXmlDocument(settingsXmlText);
            const prot = findDescendant(settingsDoc, 'documentProtection');
            if (prot) {
              const edit = getAttr(prot, 'edit');
              const enforcement = getAttr(prot, 'enforcement');
              if (edit === 'readOnly' || enforcement === '1' || enforcement === 'true') {
                isProtected = true;
              }
            }
          } catch {}
        })
      : Promise.resolve(),
  ]);

  if (stylesFile) {
    try {
      const stylesXmlText = await stylesFile.async('text');
      styleRegistry = parseStylesXml(parseXmlDocument(stylesXmlText), themeFonts);
    } catch (err) {
      console.warn('Failed to parse styles XML in docx:', err);
    }
  } else {
    styleRegistry = {
      ...defaultStyleRegistry,
      themeFonts,
      docDefaultsRPr: { fontFamily: themeFonts.minor, fontSizePt: 11 },
      resolveParagraph: () => ({
        pPr: { afterTwips: 160, lineTwips: 259, lineRule: 'auto' },
        rPr: { fontFamily: themeFonts.minor, fontSizePt: 11 },
      }),
    };
  }

  // 5. Parse word/document.xml
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('Invalid DOCX: missing word/document.xml');
  }

  const docXmlText = await docFile.async('text');
  const docXml = parseXmlDocument(docXmlText);

  const body = findDescendant(docXml, 'body');
  if (!body) {
    throw new Error('Invalid DOCX: missing w:body');
  }

  // Extract Page Background (<w:background>)
  let pageColor: string | undefined;
  const bgEl = findChild(docXml.documentElement, 'background') || findDescendant(docXml, 'background');
  if (bgEl) {
    const resolvedBg = resolveWordColorEl(bgEl, themeFonts, 'color');
    if (resolvedBg && resolvedBg !== '#FFFFFF') pageColor = resolvedBg;
  }

  // Extract Primary Document Section Properties (<w:body>/<w:sectPr>)
  let margins = { top: 1, right: 1, bottom: 1, left: 1 };
  let orientation: 'portrait' | 'landscape' = 'portrait';
  let pageSize = 'letter';
  let columns = 1;
  let columnGap: string | undefined;
  let columnLineBetween = false;
  let headerText = '';
  let showHeader = false;
  let footerText = '';
  let showFooter = false;
  let pageNumberFormat: 'none' | 'number_only' | 'page_x' | 'page_x_of_y' | 'dashes' | 'roman' = 'none';
  let pageNumberPosition: 'left' | 'center' | 'right' = 'right';
  let watermark: NonNullable<OpenXmlImportResult['metadata']>['watermark'] | undefined;
  let pageBorder: NonNullable<OpenXmlImportResult['metadata']>['pageBorder'] | undefined;

  const sectPr = findChild(body, 'sectPr') || findDescendant(docXml, 'sectPr');
  if (sectPr) {
    const parsedSec = parseSectionMarginsAndSize(sectPr);
    margins = parsedSec.margins;
    orientation = parsedSec.orientation;
    pageSize = parsedSec.pageSize;

    const colsEl = findDescendant(sectPr, 'cols');
    if (colsEl) {
      const numCols = parseInt(getAttr(colsEl, 'num') || '1', 10);
      if (numCols > 1) {
        columns = Math.min(4, numCols);
        const spaceTwips = parseInt(getAttr(colsEl, 'space') || '720', 10);
        if (!isNaN(spaceTwips) && spaceTwips > 0) {
          columnGap = `${Math.round((spaceTwips / 1440) * 100) / 100}in`;
        }
        const sep = getAttr(colsEl, 'sep');
        columnLineBetween = sep === '1' || sep === 'true';
      }
    }

    const pgBorders = findDescendant(sectPr, 'pgBorders');
    if (pgBorders) {
      const topB = findChild(pgBorders, 'top');
      const btmB = findChild(pgBorders, 'bottom');
      const lftB = findChild(pgBorders, 'left');
      const rgtB = findChild(pgBorders, 'right');
      const sample = topB || btmB || lftB || rgtB;
      if (sample && getAttr(sample, 'val') !== 'none' && getAttr(sample, 'val') !== 'nil') {
        const val = getAttr(sample, 'val') || 'single';
        const borderCol = resolveWordColorEl(sample, themeFonts, 'color') || '#000000';
        const szEighths = parseInt(getAttr(sample, 'sz') || '12', 10);
        const spacePt = parseInt(getAttr(sample, 'space') || '18', 10);
        const display = getAttr(pgBorders, 'display');
        const offsetFrom = getAttr(pgBorders, 'offsetFrom');
        pageBorder = {
          enabled: true,
          style: 'box',
          lineStyle: val === 'dotted' ? 'dotted' : val === 'dashed' ? 'dashed' : val === 'double' ? 'double' : 'solid',
          color: borderCol,
          widthPt: Math.max(0.5, Math.round((szEighths / 8) * 10) / 10),
          edges: {
            top: Boolean(topB && getAttr(topB, 'val') !== 'none' && getAttr(topB, 'val') !== 'nil'),
            bottom: Boolean(btmB && getAttr(btmB, 'val') !== 'none' && getAttr(btmB, 'val') !== 'nil'),
            left: Boolean(lftB && getAttr(lftB, 'val') !== 'none' && getAttr(lftB, 'val') !== 'nil'),
            right: Boolean(rgtB && getAttr(rgtB, 'val') !== 'none' && getAttr(rgtB, 'val') !== 'nil'),
          },
          artStyle: 'none',
          distancePt: spacePt,
          measureFrom: offsetFrom === 'text' ? 'text' : 'page',
          applyTo: display === 'firstPage' ? 'first_page' : display === 'notFirstPage' ? 'except_first' : 'all_pages',
        };
      }
    }

    // Parse Header / Footer XML references (prefer type="default")
    const headerRefs = findChildren(sectPr, 'headerReference');
    const orderedHeaderRefs = [
      ...headerRefs.filter((r) => (getAttr(r, 'type') || 'default') === 'default'),
      ...headerRefs.filter((r) => (getAttr(r, 'type') || 'default') !== 'default'),
    ];
    for (const hRef of orderedHeaderRefs) {
      const rId = getAttr(hRef, 'id');
      const rel = rId ? relsMap.get(rId) : null;
      const hFile = rel ? zip.file(rel.target) || zip.file(`word/${rel.target.replace(/^word\//, '')}`) : null;
      if (!hFile) continue;
      try {
        const hInfo = extractHeaderFooterInfo(parseXmlDocument(await hFile.async('text')));
        if (hInfo.watermark && !watermark) watermark = hInfo.watermark;
        if (hInfo.text && !headerText) {
          headerText = hInfo.text;
          showHeader = true;
        }
      } catch {}
    }

    const footerRefs = findChildren(sectPr, 'footerReference');
    const orderedFooterRefs = [
      ...footerRefs.filter((r) => (getAttr(r, 'type') || 'default') === 'default'),
      ...footerRefs.filter((r) => (getAttr(r, 'type') || 'default') !== 'default'),
    ];
    for (const fRef of orderedFooterRefs) {
      const rId = getAttr(fRef, 'id');
      const rel = rId ? relsMap.get(rId) : null;
      const fFile = rel ? zip.file(rel.target) || zip.file(`word/${rel.target.replace(/^word\//, '')}`) : null;
      if (!fFile) continue;
      try {
        const fInfo = extractHeaderFooterInfo(parseXmlDocument(await fFile.async('text')));
        if (fInfo.watermark && !watermark) watermark = fInfo.watermark;
        if (fInfo.pageNumberFormat && fInfo.pageNumberFormat !== 'none' && pageNumberFormat === 'none') {
          pageNumberFormat = fInfo.pageNumberFormat;
          pageNumberPosition = fInfo.align;
        }
        if (fInfo.text && !footerText) {
          footerText = fInfo.text;
          showFooter = true;
        }
      } catch {}
    }
  }

  let importedFnOpts: { position: string; numberFormat: string; startAt: number; numbering: string } | undefined;
  let importedEnOpts: { position: string; numberFormat: string; startAt: number; numbering: string } | undefined;
  const parseNotePrEl = (prEl: Element | null, isEnd: boolean) => {
    if (!prEl) return undefined;
    const posEl = findChild(prEl, 'pos');
    const fmtEl = findChild(prEl, 'numFmt');
    const startEl = findChild(prEl, 'numStart');
    const rstEl = findChild(prEl, 'numRestart');
    const rawPos = getAttr(posEl, 'val') || '';
    const rawFmt = getAttr(fmtEl, 'val') || '';
    const rawRst = getAttr(rstEl, 'val') || '';
    const startAt = Math.max(1, parseInt(getAttr(startEl, 'val') || '1', 10) || 1);
    const position = isEnd
      ? rawPos === 'sectEnd' ? 'section_end' : 'doc_end'
      : rawPos === 'beneathText' ? 'beneath_text' : 'page_bottom';
    const numberFormat =
      rawFmt === 'lowerLetter' || rawFmt === 'upperLetter'
        ? 'alpha'
        : rawFmt === 'lowerRoman' || rawFmt === 'upperRoman'
        ? 'roman'
        : rawFmt === 'chicago'
        ? 'symbols'
        : 'numeric';
    const numbering =
      rawRst === 'eachPage'
        ? 'restart_page'
        : rawRst === 'eachSect'
        ? 'restart_section'
        : 'continuous';
    return { position, numberFormat, startAt, numbering };
  };
  if (sectPr) {
    importedFnOpts = parseNotePrEl(findChild(sectPr, 'footnotePr'), false);
    importedEnOpts = parseNotePrEl(findChild(sectPr, 'endnotePr'), true);
  }

  // Process Document Body Elements (unwrapping <w:sdt> & <mc:AlternateContent>)
  const htmlParts: string[] = [];
  const textRunsAccum: string[] = [];
  const activeComments = new Set<string>();
  const fieldState: CrossParagraphFieldState = { depth: 0, inResult: false, instr: '', resultHtml: [] };
  const usedNotes: { type: 'footnote' | 'endnote'; id: string; num: number; label: string; text: string }[] = [];
  const refCollector: RefImportCollector = {
    indexEntries: [],
    authorities: [],
    citationStyle: importedCitationStyle,
  };
  let pendingDropCap: { mode: 'drop' | 'margin'; lines: number; distancePt: number; font: string; char: string } | null = null;

  for (const el of unwrapStructuralElements(body)) {
    const tagName = (el.localName || el.nodeName).toLowerCase().replace(/^w:/, '');

    if (tagName === 'p') {
      const pPrEl = findChild(el, 'pPr');
      const framePrEl = pPrEl ? findChild(pPrEl, 'framePr') : null;
      const dropCapAttr = framePrEl ? getAttr(framePrEl, 'dropCap') : null;
      if (dropCapAttr === 'drop' || dropCapAttr === 'margin') {
        const lines = Math.max(2, Math.min(10, parseInt(getAttr(framePrEl, 'lines') || '3', 10) || 3));
        const hSpaceTwips = parseInt(getAttr(framePrEl, 'hSpace') || '0', 10) || 0;
        const dcText = findDescendants(el, 't').map((t) => t.textContent || '').join('');
        const rFontsEl = findDescendant(el, 'rFonts');
        const dcFont = (rFontsEl ? getAttr(rFontsEl, 'ascii') || getAttr(rFontsEl, 'hAnsi') : '') || '';
        if (dcText) {
          pendingDropCap = {
            mode: dropCapAttr,
            lines,
            distancePt: Math.round((hSpaceTwips / 20) * 10) / 10,
            font: dcFont,
            char: dcText,
          };
          continue;
        }
      }

      let pHtml = processParagraphElement(
        el, relsMap, mediaMap, chartModels, diagramModels, textRunsAccum,
        numberingDefs, commentsMap, styleRegistry, activeComments, fieldState,
        footnotesMap, endnotesMap, usedNotes, refCollector
      );
      if (pendingDropCap && pHtml) {
        const dc = pendingDropCap;
        pendingDropCap = null;
        if (pHtml.startsWith('<p')) {
          const dcAttrs = ` data-drop-cap="${dc.mode}" data-drop-cap-lines="${dc.lines}" data-drop-cap-distance="${dc.distancePt}"${dc.font ? ` data-drop-cap-font="${escapeHtml(dc.font)}"` : ''}`;
          pHtml = pHtml.replace(/^<p([^>]*)>/, `<p$1${dcAttrs}>${escapeHtml(dc.char)}`);
        } else {
          htmlParts.push(`<p>${escapeHtml(dc.char)}</p>`);
        }
      }
      if (pHtml) htmlParts.push(pHtml);

      // Handle intermediate section breaks (<w:pPr>/<w:sectPr type="nextPage|oddPage|evenPage">)
      const pSectPr = pPrEl ? findChild(pPrEl, 'sectPr') : null;
      if (pSectPr) {
        const secType = (getAttr(findChild(pSectPr, 'type'), 'val') || 'nextPage').toLowerCase();
        if (secType !== 'continuous') {
          htmlParts.push('<div class="page-break" data-break-page="true" style="page-break-before: always;"></div>');
        }
      }
    } else if (tagName === 'tbl') {
      if (pendingDropCap) {
        htmlParts.push(`<p>${escapeHtml(pendingDropCap.char)}</p>`);
        pendingDropCap = null;
      }
      const tblHtml = processTableElement(
        el, relsMap, mediaMap, chartModels, diagramModels, textRunsAccum,
        numberingDefs, commentsMap, styleRegistry, activeComments, fieldState,
        footnotesMap, endnotesMap, usedNotes, refCollector
      );
      if (tblHtml) htmlParts.push(tblHtml);
    }
  }
  if (pendingDropCap) {
    htmlParts.push(`<p>${escapeHtml(pendingDropCap.char)}</p>`);
  }

  if (usedNotes.length > 0) {
    const orderedNotes = [
      ...usedNotes.filter((n) => n.type === 'footnote'),
      ...usedNotes.filter((n) => n.type === 'endnote'),
    ];
    orderedNotes.forEach((note, idx) => {
      const isEnd = note.type === 'endnote';
      const borderTop = idx === 0 ? `border-top: ${isEnd ? '1.5px solid #2563EB' : '1px solid #CBD5E1'}; padding-top: 2px; ` : '';
      const markerColor = isEnd ? '#2563EB' : '#DC2626';
      const displayLabel = isEnd ? `[${note.label}] ` : `${note.label} `;
      htmlParts.push(
        `<p data-ref-type="${note.type}" data-note-id="${escapeHtml(note.id)}" data-note-index="${note.num}" data-p-bookmark="${escapeHtml(note.id)}" data-spacing-before-twips="${idx === 0 ? 240 : 70}" data-spacing-after-twips="80" style="${borderTop}font-size: 9.5pt; color: #475569;"><a href="#ref-${escapeHtml(note.id)}" class="doc-link" style="color: ${markerColor}; font-weight: bold; text-decoration: none;">${escapeHtml(displayLabel)}</a><span>${escapeHtml(note.text)}</span></p>`
      );
    });
  }

  const refMetaAttrs: string[] = [];
  if (Object.keys(importedCitations).length > 0) {
    refMetaAttrs.push(`data-citations="${escapeHtml(JSON.stringify(importedCitations))}"`);
  }
  if (importedCitationStyle) {
    refMetaAttrs.push(`data-citation-style="${escapeHtml(importedCitationStyle)}"`);
  }
  if (importedFnOpts) {
    refMetaAttrs.push(`data-footnote-opts="${escapeHtml(JSON.stringify(importedFnOpts))}"`);
  }
  if (importedEnOpts) {
    refMetaAttrs.push(`data-endnote-opts="${escapeHtml(JSON.stringify(importedEnOpts))}"`);
  }
  if (refCollector.indexEntries.length > 0) {
    refMetaAttrs.push(`data-index-entries="${escapeHtml(JSON.stringify(refCollector.indexEntries))}"`);
  }
  if (refCollector.authorities.length > 0) {
    refMetaAttrs.push(`data-authorities="${escapeHtml(JSON.stringify(refCollector.authorities))}"`);
  }
  if (refMetaAttrs.length > 0) {
    htmlParts.push(`<div class="doc-ref-metadata" style="display:none;" ${refMetaAttrs.join(' ')}></div>`);
  }

  const htmlContent = htmlParts.join('');
  const cleanTitle = fileName.replace(/\.[^/.]+$/, '') || 'Document';

  return {
    title: cleanTitle,
    htmlContent: htmlContent || '<p></p>',
    rawText: textRunsAccum.join(' ').replace(/\s+/g, ' ').trim(),
    metadata: {
      margins,
      orientation,
      pageSize,
      ...(columns > 1 ? { columns, ...(columnGap ? { columnGap } : {}), columnLineBetween } : {}),
      ...(showHeader ? { headerText, showHeader } : {}),
      ...(showFooter ? { footerText, showFooter } : {}),
      ...(pageNumberFormat !== 'none' ? { pageNumberFormat, pageNumberPosition } : {}),
      ...(pageColor ? { pageColor } : {}),
      ...(watermark ? { watermark } : {}),
      ...(isProtected ? { isProtected } : {}),
      ...(pageBorder ? { pageBorder } : {}),
    },
  };
}

/**
 * Extracts ChartDataModel from an OpenXML chart XML document.
 */
function parseChartXml(doc: Document): ChartDataModel {
  let title = 'Chart';
  const titleEl = findDescendant(doc, 'title');
  if (titleEl) {
    const t = findDescendant(titleEl, 't') || findDescendant(titleEl, 'v');
    if (t && t.textContent) title = t.textContent.trim();
  } else {
    const titleT = findDescendant(doc, 't');
    if (titleT && titleT.textContent) {
      title = titleT.textContent.trim();
    }
  }

  let type: 'column' | 'bar' | 'line' | 'pie' | 'doughnut' | 'area' = 'column';
  if (findDescendant(doc, 'barChart')) {
    const barDir = getAttr(findDescendant(doc, 'barDir'), 'val');
    type = barDir === 'bar' ? 'bar' : 'column';
  } else if (findDescendant(doc, 'lineChart')) {
    type = 'line';
  } else if (findDescendant(doc, 'pieChart')) {
    type = 'pie';
  } else if (findDescendant(doc, 'doughnutChart')) {
    type = 'doughnut';
  } else if (findDescendant(doc, 'areaChart')) {
    type = 'area';
  }

  const categories: string[] = [];
  const cat = findDescendant(doc, 'cat');
  if (cat) {
    const catPts = findDescendants(cat, 'pt');
    for (const pt of catPts) {
      const v = findDescendant(pt, 'v')?.textContent?.trim();
      if (v) categories.push(v);
    }
  }
  if (categories.length === 0) {
    categories.push('Q1', 'Q2', 'Q3', 'Q4');
  }

  const series: { name: string; values: number[]; color: string }[] = [];
  const serElements = findDescendants(doc, 'ser');
  serElements.forEach((ser, idx) => {
    const tx = findDescendant(ser, 'tx');
    const sName = findDescendant(tx || ser, 'v')?.textContent?.trim() || `Series ${idx + 1}`;
    const val = findDescendant(ser, 'val');
    const valPts = val ? findDescendants(val, 'pt') : [];
    const vals = valPts.map((pt) => {
      const v = findDescendant(pt, 'v')?.textContent?.trim();
      return v ? parseFloat(v) || 0 : 0;
    });

    const finalVals = vals.length > 0 ? vals : [10 + idx * 5, 20 + idx * 3, 30 + idx * 4, 40 + idx * 2];
    const srgb = findDescendant(ser, 'srgbClr');
    const hexVal = srgb ? getAttr(srgb, 'val') : null;
    const color = hexVal ? `#${hexVal}` : DEFAULT_CHART_COLORS[idx % DEFAULT_CHART_COLORS.length];

    series.push({
      name: sName,
      values: finalVals,
      color,
    });
  });

  if (series.length === 0) {
    series.push({
      name: 'Series 1',
      values: [4.3, 2.5, 3.5, 4.5],
      color: '#4472C4',
    });
  }

  const legend = findDescendant(doc, 'legend');
  const showLegend = Boolean(legend);
  const legendPos = getAttr(findDescendant(legend || doc, 'legendPos'), 'val') || 'right';

  return {
    type,
    title,
    categories,
    series,
    showLegend,
    legendPosition: legendPos,
  };
}

/**
 * Extracts SmartArtDataModel from an OpenXML diagram data XML document.
 */
function parseDiagramXml(doc: Document): SmartArtDataModel {
  const items: { id: string; text: string; level: number }[] = [];
  const ptElements = findDescendants(doc, 'pt');

  ptElements.forEach((pt, idx) => {
    const type = getAttr(pt, 'type');
    if (type === 'doc') return;

    const tNodes = findDescendants(pt, 't');
    const text = tNodes.map((t) => t.textContent || '').join(' ').trim();
    if (text) {
      items.push({
        id: `sa-item-${idx}`,
        text,
        level: 0,
      });
    }
  });

  if (items.length === 0) {
    items.push(
      { id: 'sa-item-1', text: 'Plan', level: 0 },
      { id: 'sa-item-2', text: 'Build', level: 0 },
      { id: 'sa-item-3', text: 'Test', level: 0 }
    );
  }

  return {
    layout: 'basic_list',
    theme: 'colorful',
    items,
  };
}

interface CrossParagraphFieldState {
  depth: number;
  inResult: boolean;
  instr: string;
  resultHtml: string[];
}

function extractMathTextFromEl(mathEl: Element): string {
  const parts: string[] = [];
  const walkMath = (el: Element) => {
    const local = (el.localName || el.nodeName).toLowerCase().replace(/^[a-z]+:/, '');
    if (local === 't') {
      if (el.textContent) parts.push(el.textContent);
      return;
    }
    if (local === 'f') {
      const num = findChild(el, 'num');
      const den = findChild(el, 'den');
      parts.push(`(${num ? extractMathTextFromEl(num) : ''})/(${den ? extractMathTextFromEl(den) : ''})`);
      return;
    }
    if (local === 'ssup') {
      const e = findChild(el, 'e');
      const sup = findChild(el, 'sup');
      parts.push(`${e ? extractMathTextFromEl(e) : ''}^${sup ? extractMathTextFromEl(sup) : ''}`);
      return;
    }
    if (local === 'ssub') {
      const e = findChild(el, 'e');
      const sub = findChild(el, 'sub');
      parts.push(`${e ? extractMathTextFromEl(e) : ''}_${sub ? extractMathTextFromEl(sub) : ''}`);
      return;
    }
    if (local === 'rad') {
      const e = findChild(el, 'e');
      parts.push(`√(${e ? extractMathTextFromEl(e) : ''})`);
      return;
    }
    for (const c of Array.from(el.childNodes || [])) {
      if (c.nodeType === 1) walkMath(c as Element);
    }
  };
  walkMath(mathEl);
  return parts.join('');
}

/**
 * Processes a `<w:p>` paragraph element into HTML with inline Word styles.
 */
function processParagraphElement(
  pEl: Element,
  relsMap: Map<string, Relationship>,
  mediaMap: Map<string, string>,
  chartModels: Map<string, ChartDataModel>,
  diagramModels: Map<string, SmartArtDataModel>,
  textRunsAccum: string[],
  numberingDefs: NumberingDefs = defaultNumberingDefs,
  commentsMap: Map<string, CommentMeta> = new Map(),
  styleRegistry: StyleRegistry = defaultStyleRegistry,
  activeComments: Set<string> = new Set<string>(),
  fieldState: CrossParagraphFieldState = { depth: 0, inResult: false, instr: '', resultHtml: [] },
  footnotesMap: Map<string, string> = new Map(),
  endnotesMap: Map<string, string> = new Map(),
  usedNotes: { type: 'footnote' | 'endnote'; id: string; num: number; label: string; text: string }[] = [],
  refCollector?: RefImportCollector
): string {
  const sdtGallery = (typeof pEl.getAttribute === 'function' ? pEl.getAttribute('data-signet-gallery') : '') || '';
  const hasSdtCitation = typeof pEl.getAttribute === 'function' && pEl.getAttribute('data-signet-citation') === 'true';
  let paraBookmark = '';
  let paraCaptionSeqLabel = '';
  let paraIndexHeader = false;
  let paraToaHeader = false;
  const allT = findDescendants(pEl, 't');
  const hasTab = findDescendants(pEl, 'tab').length > 0 || findDescendants(pEl, 'ptab').length > 0;
  const unwrappedChildren = unwrapStructuralElements(pEl);
  const directMediaEls = unwrappedChildren.flatMap((c) => {
    const local = (c.localName || c.nodeName).toLowerCase().replace(/^[a-z]+:/, '');
    if (local === 'r') return unwrapStructuralElements(c);
    return [c];
  });
  const hasDirectDrawingOrPict = directMediaEls.some((el) => {
    const local = (el.localName || el.nodeName).toLowerCase().replace(/^[a-z]+:/, '');
    return local === 'drawing' || local === 'pict';
  });

  // Check if paragraph is solely a page break (no text and no drawings)
  const pageBrs = findDescendants(pEl, 'br').filter((b) => getAttr(b, 'type') === 'page');
  if (
    pageBrs.length > 0 &&
    !hasDirectDrawingOrPict &&
    !allT.some((t) => Boolean(t.textContent && t.textContent.trim().length > 0))
  ) {
    return '<div class="page-break" data-break-page="true" style="page-break-before: always;"></div>';
  }

  const pPr = findChild(pEl, 'pPr');
  const pStyle = pPr ? (getAttr(findChild(pPr, 'pStyle'), 'val') || '') : '';
  const resolvedStyle = styleRegistry.resolveParagraph(pStyle || undefined);
  const directPPr = extractPPrFromEl(pPr);
  const directParaRPr = extractRPrFromEl(pPr ? findChild(pPr, 'rPr') : null, styleRegistry.themeFonts);

  const mergedTabStops = mergeTabStops(resolvedStyle.pPr.tabStops, directPPr.tabStops, directPPr.clearedTabPositions);
  const mergedPPr: ResolvedParaProps = {
    ...resolvedStyle.pPr,
    ...directPPr,
    tabStops: mergedTabStops,
    tabStopsTwips: mergedTabStops ? mergedTabStops.map((t) => t.posTwips) : undefined,
  };
  const mergedParaRPr: ResolvedRunProps = {
    ...resolvedStyle.rPr,
    ...directParaRPr,
  };

  let alignment: 'left' | 'center' | 'right' | 'justify' = mergedPPr.alignment || 'left';
  let headingLevel = 0;
  if (/heading\s*1/i.test(pStyle) || pStyle === 'Heading1' || /^title$/i.test(pStyle)) headingLevel = 1;
  else if (/heading\s*2/i.test(pStyle) || pStyle === 'Heading2' || /^subtitle$/i.test(pStyle)) headingLevel = 2;
  else if (/heading\s*3/i.test(pStyle) || pStyle === 'Heading3') headingLevel = 3;
  else if (/heading\s*4/i.test(pStyle) || pStyle === 'Heading4') headingLevel = 4;
  else if (/heading\s*5/i.test(pStyle) || pStyle === 'Heading5') headingLevel = 5;
  else if (/heading\s*6/i.test(pStyle) || pStyle === 'Heading6') headingLevel = 6;

  const beforeTwips = mergedPPr.beforeTwips ?? 0;
  const afterTwips = mergedPPr.afterTwips ?? 0;
  const lineTwips = mergedPPr.lineTwips ?? 240;
  const lineRule: 'auto' | 'exact' | 'atLeast' = mergedPPr.lineRule || 'auto';
  const spaceBeforePx = Math.round(beforeTwips / 15);
  const spaceAfterPx = Math.round(afterTwips / 15);
  const lineSpacing =
    lineRule === 'exact' || lineRule === 'atLeast'
      ? `${Math.round((lineTwips / 15) * 10) / 10}px`
      : (lineTwips / 240).toFixed(3).replace(/\.?0+$/, '');

  let indentLeftTwips = mergedPPr.indentLeftTwips ?? 0;
  const indentRightTwips = mergedPPr.indentRightTwips ?? 0;
  let firstLineTwips = mergedPPr.firstLineTwips ?? 0;
  const tabStopsTwips = mergedPPr.tabStopsTwips;
  const tabStops = mergedPPr.tabStops;

  // If paragraph ONLY contains drawing(s) or pict(s) without text/tabs, preserve pPr alignment & spacing
  const hasVisibleText = allT.some((t) => Boolean(t.textContent && t.textContent.trim().length > 0));
  if (!hasVisibleText && !hasTab && hasDirectDrawingOrPict) {
    const mediaHtmlParts: string[] = [];
    const ctxOpts = {
      defaultAlign: alignment !== 'left' ? alignment : undefined,
      spacingBeforeTwips: beforeTwips,
      spacingAfterTwips: afterTwips,
    };
    for (const mEl of directMediaEls) {
      const mLocal = (mEl.localName || mEl.nodeName).toLowerCase().replace(/^[a-z]+:/, '');
      if (mLocal === 'drawing') {
        const illHtml = processDrawingElement(mEl, relsMap, mediaMap, chartModels, diagramModels, ctxOpts);
        if (illHtml) mediaHtmlParts.push(illHtml);
      } else if (mLocal === 'pict') {
        const pictHtml = processPictElement(mEl, relsMap, mediaMap, ctxOpts);
        if (pictHtml) mediaHtmlParts.push(pictHtml);
      }
    }
    if (mediaHtmlParts.length > 0) {
      return mediaHtmlParts.join('');
    }
  }

  let bgColor = '';
  let borderTop = '';
  let borderBottom = '';
  let borderLeft = '';
  let borderRight = '';

  let listPrefix = '';
  let isListItem = false;
  let listLevel = 0;
  let listType: 'bullet' | 'number' = 'bullet';
  let listStyle: NumberingFormatResult['listStyle'] = 'bullet';
  let listNumId = '';
  let listStart = 1;

  // Resolve list numbering from direct pPr/numPr OR inherited style numPr
  const directNumPr = pPr ? findChild(pPr, 'numPr') : null;
  const resolvedNumId = directNumPr ? getAttr(findChild(directNumPr, 'numId'), 'val') : mergedPPr.numId;
  const resolvedIlvlAttr = directNumPr ? getAttr(findChild(directNumPr, 'ilvl'), 'val') : undefined;
  const resolvedIlvl = resolvedIlvlAttr !== undefined && resolvedIlvlAttr !== null
    ? parseInt(resolvedIlvlAttr, 10)
    : (mergedPPr.ilvl ?? 0);

  if (resolvedNumId && resolvedNumId !== '0') {
    const info = numberingDefs.formatFor(resolvedNumId, isNaN(resolvedIlvl) ? 0 : resolvedIlvl);
    listPrefix = info.prefix;
    listLevel = isNaN(resolvedIlvl) ? 0 : resolvedIlvl;
    listType = info.isBullet ? 'bullet' : 'number';
    listStyle = info.listStyle;
    listNumId = info.numId;
    listStart = info.start;
    isListItem = true;
    if (mergedPPr.indentLeftTwips === undefined) {
      indentLeftTwips = info.indentLeftTwips ?? ((listLevel + 1) * 720);
    }
    if (mergedPPr.firstLineTwips === undefined) {
      firstLineTwips = info.firstLineTwips ?? -360;
    }
  }

  const indentLeftPx = Math.round(indentLeftTwips / 15);
  const textIndentPx = Math.round(firstLineTwips / 15);

  if (pPr) {
    const shd = findChild(pPr, 'shd');
    if (shd) {
      const fill = resolveWordColorEl(shd, styleRegistry.themeFonts, 'fill');
      if (fill && fill !== '#FFFFFF') {
        bgColor = fill;
      }
    }

    const pBdr = findChild(pPr, 'pBdr');
    if (pBdr) {
      const parseBdrSide = (side: string) => {
        const sideEl = findChild(pBdr, side);
        if (!sideEl) return '';
        const val = getAttr(sideEl, 'val') || 'single';
        if (val === 'none' || val === 'nil') return '';
        const bCol = resolveWordColorEl(sideEl, styleRegistry.themeFonts, 'color') || '#185ABD';
        const bSz = parseInt(getAttr(sideEl, 'sz') || '8', 10);
        const borderStyle = val === 'dashed' ? 'dashed' : val === 'dotted' ? 'dotted' : 'solid';
        return `${Math.max(1, Math.round(bSz / 8))}px ${borderStyle} ${bCol}`;
      };
      borderTop = parseBdrSide('top');
      borderBottom = parseBdrSide('bottom');
      borderLeft = parseBdrSide('left');
      borderRight = parseBdrSide('right');
    }
  }

  const outputChunks: { kind: 'inline' | 'block'; html: string }[] = [];
  let spanParts: string[] = [];

  const flushInlineChunk = () => {
    if (spanParts.length > 0) {
      outputChunks.push({ kind: 'inline', html: spanParts.join('') });
      spanParts = [];
    }
  };

  const pushSpanPiece = (htmlPiece: string) => {
    if (!htmlPiece) return;
    const latestCommentId =
      activeComments.size > 0
        ? Array.from(activeComments)
            .reverse()
            .find((cid) => !commentsMap.get(cid)?.isReply) || null
        : null;
    if (latestCommentId) {
      const cMeta = commentsMap.get(latestCommentId);
      const cText = escapeHtml(cMeta?.text || 'Comment');
      const cAuthor = escapeHtml(cMeta?.author || 'Reviewer');
      const cDate = escapeHtml(cMeta?.date || '');
      const cResolved = cMeta?.resolved ? 'true' : 'false';
      const cRepliesAttr =
        cMeta?.replies && cMeta.replies.length > 0
          ? ` data-replies="${escapeHtml(JSON.stringify(cMeta.replies))}"`
          : '';
      spanParts.push(
        `<span class="doc-comment-highlight" data-comment-id="comment-${escapeHtml(latestCommentId)}" data-comment="${cText}" data-author="${cAuthor}" data-date="${cDate}" data-timestamp="${cDate}" data-resolved="${cResolved}"${cRepliesAttr} style="background-color: #FEF08A; border-bottom: 2px solid #EAB308;">${htmlPiece}</span>`
      );
    } else {
      spanParts.push(htmlPiece);
    }
  };

  const renderFieldInstr = (instr: string, fallbackHtml: string): string => {
    const upper = instr.toUpperCase().trim();
    if (upper.includes('MERGEFIELD')) {
      const m = instr.match(/MERGEFIELD\s+"?([^"\s\\*]+)"?/i);
      const fieldName = m ? m[1] : 'Field';
      return `<span class="docx-merge-field" data-merge-field="${escapeHtml(fieldName)}" style="background-color: rgba(199, 224, 244, 0.75); color: #1e3a8a; padding: 1px 4px; border-radius: 2px;">«${escapeHtml(fieldName)}»</span>`;
    }
    if (upper.startsWith('NEXT')) {
      return `<span class="docx-merge-field docx-rule-next" data-merge-rule="NextRecord" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«NextRecord»</span>`;
    }
    if (upper.includes('MERGEREC')) {
      return `<span class="docx-merge-field" data-merge-field="MergeRecordNumber" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«MergeRecordNumber»</span>`;
    }
    if (upper.includes('MERGESEQ')) {
      return `<span class="docx-merge-field" data-merge-field="MergeSequenceNumber" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«MergeSequenceNumber»</span>`;
    }
    if (upper.startsWith('IF ')) {
      const ruleStr = instr.replace(/^IF\s+/i, '').trim();
      return `<span class="docx-merge-field docx-rule-if" data-merge-rule="IF" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«IF:${escapeHtml(ruleStr)}»</span>`;
    }
    if (upper.startsWith('DATE') || upper.startsWith('TIME')) {
      const fmtMatch = instr.match(/\\@\s*"([^"]+)"/i);
      const fmt = fmtMatch ? fmtMatch[1] : 'M/d/yyyy';
      const plain = fallbackHtml.replace(/<[^>]+>/g, '').trim() || new Date().toLocaleDateString();
      return `<span class="doc-date-field" data-date-format="${escapeHtml(fmt)}" data-auto-update="true">${escapeHtml(plain)}</span>`;
    }
    if (upper.startsWith('HYPERLINK')) {
      const bmMatch = instr.match(/HYPERLINK\s+\\l\s+"([^"]+)"/i);
      const urlMatch = instr.match(/HYPERLINK\s+"([^"]+)"/i);
      const href = bmMatch ? `#${bmMatch[1]}` : (urlMatch ? urlMatch[1] : '#');
      return `<a href="${escapeHtml(href)}" class="doc-link" style="color: #185ABD; text-decoration: underline;">${fallbackHtml || escapeHtml(href)}</a>`;
    }
    if (upper.startsWith('CITATION')) {
      const citMatch = instr.match(/CITATION\s+"?([^"\s\\]+)"?/i);
      const citTag = citMatch ? citMatch[1] : 'src-1';
      const stName = refCollector?.citationStyle || 'APA';
      const plain = fallbackHtml.replace(/<[^>]+>/g, '').trim() || `(${citTag})`;
      return `<span class="doc-citation" data-citation-id="${escapeHtml(citTag)}" data-citation-style="${escapeHtml(stName)}">${escapeHtml(plain)}</span>`;
    }
    if (upper.startsWith('SEQ ')) {
      const seqMatch = instr.match(/SEQ\s+"?([^"\s\\]+)"?/i);
      const seqLabel = seqMatch ? seqMatch[1] : 'Figure';
      paraCaptionSeqLabel = seqLabel;
      const plain = fallbackHtml.replace(/<[^>]+>/g, '').trim() || '1';
      return `<span class="doc-caption-seq" data-caption-seq="${escapeHtml(seqLabel)}">${escapeHtml(plain)}</span>`;
    }
    if (upper.startsWith('REF ') || upper.startsWith('PAGEREF ')) {
      const isPage = upper.startsWith('PAGEREF ');
      const refMatch = instr.match(/(?:PAGE)?REF\s+"?([^"\s\\]+)"?/i);
      const anchor = refMatch ? refMatch[1] : '';
      const plain = fallbackHtml.replace(/<[^>]+>/g, '').trim() || anchor || '1';
      if (anchor) {
        return `<a href="#${escapeHtml(anchor)}" class="doc-link" data-xref-anchor="${escapeHtml(anchor)}" data-xref-format="${isPage ? 'page' : 'text'}" style="color: #185ABD; text-decoration: underline;">${escapeHtml(plain)}</a>`;
      }
      return fallbackHtml;
    }
    if (upper.startsWith('XE ')) {
      const xeMatch = instr.match(/XE\s+"([^"]+)"/i);
      const rawXe = xeMatch ? xeMatch[1] : '';
      if (rawXe) {
        const [mainEntry, subentry] = rawXe.split(':');
        const boldPage = /\s\\b\b/i.test(instr);
        const italicPage = /\s\\i\b/i.test(instr);
        if (refCollector && mainEntry) {
          refCollector.indexEntries.push({
            id: `idx-imp-${refCollector.indexEntries.length + 1}`,
            mainEntry: mainEntry.trim(),
            ...(subentry?.trim() ? { subentry: subentry.trim() } : {}),
            page: 1,
            boldPage,
            italicPage,
          });
        }
        return `<span class="doc-xe-marker" data-xe-entry="${escapeHtml(mainEntry.trim())}"${subentry?.trim() ? ` data-xe-subentry="${escapeHtml(subentry.trim())}"` : ''}${boldPage ? ' data-xe-bold="true"' : ''}${italicPage ? ' data-xe-italic="true"' : ''}></span>`;
      }
      return '';
    }
    if (upper.startsWith('TA ')) {
      const lMatch = instr.match(/\\l\s+"([^"]+)"/i) || instr.match(/\\s\s+"([^"]+)"/i);
      const cMatch = instr.match(/\\c\s+(\d+)/i);
      const catNum = cMatch ? parseInt(cMatch[1], 10) : 1;
      const cat: 'cases' | 'statutes' | 'rules' | 'other' =
        catNum === 2 ? 'statutes' : catNum === 3 ? 'rules' : catNum === 4 ? 'other' : 'cases';
      const cite = lMatch ? lMatch[1] : '';
      if (cite) {
        if (refCollector) {
          refCollector.authorities.push({
            id: `auth-imp-${refCollector.authorities.length + 1}`,
            citation: cite,
            category: cat,
            page: 1,
          });
        }
        return `<span class="doc-ta-marker" data-ta-citation="${escapeHtml(cite)}" data-ta-category="${cat}"></span>`;
      }
      return '';
    }
    if (upper.startsWith('INDEX')) {
      paraIndexHeader = true;
      return fallbackHtml;
    }
    if (upper.startsWith('TOA')) {
      paraToaHeader = true;
      return fallbackHtml;
    }
    return fallbackHtml;
  };

  const processRun = (rEl: Element): string => {
    const rPr = findChild(rEl, 'rPr');
    const directRunProps = extractRPrFromEl(rPr, styleRegistry.themeFonts);
    const charStyleProps = directRunProps.rStyle ? styleRegistry.resolveRun(directRunProps.rStyle) : {};
    const fontFamily = directRunProps.fontFamily || charStyleProps.fontFamily || mergedParaRPr.fontFamily || '';
    const fontSizePt = directRunProps.fontSizePt || charStyleProps.fontSizePt || mergedParaRPr.fontSizePt || 0;
    const color = directRunProps.color || charStyleProps.color || mergedParaRPr.color || '';
    const isBold = directRunProps.bold !== undefined ? directRunProps.bold : (charStyleProps.bold !== undefined ? charStyleProps.bold : Boolean(mergedParaRPr.bold));
    const isItalic = directRunProps.italic !== undefined ? directRunProps.italic : (charStyleProps.italic !== undefined ? charStyleProps.italic : Boolean(mergedParaRPr.italic));
    const isUnderline = directRunProps.underline !== undefined ? directRunProps.underline : (charStyleProps.underline !== undefined ? charStyleProps.underline : Boolean(mergedParaRPr.underline));
    const isStrike = directRunProps.strike !== undefined ? directRunProps.strike : (charStyleProps.strike !== undefined ? charStyleProps.strike : Boolean(mergedParaRPr.strike));
    let isSub = false;
    let isSup = false;
    let highlight = directRunProps.backgroundColor || charStyleProps.backgroundColor || '';

    if (rPr) {
      const vertAlign = getAttr(findChild(rPr, 'vertAlign'), 'val');
      if (vertAlign === 'subscript') isSub = true;
      if (vertAlign === 'superscript') isSup = true;

      const hl = getAttr(findChild(rPr, 'highlight'), 'val');
      if (hl && hl !== 'none') {
        const hlColorMap: Record<string, string> = {
          yellow: '#FFFF00',
          green: '#00FF00',
          cyan: '#00FFFF',
          magenta: '#FF00FF',
          blue: '#0000FF',
          red: '#FF0000',
          darkBlue: '#000080',
          darkCyan: '#008080',
          darkGreen: '#008000',
          darkMagenta: '#800080',
          darkRed: '#800000',
          darkYellow: '#808000',
          darkGray: '#808080',
          lightGray: '#C0C0C0',
          black: '#000000',
        };
        highlight = hlColorMap[hl] || hl;
      }
    }

    const spanStyles: string[] = [];
    if (fontFamily) spanStyles.push(`font-family: '${fontFamily.replace(/["']/g, '')}';`);
    if (fontSizePt > 0) spanStyles.push(`font-size: ${fontSizePt}pt;`);
    if (color) spanStyles.push(`color: ${color};`);
    if (isBold) spanStyles.push('font-weight: bold;');
    if (isItalic) spanStyles.push('font-style: italic;');
    if (isUnderline) spanStyles.push('text-decoration: underline;');
    if (isStrike) spanStyles.push('text-decoration: line-through;');
    if (highlight) spanStyles.push(`background-color: ${highlight};`);

    const wrapStyledText = (rawText: string, preserveWs = false): string => {
      if (!rawText) return '';
      if (rawText !== '\t') textRunsAccum.push(rawText);
      let piece = escapeHtml(rawText);
      if (isSub) piece = `<sub>${piece}</sub>`;
      if (isSup) piece = `<sup>${piece}</sup>`;
      const extraCss = preserveWs ? ' white-space: pre-wrap;' : '';
      if (spanStyles.length > 0 || extraCss) {
        return `<span style="${spanStyles.join(' ')}${extraCss}">${piece}</span>`;
      }
      return piece;
    };

    const runParts: string[] = [];
    for (const rc of unwrapStructuralElements(rEl)) {
      const rcName = (rc.localName || rc.nodeName).toLowerCase().replace(/^[a-z]+:/, '');

      if (rcName === 'drawing') {
        const ill = processDrawingElement(rc, relsMap, mediaMap, chartModels, diagramModels, {
          defaultAlign: alignment !== 'left' ? alignment : undefined,
        });
        if (ill) {
          // If inside mixed text+drawing paragraph, emit inline <img> or split block cleanly
          if (ill.startsWith('<div class="doc-illustration')) {
            if (runParts.length > 0) {
              spanParts.push(runParts.join(''));
              runParts.length = 0;
            }
            flushInlineChunk();
            outputChunks.push({ kind: 'block', html: ill });
          } else {
            const innerImg = ill.replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '');
            runParts.push(innerImg);
          }
        }
      } else if (rcName === 'pict') {
        const pictHtml = processPictElement(rc, relsMap, mediaMap, {
          defaultAlign: alignment !== 'left' ? alignment : undefined,
        });
        if (pictHtml) {
          if (pictHtml.startsWith('<div class="doc-illustration')) {
            if (runParts.length > 0) {
              spanParts.push(runParts.join(''));
              runParts.length = 0;
            }
            flushInlineChunk();
            outputChunks.push({ kind: 'block', html: pictHtml });
          } else {
            const innerImg = pictHtml.replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '');
            runParts.push(innerImg);
          }
        }
      } else if (rcName === 'br' || rcName === 'cr') {
        const brType = rcName === 'br' ? getAttr(rc, 'type') : null;
        if (brType === 'page') {
          if (runParts.length > 0) {
            spanParts.push(runParts.join(''));
            runParts.length = 0;
          }
          flushInlineChunk();
          outputChunks.push({ kind: 'block', html: '<div class="page-break" data-break-page="true" style="page-break-before: always;"></div>' });
        } else if (brType === 'column') {
          if (runParts.length > 0) {
            spanParts.push(runParts.join(''));
            runParts.length = 0;
          }
          flushInlineChunk();
          outputChunks.push({ kind: 'block', html: '<div class="column-break" style="break-after: column; -webkit-column-break-after: always; height: 1px;"></div>' });
        } else {
          runParts.push('<br/>');
        }
      } else if (rcName === 'tab' || rcName === 'ptab') {
        runParts.push(wrapStyledText('\t', true));
      } else if (rcName === 't') {
        const txt = rc.textContent || '';
        if (txt) runParts.push(wrapStyledText(txt, /^\s|\s$| {2,}/.test(txt)));
      } else if (rcName === 'nobreakhyphen') {
        runParts.push(wrapStyledText('-'));
      } else if (rcName === 'footnotereference' || rcName === 'endnotereference') {
        const nid = getAttr(rc, 'id');
        if (nid) {
          const isEnd = rcName === 'endnotereference';
          const nText = isEnd ? endnotesMap.get(nid) : footnotesMap.get(nid);
          const sameTypeCount = usedNotes.filter((u) => u.type === (isEnd ? 'endnote' : 'footnote')).length + 1;
          const romanList = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
          const label = isEnd ? (romanList[sameTypeCount - 1] || String(sameTypeCount)) : String(sameTypeCount);
          const noteId = `${isEnd ? 'en' : 'fn'}-imp-${nid}`;
          if (nText !== undefined) {
            usedNotes.push({ type: isEnd ? 'endnote' : 'footnote', id: noteId, num: sameTypeCount, label, text: nText });
          }
          const colorHex = isEnd ? '#2563EB' : '#DC2626';
          runParts.push(
            `<span class="${isEnd ? 'doc-endnote-ref' : 'doc-footnote-ref'}" ${isEnd ? 'data-endnote-id' : 'data-footnote-id'}="${escapeHtml(noteId)}" style="color: ${colorHex}; font-weight: bold; vertical-align: super; font-size: 9pt;">${escapeHtml(nText !== undefined ? label : nid)}</span>`
          );
        }
      } else if (rcName === 'instrtext') {
        const instr = rc.textContent || '';
        const upper = instr.toUpperCase();
        if (upper.includes('MERGEFIELD')) {
          const m = instr.match(/MERGEFIELD\s+"?([^"\s\\*]+)"?/i);
          const fieldName = m ? m[1] : 'Field';
          runParts.push(`<span class="docx-merge-field" data-merge-field="${escapeHtml(fieldName)}" style="background-color: rgba(199, 224, 244, 0.75); color: #1e3a8a; padding: 1px 4px; border-radius: 2px;">«${escapeHtml(fieldName)}»</span>`);
        } else if (upper.includes('NEXT')) {
          runParts.push(`<span class="docx-merge-field docx-rule-next" data-merge-rule="NextRecord" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«NextRecord»</span>`);
        } else if (upper.includes('MERGEREC')) {
          runParts.push(`<span class="docx-merge-field" data-merge-field="MergeRecordNumber" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«MergeRecordNumber»</span>`);
        } else if (upper.includes('MERGESEQ')) {
          runParts.push(`<span class="docx-merge-field" data-merge-field="MergeSequenceNumber" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«MergeSequenceNumber»</span>`);
        } else if (upper.startsWith('IF ')) {
          const ruleStr = instr.replace(/^IF\s+/i, '').trim();
          runParts.push(`<span class="docx-merge-field docx-rule-if" data-merge-rule="IF" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«IF:${escapeHtml(ruleStr)}»</span>`);
        }
      }
    }

    return runParts.join('');
  };

  for (const cEl of unwrappedChildren) {
    const nodeName = (cEl.localName || cEl.nodeName).toLowerCase().replace(/^[a-z]+:/, '');

    if (nodeName === 'commentrangestart') {
      const cid = getAttr(cEl, 'id');
      if (cid) activeComments.add(cid);
      continue;
    }
    if (nodeName === 'commentrangeend') {
      const cid = getAttr(cEl, 'id');
      if (cid) activeComments.delete(cid);
      continue;
    }

    if (nodeName === 'ins') {
      const revId = getAttr(cEl, 'id') || `rev-${Date.now()}`;
      const author = escapeHtml(getAttr(cEl, 'author') || 'Author');
      const date = escapeHtml(getAttr(cEl, 'date') || '');
      const inner = findDescendants(cEl, 'r').map(processRun).join('');
      if (inner) {
        pushSpanPiece(
          `<ins class="doc-tracked-insert" data-revision-id="ins-${escapeHtml(revId)}" data-author="${author}" data-date="${date}" style="color: #059669; text-decoration: underline;">${inner}</ins>`
        );
      }
      continue;
    }

    if (nodeName === 'del') {
      const revId = getAttr(cEl, 'id') || `rev-${Date.now()}`;
      const author = escapeHtml(getAttr(cEl, 'author') || 'Author');
      const date = escapeHtml(getAttr(cEl, 'date') || '');
      const delTexts = findDescendants(cEl, 'delText').map((d) => escapeHtml(d.textContent || '')).join('');
      const inner = delTexts || findDescendants(cEl, 'r').map(processRun).join('');
      if (inner) {
        pushSpanPiece(
          `<del class="doc-tracked-delete" data-revision-id="del-${escapeHtml(revId)}" data-author="${author}" data-date="${date}" style="color: #E11D48; text-decoration: line-through;">${inner}</del>`
        );
      }
      continue;
    }

    if (nodeName === 'omath' || nodeName === 'omathpara') {
      const mathStr = extractMathTextFromEl(cEl).trim();
      if (mathStr) {
        textRunsAccum.push(mathStr);
        pushSpanPiece(`<span style="font-family: 'Cambria Math', 'Times New Roman', serif; font-style: italic;">${escapeHtml(mathStr)}</span>`);
      }
      continue;
    }

    if (nodeName === 'r') {
      const fldChar = findChild(cEl, 'fldChar');
      if (fldChar) {
        const fldType = getAttr(fldChar, 'fldCharType');
        if (fldType === 'begin') {
          fieldState.depth += 1;
          if (fieldState.depth === 1) {
            fieldState.inResult = false;
            fieldState.instr = '';
            fieldState.resultHtml = [];
          }
          continue;
        }
        if (fldType === 'separate' && fieldState.depth === 1) {
          fieldState.inResult = true;
          continue;
        }
        if (fldType === 'end' && fieldState.depth > 0) {
          if (fieldState.depth === 1) {
            const rendered = renderFieldInstr(fieldState.instr, fieldState.resultHtml.join(''));
            fieldState.depth = 0;
            fieldState.inResult = false;
            fieldState.instr = '';
            fieldState.resultHtml = [];
            pushSpanPiece(rendered);
          } else {
            fieldState.depth -= 1;
          }
          continue;
        }
      }

      if (fieldState.depth > 0) {
        if (!fieldState.inResult) {
          const instrEl = findChild(cEl, 'instrText');
          if (instrEl?.textContent) fieldState.instr += instrEl.textContent;
          continue;
        } else {
          const res = processRun(cEl);
          if (res) fieldState.resultHtml.push(res);
          continue;
        }
      }

      const res = processRun(cEl);
      if (res) pushSpanPiece(res);
      continue;
    }

    if (nodeName === 'hyperlink') {
      const rId = getAttr(cEl, 'id');
      const anchor = getAttr(cEl, 'anchor');
      const rel = rId ? relsMap.get(rId) : null;
      const targetUrl = rel?.target || (anchor ? `#${anchor}` : '#');
      const innerRuns = unwrapStructuralElements(cEl).filter(
        (x) => (x.localName || x.nodeName).toLowerCase().replace(/^[a-z]+:/, '') === 'r'
      );
      const linkContent = innerRuns.map(processRun).join('');
      const anchorAttr = anchor ? ` data-xref-anchor="${escapeHtml(anchor)}"` : '';
      pushSpanPiece(
        `<a href="${escapeHtml(targetUrl)}" class="doc-link"${anchorAttr} style="color: #185ABD; text-decoration: underline;">${linkContent || escapeHtml(targetUrl)}</a>`
      );
      continue;
    }

    if (nodeName === 'bookmarkstart') {
      const bmName = getAttr(cEl, 'name');
      if (bmName) {
        if (!paraBookmark) paraBookmark = bmName;
        if (!bmName.startsWith('_')) {
          pushSpanPiece(`<span id="bookmark-${escapeHtml(bmName)}" data-bookmark-name="${escapeHtml(bmName)}" class="doc-bookmark"></span>`);
        }
      }
      continue;
    }

    if (nodeName === 'fldsimple') {
      const instr = getAttr(cEl, 'instr') || '';
      const upperInstr = instr.toUpperCase().trim();
      const innerRuns = findChildren(cEl, 'r');
      const innerContent = innerRuns.map(processRun).join('');
      pushSpanPiece(renderFieldInstr(instr, innerContent));
      if (upperInstr.startsWith('DATE') || upperInstr.startsWith('TIME')) {
        // already handled via renderFieldInstr
      }
      continue;
    }
  }

  flushInlineChunk();

  const pStyles: string[] = [];
  if (alignment !== 'left') pStyles.push(`text-align: ${alignment};`);
  if (spaceBeforePx > 0) pStyles.push(`margin-top: ${spaceBeforePx}px;`);
  pStyles.push(`margin-bottom: ${spaceAfterPx}px;`);
  pStyles.push(`line-height: ${lineSpacing};`);
  if (indentLeftPx > 0) pStyles.push(`padding-left: ${indentLeftPx}px;`);
  if (indentRightTwips > 0) pStyles.push(`padding-right: ${Math.round(indentRightTwips / 15)}px;`);
  if (textIndentPx !== 0) pStyles.push(`text-indent: ${textIndentPx}px;`);
  if (mergedParaRPr.fontFamily) pStyles.push(`font-family: '${mergedParaRPr.fontFamily.replace(/["']/g, '')}', sans-serif;`);
  if (mergedParaRPr.fontSizePt) pStyles.push(`font-size: ${mergedParaRPr.fontSizePt}pt;`);
  if (mergedParaRPr.color) pStyles.push(`color: ${mergedParaRPr.color};`);
  if (headingLevel > 0) {
    pStyles.push(`font-weight: ${mergedParaRPr.bold ? 'bold' : 'normal'};`);
    pStyles.push(`font-style: ${mergedParaRPr.italic ? 'italic' : 'normal'};`);
    if (!mergedParaRPr.color) pStyles.push('color: #000000;');
  }
  if (bgColor) pStyles.push(`background-color: ${bgColor}; padding: 4px 8px; border-radius: 2px;`);
  if (borderLeft && borderTop && borderRight && borderBottom) {
    pStyles.push(`border: ${borderTop}; padding: 8px 12px; border-radius: 4px;`);
  } else {
    if (borderTop) pStyles.push(`border-top: ${borderTop}; padding-top: 2px;`);
    if (borderBottom) pStyles.push(`border-bottom: ${borderBottom}; padding-bottom: 2px;`);
    if (borderLeft) pStyles.push(`border-left: ${borderLeft}; padding-left: 10px;`);
    if (borderRight) pStyles.push(`border-right: ${borderRight}; padding-right: 10px;`);
  }

  const isCode = pStyle === 'Code' || pStyle === 'HTMLPreformatted' || /code|preformat|monospace/i.test(pStyle);
  const tabSpecAttr =
    tabStops && tabStops.length > 0
      ? `data-tab-specs="${tabStops.map((t) => `${t.posTwips}:${t.align}:${t.leader || 'none'}`).join(',')}"`
      : '';
  const listAttrs = isListItem
    ? ` data-list-type="${listType}" data-list-level="${listLevel}" data-list-style="${listStyle}" data-list-id="${escapeHtml(listNumId)}" data-list-start="${listStart}" data-list-prefix="${escapeHtml(listPrefix)}"`
    : '';
  const importedRefAttrs: string[] = [];
  if (paraBookmark) importedRefAttrs.push(`data-p-bookmark="${escapeHtml(paraBookmark)}"`);
  if (paraCaptionSeqLabel || /^caption$/i.test(pStyle)) {
    importedRefAttrs.push('data-ref-type="caption"');
    if (paraCaptionSeqLabel) importedRefAttrs.push(`data-caption-label="${escapeHtml(paraCaptionSeqLabel)}"`);
  } else if (sdtGallery === 'Table of Contents' || /^TOC\s*\d/i.test(pStyle)) {
    importedRefAttrs.push('data-ref-type="toc-item"');
    const tocLvMatch = pStyle.match(/TOC\s*(\d)/i);
    if (tocLvMatch) importedRefAttrs.push(`data-toc-level="${tocLvMatch[1]}"`);
  } else if (sdtGallery === 'Bibliographies' || /^Bibliography$/i.test(pStyle)) {
    importedRefAttrs.push('data-ref-type="bib-item"');
  } else if (paraIndexHeader) {
    importedRefAttrs.push('data-ref-type="index-header"');
  } else if (paraToaHeader) {
    importedRefAttrs.push('data-ref-type="toa-header"');
  } else if (hasSdtCitation) {
    importedRefAttrs.push('data-has-citation="true"');
  }

  const docxMetricAttrs = [
    `data-spacing-before-twips="${beforeTwips}"`,
    `data-spacing-after-twips="${afterTwips}"`,
    `data-line-twips="${lineTwips}"`,
    `data-line-rule="${lineRule}"`,
    indentLeftTwips ? `data-indent-left-twips="${indentLeftTwips}"` : '',
    indentRightTwips ? `data-indent-right-twips="${indentRightTwips}"` : '',
    firstLineTwips ? `data-first-line-twips="${firstLineTwips}"` : '',
    tabStopsTwips && tabStopsTwips.length > 0 ? `data-tab-stops="${tabStopsTwips.join(',')}"` : '',
    tabSpecAttr,
    mergedPPr.contextualSpacing ? `data-contextual-spacing="true"` : '',
    mergedPPr.pageBreakBefore ? `data-page-break-before="true"` : '',
    mergedPPr.keepNext ? `data-keep-next="true"` : '',
    mergedPPr.keepLines ? `data-keep-lines="true"` : '',
    ...importedRefAttrs,
  ].filter(Boolean).join(' ');
  const metricAttrStr = docxMetricAttrs ? ` ${docxMetricAttrs}` : '';
  const styleAttr = pStyles.length > 0 ? ` style="${pStyles.join(' ')}"` : '';

  const tag =
    headingLevel >= 1 && headingLevel <= 6 ? `h${headingLevel}` : 'p';

  if (outputChunks.length === 0) {
    const emptyBody = isListItem && listPrefix
      ? `<span class="doc-list-marker" style="display: inline-block; min-width: 20px; font-weight: 500; user-select: none;">${escapeHtml(listPrefix)}</span>`
      : '';
    if (isCode) return `<pre class="doc-code-block" data-code-block="true"${metricAttrStr}${styleAttr}><code>${emptyBody}</code></pre>`;
    return `<${tag}${listAttrs}${metricAttrStr}${styleAttr}>${emptyBody}</${tag}>`;
  }

  let usedListPrefix = false;
  const renderedParts = outputChunks.map((chunk) => {
    if (chunk.kind === 'block') return chunk.html;
    let bodyHtml = chunk.html;
    if (!usedListPrefix && isListItem && listPrefix) {
      usedListPrefix = true;
      bodyHtml = `<span class="doc-list-marker" style="display: inline-block; min-width: 20px; font-weight: 500; user-select: none;">${escapeHtml(listPrefix)}</span>${bodyHtml}`;
    }
    if (isCode) {
      return `<pre class="doc-code-block" data-code-block="true"${metricAttrStr}${styleAttr}><code>${bodyHtml}</code></pre>`;
    }
    return `<${tag}${listAttrs}${metricAttrStr}${styleAttr}>${bodyHtml}</${tag}>`;
  });

  return renderedParts.join('');
}

/**
 * Processes `<w:drawing>` containing illustrations, shapes, charts, or images.
 */
function processDrawingElement(
  drawing: Element,
  relsMap: Map<string, Relationship>,
  mediaMap: Map<string, string>,
  chartModels: Map<string, ChartDataModel>,
  diagramModels: Map<string, SmartArtDataModel>,
  ctxOpts?: { defaultAlign?: string; spacingBeforeTwips?: number; spacingAfterTwips?: number }
): string | null {
  const extent = findDescendant(drawing, 'extent');
  const cx = parseInt(getAttr(extent, 'cx') || '4572000', 10);
  const cy = parseInt(getAttr(extent, 'cy') || '2286000', 10);
  const widthPx = Math.max(8, Math.round(cx / 9525));
  const heightPx = Math.max(8, Math.round(cy / 9525));

  const docPr = findDescendant(drawing, 'docPr');
  const descr = getAttr(docPr, 'descr') || '';
  const title = getAttr(docPr, 'title') || getAttr(docPr, 'name') || '';

  // 1. Extract DrawingML Text Wrapping & Offsets (<wp:anchor>)
  const anchor = findDescendant(drawing, 'anchor');
  let wrapMode = 'inline';
  let posX: number | null = null;
  let posY: number | null = null;
  let alignH: string | null = null;
  let alignV: string | null = null;
  let relativeH: string | null = null;
  let relativeV: string | null = null;
  let zIndex: number | null = null;

  if (anchor) {
    const relHAttr = parseInt(getAttr(anchor, 'relativeHeight') || '', 10);
    if (!isNaN(relHAttr) && relHAttr > 0) zIndex = relHAttr;
    const behindDoc = getAttr(anchor, 'behindDoc') === '1' || getAttr(anchor, 'behindDoc') === 'true';
    if (findDescendant(anchor, 'wrapSquare')) {
      wrapMode = 'square';
    } else if (findDescendant(anchor, 'wrapTight') || findDescendant(anchor, 'wrapThrough')) {
      wrapMode = 'tight';
    } else if (findDescendant(anchor, 'wrapTopAndBottom')) {
      wrapMode = 'top_bottom';
    } else if (findDescendant(anchor, 'wrapNone')) {
      wrapMode = behindDoc ? 'behind' : 'in_front';
    } else {
      wrapMode = 'square';
    }

    const posH = findDescendant(anchor, 'positionH');
    if (posH) {
      relativeH = getAttr(posH, 'relativeFrom') || 'column';
      const posOffset = findDescendant(posH, 'posOffset');
      if (posOffset && posOffset.textContent) {
        posX = Math.round(parseInt(posOffset.textContent, 10) / 9525);
      }
      const align = findDescendant(posH, 'align');
      if (align && align.textContent) {
        alignH = align.textContent.toLowerCase();
      }
    }

    const posV = findDescendant(anchor, 'positionV');
    if (posV) {
      relativeV = getAttr(posV, 'relativeFrom') || 'paragraph';
      const posOffset = findDescendant(posV, 'posOffset');
      if (posOffset && posOffset.textContent) {
        posY = Math.round(parseInt(posOffset.textContent, 10) / 9525);
      }
      const align = findDescendant(posV, 'align');
      if (align && align.textContent) {
        alignV = align.textContent.toLowerCase();
      }
    }
  } else if (ctxOpts?.defaultAlign) {
    alignH = ctxOpts.defaultAlign;
  }

  // 2. Extract Rotation & Flips (<a:xfrm>)
  const xfrm = findDescendant(drawing, 'xfrm');
  let rotation = 0;
  let flipH = false;
  let flipV = false;
  if (xfrm) {
    const rotAttr = getAttr(xfrm, 'rot');
    if (rotAttr) {
      rotation = Math.round(parseInt(rotAttr, 10) / 60000);
    }
    flipH = getAttr(xfrm, 'flipH') === '1' || getAttr(xfrm, 'flipH') === 'true';
    flipV = getAttr(xfrm, 'flipV') === '1' || getAttr(xfrm, 'flipV') === 'true';
  }

  // 2b. Extract Picture border (<pic:spPr>/<a:ln>) & Crop (<a:srcRect>)
  const picSpPr = findDescendant(drawing, 'spPr');
  let borderColorAttr = '';
  let borderWidthAttr = '';
  if (picSpPr) {
    const ln = findChild(picSpPr, 'ln');
    if (ln && !findChild(ln, 'noFill')) {
      const lnW = parseInt(getAttr(ln, 'w') || '12700', 10);
      const srgb = findDescendant(ln, 'srgbClr');
      const val = getAttr(srgb, 'val');
      if (val) {
        borderColorAttr = `data-border-color="#${val}"`;
        borderWidthAttr = `data-border-width="${Math.max(1, Math.round(lnW / 12700))}"`;
      }
    }
  }

  // 3. Extract Vector SVG (<asvg:svgBlip>)
  let vectorSvg: string | null = null;
  const svgBlip = findDescendant(drawing, 'svgBlip');
  if (svgBlip) {
    const svgEmbed = getAttr(svgBlip, 'embed') || '';
    const svgRel = relsMap.get(svgEmbed);
    if (svgRel) {
      const rawSvg = mediaMap.get(svgRel.target);
      if (rawSvg) {
        vectorSvg = rawSvg;
      }
    }
  }

  const commonDataAttrs = [
    wrapMode !== 'inline' ? `data-wrap="${wrapMode}"` : '',
    rotation ? `data-rotation="${rotation}"` : '',
    flipH ? `data-flip-h="true"` : '',
    flipV ? `data-flip-v="true"` : '',
    posX !== null ? `data-pos-x="${posX}"` : '',
    posY !== null ? `data-pos-y="${posY}"` : '',
    alignH ? `data-align-h="${alignH}"` : '',
    alignV ? `data-align-v="${alignV}"` : '',
    relativeH ? `data-relative-h="${relativeH}"` : '',
    relativeV ? `data-relative-v="${relativeV}"` : '',
    zIndex !== null ? `data-z-index="${zIndex}"` : '',
    borderColorAttr,
    borderWidthAttr,
    ctxOpts?.spacingBeforeTwips !== undefined ? `data-spacing-before-twips="${ctxOpts.spacingBeforeTwips}"` : '',
    ctxOpts?.spacingAfterTwips !== undefined ? `data-spacing-after-twips="${ctxOpts.spacingAfterTwips}"` : '',
    vectorSvg ? `data-vector-svg="${encodeURIComponent(vectorSvg)}"` : '',
  ].filter(Boolean).join(' ');

  // Case A: Explicit __ILLUSTRATION__ payload
  if (descr.startsWith('__ILLUSTRATION__:')) {
    try {
      const metaStr = decodeURIComponent(descr.slice('__ILLUSTRATION__:'.length));
      const meta = JSON.parse(metaStr);
      const illType = meta.type || 'smartart';
      const illId = meta.id || `ill-${Date.now()}`;
      const dataStr = encodeURIComponent(JSON.stringify(meta.data || {}));
      const containerClass =
        illType === 'smartart'
          ? 'smartart-container'
          : illType === 'chart'
          ? 'chart-container'
          : illType === 'equation'
          ? 'doc-math-equation'
          : 'doc-drawing-wrapper';

      return `<div class="doc-illustration ${containerClass}" data-illustration-type="${illType}" data-illustration-id="${illId}" data-illustration-data="${dataStr}" ${commonDataAttrs} style="width: ${meta.width || widthPx}px; height: ${meta.height || heightPx}px; margin: 16px auto;">${meta.html}</div>`;
    } catch (e) {
      console.warn('Failed to parse __ILLUSTRATION__ descr:', e);
    }
  }

  // Case B: Native MS Word Chart (<c:chart r:id="...">)
  const chartEl = findDescendant(drawing, 'chart');
  if (chartEl) {
    const rId = getAttr(chartEl, 'id') || '';
    const rel = relsMap.get(rId);
    if (rel) {
      const model = chartModels.get(rel.target);
      if (model) {
        const svg = generateChartHtml(
          model.type,
          model.title,
          model.showLegend,
          model.legendPosition,
          false,
          Math.round(widthPx * 0.75),
          Math.round(heightPx * 0.75),
          { categories: model.categories, series: model.series }
        );
        const dataStr = encodeURIComponent(JSON.stringify({
          chartType: model.type,
          title: model.title,
          showLegend: model.showLegend,
          legendPosition: model.legendPosition,
          chartData: { categories: model.categories, series: model.series }
        }));
        const illId = `chart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        return `<div class="doc-illustration chart-container" data-illustration-type="chart" data-illustration-id="${illId}" data-illustration-data="${dataStr}" ${commonDataAttrs} style="width: ${widthPx}px; height: ${heightPx}px; margin: 16px auto;">${svg}</div>`;
      }
    }
  }

  // Case C: Native MS Word Diagram / SmartArt (<dgm:relIds>)
  const diagEl = findDescendant(drawing, 'relIds');
  if (diagEl) {
    const dmId = getAttr(diagEl, 'dm') || '';
    const rel = relsMap.get(dmId);
    if (rel) {
      const model = diagramModels.get(rel.target);
      if (model) {
        const html = generateSmartArtHtml(model.layout as any, model.theme, model.items as any, widthPx, heightPx);
        const dataStr = encodeURIComponent(JSON.stringify(model));
        const illId = `smartart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        return `<div class="doc-illustration smartart-container" data-illustration-type="smartart" data-illustration-id="${illId}" data-illustration-data="${dataStr}" ${commonDataAttrs} style="width: ${widthPx}px; height: ${heightPx}px; margin: 16px auto;">${html}</div>`;
      }
    }
  }

  // Case D: DrawingML Shape / Textbox (<wps:wsp> or <a:sp>) or Canvas (<wpc:wpc>)
  const shapeEl = findDescendant(drawing, 'wsp') || findDescendant(drawing, 'sp') || findDescendant(drawing, 'wpc');
  if (shapeEl) {
    const txbxContent = findDescendant(shapeEl, 'txbxContent');
    const shapePs = txbxContent ? findChildren(txbxContent, 'p') : [];
    const shapeText = shapePs.length > 0
      ? shapePs.map((sp) => findDescendants(sp, 't').map((t) => t.textContent || '').join('')).join('\n').trim()
      : findDescendants(shapeEl, 't').map((t) => t.textContent || '').join('').trim();

    const spPr = findChild(shapeEl, 'spPr') || findDescendant(shapeEl, 'spPr');
    const prstGeom = spPr ? findChild(spPr, 'prstGeom') : findDescendant(drawing, 'prstGeom');
    const prst = prstGeom ? getAttr(prstGeom, 'prst') : (txbxContent ? 'rect' : null);

    if (prst) {
      const shapeDef = findShapeDefinition(prst) || findShapeDefinition('rect');
      if (shapeDef) {
        let fill = txbxContent ? '#FFFFFF' : '#4472C4';
        let stroke = '#2F5597';
        let strokeWidth = 1.5;
        if (spPr) {
          if (findChild(spPr, 'noFill')) {
            fill = 'transparent';
          } else {
            const solidFill = findChild(spPr, 'solidFill');
            const srgbClr = solidFill ? findDescendant(solidFill, 'srgbClr') : null;
            const val = getAttr(srgbClr, 'val');
            if (val) fill = `#${val}`;
          }
          const ln = findChild(spPr, 'ln');
          if (ln) {
            if (findChild(ln, 'noFill')) {
              stroke = 'transparent';
              strokeWidth = 0;
            } else {
              const lnW = getAttr(ln, 'w');
              if (lnW) strokeWidth = Math.max(1, Math.round(parseInt(lnW, 10) / 12700));
              const lnFill = findDescendant(ln, 'srgbClr');
              const val = getAttr(lnFill, 'val');
              if (val) stroke = `#${val}`;
            }
          }
        }

        const svg = renderShapeSvg(shapeDef, {
          width: widthPx,
          height: heightPx,
          fill,
          stroke,
          strokeWidth,
          text: shapeText,
        });
        const illId = `shape-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const dataStr = encodeURIComponent(
          JSON.stringify({
            shapeId: shapeDef.id,
            shapeName: shapeDef.name,
            prst: shapeDef.prst,
            category: shapeDef.category,
            fill,
            stroke,
            strokeWidth,
            text: shapeText,
          })
        );
        return `<div class="doc-illustration doc-shape-wrapper" data-illustration-type="shape" data-illustration-id="${illId}" data-illustration-data="${dataStr}" ${commonDataAttrs} style="width: ${widthPx}px; height: ${heightPx}px; margin: 16px auto;">${svg}</div>`;
      }
    }

    const blip = findDescendant(drawing, 'blip');
    const embedId = getAttr(blip, 'embed') || '';
    const rel = relsMap.get(embedId);
    const dataUrl = rel ? mediaMap.get(rel.target) : null;

    if (dataUrl) {
      const illId = `drawing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const dataStr = encodeURIComponent(JSON.stringify({ dataUrl, fill: '#FFFFFF', stroke: '#0078D4', strokeWidth: 1.5, shadow: true }));
      return `<div class="doc-illustration doc-drawing-wrapper" data-illustration-type="drawing" data-illustration-id="${illId}" data-illustration-data="${dataStr}" ${commonDataAttrs} style="width: ${widthPx}px; height: ${heightPx}px; margin: 16px auto;"><img src="${dataUrl}" alt="Drawing Canvas" style="max-width: 100%; height: auto; border: 1px solid #CBD5E1; border-radius: 4px;" /></div>`;
    }
  }

  // Case E: Image Blip (<a:blip r:embed="...">)
  const blip = findDescendant(drawing, 'blip');
  if (blip) {
    const embedId = getAttr(blip, 'embed') || '';
    const rel = relsMap.get(embedId);
    if (rel) {
      const dataUrl = mediaMap.get(rel.target);
      if (dataUrl) {
        if (title.toLowerCase().includes('drawing') || descr.toLowerCase().includes('drawing')) {
          const illId = `drawing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const dataStr = encodeURIComponent(JSON.stringify({ dataUrl }));
          return `<div class="doc-illustration doc-drawing-wrapper" data-illustration-type="drawing" data-illustration-id="${illId}" data-illustration-data="${dataStr}" ${commonDataAttrs} style="width: ${widthPx}px; height: ${heightPx}px; margin: 16px auto;"><img src="${dataUrl}" alt="Drawing" style="max-width: 100%; height: auto; border-radius: 4px;" /></div>`;
        }

        const imgAttrs = commonDataAttrs ? ` ${commonDataAttrs}` : '';
        const divAlign = alignH || 'left';
        const mTop = ctxOpts?.spacingBeforeTwips ? `${Math.round(ctxOpts.spacingBeforeTwips / 15)}px` : '0px';
        const mBottom = ctxOpts?.spacingAfterTwips !== undefined ? `${Math.round(ctxOpts.spacingAfterTwips / 15)}px` : '8px';
        return `<div style="text-align: ${divAlign}; margin-top: ${mTop}; margin-bottom: ${mBottom};"><img src="${dataUrl}" alt="${escapeHtml(title)}"${imgAttrs} width="${widthPx}" height="${heightPx}" style="max-width: 100%; height: auto; border-radius: 2px;" /></div>`;
      }
    }
  }

  return null;
}

/**
 * Processes `<w:pict>` legacy VML shapes and textboxes.
 */
function processPictElement(
  pict: Element,
  relsMap: Map<string, Relationship>,
  mediaMap: Map<string, string>,
  ctxOpts?: { defaultAlign?: string; spacingBeforeTwips?: number; spacingAfterTwips?: number }
): string | null {
  const sigLine = findDescendant(pict, 'signatureline');
  if (sigLine) {
    const suggestedSigner =
      getAttr(sigLine, 'suggestedsigner') ||
      sigLine.getAttribute('o:suggestedsigner') ||
      'Signer Name';
    const suggestedSignerTitle =
      getAttr(sigLine, 'suggestedsigner2') ||
      sigLine.getAttribute('o:suggestedsigner2') ||
      '';
    const suggestedSignerEmail =
      getAttr(sigLine, 'suggestedsigneremail') ||
      sigLine.getAttribute('o:suggestedsigneremail') ||
      '';
    const instructions =
      getAttr(sigLine, 'signinginstructions') ||
      sigLine.getAttribute('o:signinginstructions') ||
      '';
    const showSignDateAttr =
      getAttr(sigLine, 'showsigndate') || sigLine.getAttribute('o:showsigndate');
    const allowCommentsAttr =
      getAttr(sigLine, 'allowcomments') || sigLine.getAttribute('o:allowcomments');

    const cfg: SignatureLineConfig = {
      kind: 'signature_line',
      suggestedSigner,
      suggestedSignerTitle,
      suggestedSignerEmail,
      instructions,
      showSignDate: showSignDateAttr !== 'f' && showSignDateAttr !== 'false' && showSignDateAttr !== '0',
      allowComments: allowCommentsAttr === 't' || allowCommentsAttr === 'true' || allowCommentsAttr === '1',
      isSigned: false,
    };
    const w = 340;
    const h = 136;
    const html = buildSignatureLineHtml(cfg, w, h);
    const dataStr = encodeURIComponent(JSON.stringify(cfg));
    const illId = `sigline-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    return `<div class="doc-illustration doc-drawing-wrapper" data-illustration-type="drawing" data-illustration-id="${illId}" data-illustration-data="${dataStr}" style="width: ${w}px; height: ${h}px; margin: 16px auto;">${html}</div>`;
  }

  const imgData = findDescendant(pict, 'imagedata');
  if (imgData) {
    const id = getAttr(imgData, 'id') || '';
    const rel = relsMap.get(id);
    if (rel) {
      const dataUrl = mediaMap.get(rel.target);
      if (dataUrl) {
        const divAlign = ctxOpts?.defaultAlign || 'left';
        const alignAttr = ctxOpts?.defaultAlign ? ` data-align-h="${ctxOpts.defaultAlign}"` : '';
        const beforeAttr = ctxOpts?.spacingBeforeTwips !== undefined ? ` data-spacing-before-twips="${ctxOpts.spacingBeforeTwips}"` : '';
        const afterAttr = ctxOpts?.spacingAfterTwips !== undefined ? ` data-spacing-after-twips="${ctxOpts.spacingAfterTwips}"` : '';
        return `<div style="text-align: ${divAlign}; margin: 4px auto;"><img src="${dataUrl}" alt="Picture"${alignAttr}${beforeAttr}${afterAttr} style="max-width: 100%; height: auto;" /></div>`;
      }
    }
  }

  // VML Shapes (<v:rect>, <v:roundrect>, <v:oval>, <v:shape>) and <v:textbox>
  const vShape = findDescendant(pict, 'rect') || findDescendant(pict, 'roundrect') || findDescendant(pict, 'oval') || findDescendant(pict, 'shape');
  if (vShape) {
    const vTag = (vShape.localName || vShape.nodeName).toLowerCase();
    const prst = vTag.includes('oval') ? 'ellipse' : vTag.includes('roundrect') ? 'roundRect' : 'rect';
    const shapeDef = findShapeDefinition(prst) || findShapeDefinition('rect');
    const styleStr = getAttr(vShape, 'style') || '';
    const wMatch = styleStr.match(/width\s*:\s*([\d.]+)(pt|px|in)/i);
    const hMatch = styleStr.match(/height\s*:\s*([\d.]+)(pt|px|in)/i);
    const toPx = (m: RegExpMatchArray | null, defPx: number) => {
      if (!m) return defPx;
      const n = parseFloat(m[1]);
      if (isNaN(n)) return defPx;
      const unit = m[2].toLowerCase();
      return Math.round(unit === 'in' ? n * 96 : unit === 'pt' ? (n * 4) / 3 : n);
    };
    const wPx = Math.max(40, toPx(wMatch, 220));
    const hPx = Math.max(28, toPx(hMatch, 90));
    const fill = getAttr(vShape, 'fillcolor') || '#FFFFFF';
    const stroke = getAttr(vShape, 'strokecolor') || '#2F5597';
    const textbox = findDescendant(vShape, 'textbox');
    const vText = textbox ? findDescendants(textbox, 't').map((t) => t.textContent || '').join(' ').trim() : '';
    if (shapeDef) {
      const svg = renderShapeSvg(shapeDef, { width: wPx, height: hPx, fill, stroke, strokeWidth: 1.5, text: vText });
      const illId = `vml-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const dataStr = encodeURIComponent(JSON.stringify({ shapeId: shapeDef.id, prst: shapeDef.prst, fill, stroke, strokeWidth: 1.5, text: vText }));
      return `<div class="doc-illustration doc-shape-wrapper" data-illustration-type="shape" data-illustration-id="${illId}" data-illustration-data="${dataStr}" style="width: ${wPx}px; height: ${hPx}px; margin: 12px auto;">${svg}</div>`;
    }
  }
  return null;
}

/**
 * Processes a `<w:tbl>` table element with tblStyle, borders, margins, widths, and cell background shading.
 */
function processTableElement(
  tblEl: Element,
  relsMap: Map<string, Relationship>,
  mediaMap: Map<string, string>,
  chartModels: Map<string, ChartDataModel>,
  diagramModels: Map<string, SmartArtDataModel>,
  textRunsAccum: string[],
  numberingDefs: NumberingDefs = defaultNumberingDefs,
  commentsMap: Map<string, CommentMeta> = new Map(),
  styleRegistry: StyleRegistry = defaultStyleRegistry,
  activeComments: Set<string> = new Set<string>(),
  fieldState: CrossParagraphFieldState = { depth: 0, inResult: false, instr: '', resultHtml: [] },
  footnotesMap: Map<string, string> = new Map(),
  endnotesMap: Map<string, string> = new Map(),
  usedNotes: { type: 'footnote' | 'endnote'; id: string; num: number; label: string; text: string }[] = [],
  refCollector?: RefImportCollector
): string {
  const tblPr = findChild(tblEl, 'tblPr');
  let tblAlignment = 'left';
  let tblWidthCss = 'width: 100%;';
  const tblStyleId = tblPr ? (getAttr(findChild(tblPr, 'tblStyle'), 'val') || '') : '';
  const resolvedTblStyle = styleRegistry.resolveTable(tblStyleId || undefined);
  const tblBorders = tblPr ? extractTableBordersFromEl(findChild(tblPr, 'tblBorders'), styleRegistry.themeFonts) : undefined;
  const effectiveTblBorders = { ...(resolvedTblStyle.tblBorders || {}), ...(tblBorders || {}) };
  const tblCellMar = (tblPr ? extractCellMarginsFromEl(findChild(tblPr, 'tblCellMar')) : undefined) || resolvedTblStyle.tblCellMar;
  const tblLookEl = tblPr ? findChild(tblPr, 'tblLook') : null;
  const firstRowEnabled = tblLookEl ? getAttr(tblLookEl, 'firstRow') !== '0' : Boolean(resolvedTblStyle.firstRowShading);

  if (tblPr) {
    const jc = getAttr(findChild(tblPr, 'jc'), 'val');
    if (jc === 'center') tblAlignment = 'center';
    else if (jc === 'right' || jc === 'end') tblAlignment = 'right';
    else if (jc === 'left' || jc === 'start') tblAlignment = 'left';

    const tblW = findChild(tblPr, 'tblW');
    if (tblW) {
      const wVal = parseInt(getAttr(tblW, 'w') || '', 10);
      const wType = (getAttr(tblW, 'type') || 'dxa').toLowerCase();
      if (!isNaN(wVal) && wVal > 0) {
        if (wType === 'pct') tblWidthCss = `width: ${Math.min(100, Math.round(wVal / 50))}%;`;
        else if (wType === 'dxa') tblWidthCss = `width: ${Math.round(wVal / 15)}px;`;
      }
    }
  }

  // Extract table grid column widths
  const tblGrid = findChild(tblEl, 'tblGrid');
  const gridColWidths: number[] = [];
  if (tblGrid) {
    for (const col of findChildren(tblGrid, 'gridCol')) {
      const wTwips = parseInt(getAttr(col, 'w') || '1800', 10);
      gridColWidths.push(Math.max(24, Math.round(wTwips / 15)));
    }
  }

  const formatBorderCss = (b?: TableBorderDef | 'none') => {
    if (!b || b === 'none') return 'none';
    const px = Math.max(1, Math.round((b.sizePt * 4) / 3));
    return `${px}px ${b.style} ${b.color}`;
  };

  const hasAnyTableBorder =
    Object.values(effectiveTblBorders).some((b) => b && b !== 'none');

  const trElements = findChildren(tblEl, 'tr');
  interface ParsedCell {
    cellTag: string;
    colSpan: number;
    rowSpan: number;
    style: string;
    extraAttrs: string;
    innerHtml: string;
    gridCol: number;
    vMerge: 'restart' | 'continue' | null;
    skip?: boolean;
  }
  const parsedRows: ParsedCell[][] = [];
  const activeVMergeOwner = new Map<number, ParsedCell>();

  trElements.forEach((tr, rIdx) => {
    const trPr = findChild(tr, 'trPr');
    const explicitTblHeader = Boolean(trPr ? findChild(trPr, 'tblHeader') : findChild(tr, 'tblHeader'));
    const isHeaderRow = explicitTblHeader || (rIdx === 0 && firstRowEnabled && Boolean(resolvedTblStyle.firstRowShading));
    const trHeightEl = trPr ? findChild(trPr, 'trHeight') : null;
    const trHeightTwips = trHeightEl ? parseInt(getAttr(trHeightEl, 'val') || '', 10) : NaN;
    const rowHeightAttr = !isNaN(trHeightTwips) && trHeightTwips > 0 ? ` data-row-height-px="${Math.round(trHeightTwips / 15)}"` : '';

    const rowCells: ParsedCell[] = [];
    const tcElements = findChildren(tr, 'tc');
    let gridCol = 0;

    tcElements.forEach((tc, cIdx) => {
      const tcPr = findChild(tc, 'tcPr');
      const colSpan = Math.max(1, parseInt(getAttr(tcPr ? findChild(tcPr, 'gridSpan') : null, 'val') || '1', 10));
      let bgColor = '';
      if (isHeaderRow && resolvedTblStyle.firstRowShading) bgColor = resolvedTblStyle.firstRowShading;
      else if (rIdx % 2 === 1 && resolvedTblStyle.band1HorzShading) bgColor = resolvedTblStyle.band1HorzShading;

      // Default width from sum of spanned gridColWidths
      let cellWidthPx = gridColWidths.length > 0
        ? gridColWidths.slice(gridCol, gridCol + colSpan).reduce((acc, w) => acc + w, 0) || 120
        : 120;
      let cellWidthCss = `width: ${cellWidthPx}px;`;
      let vMergeState: 'restart' | 'continue' | null = null;
      let vAlignCss = 'vertical-align: top;';
      let vAlignAttr = 'top';

      // Default borders from table-level borders / tblStyle (fallback to borderless if explicitly none, or light grid if unspecified & no tblStyle)
      const isFirstRow = rIdx === 0;
      const isLastRow = rIdx === trElements.length - 1;
      const isFirstCol = cIdx === 0;
      const isLastCol = cIdx === tcElements.length - 1;

      const defaultTop = isFirstRow ? effectiveTblBorders.top : (effectiveTblBorders.insideH || effectiveTblBorders.top);
      const defaultBottom = isLastRow ? effectiveTblBorders.bottom : (effectiveTblBorders.insideH || effectiveTblBorders.bottom);
      const defaultLeft = isFirstCol ? effectiveTblBorders.left : (effectiveTblBorders.insideV || effectiveTblBorders.left);
      const defaultRight = isLastCol ? effectiveTblBorders.right : (effectiveTblBorders.insideV || effectiveTblBorders.right);

      let topB = hasAnyTableBorder ? formatBorderCss(defaultTop) : 'none';
      let btmB = hasAnyTableBorder ? formatBorderCss(defaultBottom) : 'none';
      let lftB = hasAnyTableBorder ? formatBorderCss(defaultLeft) : 'none';
      let rgtB = hasAnyTableBorder ? formatBorderCss(defaultRight) : 'none';

      let tcMar = tblCellMar;

      if (tcPr) {
        const shd = findChild(tcPr, 'shd');
        if (shd) {
          const fill = resolveWordColorEl(shd, styleRegistry.themeFonts, 'fill');
          if (fill && fill !== '#FFFFFF') {
            bgColor = fill;
          } else if (getAttr(shd, 'fill') === 'FFFFFF') {
            bgColor = '#FFFFFF';
          }
        }
        const tcW = findChild(tcPr, 'tcW');
        if (tcW) {
          const wVal = parseInt(getAttr(tcW, 'w') || '', 10);
          const wType = (getAttr(tcW, 'type') || 'dxa').toLowerCase();
          if (!isNaN(wVal) && wVal > 0) {
            if (wType === 'pct') {
              const pct = Math.max(2, Math.round(wVal / 50));
              cellWidthCss = `width: ${pct}%;`;
            } else if (wType === 'dxa') {
              cellWidthPx = Math.max(24, Math.round(wVal / 15));
              cellWidthCss = `width: ${cellWidthPx}px;`;
            }
          }
        }
        const vMergeEl = findChild(tcPr, 'vMerge');
        if (vMergeEl) {
          const vVal = getAttr(vMergeEl, 'val');
          vMergeState = vVal === 'restart' ? 'restart' : 'continue';
        }

        const vAlign = getAttr(findChild(tcPr, 'vAlign'), 'val');
        if (vAlign === 'center') {
          vAlignCss = 'vertical-align: middle;';
          vAlignAttr = 'center';
        } else if (vAlign === 'bottom') {
          vAlignCss = 'vertical-align: bottom;';
          vAlignAttr = 'bottom';
        }

        const localMar = extractCellMarginsFromEl(findChild(tcPr, 'tcMar'));
        if (localMar) tcMar = { ...(tcMar || {}), ...localMar };

        const tcBorders = findChild(tcPr, 'tcBorders');
        if (tcBorders) {
          const parsedTc = extractTableBordersFromEl(tcBorders, styleRegistry.themeFonts);
          if (parsedTc?.top) topB = formatBorderCss(parsedTc.top);
          if (parsedTc?.bottom) btmB = formatBorderCss(parsedTc.bottom);
          if (parsedTc?.left) lftB = formatBorderCss(parsedTc.left);
          if (parsedTc?.right) rgtB = formatBorderCss(parsedTc.right);
        }
      }

      const padTopTwips = tcMar?.top ?? 60;
      const padBtmTwips = tcMar?.bottom ?? 60;
      const padLftTwips = tcMar?.left ?? 108;
      const padRgtTwips = tcMar?.right ?? 108;
      const padCss = `padding: ${Math.round(padTopTwips / 15)}px ${Math.round(padRgtTwips / 15)}px ${Math.round(padBtmTwips / 15)}px ${Math.round(padLftTwips / 15)}px;`;

      const borderCss = `border-top: ${topB}; border-bottom: ${btmB}; border-left: ${lftB}; border-right: ${rgtB};`;
      const cellStyles: string[] = [
        borderCss,
        padCss,
        cellWidthCss,
        vAlignCss,
      ];
      if (bgColor) cellStyles.push(`background-color: ${bgColor};`);
      const extraAttrs = [
        `data-cell-valign="${vAlignAttr}"`,
        `data-pad-twips="${padTopTwips},${padRgtTwips},${padBtmTwips},${padLftTwips}"`,
        rowHeightAttr.trim(),
      ].filter(Boolean).join(' ');

      if (vMergeState === 'continue') {
        const owner = activeVMergeOwner.get(gridCol);
        if (owner) {
          owner.rowSpan += 1;
          rowCells.push({
            cellTag: isHeaderRow ? 'th' : 'td',
            colSpan,
            rowSpan: 1,
            style: cellStyles.join(' '),
            extraAttrs,
            innerHtml: '',
            gridCol,
            vMerge: 'continue',
            skip: true,
          });
          gridCol += colSpan;
          return;
        }
      }

      const tcChildren = unwrapStructuralElements(tc);
      const cellInnerParts: string[] = [];
      for (const tcChild of tcChildren) {
        const tcTag = (tcChild.localName || tcChild.nodeName).toLowerCase().replace(/^[a-z]+:/, '');
        if (tcTag === 'p') {
          cellInnerParts.push(
            processParagraphElement(
              tcChild, relsMap, mediaMap, chartModels, diagramModels, textRunsAccum,
              numberingDefs, commentsMap, styleRegistry, activeComments, fieldState,
              footnotesMap, endnotesMap, usedNotes, refCollector
            )
          );
        } else if (tcTag === 'tbl') {
          cellInnerParts.push(
            processTableElement(
              tcChild, relsMap, mediaMap, chartModels, diagramModels, textRunsAccum,
              numberingDefs, commentsMap, styleRegistry, activeComments, fieldState,
              footnotesMap, endnotesMap, usedNotes, refCollector
            )
          );
        }
      }

      const cellObj: ParsedCell = {
        cellTag: isHeaderRow ? 'th' : 'td',
        colSpan,
        rowSpan: 1,
        style: cellStyles.join(' '),
        extraAttrs,
        innerHtml: cellInnerParts.join('') || '<p></p>',
        gridCol,
        vMerge: vMergeState,
      };
      if (vMergeState === 'restart') {
        activeVMergeOwner.set(gridCol, cellObj);
      } else {
        activeVMergeOwner.delete(gridCol);
      }
      rowCells.push(cellObj);
      gridCol += colSpan;
    });

    if (rowCells.length > 0) {
      parsedRows.push(rowCells);
    }
  });

  const rows = parsedRows.map((rowCells, rIdx) => {
    const trPr = findChild(trElements[rIdx], 'trPr');
    const isHdr = Boolean(trPr ? findChild(trPr, 'tblHeader') : findChild(trElements[rIdx], 'tblHeader'));
    const cellsHtml = rowCells
      .filter((c) => !c.skip)
      .map((c) => {
        const colSpanAttr = c.colSpan > 1 ? ` colspan="${c.colSpan}"` : '';
        const rowSpanAttr = c.rowSpan > 1 ? ` rowspan="${c.rowSpan}"` : '';
        return `<${c.cellTag}${colSpanAttr}${rowSpanAttr}${c.extraAttrs ? ` ${c.extraAttrs}` : ''} style="${c.style}">${c.innerHtml}</${c.cellTag}>`;
      })
      .join('');
    return `<tr${isHdr ? ' data-header-row="true"' : ''}>${cellsHtml}</tr>`;
  });

  const tblMargin =
    tblAlignment === 'center'
      ? 'margin: 8px auto;'
      : tblAlignment === 'right'
      ? 'margin: 8px 0 8px auto;'
      : 'margin: 8px 0;';
  const tblStyles = [
    'border-collapse: collapse;',
    'table-layout: fixed;',
    tblWidthCss,
    tblMargin,
    !hasAnyTableBorder ? 'border: none;' : '',
  ].filter(Boolean);

  return `<table ${!hasAnyTableBorder ? 'border="0" ' : ''}data-tbl-align="${tblAlignment}"${firstRowEnabled && resolvedTblStyle.firstRowShading ? ' data-header-row="true"' : ''} style="${tblStyles.join(' ')}">\n${rows.join('\n')}\n</table>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
