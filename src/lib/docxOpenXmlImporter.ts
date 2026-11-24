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

export interface OpenXmlImportResult {
  title: string;
  htmlContent: string;
  rawText: string;
  metadata?: {
    margins?: { top: number; right: number; bottom: number; left: number };
    orientation?: 'portrait' | 'landscape';
    pageSize?: string;
  };
}

interface Relationship {
  id: string;
  type: string;
  target: string;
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

interface NumberingDefs {
  formatFor: (numId: string, ilvl: number) => { prefix: string; isBullet: boolean };
}

function parseNumberingXml(doc: Document): NumberingDefs {
  const abstractMap = new Map<string, Map<number, { numFmt: string; lvlText: string }>>();
  const abstractNums = findDescendants(doc, 'abstractNum');
  for (const an of abstractNums) {
    const aId = getAttr(an, 'abstractNumId') || '';
    const lvlMap = new Map<number, { numFmt: string; lvlText: string }>();
    const lvls = findDescendants(an, 'lvl');
    for (const lvl of lvls) {
      const ilvl = parseInt(getAttr(lvl, 'ilvl') || '0', 10);
      const numFmt = getAttr(findChild(lvl, 'numFmt'), 'val') || 'bullet';
      const lvlText = getAttr(findChild(lvl, 'lvlText'), 'val') || '•';
      lvlMap.set(ilvl, { numFmt, lvlText });
    }
    abstractMap.set(aId, lvlMap);
  }

  const numToAbstract = new Map<string, string>();
  const nums = findDescendants(doc, 'num');
  for (const n of nums) {
    const numId = getAttr(n, 'numId') || '';
    const aId = getAttr(findChild(n, 'abstractNumId'), 'val') || '';
    if (numId && aId) {
      numToAbstract.set(numId, aId);
    }
  }

  const counters = new Map<string, number>();

  return {
    formatFor: (numId: string, ilvl: number) => {
      const aId = numToAbstract.get(numId) || numId;
      const lvlMap = abstractMap.get(aId);
      const fmt = lvlMap?.get(ilvl);
      const numFmt = (fmt?.numFmt || 'bullet').toLowerCase();

      if (numFmt === 'bullet') {
        const bulletChar = fmt?.lvlText && fmt.lvlText.length === 1 ? fmt.lvlText : '•';
        return { prefix: `${bulletChar} `, isBullet: true };
      }

      const key = `${numId}_${ilvl}`;
      const current = (counters.get(key) || 0) + 1;
      counters.set(key, current);

      if (numFmt === 'lowerletter') {
        const letter = String.fromCharCode(96 + ((current - 1) % 26) + 1);
        return { prefix: `${letter}. `, isBullet: false };
      }
      if (numFmt === 'upperletter') {
        const letter = String.fromCharCode(64 + ((current - 1) % 26) + 1);
        return { prefix: `${letter}. `, isBullet: false };
      }
      if (numFmt === 'lowerroman') {
        const romans = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
        return { prefix: `${romans[current - 1] || current}. `, isBullet: false };
      }

      return { prefix: `${current}. `, isBullet: false };
    },
  };
}

const defaultNumberingDefs: NumberingDefs = {
  formatFor: (_numId: string, _ilvl: number) => ({ prefix: '• ', isBullet: true }),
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
  const all = Array.from(parent.getElementsByTagName('*'));
  return all.filter((el) => {
    const name = (el.localName || el.nodeName).toLowerCase();
    return name === lowerTag || name.endsWith(':' + lowerTag);
  });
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
      let target = getAttr(rel, 'Target') || '';
      if (!target.startsWith('/') && !target.startsWith('word/')) {
        target = `word/${target}`;
      } else if (target.startsWith('/')) {
        target = target.substring(1);
      }
      relsMap.set(id, { id, type, target });
    }
  }

  // 2. Extract Media Files (word/media/*) to base64 Data URLs
  const mediaMap = new Map<string, string>();
  for (const [path, file] of Object.entries(zip.files)) {
    if (path.startsWith('word/media/') && !file.dir) {
      const ext = path.split('.').pop()?.toLowerCase() || 'png';
      const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' :
                   ext === 'svg' ? 'image/svg+xml' :
                   ext === 'gif' ? 'image/gif' :
                   ext === 'webp' ? 'image/webp' : 'image/png';
      const base64 = await file.async('base64');
      const dataUrl = `data:${mime};base64,${base64}`;
      mediaMap.set(path, dataUrl);
      mediaMap.set(path.replace(/^word\//, ''), dataUrl);
    }
  }

  // 3. Pre-parse Chart Files (word/charts/chart*.xml)
  const chartModels = new Map<string, ChartDataModel>();
  for (const [path, file] of Object.entries(zip.files)) {
    if (path.startsWith('word/charts/') && path.endsWith('.xml')) {
      try {
        const chartXmlText = await file.async('text');
        const chartDoc = parseXmlDocument(chartXmlText);
        const model = parseChartXml(chartDoc);
        chartModels.set(path, model);
        chartModels.set(path.replace(/^word\//, ''), model);
      } catch (err) {
        console.warn('Failed to parse chart XML in:', path, err);
      }
    }
  }

  // 4. Pre-parse Diagram Files (word/diagrams/data*.xml)
  const diagramModels = new Map<string, SmartArtDataModel>();
  for (const [path, file] of Object.entries(zip.files)) {
    if (path.startsWith('word/diagrams/') && path.endsWith('.xml') && path.includes('data')) {
      try {
        const diagramXmlText = await file.async('text');
        const diagDoc = parseXmlDocument(diagramXmlText);
        const model = parseDiagramXml(diagDoc);

        // Check companion layout file for exact layout style
        const layoutPath = path.replace('data', 'layout');
        const layoutFile = zip.file(layoutPath) || zip.file(layoutPath.replace(/^word\//, ''));
        if (layoutFile) {
          const lXml = await layoutFile.async('text');
          const uidMatch = lXml.match(/uniqueId="[^"]*layout\/([^"]+)"/i) || lXml.match(/title="([^"]+)"/i);
          if (uidMatch && uidMatch[1]) {
            model.layout = uidMatch[1].replace(/-/g, '_').toLowerCase();
          }
        }

        // Check companion colors file for exact color theme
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
    }
  }

  // 4b. Parse numbering definitions (word/numbering.xml)
  let numberingDefs: NumberingDefs = defaultNumberingDefs;
  const numFile = zip.file('word/numbering.xml');
  if (numFile) {
    try {
      const numXmlText = await numFile.async('text');
      const numDoc = parseXmlDocument(numXmlText);
      numberingDefs = parseNumberingXml(numDoc);
    } catch (err) {
      console.warn('Failed to parse numbering XML in docx:', err);
    }
  }

  // 5. Parse word/document.xml
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('Invalid DOCX: missing word/document.xml');
  }

  const docXmlText = await docFile.async('text');
  const docXml = parseXmlDocument(docXmlText);

  // Extract Section Properties (margins, orientation, page sizes)
  let margins = { top: 1, right: 1, bottom: 1, left: 1 };
  let orientation: 'portrait' | 'landscape' = 'portrait';
  let pageSize = 'letter';

  const sectPr = findDescendant(docXml, 'sectPr');
  if (sectPr) {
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
      const w = parseInt(getAttr(pgSz, 'w') || '12240', 10);
      if (w === 11906) pageSize = 'a4';
      else if (w === 12240) pageSize = 'letter';
      else if (w === 12240) pageSize = 'legal';
    }
  }

  // Process Document Body Elements
  const body = findDescendant(docXml, 'body');
  if (!body) {
    throw new Error('Invalid DOCX: missing w:body');
  }

  const htmlParts: string[] = [];
  const textRunsAccum: string[] = [];

  const children = Array.from(body.childNodes);
  for (const node of children) {
    if (node.nodeType !== 1) continue;
    const el = node as Element;
    const tagName = (el.localName || el.nodeName).toLowerCase().replace(/^w:/, '');

    // A. Paragraphs
    if (tagName === 'p') {
      const pHtml = processParagraphElement(el, relsMap, mediaMap, chartModels, diagramModels, textRunsAccum, numberingDefs);
      if (pHtml) htmlParts.push(pHtml);
    }
    // B. Tables
    else if (tagName === 'tbl') {
      const tblHtml = processTableElement(el, relsMap, mediaMap, chartModels, diagramModels, textRunsAccum, numberingDefs);
      if (tblHtml) htmlParts.push(tblHtml);
    }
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
  numberingDefs: NumberingDefs = defaultNumberingDefs
): string {
  // Check if paragraph contains text runs
  const allT = findDescendants(pEl, 't');
  const hasTextContent = allT.some((t) => Boolean(t.textContent && t.textContent.trim().length > 0));

  // Check if paragraph is solely a page break
  const pageBrs = findDescendants(pEl, 'br').filter((b) => getAttr(b, 'type') === 'page');
  if (pageBrs.length > 0 && !hasTextContent) {
    return '<div class="page-break" data-break-page="true" style="page-break-before: always;"></div>';
  }

  // If paragraph ONLY contains a drawing or pict without text, return block illustration
  if (!hasTextContent) {
    const drawings = findDescendants(pEl, 'drawing');
    if (drawings.length > 0) {
      for (const drawing of drawings) {
        const illHtml = processDrawingElement(drawing, relsMap, mediaMap, chartModels, diagramModels);
        if (illHtml) return illHtml;
      }
    }

    const picts = findDescendants(pEl, 'pict');
    if (picts.length > 0) {
      for (const pict of picts) {
        const pictHtml = processPictElement(pict, relsMap, mediaMap);
        if (pictHtml) return pictHtml;
      }
    }
  }

  const pPr = findChild(pEl, 'pPr');
  let alignment = 'left';
  let headingLevel = 0;
  let lineSpacing = '1.25';
  let spaceBeforePx = 0;
  let spaceAfterPx = 0;
  let indentLeftPx = 0;
  let textIndentPx = 0;
  let bgColor = '';
  let borderTop = '';
  let borderBottom = '';
  let borderLeft = '';
  let borderRight = '';

  let listPrefix = '';
  let listIndentPx = 0;
  let isListItem = false;
  let listLevel = 0;
  let listType: 'bullet' | 'number' = 'bullet';
  let pStyle = '';

  if (pPr) {
    // Numbering / List checking
    const numPr = findChild(pPr, 'numPr');
    if (numPr) {
      const ilvl = parseInt(getAttr(findChild(numPr, 'ilvl'), 'val') || '0', 10);
      const numId = getAttr(findChild(numPr, 'numId'), 'val') || '1';
      const info = numberingDefs.formatFor(numId, ilvl);
      listPrefix = info.prefix;
      listIndentPx = (ilvl + 1) * 24;
      listLevel = ilvl;
      listType = info.isBullet ? 'bullet' : 'number';
      isListItem = true;
    }

    const jc = getAttr(findChild(pPr, 'jc'), 'val');
    if (jc === 'center') alignment = 'center';
    else if (jc === 'right') alignment = 'right';
    else if (jc === 'both' || jc === 'distribute') alignment = 'justify';

    pStyle = getAttr(findChild(pPr, 'pStyle'), 'val') || '';
    if (/heading\s*1/i.test(pStyle) || pStyle === 'Heading1') headingLevel = 1;
    else if (/heading\s*2/i.test(pStyle) || pStyle === 'Heading2') headingLevel = 2;
    else if (/heading\s*3/i.test(pStyle) || pStyle === 'Heading3') headingLevel = 3;
    else if (/title/i.test(pStyle)) headingLevel = 1;

    const spacing = findChild(pPr, 'spacing');
    if (spacing) {
      const beforeTwips = parseInt(getAttr(spacing, 'before') || '0', 10);
      const afterTwips = parseInt(getAttr(spacing, 'after') || '0', 10);
      spaceBeforePx = Math.round(beforeTwips / 15);
      spaceAfterPx = Math.round(afterTwips / 15);

      const lineTwips = parseInt(getAttr(spacing, 'line') || '240', 10);
      const lineRule = getAttr(spacing, 'lineRule');
      if (lineRule === 'exact') {
        lineSpacing = `${Math.round(lineTwips / 15)}px`;
      } else {
        lineSpacing = (lineTwips / 240).toFixed(2);
      }
    }

    const ind = findChild(pPr, 'ind');
    if (ind) {
      const leftTwips = parseInt(getAttr(ind, 'left') || '0', 10);
      indentLeftPx = Math.round(leftTwips / 15);
      const firstLineTwips = parseInt(getAttr(ind, 'firstLine') || '0', 10);
      const hangingTwips = parseInt(getAttr(ind, 'hanging') || '0', 10);
      if (firstLineTwips > 0) textIndentPx = Math.round(firstLineTwips / 15);
      else if (hangingTwips > 0) textIndentPx = -Math.round(hangingTwips / 15);
    }

    const shd = findChild(pPr, 'shd');
    if (shd) {
      const fill = getAttr(shd, 'fill');
      if (fill && fill !== 'auto' && fill !== 'none' && fill !== 'FFFFFF') {
        bgColor = fill.startsWith('#') ? fill : `#${fill}`;
      }
    }

    const pBdr = findChild(pPr, 'pBdr');
    if (pBdr) {
      const parseBdrSide = (side: string) => {
        const sideEl = findChild(pBdr, side);
        if (!sideEl) return '';
        const bColor = getAttr(sideEl, 'color') || '185ABD';
        const bSz = parseInt(getAttr(sideEl, 'sz') || '8', 10);
        const style = getAttr(sideEl, 'val') || 'single';
        const borderStyle = style === 'dashed' ? 'dashed' : style === 'dotted' ? 'dotted' : 'solid';
        return `${Math.max(1, Math.round(bSz / 8))}px ${borderStyle} #${bColor}`;
      };
      borderTop = parseBdrSide('top');
      borderBottom = parseBdrSide('bottom');
      borderLeft = parseBdrSide('left');
      borderRight = parseBdrSide('right');
    }
  }

  const spanParts: string[] = [];

  const processRun = (rEl: Element): string => {
    const drawing = findChild(rEl, 'drawing');
    if (drawing) {
      const ill = processDrawingElement(drawing, relsMap, mediaMap, chartModels, diagramModels);
      return ill || '';
    }

    const pict = findChild(rEl, 'pict');
    if (pict) {
      const pictHtml = processPictElement(pict, relsMap, mediaMap);
      if (pictHtml) return pictHtml;
    }

    const br = findChild(rEl, 'br');
    if (br) {
      const brType = getAttr(br, 'type');
      if (brType === 'page') {
        return '<div class="page-break" style="break-after: page; height: 1px;"></div>';
      }
      if (brType === 'column') {
        return '<div class="column-break" style="break-after: column; -webkit-column-break-after: always; height: 1px;"></div>';
      }
      return '<br/>';
    }

    const instrTextEl = findChild(rEl, 'instrText');
    if (instrTextEl) {
      const instr = instrTextEl.textContent || '';
      const upper = instr.toUpperCase();
      if (upper.includes('MERGEFIELD')) {
        const m = instr.match(/MERGEFIELD\s+"?([^"\s\\*]+)"?/i);
        const fieldName = m ? m[1] : 'Field';
        return `<span class="docx-merge-field" data-merge-field="${fieldName}" style="background-color: rgba(199, 224, 244, 0.75); color: #1e3a8a; padding: 1px 4px; border-radius: 2px;">«${fieldName}»</span>`;
      }
      if (upper.includes('NEXT')) {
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
        return `<span class="docx-merge-field docx-rule-if" data-merge-rule="IF" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«IF:${ruleStr}»</span>`;
      }
    }

    const tElements = findChildren(rEl, 't');
    let text = tElements.map((t) => t.textContent || '').join('');
    if (findChild(rEl, 'tab')) {
      text = '    ' + text;
    }
    if (!text && !findChild(rEl, 'br')) return '';

    if (text) textRunsAccum.push(text);

    const rPr = findChild(rEl, 'rPr');
    let fontFamily = '';
    let fontSizePt = 0;
    let color = '';
    let isBold = false;
    let isItalic = false;
    let isUnderline = false;
    let isStrike = false;
    let isSub = false;
    let isSup = false;
    let highlight = '';

    if (rPr) {
      const rFonts = findChild(rPr, 'rFonts');
      if (rFonts) {
        fontFamily = getAttr(rFonts, 'ascii') || getAttr(rFonts, 'hAnsi') || '';
      }

      const sz = findChild(rPr, 'sz');
      if (sz) {
        fontSizePt = parseInt(getAttr(sz, 'val') || '22', 10) / 2;
      }

      const col = getAttr(findChild(rPr, 'color'), 'val');
      if (col && col !== 'auto') {
        color = col.startsWith('#') ? col : `#${col}`;
      }

      const b = findChild(rPr, 'b');
      isBold = Boolean(b) && getAttr(b, 'val') !== '0';

      const i = findChild(rPr, 'i');
      isItalic = Boolean(i) && getAttr(i, 'val') !== '0';

      const u = getAttr(findChild(rPr, 'u'), 'val');
      isUnderline = Boolean(u && u !== 'none');

      isStrike = Boolean(findChild(rPr, 'strike') || findChild(rPr, 'dstrike'));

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
        };
        highlight = hlColorMap[hl] || hl;
      }
    }

    const spanStyles: string[] = [];
    if (fontFamily) spanStyles.push(`font-family: '${fontFamily}', sans-serif;`);
    if (fontSizePt > 0) spanStyles.push(`font-size: ${fontSizePt}pt;`);
    if (color) spanStyles.push(`color: ${color};`);
    if (isBold) spanStyles.push('font-weight: bold;');
    if (isItalic) spanStyles.push('font-style: italic;');
    if (isUnderline) spanStyles.push('text-decoration: underline;');
    if (isStrike) spanStyles.push('text-decoration: line-through;');
    if (highlight) spanStyles.push(`background-color: ${highlight};`);

    let content = escapeHtml(text);
    if (isSub) content = `<sub>${content}</sub>`;
    if (isSup) content = `<sup>${content}</sup>`;

    if (spanStyles.length > 0) {
      return `<span style="${spanStyles.join(' ')}">${content}</span>`;
    }
    return content;
  };

  const pChildren = Array.from(pEl.childNodes || []);
  pChildren.forEach((childNode) => {
    if (childNode.nodeType !== 1) return;
    const cEl = childNode as Element;
    const nodeName = (cEl.localName || cEl.nodeName).toLowerCase();

    // 1. Regular Run: <w:r>
    if (nodeName === 'r' || nodeName.endsWith(':r')) {
      const res = processRun(cEl);
      if (res) spanParts.push(res);
      return;
    }

    // 2. Hyperlink: <w:hyperlink r:id="...">
    if (nodeName === 'hyperlink' || nodeName.endsWith(':hyperlink')) {
      const rId = getAttr(cEl, 'id');
      const rel = rId ? relsMap.get(rId) : null;
      const targetUrl = rel?.target || '#';
      const innerRuns = findChildren(cEl, 'r');
      const linkContent = innerRuns.map(processRun).join('');
      spanParts.push(`<a href="${targetUrl}" class="doc-link" style="color: #185ABD; text-decoration: underline;">${linkContent || targetUrl}</a>`);
      return;
    }

    // 3. Bookmark: <w:bookmarkStart w:name="...">
    if (nodeName === 'bookmarkstart' || nodeName.endsWith(':bookmarkstart')) {
      const bmName = getAttr(cEl, 'name');
      if (bmName && !bmName.startsWith('_')) {
        spanParts.push(`<span id="bookmark-${bmName}" data-bookmark-name="${bmName}" class="doc-bookmark" style="background: #EFF6FF; color: #185ABD; border: 1px solid #BFDBFE; padding: 1px 6px; border-radius: 4px; font-size: 11px; font-family: monospace; display: inline-flex; align-items: center; gap: 2px;">🔖 ${bmName}</span>`);
      }
      return;
    }

    // 4. Simple Field: <w:fldSimple w:instr="...">
    if (nodeName === 'fldsimple' || nodeName.endsWith(':fldsimple')) {
      const instr = getAttr(cEl, 'instr') || '';
      const upperInstr = instr.toUpperCase().trim();
      if (upperInstr.includes('MERGEFIELD')) {
        const m = instr.match(/MERGEFIELD\s+"?([^"\s\\*]+)"?/i);
        const fieldName = m ? m[1] : 'Field';
        spanParts.push(`<span class="docx-merge-field" data-merge-field="${fieldName}" style="background-color: rgba(199, 224, 244, 0.75); color: #1e3a8a; padding: 1px 4px; border-radius: 2px;">«${fieldName}»</span>`);
        return;
      }
      if (upperInstr.startsWith('NEXT')) {
        spanParts.push(`<span class="docx-merge-field docx-rule-next" data-merge-rule="NextRecord" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«NextRecord»</span>`);
        return;
      }
      if (upperInstr.includes('MERGEREC')) {
        spanParts.push(`<span class="docx-merge-field" data-merge-field="MergeRecordNumber" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«MergeRecordNumber»</span>`);
        return;
      }
      if (upperInstr.includes('MERGESEQ')) {
        spanParts.push(`<span class="docx-merge-field" data-merge-field="MergeSequenceNumber" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«MergeSequenceNumber»</span>`);
        return;
      }
      if (upperInstr.startsWith('IF ')) {
        const ruleStr = instr.replace(/^IF\s+/i, '').trim();
        spanParts.push(`<span class="docx-merge-field docx-rule-if" data-merge-rule="IF" style="background-color: rgba(220, 230, 242, 0.75); color: #3b82f6; padding: 1px 4px; border-radius: 2px;">«IF:${ruleStr}»</span>`);
        return;
      }
      const innerRuns = findChildren(cEl, 'r');
      const innerContent = innerRuns.map(processRun).join('');
      if (innerContent) {
        spanParts.push(innerContent);
      }
      return;
    }
  });

  const pStyles: string[] = [];
  if (alignment !== 'left') pStyles.push(`text-align: ${alignment};`);
  if (spaceBeforePx > 0) pStyles.push(`margin-top: ${spaceBeforePx}px;`);
  pStyles.push(`margin-bottom: ${spaceAfterPx}px;`);
  if (lineSpacing !== '1.25') pStyles.push(`line-height: ${lineSpacing};`);
  if (indentLeftPx > 0) pStyles.push(`padding-left: ${indentLeftPx}px;`);
  if (textIndentPx !== 0) pStyles.push(`text-indent: ${textIndentPx}px;`);
  if (bgColor) pStyles.push(`background-color: ${bgColor}; padding: 4px 8px; border-radius: 2px;`);
  if (borderLeft && borderTop && borderRight && borderBottom) {
    pStyles.push(`border: ${borderTop}; padding: 8px 12px; border-radius: 4px;`);
  } else {
    if (borderTop) pStyles.push(`border-top: ${borderTop}; padding-top: 2px;`);
    if (borderBottom) pStyles.push(`border-bottom: ${borderBottom}; padding-bottom: 2px;`);
    if (borderLeft) pStyles.push(`border-left: ${borderLeft}; padding-left: 10px;`);
    if (borderRight) pStyles.push(`border-right: ${borderRight}; padding-right: 10px;`);
  }

  // Prepend list numbering / bullet marker if list item
  let innerHtml = spanParts.join('');
  if (isListItem && listPrefix) {
    pStyles.push(`padding-left: ${listIndentPx}px; text-indent: -20px;`);
    innerHtml = `<span class="doc-list-marker" style="display: inline-block; min-width: 20px; font-weight: 500; user-select: none;">${listPrefix}</span>${innerHtml}`;
  }

  const isCode = pStyle === 'Code' || pStyle === 'HTMLPreformatted' || /code|preformat|monospace/i.test(pStyle);
  const listAttrs = isListItem ? ` data-list-type="${listType}" data-list-level="${listLevel}"` : '';
  const styleAttr = pStyles.length > 0 ? ` style="${pStyles.join(' ')}"` : '';

  if (isCode) {
    return `<pre class="doc-code-block" data-code-block="true"${styleAttr}><code>${innerHtml}</code></pre>`;
  }

  if (headingLevel === 1) return `<h1${listAttrs}${styleAttr}>${innerHtml}</h1>`;
  if (headingLevel === 2) return `<h2${listAttrs}${styleAttr}>${innerHtml}</h2>`;
  if (headingLevel === 3) return `<h3${listAttrs}${styleAttr}>${innerHtml}</h3>`;

  return `<p${listAttrs}${styleAttr}>${innerHtml}</p>`;
}

/**
 * Processes `<w:drawing>` containing illustrations, shapes, charts, or images.
 */
function processDrawingElement(
  drawing: Element,
  relsMap: Map<string, Relationship>,
  mediaMap: Map<string, string>,
  chartModels: Map<string, ChartDataModel>,
  diagramModels: Map<string, SmartArtDataModel>
): string | null {
  const extent = findDescendant(drawing, 'extent');
  const cx = parseInt(getAttr(extent, 'cx') || '4572000', 10);
  const cy = parseInt(getAttr(extent, 'cy') || '2286000', 10);
  const widthPx = Math.min(650, Math.max(120, Math.round(cx / 9525)));
  const heightPx = Math.min(500, Math.max(60, Math.round(cy / 9525)));

  const docPr = findDescendant(drawing, 'docPr');
  const descr = getAttr(docPr, 'descr') || '';
  const title = getAttr(docPr, 'title') || getAttr(docPr, 'name') || '';

  // 1. Extract DrawingML / WordCraft Text Wrapping & Offsets (<wp:anchor>)
  const anchor = findDescendant(drawing, 'anchor');
  let wrapMode = 'inline';
  let posX: number | null = null;
  let posY: number | null = null;
  let alignH: string | null = null;
  let alignV: string | null = null;

  if (anchor) {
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
      const posOffset = findDescendant(posV, 'posOffset');
      if (posOffset && posOffset.textContent) {
        posY = Math.round(parseInt(posOffset.textContent, 10) / 9525);
      }
      const align = findDescendant(posV, 'align');
      if (align && align.textContent) {
        alignV = align.textContent.toLowerCase();
      }
    }
  }

  // 2. Extract Rotation & Flips (<a:xfrm>)
  const xfrm = findDescendant(drawing, 'xfrm');
  let rotation = 0;
  let flipH = false;
  let flipV = false;
  if (xfrm) {
    const rotAttr = getAttr(xfrm, 'rot');
    if (rotAttr) {
      // OpenXML rotation is in 60,000ths of a degree (e.g. 5,400,000 = 90 deg)
      rotation = Math.round(parseInt(rotAttr, 10) / 60000);
    }
    flipH = getAttr(xfrm, 'flipH') === '1' || getAttr(xfrm, 'flipH') === 'true';
    flipV = getAttr(xfrm, 'flipV') === '1' || getAttr(xfrm, 'flipV') === 'true';
  }

  // 3. Extract Vector SVG (<asvg:svgBlip>) matching WordCraft / Word 365 OpenXML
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
    vectorSvg ? `data-vector-svg="${encodeURIComponent(vectorSvg)}"` : '',
  ].filter(Boolean).join(' ');

  // Case A: Contains our explicit __ILLUSTRATION__: metadata payload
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

  // Case D: DrawingML Shape / WordprocessingShape (<wps:wsp> or <a:sp>) or WordprocessingCanvas (<wpc:wpc>)
  const shapeEl = findDescendant(drawing, 'wsp') || findDescendant(drawing, 'sp') || findDescendant(drawing, 'wpc');
  if (shapeEl) {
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
        return `<div style="text-align: center; margin: 12px auto;"><img src="${dataUrl}" alt="${escapeHtml(title)}"${imgAttrs} width="${widthPx}" height="${heightPx}" style="max-width: 100%; height: auto; border-radius: 2px;" /></div>`;
      }
    }
  }

  return null;
}

/**
 * Processes `<w:pict>` legacy VML shapes.
 */
function processPictElement(
  pict: Element,
  relsMap: Map<string, Relationship>,
  mediaMap: Map<string, string>
): string | null {
  const imgData = findDescendant(pict, 'imagedata');
  if (imgData) {
    const id = getAttr(imgData, 'id') || '';
    const rel = relsMap.get(id);
    if (rel) {
      const dataUrl = mediaMap.get(rel.target);
      if (dataUrl) {
        return `<div style="text-align: center; margin: 12px auto;"><img src="${dataUrl}" alt="Picture" style="max-width: 100%; height: auto;" /></div>`;
      }
    }
  }
  return null;
}

/**
 * Processes a `<w:tbl>` table element with borders, column widths, and cell background shading.
 */
function processTableElement(
  tblEl: Element,
  relsMap: Map<string, Relationship>,
  mediaMap: Map<string, string>,
  chartModels: Map<string, ChartDataModel>,
  diagramModels: Map<string, SmartArtDataModel>,
  textRunsAccum: string[],
  numberingDefs: NumberingDefs = defaultNumberingDefs
): string {
  const tblPr = findChild(tblEl, 'tblPr');
  let tblAlignment = 'center';
  if (tblPr) {
    const jc = getAttr(findChild(tblPr, 'jc'), 'val');
    if (jc === 'left') tblAlignment = 'left';
    else if (jc === 'right') tblAlignment = 'right';
  }

  // Extract table grid column widths
  const tblGrid = findChild(tblEl, 'tblGrid');
  const gridColWidths: number[] = [];
  if (tblGrid) {
    const gridCols = findChildren(tblGrid, 'gridCol');
    gridCols.forEach((col) => {
      const wTwips = parseInt(getAttr(col, 'w') || '1800', 10);
      gridColWidths.push(Math.max(40, Math.round(wTwips / 15)));
    });
  }

  const rows: string[] = [];
  const trElements = findChildren(tblEl, 'tr');

  trElements.forEach((tr, rIdx) => {
    const isHeader = Boolean(findChild(tr, 'tblHeader')) || rIdx === 0;
    const cells: string[] = [];
    const tcElements = findChildren(tr, 'tc');

    tcElements.forEach((tc, cIdx) => {
      const tcPr = findChild(tc, 'tcPr');
      let bgColor = '';
      let cellWidthPx = gridColWidths[cIdx] || 120;
      let colSpan = 1;
      let vAlignCss = 'vertical-align: top;';
      let borderCss = 'border: 1px solid #CBD5E1;';

      if (tcPr) {
        const shd = findChild(tcPr, 'shd');
        if (shd) {
          const fill = getAttr(shd, 'fill');
          if (fill && fill !== 'auto' && fill !== 'none' && fill !== 'FFFFFF') {
            bgColor = fill.startsWith('#') ? fill : `#${fill}`;
          }
        }
        const tcW = findChild(tcPr, 'tcW');
        if (tcW) {
          const wTwips = parseInt(getAttr(tcW, 'w') || '', 10);
          if (!isNaN(wTwips) && wTwips > 0) {
            cellWidthPx = Math.max(40, Math.round(wTwips / 15));
          }
        }
        const gridSpan = parseInt(getAttr(findChild(tcPr, 'gridSpan'), 'val') || '1', 10);
        if (gridSpan > 1) {
          colSpan = gridSpan;
        }

        const vAlign = getAttr(findChild(tcPr, 'vAlign'), 'val');
        if (vAlign === 'center') vAlignCss = 'vertical-align: middle;';
        else if (vAlign === 'bottom') vAlignCss = 'vertical-align: bottom;';

        const tcBorders = findChild(tcPr, 'tcBorders');
        if (tcBorders) {
          const parseSide = (side: string) => {
            const sideEl = findChild(tcBorders, side);
            if (!sideEl) return null;
            const val = getAttr(sideEl, 'val');
            if (val === 'none' || val === 'nil') return 'none';
            const col = getAttr(sideEl, 'color') || 'CBD5E1';
            const sz = parseInt(getAttr(sideEl, 'sz') || '4', 10);
            return `${Math.max(1, Math.round(sz / 8))}px solid #${col}`;
          };
          const topB = parseSide('top');
          const btmB = parseSide('bottom');
          const lftB = parseSide('left');
          const rgtB = parseSide('right');
          const bdrParts: string[] = [];
          if (topB) bdrParts.push(`border-top: ${topB};`);
          if (btmB) bdrParts.push(`border-bottom: ${btmB};`);
          if (lftB) bdrParts.push(`border-left: ${lftB};`);
          if (rgtB) bdrParts.push(`border-right: ${rgtB};`);
          if (bdrParts.length > 0) borderCss = bdrParts.join(' ');
        }
      }

      if (isHeader && !bgColor) {
        bgColor = '#F3F2F1';
      }

      const pElements = findChildren(tc, 'p');
      const cellParagraphs = pElements.map((p) =>
        processParagraphElement(p, relsMap, mediaMap, chartModels, diagramModels, textRunsAccum, numberingDefs)
      );

      const cellStyles: string[] = [
        borderCss,
        'padding: 8px 12px;',
        `min-width: ${cellWidthPx}px;`,
        vAlignCss,
      ];
      if (bgColor) cellStyles.push(`background-color: ${bgColor};`);

      const colSpanAttr = colSpan > 1 ? ` colspan="${colSpan}"` : '';
      const cellTag = isHeader ? 'th' : 'td';
      cells.push(`<${cellTag}${colSpanAttr} style="${cellStyles.join(' ')}">${cellParagraphs.join('') || '&nbsp;'}</${cellTag}>`);
    });

    if (cells.length > 0) {
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
  });

  const tblStyles = [
    'border-collapse: collapse;',
    'width: 100%;',
    'margin: 16px auto;',
    `margin-${tblAlignment === 'center' ? 'left: auto; margin-right: auto' : tblAlignment}: 0;`,
  ];

  return `<table style="${tblStyles.join(' ')}">\n${rows.join('\n')}\n</table>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
