import katex from 'katex';
import {
  DocxDocument,
  Paragraph,
  Run,
  TableCell,
  TableRow,
  TableBlock,
  ImageBlock,
} from './docxTypes';
import {
  ptToPx,
  pxToPt,
  twipsToPx,
  pxToTwips,
} from './docxUnits';
import {
  createCleanDocument,
  createDefaultParagraph,
  createDefaultRun,
} from './docxFactory';
import { DEFAULT_SMARTART_ITEMS } from '../../lib/graphicsGenerators';

function hasCls(el: any, cls: string): boolean {
  if (!el) return false;
  if (el.classList && typeof el.classList.contains === 'function') {
    return el.classList.contains(cls);
  }
  const c = (typeof el.getAttribute === 'function' ? el.getAttribute('class') : '') || '';
  return c.split(/\s+/).includes(cls);
}

function findFirst(el: any, selectorOrTag: string): any {
  if (!el) return null;
  if (typeof el.querySelector === 'function') {
    try {
      return el.querySelector(selectorOrTag);
    } catch {}
  }
  if (typeof el.getElementsByTagName === 'function') {
    const isClass = selectorOrTag.startsWith('.');
    const isAttr = selectorOrTag.startsWith('[');
    if (!isClass && !isAttr) {
      const list = el.getElementsByTagName(selectorOrTag);
      return list && list.length > 0 ? list[0] : null;
    }
    const queue = Array.from(el.childNodes || []);
    while (queue.length > 0) {
      const curr = queue.shift() as any;
      if (!curr) continue;
      if (curr.nodeType === 1) {
        if (isClass && hasCls(curr, selectorOrTag.slice(1))) return curr;
        if (isAttr) {
          const attrName = selectorOrTag.replace(/[\[\]]/g, '');
          if (curr.hasAttribute && curr.hasAttribute(attrName)) return curr;
        }
        if (curr.childNodes) queue.push(...Array.from(curr.childNodes));
      }
    }
  }
  return null;
}

function findAll(el: any, selector: string): any[] {
  if (!el) return [];
  if (typeof el.querySelectorAll === 'function') {
    try {
      return Array.from(el.querySelectorAll(selector));
    } catch {}
  }
  if (typeof el.getElementsByTagName === 'function') {
    if (selector.includes(',')) {
      const parts = selector.split(',').map((s) => s.trim());
      const results: any[] = [];
      for (const p of parts) {
        results.push(...Array.from(el.getElementsByTagName(p)));
      }
      return results;
    }
    return Array.from(el.getElementsByTagName(selector));
  }
  return [];
}

function getElStyle(el: any): Record<string, string> {
  if (!el) return {};
  if (el.style && typeof el.style === 'object') return el.style;
  const styleAttr = typeof el.getAttribute === 'function' ? el.getAttribute('style') : '';
  if (!styleAttr || typeof styleAttr !== 'string') return {};
  const res: Record<string, string> = {};
  styleAttr.split(';').forEach((rule: string) => {
    const colon = rule.indexOf(':');
    if (colon > 0) {
      const k = rule.substring(0, colon).trim().replace(/-([a-z])/g, (_, l) => l.toUpperCase());
      const v = rule.substring(colon + 1).trim();
      res[k] = v;
    }
  });
  return res;
}

export function htmlToDocx(html: string, title: string = 'Untitled document'): DocxDocument {
  const doc = createCleanDocument();
  doc.title = title;

  const ParserClass = typeof DOMParser !== 'undefined' ? DOMParser : (globalThis as any).DOMParser;
  if (!ParserClass) {
    return doc;
  }

  const parser = new ParserClass();
  let parsed: any;
  const wrappedHtml = html.includes('<html') || html.includes('<body') ? html : `<html><body>${html}</body></html>`;
  try {
    parsed = parser.parseFromString(wrappedHtml, 'text/html');
  } catch {
    parsed = parser.parseFromString(wrappedHtml, 'text/xml');
  }
  const docBody = parsed.body || (parsed.getElementsByTagName ? parsed.getElementsByTagName('body')[0] : null) || parsed.documentElement || parsed;
  const bodyNodes = Array.from(docBody.childNodes || []);

  if (bodyNodes.length === 0) {
    return doc;
  }

  doc.body = [];

  // Group top-level loose text nodes and inline elements into a paragraph element
  const blockTagNames = new Set([
    'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'table', 'ul', 'ol', 'div', 'section',
    'article', 'blockquote', 'hr', 'pre'
  ]);

  const normalizedNodes: Node[] = [];
  let inlineGroup: Node[] = [];

  const flushInlineGroup = () => {
    if (inlineGroup.length > 0) {
      const hasMeaningfulContent = inlineGroup.some(
        (n) => n.nodeType === 1 || (n.textContent && n.textContent.trim().length > 0)
      );
      if (hasMeaningfulContent) {
        const createElem = (tag: string) => (parsed.createElement ? parsed.createElement(tag) : docBody.ownerDocument?.createElement(tag));
        const p = createElem('p');
        if (p) {
          for (const n of inlineGroup) {
            p.appendChild(n);
          }
          normalizedNodes.push(p);
        }
      }
      inlineGroup = [];
    }
  };

  for (const node of bodyNodes as any[]) {
    if (node.nodeType === 3) {
      if (node.textContent && (node.textContent.trim().length > 0 || inlineGroup.length > 0)) {
        inlineGroup.push(node as Node);
      }
    } else if (node.nodeType === 1) {
      const el = node as HTMLElement;
      const tag = (el.tagName || '').toLowerCase();
      const isBlock =
        blockTagNames.has(tag) ||
        hasCls(el, 'page-break') ||
        hasCls(el, 'column-break') ||
        hasCls(el, 'docx-page-break-divider') ||
        hasCls(el, 'smartart-container') ||
        hasCls(el, 'chart-container') ||
        hasCls(el, 'doc-math-equation') ||
        hasCls(el, 'doc-drawing-wrapper') ||
        tag === 'img';

      if (!isBlock) {
        inlineGroup.push(node as Node);
      } else {
        flushInlineGroup();
        normalizedNodes.push(node as Node);
      }
    }
  }
  flushInlineGroup();

  for (const node of normalizedNodes) {
    if (node.nodeType === 1) {
      const el = node as HTMLElement;
      const tag = (el.tagName || '').toLowerCase();

      if (tag === 'table') {
        const rows: TableRow[] = [];
        const trs = findAll(el, 'tr');
        for (const tr of trs) {
          const cells: TableCell[] = [];
          const tds = findAll(tr, 'th, td');
          for (const td of tds) {
            const el = td as HTMLElement;
            const colSpan = parseInt(el.getAttribute('colspan') || '1', 10);
            const rowSpan = parseInt(el.getAttribute('rowspan') || '1', 10);
            cells.push({
              id: `cell-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              paragraphs: [createDefaultParagraph(td.textContent || '')],
              width_twips: 2880,
              shading: el.style.backgroundColor || null,
              col_span: isNaN(colSpan) ? 1 : colSpan,
              row_span: isNaN(rowSpan) ? 1 : rowSpan,
            });
          }
          if (cells.length > 0) {
            rows.push({
              id: `row-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              cells,
            });
          }
        }
        if (rows.length > 0) {
          doc.body.push({
            type: 'table',
            data: {
              id: `tbl-${Date.now()}`,
              rows,
              alignment: 'left',
            },
          });
        }
        continue;
      }

      // Detect Breaks (Column Break, Page Break)
      if (hasCls(el, 'column-break') || (el as HTMLElement).style?.breakAfter === 'column') {
        doc.body.push({ type: 'column_break' });
        continue;
      }
      if (
        hasCls(el, 'docx-page-break-divider') ||
        el.hasAttribute('data-page-break') ||
        hasCls(el, 'page-break') ||
        (el as HTMLElement).style?.breakAfter === 'page' ||
        (el as HTMLElement).style?.pageBreakAfter === 'always'
      ) {
        const isDivider = hasCls(el, 'docx-page-break-divider') || el.hasAttribute('data-page-break');
        const style = (el.getAttribute('data-style') as 'dotted' | 'solid') || (hasCls(el, 'solid') ? 'solid' : 'dotted');
        const breakPage = el.getAttribute('data-break-page') === 'true' || (!isDivider);
        const rawLabelAttr = el.getAttribute('data-label');
        let label: string | undefined = undefined;
        if (rawLabelAttr !== null) {
          try {
            label = decodeURIComponent(rawLabelAttr);
          } catch {
            label = rawLabelAttr;
          }
        } else {
          const spanEl = findFirst(el, 'span');
          const spanText = spanEl?.textContent?.trim();
          if (spanText && spanText !== '———— Page Break ————' && spanText !== '···· Page Break ····' && spanText !== '— Page Break —' && spanText !== '··· Page Break ···') {
            label = spanText;
          }
        }
        doc.body.push({ type: 'page_break', style, breakPage, label });
        continue;
      }

      // Detect Equations (doc-math-equation, doc-math-inline, data-latex, katex)
      if (
        hasCls(el, 'doc-math-equation') ||
        hasCls(el, 'doc-math-inline') ||
        el.hasAttribute('data-latex') ||
        hasCls(el, 'katex') ||
        Boolean(findFirst(el, '.katex'))
      ) {
        const rawLatex = el.getAttribute('data-latex')
          ? decodeURIComponent(el.getAttribute('data-latex')!)
          : el.textContent?.trim() || 'f(x)';

        let renderedMath = el.innerHTML || el.outerHTML;
        try {
          renderedMath = katex.renderToString(rawLatex, {
            displayMode: !hasCls(el, 'doc-math-inline'),
            throwOnError: false,
          });
        } catch {}

        doc.body.push({
          type: 'illustration',
          data: {
            id: el.getAttribute('data-illustration-id') || `eq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            illustrationType: 'equation' as any,
            html: `<div class="doc-math-equation select-all" style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:10px 18px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;box-shadow:0 1px 3px rgba(0,0,0,0.04);">${renderedMath}</div>`,
            width_px: 520,
            height_px: 76,
            data: { latex: rawLatex, displayMode: true },
          },
        });
        continue;
      }

      // Detect Illustration Blocks (SmartArt, Chart, Drawing, Icons)
      if (
        hasCls(el, 'doc-illustration') ||
        hasCls(el, 'smartart-container') ||
        hasCls(el, 'chart-container') ||
        hasCls(el, 'doc-drawing-wrapper') ||
        el.hasAttribute('data-illustration-type')
      ) {
        const illType = (el.getAttribute('data-illustration-type') ||
          (hasCls(el, 'smartart-container') ? 'smartart' :
           hasCls(el, 'chart-container') ? 'chart' :
           hasCls(el, 'doc-drawing-wrapper') ? 'drawing' : 'smartart')) as 'smartart' | 'chart' | 'drawing' | 'icon';

        let rawData: any = null;
        const dataAttr = el.getAttribute('data-illustration-data');
        if (dataAttr) {
          try {
            rawData = JSON.parse(decodeURIComponent(dataAttr));
          } catch {}
        }
        if (illType === 'smartart') {
          if (!rawData) rawData = {};
          const themeAttr = el.getAttribute('data-theme') || findFirst(el, '[data-theme]')?.getAttribute('data-theme');
          if (themeAttr && !rawData.theme) rawData.theme = themeAttr;
          const layoutAttr = el.getAttribute('data-layout') || findFirst(el, '[data-layout]')?.getAttribute('data-layout');
          if (layoutAttr && !rawData.layout) rawData.layout = layoutAttr;
        }
        const w = parseFloat(el.style?.width) || (illType === 'chart' ? 560 : 540);
        const h = parseFloat(el.style?.height) || (illType === 'chart' ? 280 : 240);

        const wrapMode = (el.getAttribute('data-wrap') || 'inline') as any;
        const rot = el.getAttribute('data-rotation') ? parseFloat(el.getAttribute('data-rotation')!) : undefined;
        const flipH = el.getAttribute('data-flip-h') === 'true';
        const flipV = el.getAttribute('data-flip-v') === 'true';
        const posX = el.getAttribute('data-pos-x') ? parseFloat(el.getAttribute('data-pos-x')!) : undefined;
        const posY = el.getAttribute('data-pos-y') ? parseFloat(el.getAttribute('data-pos-y')!) : undefined;
        const alignH = el.getAttribute('data-align-h') || undefined;
        const alignV = el.getAttribute('data-align-v') || undefined;
        const vectorSvg = el.getAttribute('data-vector-svg') ? decodeURIComponent(el.getAttribute('data-vector-svg')!) : undefined;

        doc.body.push({
          type: 'illustration',
          data: {
            id: el.getAttribute('data-illustration-id') || `ill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            illustrationType: illType,
            html: el.innerHTML || el.outerHTML,
            width_px: w,
            height_px: h,
            data: rawData,
            wrapMode,
            rotation: rot,
            flipH,
            flipV,
            position: posX !== undefined || posY !== undefined || alignH || alignV ? { x: posX, y: posY, alignH, alignV } : undefined,
            vectorSvg,
          },
        });
        continue;
      }

      // Check if div contains an image (like Drawing or standalone image in wrapper)
      const childImg = findFirst(el, 'img');
      if (childImg && el.childNodes.length <= 3 && !el.textContent?.trim()) {
        const isDrawing = childImg.alt?.includes('Drawing Canvas') || hasCls(el, 'doc-drawing-wrapper');
        const wrapMode = (el.getAttribute('data-wrap') || childImg.getAttribute('data-wrap') || 'inline') as any;
        const rot = el.getAttribute('data-rotation') ? parseFloat(el.getAttribute('data-rotation')!) : undefined;
        const flipH = el.getAttribute('data-flip-h') === 'true';
        const flipV = el.getAttribute('data-flip-v') === 'true';

        if (isDrawing) {
          doc.body.push({
            type: 'illustration',
            data: {
              id: `drawing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              illustrationType: 'drawing',
              html: `<div class="doc-drawing-wrapper" style="text-align: center; margin: 8px 0;"><img src="${childImg.src}" alt="Drawing Canvas" style="max-width: 100%; height: auto; border: 1px solid #CBD5E1; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);" /></div>`,
              width_px: childImg.width || 500,
              height_px: childImg.height || 300,
              data: { dataUrl: childImg.src },
              wrapMode,
              rotation: rot,
              flipH,
              flipV,
            },
          });
          continue;
        } else {
          const imgId = childImg.getAttribute('data-image-id') || el.getAttribute('data-image-id') || `img-${Date.now()}`;
          doc.body.push({
            type: 'image',
            data: {
              id: imgId,
              src: childImg.src,
              width_px: childImg.width || 350,
              height_px: childImg.height || 220,
              alt: childImg.alt || '',
              wrapMode,
              rotation: rot,
              flipH,
              flipV,
              styleId: el.getAttribute('data-style-preset') || undefined,
              borderColor: el.getAttribute('data-border-color') || undefined,
              borderWidth: el.getAttribute('data-border-width') ? parseFloat(el.getAttribute('data-border-width')!) : undefined,
              borderStyle: el.getAttribute('data-border-style') || undefined,
              effectId: el.getAttribute('data-effect-id') || undefined,
            },
          });
          continue;
        }
      }

      if (tag === 'img') {
        const imgEl = el as HTMLImageElement;
        const wrapMode = (imgEl.getAttribute('data-wrap') || 'inline') as any;
        const rot = imgEl.getAttribute('data-rotation') ? parseFloat(imgEl.getAttribute('data-rotation')!) : undefined;
        const flipH = imgEl.getAttribute('data-flip-h') === 'true';
        const flipV = imgEl.getAttribute('data-flip-v') === 'true';

        // If image has alt starting with __ILLUSTRATION__:
        if (imgEl.alt && imgEl.alt.startsWith('__ILLUSTRATION__:')) {
          try {
            const jsonStr = decodeURIComponent(imgEl.alt.slice('__ILLUSTRATION__:'.length));
            const parsedMeta = JSON.parse(jsonStr);
            doc.body.push({
              type: 'illustration',
              data: {
                id: parsedMeta.id || `ill-${Date.now()}`,
                illustrationType: parsedMeta.type || 'smartart',
                html: parsedMeta.html || `<img src="${imgEl.src}" alt="${imgEl.alt}" />`,
                width_px: parsedMeta.width || imgEl.width || 540,
                height_px: parsedMeta.height || imgEl.height || 240,
                data: parsedMeta.data,
                wrapMode,
                rotation: rot,
                flipH,
                flipV,
              },
            });
            continue;
          } catch {}
        }

        const imgId = imgEl.getAttribute('data-image-id') || `img-${Date.now()}`;
        doc.body.push({
          type: 'image',
          data: {
            id: imgId,
            src: imgEl.src,
            width_px: imgEl.width || 350,
            height_px: imgEl.height || 220,
            alt: imgEl.alt || '',
            wrapMode,
            rotation: rot,
            flipH,
            flipV,
            styleId: imgEl.getAttribute('data-style-preset') || undefined,
            borderColor: imgEl.getAttribute('data-border-color') || undefined,
            borderWidth: imgEl.getAttribute('data-border-width') ? parseFloat(imgEl.getAttribute('data-border-width')!) : undefined,
            borderStyle: imgEl.getAttribute('data-border-style') || undefined,
            effectId: imgEl.getAttribute('data-effect-id') || undefined,
          },
        });
        continue;
      }

      // Handle Monospace Code Blocks (<pre>, .doc-code-block, [data-code-block])
      const isCodeBlock = tag === 'pre' || hasCls(el, 'doc-code-block') || el.hasAttribute('data-code-block');
      if (isCodeBlock) {
        const p = createDefaultParagraph('');
        p.is_code_block = true;
        p.code_language = el.getAttribute('data-language') || 'plaintext';
        p.background_color = el.style?.backgroundColor || '#F8FAFC';
        p.border = 'box';
        p.border_color = '#CBD5E1';
        p.border_width_pt = 1;
        p.spacing_before_twips = 160;
        p.spacing_after_twips = 160;

        const codeText = el.textContent || '';
        p.runs = [createDefaultRun(codeText)];
        p.runs[0].font_family = 'Consolas';
        p.runs[0].font_size_pt = 10;
        doc.body.push({ type: 'paragraph', data: p });
        continue;
      }

      // Handle Lists (ul, ol) with full multi-level hierarchy & nesting
      if (tag === 'ul' || tag === 'ol') {
        const processList = (listEl: HTMLElement, currentLevel: number = 0) => {
          const currentListType: 'bullet' | 'number' = (listEl.tagName || '').toLowerCase() === 'ol' ? 'number' : 'bullet';
          const listChildren = Array.from(listEl.children || (listEl.childNodes ? Array.from(listEl.childNodes).filter((n: any) => n.nodeType === 1) : []));
          for (const item of listChildren as any[]) {
            const itemTag = (item.tagName || '').toLowerCase();
            if (itemTag === 'li') {
              const liEl = item as HTMLElement;
              const liP = createDefaultParagraph('');
              liP.list_type = currentListType;
              liP.list_level = currentLevel;
              liP.indent_left_twips = (currentLevel + 1) * 360;

              // Extract inline runs for this li (excluding nested ul/ol)
              const liRuns: Run[] = [];
              const walkLiChildren = (parent: Node, inherited?: Partial<Run>) => {
                Array.from(parent.childNodes || []).forEach((child: any) => {
                  if (child.nodeType === Node.TEXT_NODE) {
                    const txt = child.textContent || '';
                    if (txt) {
                      const run = createDefaultRun(txt);
                      if (inherited) Object.assign(run, inherited);
                      liRuns.push(run);
                    }
                  } else if (child.nodeType === Node.ELEMENT_NODE) {
                    const cEl = child as HTMLElement;
                    const cTag = (cEl.tagName || '').toLowerCase();
                    if (cTag === 'ul' || cTag === 'ol') {
                      return;
                    }
                    if (hasCls(cEl, 'doc-list-marker')) return;
                    if (cTag === 'br') {
                      liRuns.push(createDefaultRun('\n'));
                      return;
                    }
                    const cStyle = getElStyle(cEl);
                    const currentStyle: Partial<Run> = { ...(inherited || {}) };
                    if (cTag === 'strong' || cTag === 'b' || cStyle.fontWeight === 'bold') currentStyle.bold = true;
                    if (cTag === 'em' || cTag === 'i' || cStyle.fontStyle === 'italic') currentStyle.italic = true;
                    if (cTag === 'u' || cStyle.textDecoration?.includes('underline')) currentStyle.underline = true;
                    if (cTag === 's' || cTag === 'del' || cTag === 'strike' || cStyle.textDecoration?.includes('line-through')) currentStyle.strikethrough = true;
                    if (cTag === 'sub') currentStyle.subscript = true;
                    if (cTag === 'sup') currentStyle.superscript = true;
                    if (cTag === 'a') {
                      currentStyle.underline = true;
                      currentStyle.color = '#185ABD';
                      currentStyle.link_url = cEl.getAttribute('href') || '';
                    }
                    if (cStyle.color) currentStyle.color = cStyle.color;
                    if (cStyle.backgroundColor) currentStyle.highlight = cStyle.backgroundColor;
                    if (cStyle.fontFamily) currentStyle.font_family = cStyle.fontFamily.replace(/['"]/g, '').split(',')[0].trim();
                    if (cStyle.fontSize) {
                      const fs = parseFloat(cStyle.fontSize);
                      if (!isNaN(fs)) currentStyle.font_size_pt = cStyle.fontSize.includes('px') ? Math.round(fs * 0.75) : Math.round(fs);
                    }
                    if (cEl.childNodes.length > 0) {
                      walkLiChildren(cEl, currentStyle);
                    } else if (cEl.textContent) {
                      const r = createDefaultRun(cEl.textContent);
                      Object.assign(r, currentStyle);
                      liRuns.push(r);
                    }
                  }
                });
              };

              walkLiChildren(liEl);
              liP.runs = liRuns.length > 0 ? liRuns : [createDefaultRun('')];
              doc.body.push({ type: 'paragraph', data: liP });

              // Check for nested lists inside this li
              const liChildren = Array.from(liEl.children || (liEl.childNodes ? Array.from(liEl.childNodes).filter((n: any) => n.nodeType === 1) : []));
              const nestedLists = liChildren.filter((c: any) => (c.tagName || '').toLowerCase() === 'ul' || (c.tagName || '').toLowerCase() === 'ol');
              for (const nList of nestedLists) {
                processList(nList as HTMLElement, currentLevel + 1);
              }
            } else if (itemTag === 'ul' || itemTag === 'ol') {
              processList(item as HTMLElement, currentLevel + 1);
            }
          }
        };

        processList(el, 0);
        continue;
      }

      const p = createDefaultParagraph('');
      if (tag === 'h1') p.heading_level = 1;
      else if (tag === 'h2') p.heading_level = 2;
      else if (tag === 'h3') p.heading_level = 3;

      if (tag === 'blockquote') {
        p.border = 'left';
        p.border_color = '#185ABD';
        p.border_width_pt = 3;
        p.background_color = '#F8FAFC';
        p.indent_left_twips = 720;
        p.spacing_before_twips = 160;
        p.spacing_after_twips = 160;
      }

      // Detect list attributes or list marker in paragraph
      let listType: 'bullet' | 'number' | null = null;
      let listLevel = 0;
      if (el.hasAttribute('data-list-type')) {
        listType = el.getAttribute('data-list-type') as 'bullet' | 'number';
        listLevel = parseInt(el.getAttribute('data-list-level') || '0', 10);
      } else {
        const markerEl = findFirst(el, '.doc-list-marker');
        if (markerEl) {
          const markerText = markerEl.textContent?.trim() || '';
          if (/\d/.test(markerText) || /^[a-z]\./i.test(markerText)) {
            listType = 'number';
          } else {
            listType = 'bullet';
          }
          const pl = parseFloat(el.style?.paddingLeft || '24');
          listLevel = Math.max(0, Math.min(8, Math.round(pl / 24) - 1));
        }
      }
      if (listType) {
        p.list_type = listType;
        p.list_level = listLevel;
        if (!p.indent_left_twips) p.indent_left_twips = (listLevel + 1) * 360;
      }

      const pStyle = getElStyle(el);
      if (pStyle.textAlign === 'center') p.alignment = 'center';
      else if (pStyle.textAlign === 'right') p.alignment = 'right';
      else if (pStyle.textAlign === 'justify') p.alignment = 'justify';

      if (pStyle.marginTop) {
        const mt = parseFloat(pStyle.marginTop);
        if (!isNaN(mt)) p.spacing_before_twips = Math.round(mt * 15);
      }
      if (pStyle.marginBottom) {
        const mb = parseFloat(pStyle.marginBottom);
        if (!isNaN(mb)) p.spacing_after_twips = Math.round(mb * 15);
      }
      if (pStyle.lineHeight) {
        const lh = parseFloat(pStyle.lineHeight);
        if (!isNaN(lh)) p.line_spacing_multiplier = lh > 3 ? lh / 16 : lh;
      }
      if (pStyle.paddingLeft || pStyle.marginLeft) {
        const pl = parseFloat(pStyle.paddingLeft || pStyle.marginLeft);
        if (!isNaN(pl)) p.indent_left_twips = Math.round(pl * 15);
      }
      if (pStyle.textIndent) {
        const ti = parseFloat(pStyle.textIndent);
        if (!isNaN(ti)) p.first_line_twips = Math.round(ti * 15);
      }
      if (pStyle.backgroundColor && pStyle.backgroundColor !== 'transparent') {
        p.background_color = pStyle.backgroundColor;
      }

      const runs: Run[] = [];
      const walkChildren = (parent: Node, inherited?: Partial<Run>) => {
        Array.from(parent.childNodes || []).forEach((child: any) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const txt = child.textContent || '';
            if (txt) {
              const run = createDefaultRun(txt);
              if (inherited) Object.assign(run, inherited);
              if (p.heading_level === 1) {
                run.font_size_pt = inherited?.font_size_pt || 24;
                run.bold = true;
                run.color = inherited?.color || '#1F4E79';
              } else if (p.heading_level === 2) {
                run.font_size_pt = inherited?.font_size_pt || 18;
                run.bold = true;
                run.color = inherited?.color || '#2E75B5';
              } else if (p.heading_level === 3) {
                run.font_size_pt = inherited?.font_size_pt || 14;
                run.bold = true;
                run.color = inherited?.color || '#1F4E79';
              }
              runs.push(run);
            }
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            const cEl = child as HTMLElement;
            const cTag = cEl.tagName.toLowerCase();

            if (hasCls(cEl, 'doc-list-marker')) {
              return;
            }

            if (cTag === 'br') {
              runs.push(createDefaultRun('\n'));
              return;
            }

            const cStyle = getElStyle(cEl);
            const currentStyle: Partial<Run> = { ...(inherited || {}) };
            if (cTag === 'strong' || cTag === 'b' || cStyle.fontWeight === 'bold') currentStyle.bold = true;
            if (cTag === 'em' || cTag === 'i' || cStyle.fontStyle === 'italic') currentStyle.italic = true;
            if (cTag === 'u' || cStyle.textDecoration?.includes('underline')) currentStyle.underline = true;
            if (cTag === 'a') {
              currentStyle.underline = true;
              currentStyle.color = '#185ABD';
              currentStyle.link_url = cEl.getAttribute('href') || '';
            }
            if (hasCls(cEl, 'doc-bookmark') || cEl.hasAttribute('data-bookmark-name')) {
              currentStyle.bookmark_name = cEl.getAttribute('data-bookmark-name') || cEl.id.replace('bookmark-', '') || 'bookmark';
            }
            if (hasCls(cEl, 'doc-comment-highlight') || cEl.hasAttribute('data-comment')) {
              const commentText = cEl.getAttribute('data-comment') || '';
              const author = cEl.getAttribute('data-author') || 'Reviewer';
              const date = cEl.getAttribute('data-date') || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              const existingId = cEl.getAttribute('data-comment-id');
              const commentId = existingId || `comment-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
              if (!doc.comments) doc.comments = {};
              doc.comments[commentId] = {
                id: commentId,
                author,
                date,
                text: commentText,
                selectedText: cEl.textContent?.replace(/💬/g, '').trim() || '',
              };
              currentStyle.comment_id = commentId;
              currentStyle.highlight = '#FEF08A';
            }
            if (cTag === 's' || cTag === 'del' || cTag === 'strike' || cStyle.textDecoration?.includes('line-through')) currentStyle.strikethrough = true;
            if (cTag === 'sub') currentStyle.subscript = true;
            if (cTag === 'sup') currentStyle.superscript = true;
            if (cStyle.color) currentStyle.color = cStyle.color;
            if (cStyle.backgroundColor) currentStyle.highlight = cStyle.backgroundColor;
            if (cStyle.fontFamily) {
              currentStyle.font_family = cStyle.fontFamily.replace(/['"]/g, '').split(',')[0].trim();
            }
            if (cStyle.fontSize) {
              const fs = parseFloat(cStyle.fontSize);
              if (!isNaN(fs)) {
                currentStyle.font_size_pt = cStyle.fontSize.includes('px') ? Math.round(fs * 0.75) : Math.round(fs);
              }
            }

            if (cEl.childNodes.length > 0) {
              walkChildren(cEl, currentStyle);
            } else if (cEl.textContent) {
              const r = createDefaultRun(cEl.textContent);
              Object.assign(r, currentStyle);
              runs.push(r);
            }
          }
        });
      };

      walkChildren(el);

      // If the paragraph only contains a single break or whitespace (e.g. <p><br></p>, <p>&nbsp;</p>, <p></p>),
      // normalize runs so that it is properly treated as an empty line without phantom runs.
      if (runs.length === 0) {
        p.runs = [createDefaultRun('')];
      } else if (runs.length === 1 && (runs[0].text === '\n' || runs[0].text === '\u00A0' || !runs[0].text.trim())) {
        runs[0].text = '';
        p.runs = runs;
      } else {
        p.runs = runs;
      }
      doc.body.push({ type: 'paragraph', data: p });
    }
  }

  if (doc.body.length === 0) {
    doc.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
  }

  return doc;
}

export function docxToHtml(doc: DocxDocument): string {
  const parts: string[] = [];

  for (const block of doc.body) {
    if (block.type === 'page_break') {
      if (block.breakPage) {
        parts.push('<div class="page-break" data-break-page="true" style="page-break-before: always;"></div>');
      } else {
        const borderClass =
          block.style === 'solid'
            ? 'border-t-2 border-solid border-slate-400'
            : 'border-t-2 border-dotted border-slate-400';
        const label = block.label !== undefined ? block.label : (block.style === 'solid' ? '———— Page Break ————' : '···· Page Break ····');
        const labelAttr = block.label !== undefined ? ` data-label="${encodeURIComponent(block.label)}"` : '';
        parts.push(
          `<div class="docx-page-break-divider page-break my-4 flex items-center gap-3 select-none py-1" contenteditable="false" data-page-break="true" data-style="${block.style || 'dotted'}"${labelAttr}><div class="flex-1 ${borderClass}"></div><span class="text-[10px] font-mono font-bold tracking-widest uppercase text-slate-500 bg-slate-100 px-3 py-0.5 rounded border border-slate-300 shadow-2xs">${label}</span><div class="flex-1 ${borderClass}"></div></div>`
        );
      }
      continue;
    }

    if (block.type === 'column_break') {
      parts.push('<div class="column-break" style="break-after: column; -webkit-column-break-after: always; height: 1px;"></div>');
      continue;
    }

    if (block.type === 'image') {
      const img = block.data;
      const wrapAttr = img.wrapMode ? ` data-wrap="${img.wrapMode}"` : '';
      const rotAttr = img.rotation ? ` data-rotation="${img.rotation}"` : '';
      const flipHAttr = img.flipH ? ' data-flip-h="true"' : '';
      const flipVAttr = img.flipV ? ' data-flip-v="true"' : '';
      const styleAttr = img.styleId ? ` data-style-preset="${img.styleId}"` : '';
      const borderAttr = img.borderColor ? ` data-border-color="${img.borderColor}"` : '';
      const borderWidthAttr = img.borderWidth ? ` data-border-width="${img.borderWidth}"` : '';
      const effectAttr = img.effectId ? ` data-effect-id="${img.effectId}"` : '';
      const vectorSvgAttr = img.vectorSvg ? ` data-vector-svg="${encodeURIComponent(img.vectorSvg)}"` : '';
      const idAttr = img.id ? ` data-image-id="${img.id}"` : '';
      parts.push(
        `<img src="${img.src}" width="${img.width_px}" height="${img.height_px}" alt="${img.alt}"${idAttr}${wrapAttr}${rotAttr}${flipHAttr}${flipVAttr}${styleAttr}${borderAttr}${borderWidthAttr}${effectAttr}${vectorSvgAttr} />`
      );
      continue;
    }

    if (block.type === 'illustration') {
      const ill = block.data;
      const dataStr = encodeURIComponent(JSON.stringify(ill.data || {}));
      const containerClass =
        ill.illustrationType === 'smartart'
          ? 'smartart-container'
          : ill.illustrationType === 'chart'
          ? 'chart-container'
          : ill.illustrationType === 'equation'
          ? 'doc-math-equation'
          : 'doc-drawing-wrapper';
      const wrapAttr = ill.wrapMode ? ` data-wrap="${ill.wrapMode}"` : '';
      const rotAttr = ill.rotation ? ` data-rotation="${ill.rotation}"` : '';
      const flipHAttr = ill.flipH ? ' data-flip-h="true"' : '';
      const flipVAttr = ill.flipV ? ' data-flip-v="true"' : '';
      const posXAttr = ill.position?.x !== undefined ? ` data-pos-x="${ill.position.x}"` : '';
      const posYAttr = ill.position?.y !== undefined ? ` data-pos-y="${ill.position.y}"` : '';
      const alignHAttr = ill.position?.alignH ? ` data-align-h="${ill.position.alignH}"` : '';
      const alignVAttr = ill.position?.alignV ? ` data-align-v="${ill.position.alignV}"` : '';
      const vectorSvgAttr = ill.vectorSvg ? ` data-vector-svg="${encodeURIComponent(ill.vectorSvg)}"` : '';
      parts.push(
        `<div class="doc-illustration ${containerClass}" data-illustration-type="${ill.illustrationType}" data-illustration-id="${ill.id}" data-illustration-data="${dataStr}"${wrapAttr}${rotAttr}${flipHAttr}${flipVAttr}${posXAttr}${posYAttr}${alignHAttr}${alignVAttr}${vectorSvgAttr} style="width: ${ill.width_px}px; height: ${ill.height_px}px; margin: 16px auto;">${ill.html}</div>`
      );
      continue;
    }

    if (block.type === 'table') {
      const rowsHtml = block.data.rows
        .map((r) => {
          const cellsHtml = r.cells
            .filter((c) => !c.is_merged)
            .map((c) => {
              const cText = c.paragraphs
                .flatMap((p) => p.runs.map((rn) => rn.text))
                .join(' ');
              const bg = c.shading ? `background-color: ${c.shading};` : '';
              const w = c.width_px ? `width: ${c.width_px}px;` : '';
              const styleAttr = bg || w ? ` style="${bg} ${w}"` : '';
              const colSpanAttr = c.col_span && c.col_span > 1 ? ` colspan="${c.col_span}"` : '';
              const rowSpanAttr = c.row_span && c.row_span > 1 ? ` rowspan="${c.row_span}"` : '';
              return `<td${colSpanAttr}${rowSpanAttr}${styleAttr}>${cText}</td>`;
            })
            .join('');
          return `<tr>${cellsHtml}</tr>`;
        })
        .join('');
      parts.push(`<table border="1" style="border-collapse: collapse; width: 100%;">${rowsHtml}</table>`);
      continue;
    }

    if (block.type === 'paragraph') {
      const p = block.data;
      if (p.is_code_block) {
        const codeText = p.runs.map((r) => r.text).join('');
        const langAttr = p.code_language ? ` data-language="${p.code_language}"` : '';
        parts.push(
          `<pre class="doc-code-block" data-code-block="true"${langAttr} style="background-color: ${p.background_color || '#F8FAFC'}; border: 1px solid ${p.border_color || '#CBD5E1'}; border-radius: 4px; padding: 10px 14px; font-family: Consolas, monospace; font-size: 10.5pt; color: #0F172A; white-space: pre-wrap; margin: 8px 0;"><code>${codeText}</code></pre>`
        );
        continue;
      }

      const tag = p.heading_level ? `h${p.heading_level}` : 'p';
      const listAttrs = p.list_type ? ` data-list-type="${p.list_type}" data-list-level="${p.list_level || 0}"` : '';
      const pStyles: string[] = [];
      if (p.alignment && p.alignment !== 'left') pStyles.push(`text-align: ${p.alignment};`);
      if (p.spacing_before_twips !== undefined && p.spacing_before_twips > 0) {
        pStyles.push(`margin-top: ${Math.round(p.spacing_before_twips / 15)}px;`);
      }
      if (p.spacing_after_twips !== undefined) {
        pStyles.push(`margin-bottom: ${Math.round(p.spacing_after_twips / 15)}px;`);
      }
      if (p.line_spacing_multiplier && p.line_spacing_multiplier !== 1.15) {
        pStyles.push(`line-height: ${p.line_spacing_multiplier};`);
      }
      if (p.indent_left_twips && p.indent_left_twips > 0) {
        pStyles.push(`padding-left: ${Math.round(p.indent_left_twips / 15)}px;`);
      }
      if (p.first_line_twips && p.first_line_twips !== 0) {
        pStyles.push(`text-indent: ${Math.round(p.first_line_twips / 15)}px;`);
      }
      if (p.background_color) {
        pStyles.push(`background-color: ${p.background_color};`);
      }
      const styleAttr = pStyles.length > 0 ? ` style="${pStyles.join(' ')}"` : '';

      const runsHtml = p.runs
        .map((r) => {
          let t = r.text;
          if (!t) return '';
          if (r.bold) t = `<strong>${t}</strong>`;
          if (r.italic) t = `<em>${t}</em>`;
          if (r.underline) t = `<u>${t}</u>`;
          if (r.strikethrough) t = `<s>${t}</s>`;
          if (r.subscript) t = `<sub>${t}</sub>`;
          if (r.superscript) t = `<sup>${t}</sup>`;

          const styles: string[] = [];
          if (r.font_family && r.font_family !== 'Calibri') styles.push(`font-family: "${r.font_family}";`);
          if (r.font_size_pt && r.font_size_pt !== 11) styles.push(`font-size: ${r.font_size_pt}pt;`);
          if (r.color && r.color !== '#000000') styles.push(`color: ${r.color};`);
          if (r.highlight) styles.push(`background-color: ${r.highlight};`);

          if (styles.length > 0) {
            t = `<span style="${styles.join(' ')}">${t}</span>`;
          }
          if (r.bookmark_name) {
            t = `<span id="bookmark-${r.bookmark_name}" data-bookmark-name="${r.bookmark_name}" class="doc-bookmark">${t}</span>`;
          }
          if (r.link_url) {
            t = `<a href="${r.link_url}" class="doc-link" style="color: #185ABD; text-decoration: underline;">${t}</a>`;
          }
          if (r.comment_id) {
            const cMeta = doc.comments ? doc.comments[r.comment_id] : null;
            const cText = cMeta?.text || '';
            const cAuthor = cMeta?.author || 'Reviewer';
            const cDate = cMeta?.date || '';
            t = `<span class="doc-comment-highlight" data-comment-id="${r.comment_id}" data-comment="${cText}" data-author="${cAuthor}" data-date="${cDate}" style="background-color: #FEF08A; border-bottom: 2px solid #EAB308;">${t}</span>`;
          }
          if (r.revision_type === 'insert') {
            t = `<ins class="doc-tracked-insert" data-revision-id="${r.revision_id}" data-author="${r.revision_author || 'Author'}" data-date="${r.revision_date || ''}" style="color: #059669; text-decoration: underline;">${t}</ins>`;
          } else if (r.revision_type === 'delete') {
            t = `<del class="doc-tracked-delete" data-revision-id="${r.revision_id}" data-author="${r.revision_author || 'Author'}" data-date="${r.revision_date || ''}" style="color: #E11D48; text-decoration: line-through;">${t}</del>`;
          }
          return t;
        })
        .join('');

      parts.push(`<${tag}${listAttrs}${styleAttr}>${runsHtml || '<br/>'}</${tag}>`);
    }
  }

  return parts.join('');
}
