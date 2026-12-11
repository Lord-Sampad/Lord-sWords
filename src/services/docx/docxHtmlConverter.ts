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

let htmlImageSeq = 0;

function createUniqueImageId(usedIds: Set<string>, preferredId?: string | null): string {
  const trimmed = preferredId?.trim();
  if (trimmed && !usedIds.has(trimmed)) {
    usedIds.add(trimmed);
    return trimmed;
  }
  let candidate = `img-${Date.now()}-${++htmlImageSeq}-${Math.random().toString(36).slice(2, 6)}`;
  while (usedIds.has(candidate)) {
    candidate = `img-${Date.now()}-${++htmlImageSeq}-${Math.random().toString(36).slice(2, 6)}`;
  }
  usedIds.add(candidate);
  return candidate;
}

function parseCssTwips(rawVal: string | undefined): number | undefined {
  if (!rawVal) return undefined;
  const num = parseFloat(rawVal);
  if (isNaN(num)) return undefined;
  if (rawVal.toLowerCase().includes('pt')) return Math.round(num * 20);
  if (rawVal.toLowerCase().includes('in')) return Math.round(num * 1440);
  return Math.round(num * 15);
}

function extractImageLayoutMeta(imgEl: any, wrapperEl?: any): {
  widthPx: number;
  heightPx: number;
  position?: ImageBlock['position'];
  spacingBeforeTwips?: number;
  spacingAfterTwips?: number;
} {
  const attrW = parseInt(imgEl.getAttribute?.('width') || '', 10);
  const attrH = parseInt(imgEl.getAttribute?.('height') || '', 10);
  const widthPx = (!isNaN(attrW) && attrW > 0) ? attrW : (imgEl.width || 350);
  const heightPx = (!isNaN(attrH) && attrH > 0) ? attrH : (imgEl.height || 220);

  const getAttrEither = (name: string) =>
    imgEl.getAttribute?.(name) || wrapperEl?.getAttribute?.(name) || null;

  const posXStr = getAttrEither('data-pos-x');
  const posYStr = getAttrEither('data-pos-y');
  let alignH = getAttrEither('data-align-h') || undefined;
  const alignV = getAttrEither('data-align-v') || undefined;
  const relativeH = getAttrEither('data-relative-h') || undefined;
  const relativeV = getAttrEither('data-relative-v') || undefined;

  if (!alignH && wrapperEl) {
    const wStyle = getElStyle(wrapperEl);
    if (wStyle.textAlign === 'center' || wStyle.textAlign === 'right' || wStyle.textAlign === 'left') {
      alignH = wStyle.textAlign;
    }
  }

  const posX = posXStr !== null && !isNaN(parseFloat(posXStr)) ? parseFloat(posXStr) : undefined;
  const posY = posYStr !== null && !isNaN(parseFloat(posYStr)) ? parseFloat(posYStr) : undefined;

  const position: ImageBlock['position'] | undefined =
    posX !== undefined || posY !== undefined || alignH || alignV || relativeH || relativeV
      ? { x: posX, y: posY, alignH, alignV, relativeH, relativeV }
      : undefined;

  const beforeAttr = getAttrEither('data-spacing-before-twips');
  const afterAttr = getAttrEither('data-spacing-after-twips');
  const wrapperStyle = wrapperEl ? getElStyle(wrapperEl) : {};
  const spacingBeforeTwips =
    beforeAttr !== null && !isNaN(parseInt(beforeAttr, 10))
      ? parseInt(beforeAttr, 10)
      : parseCssTwips(wrapperStyle.marginTop);
  const spacingAfterTwips =
    afterAttr !== null && !isNaN(parseInt(afterAttr, 10))
      ? parseInt(afterAttr, 10)
      : parseCssTwips(wrapperStyle.marginBottom);

  return { widthPx, heightPx, position, spacingBeforeTwips, spacingAfterTwips };
}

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

function extractBorderColor(borderVal?: string): string | null {
  if (!borderVal) return null;
  const hexMatch = borderVal.match(/#[0-9a-fA-F]{3,8}/);
  if (hexMatch) return hexMatch[0];
  const rgbMatch = borderVal.match(/rgba?\([^)]+\)/i);
  if (rgbMatch) return rgbMatch[0];
  const namedMatch = borderVal.match(/\b(blue|red|green|yellow|slate|gray|black|white|darkblue|teal|indigo)\b/i);
  if (namedMatch) return namedMatch[0];
  return null;
}

function extractBorderWidthPt(borderVal?: string): number {
  if (!borderVal) return 1;
  const pxMatch = borderVal.match(/(\d+(?:\.\d+)?)\s*px/i);
  if (pxMatch) {
    const px = parseFloat(pxMatch[1]);
    return Math.max(1, Math.round(px * 0.75));
  }
  const ptMatch = borderVal.match(/(\d+(?:\.\d+)?)\s*pt/i);
  if (ptMatch) {
    return Math.max(1, Math.round(parseFloat(ptMatch[1])));
  }
  return 1;
}

function extractRunsFromNodes(nodes: Node[], inherited?: Partial<Run>, docRef?: DocxDocument): Run[] {
  const runs: Run[] = [];
  for (const child of nodes) {
    if (child.nodeType === 3) {
      const txt = child.textContent || '';
      if (txt) {
        const run = createDefaultRun(txt);
        if (inherited) Object.assign(run, inherited);
        runs.push(run);
      }
    } else if (child.nodeType === 1) {
      const cEl = child as HTMLElement;
      const cTag = (cEl.tagName || '').toLowerCase();
      if (hasCls(cEl, 'doc-list-marker')) continue;
      if (cTag === 'br') {
        runs.push(createDefaultRun('\n'));
        continue;
      }
      const cStyle = getElStyle(cEl);
      const currentStyle: Partial<Run> = { ...(inherited || {}) };
      if (
        cTag === 'strong' ||
        cTag === 'b' ||
        cStyle.fontWeight === 'bold' ||
        parseInt(cStyle.fontWeight || '0', 10) >= 600
      ) {
        currentStyle.bold = true;
      } else if (cStyle.fontWeight === 'normal') {
        currentStyle.bold = false;
      }
      if (cTag === 'em' || cTag === 'i' || cStyle.fontStyle === 'italic') {
        currentStyle.italic = true;
      } else if (cStyle.fontStyle === 'normal') {
        currentStyle.italic = false;
      }
      if (cTag === 'u' || cStyle.textDecoration?.includes('underline')) {
        currentStyle.underline = true;
      }
      if (cTag === 'ins' || hasCls(cEl, 'doc-tracked-insert')) {
        currentStyle.revision_type = 'insert';
        currentStyle.revision_id = cEl.getAttribute('data-revision-id') || `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        currentStyle.revision_author = cEl.getAttribute('data-author') || 'Author';
        currentStyle.revision_date = cEl.getAttribute('data-date') || '';
        currentStyle.underline = true;
        currentStyle.color = '#059669';
      }
      if (hasCls(cEl, 'doc-tracked-delete') || (cTag === 'del' && cEl.hasAttribute('data-revision-id'))) {
        currentStyle.revision_type = 'delete';
        currentStyle.revision_id = cEl.getAttribute('data-revision-id') || `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        currentStyle.revision_author = cEl.getAttribute('data-author') || 'Author';
        currentStyle.revision_date = cEl.getAttribute('data-date') || '';
        currentStyle.strikethrough = true;
        currentStyle.color = '#E11D48';
      }
      if (cTag === 's' || cTag === 'del' || cTag === 'strike' || cStyle.textDecoration?.includes('line-through')) {
        currentStyle.strikethrough = true;
      }
      if (cTag === 'sub') currentStyle.subscript = true;
      if (cTag === 'sup') currentStyle.superscript = true;
      if (cTag === 'a') {
        currentStyle.underline = true;
        currentStyle.color = '#185ABD';
        currentStyle.link_url = cEl.getAttribute('href') || '';
      }
      if (hasCls(cEl, 'doc-bookmark') || cEl.hasAttribute('data-bookmark-name')) {
        currentStyle.bookmark_name = cEl.getAttribute('data-bookmark-name') || cEl.id.replace('bookmark-', '') || 'bookmark';
      }
      if (hasCls(cEl, 'doc-date-field') || cEl.hasAttribute('data-date-format')) {
        currentStyle.date_format = cEl.getAttribute('data-date-format') || 'M/d/yyyy';
        currentStyle.date_auto_update = cEl.getAttribute('data-auto-update') === 'true';
      }
      applyReferenceRunAttrs(cEl, currentStyle);
      if (docRef && (hasCls(cEl, 'doc-comment-highlight') || cEl.hasAttribute('data-comment'))) {
        const commentId = cEl.getAttribute('data-comment-id') || `comment-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        let parsedReplies: any[] = [];
        try {
          const rawReplies = cEl.getAttribute('data-replies');
          if (rawReplies) {
            const arr = JSON.parse(rawReplies);
            if (Array.isArray(arr)) parsedReplies = arr;
          }
        } catch {}
        const dateVal = cEl.getAttribute('data-date') || '';
        const timestampVal = cEl.getAttribute('data-timestamp') || dateVal;
        const resolvedVal = cEl.getAttribute('data-resolved') === 'true';
        if (!docRef.comments) docRef.comments = {};
        docRef.comments[commentId] = {
          id: commentId,
          author: cEl.getAttribute('data-author') || 'Reviewer',
          date: dateVal,
          timestamp: timestampVal,
          text: cEl.getAttribute('data-comment') || '',
          selectedText: cEl.textContent?.trim() || '',
          replies: parsedReplies,
          resolved: resolvedVal,
        };
        currentStyle.comment_id = commentId;
        currentStyle.highlight = '#FEF08A';
      }
      if (cStyle.color) currentStyle.color = cStyle.color;
      if (cStyle.backgroundColor && cStyle.backgroundColor !== 'transparent') {
        currentStyle.highlight = cStyle.backgroundColor;
      }
      if (cStyle.fontFamily) {
        currentStyle.font_family = cStyle.fontFamily.replace(/['"]/g, '').split(',')[0].trim();
      }
      if (cStyle.fontSize) {
        const fs = parseFloat(cStyle.fontSize);
        if (!isNaN(fs) && fs > 0) {
          currentStyle.font_size_pt = cStyle.fontSize.includes('px') ? Math.round(fs * 0.75 * 10) / 10 : Math.round(fs * 10) / 10;
        }
      }
      if (cEl.childNodes && cEl.childNodes.length > 0) {
        runs.push(...extractRunsFromNodes(Array.from(cEl.childNodes), currentStyle, docRef));
      } else if (cEl.textContent) {
        const r = createDefaultRun(cEl.textContent);
        Object.assign(r, currentStyle);
        runs.push(r);
      }
    }
  }
  return runs;
}

function extractRunsFromElement(el: HTMLElement, inherited?: Partial<Run>, docRef?: DocxDocument): Run[] {
  return extractRunsFromNodes(Array.from(el.childNodes || []), inherited, docRef);
}

function parseTabSpecsAttr(attr: string | null) {
  if (!attr) return undefined;
  const specs = attr.split(',').map((item) => {
    const [posStr, alignRaw, leaderRaw] = item.trim().split(':');
    const pos = parseInt(posStr, 10);
    if (isNaN(pos) || pos <= 0) return null;
    const align: 'left' | 'center' | 'right' | 'decimal' | 'bar' =
      alignRaw === 'center' || alignRaw === 'right' || alignRaw === 'decimal' || alignRaw === 'bar' ? alignRaw : 'left';
    const leader: 'none' | 'dot' | 'hyphen' | 'underscore' =
      leaderRaw === 'dot' || leaderRaw === 'hyphen' || leaderRaw === 'underscore' ? leaderRaw : 'none';
    return { pos_twips: pos, align, leader };
  }).filter((x): x is NonNullable<typeof x> => Boolean(x));
  return specs.length > 0 ? specs : undefined;
}

function applyReferenceRunAttrs(cEl: HTMLElement, target: Partial<Run>): void {
  const fnId = cEl.getAttribute('data-footnote-id');
  if (fnId) target.footnote_id = fnId;
  const enId = cEl.getAttribute('data-endnote-id');
  if (enId) target.endnote_id = enId;
  const citId = cEl.getAttribute('data-citation-id');
  if (citId) target.citation_id = citId;
  const citStyle = cEl.getAttribute('data-citation-style');
  if (citStyle) target.citation_style = citStyle;
  const xrefAnchor = cEl.getAttribute('data-xref-anchor');
  if (xrefAnchor) target.xref_anchor = xrefAnchor;
  const xrefType = cEl.getAttribute('data-xref-type');
  if (xrefType) target.xref_type = xrefType;
  const xrefFmt = cEl.getAttribute('data-xref-format');
  if (xrefFmt) target.xref_format = xrefFmt;
  const seqLbl = cEl.getAttribute('data-caption-seq');
  if (seqLbl) target.caption_seq_label = seqLbl;
  const xeEntry = cEl.getAttribute('data-xe-entry');
  if (xeEntry) {
    target.xe_entry = xeEntry;
    const xeSub = cEl.getAttribute('data-xe-subentry');
    if (xeSub) target.xe_subentry = xeSub;
    if (cEl.getAttribute('data-xe-bold') === 'true') target.xe_bold = true;
    if (cEl.getAttribute('data-xe-italic') === 'true') target.xe_italic = true;
  }
  const taCite = cEl.getAttribute('data-ta-citation');
  if (taCite) {
    target.ta_citation = taCite;
    const taCat = cEl.getAttribute('data-ta-category');
    if (taCat) target.ta_category = taCat;
  }
}

function applyReferenceParagraphAttrs(el: HTMLElement, p: Paragraph): void {
  const pBm = el.getAttribute('data-p-bookmark');
  if (pBm) p.bookmark = pBm;

  const refType = el.getAttribute('data-ref-type');
  if (refType === 'toc-header') {
    p.is_toc_header = true;
    p.toc_source = (el.getAttribute('data-toc-source') as any) || 'headings';
    const preset = el.getAttribute('data-toc-style') as any;
    if (preset) p.toc_style_preset = preset;
    const title = el.getAttribute('data-toc-title');
    if (title) p.toc_title = title;
    const leader = el.getAttribute('data-toc-leader') as any;
    if (leader) p.toc_leader = leader;
    if (el.hasAttribute('data-toc-show-pages')) p.toc_show_pages = el.getAttribute('data-toc-show-pages') !== 'false';
    if (el.hasAttribute('data-toc-right-align')) p.toc_right_align = el.getAttribute('data-toc-right-align') !== 'false';
    const maxLv = parseInt(el.getAttribute('data-toc-max-levels') || '', 10);
    if (!isNaN(maxLv)) p.toc_max_levels = maxLv;
  } else if (refType === 'toc-item') {
    p.is_toc_item = true;
    p.toc_source = (el.getAttribute('data-toc-source') as any) || 'headings';
    const lv = parseInt(el.getAttribute('data-toc-level') || '', 10);
    if (!isNaN(lv)) p.toc_level = lv;
    const tb = parseInt(el.getAttribute('data-toc-target-block') || '', 10);
    if (!isNaN(tb)) p.toc_target_block_idx = tb;
  } else if (refType === 'footnote') {
    p.is_footnote = true;
    const nid = el.getAttribute('data-note-id');
    if (nid) p.note_id = nid;
    const nIdx = parseInt(el.getAttribute('data-note-index') || '', 10);
    if (!isNaN(nIdx)) p.note_index = nIdx;
  } else if (refType === 'endnote') {
    p.is_endnote = true;
    const nid = el.getAttribute('data-note-id');
    if (nid) p.note_id = nid;
    const nIdx = parseInt(el.getAttribute('data-note-index') || '', 10);
    if (!isNaN(nIdx)) p.note_index = nIdx;
  } else if (refType === 'caption') {
    p.is_caption = true;
    const lbl = el.getAttribute('data-caption-label');
    if (lbl) p.caption_label = lbl;
    const cNum = parseInt(el.getAttribute('data-caption-number') || '', 10);
    if (!isNaN(cNum)) p.caption_number = cNum;
  } else if (refType === 'tof-header') {
    p.is_tof_header = true;
    const lbl = el.getAttribute('data-tof-label');
    if (lbl) p.tof_label = lbl;
    const ldr = el.getAttribute('data-tof-leader') as any;
    if (ldr) p.tof_leader = ldr;
  } else if (refType === 'tof-item') {
    p.is_tof_item = true;
    const lbl = el.getAttribute('data-tof-label');
    if (lbl) p.tof_label = lbl;
  } else if (refType === 'bib-header') {
    p.is_bibliography_header = true;
    const bt = el.getAttribute('data-bib-title');
    if (bt) p.bib_title = bt;
  } else if (refType === 'bib-item') {
    p.is_bibliography = true;
  } else if (refType === 'index-header') {
    p.is_index_header = true;
  } else if (refType === 'index-item') {
    p.is_index_item = true;
  } else if (refType === 'toa-header') {
    p.is_toa_header = true;
    const cat = el.getAttribute('data-toa-category');
    if (cat) p.toa_category = cat;
  } else if (refType === 'toa-item') {
    p.is_toa_item = true;
    const cat = el.getAttribute('data-toa-category');
    if (cat) p.toa_category = cat;
  }
}

function parseDocRefMetadataEl(el: HTMLElement, doc: DocxDocument): void {
  const tryParse = <T,>(attr: string): T | undefined => {
    const raw = el.getAttribute(attr);
    if (!raw) return undefined;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return undefined;
    }
  };
  const citations = tryParse<DocxDocument['citations']>('data-citations');
  if (citations) doc.citations = citations;
  const citStyle = el.getAttribute('data-citation-style');
  if (citStyle) doc.citation_style = citStyle;
  const fnOpts = tryParse<DocxDocument['footnote_options']>('data-footnote-opts');
  if (fnOpts) doc.footnote_options = fnOpts;
  const enOpts = tryParse<DocxDocument['endnote_options']>('data-endnote-opts');
  if (enOpts) doc.endnote_options = enOpts;
  const idxEntries = tryParse<DocxDocument['index_entries']>('data-index-entries');
  if (idxEntries) doc.index_entries = idxEntries;
  const authorities = tryParse<DocxDocument['authorities']>('data-authorities');
  if (authorities) doc.authorities = authorities;
  const tocOpts = tryParse<DocxDocument['toc_options']>('data-toc-opts');
  if (tocOpts) doc.toc_options = tocOpts;
  const tofOpts = tryParse<DocxDocument['tof_options']>('data-tof-opts');
  if (tofOpts) doc.tof_options = tofOpts;
}

function parseBlockToParagraph(el: HTMLElement, inheritedCellBg?: string | null): Paragraph {
  const p = createDefaultParagraph('');
  applyReferenceParagraphAttrs(el, p);
  const tag = (el.tagName || '').toLowerCase();
  if (tag === 'h1') p.heading_level = 1;
  else if (tag === 'h2') p.heading_level = 2;
  else if (tag === 'h3') p.heading_level = 3;
  else if (tag === 'h4') p.heading_level = 4;
  else if (tag === 'h5') p.heading_level = 5;
  else if (tag === 'h6') p.heading_level = 6;

  if (el.hasAttribute('data-list-type')) {
    p.list_type = el.getAttribute('data-list-type') as 'bullet' | 'number';
    p.list_level = parseInt(el.getAttribute('data-list-level') || '0', 10) || 0;
    const ls = el.getAttribute('data-list-style') as Paragraph['list_style'];
    if (ls) p.list_style = ls;
    const lid = el.getAttribute('data-list-id');
    if (lid) p.list_id = lid;
    const lstart = parseInt(el.getAttribute('data-list-start') || '', 10);
    if (!isNaN(lstart)) p.list_start = lstart;
    const lprefix = el.getAttribute('data-list-prefix');
    if (lprefix) p.list_prefix = lprefix;
  }

  const style = getElStyle(el);
  if (style.textAlign === 'center') p.alignment = 'center';
  else if (style.textAlign === 'right') p.alignment = 'right';
  else if (style.textAlign === 'justify') p.alignment = 'justify';

  const beforeAttr = el.getAttribute('data-spacing-before-twips');
  const afterAttr = el.getAttribute('data-spacing-after-twips');
  const lineAttr = el.getAttribute('data-line-twips');
  const lineRuleAttr = el.getAttribute('data-line-rule');
  const indLAttr = el.getAttribute('data-indent-left-twips');
  const indRAttr = el.getAttribute('data-indent-right-twips');
  const firstLAttr = el.getAttribute('data-first-line-twips');
  const tabStopsAttr = el.getAttribute('data-tab-stops');
  const tabSpecsAttr = el.getAttribute('data-tab-specs');

  if (beforeAttr !== null && !isNaN(parseInt(beforeAttr, 10))) {
    p.spacing_before_twips = parseInt(beforeAttr, 10);
  } else {
    const mt = parseCssTwips(style.marginTop);
    if (mt !== undefined) p.spacing_before_twips = mt;
  }
  if (afterAttr !== null && !isNaN(parseInt(afterAttr, 10))) {
    p.spacing_after_twips = parseInt(afterAttr, 10);
  } else {
    const mb = parseCssTwips(style.marginBottom);
    if (mb !== undefined) p.spacing_after_twips = mb;
  }
  if (indLAttr !== null && !isNaN(parseInt(indLAttr, 10))) {
    p.indent_left_twips = parseInt(indLAttr, 10);
  } else {
    const pl = parseCssTwips(style.paddingLeft || style.marginLeft);
    if (pl !== undefined) p.indent_left_twips = pl;
  }
  if (indRAttr !== null && !isNaN(parseInt(indRAttr, 10))) {
    p.indent_right_twips = parseInt(indRAttr, 10);
  } else {
    const pr = parseCssTwips(style.paddingRight || style.marginRight);
    if (pr !== undefined) p.indent_right_twips = pr;
  }
  if (firstLAttr !== null && !isNaN(parseInt(firstLAttr, 10))) {
    p.first_line_twips = parseInt(firstLAttr, 10);
  } else {
    const ti = parseCssTwips(style.textIndent);
    if (ti !== undefined) p.first_line_twips = ti;
  }
  const parsedSpecs = parseTabSpecsAttr(tabSpecsAttr);
  if (parsedSpecs) {
    p.tab_stops = parsedSpecs;
    p.tab_stops_twips = parsedSpecs.map((s) => s.pos_twips);
  } else if (tabStopsAttr) {
    const stops = tabStopsAttr.split(',').map((s) => parseInt(s.trim(), 10)).filter((n) => !isNaN(n) && n > 0);
    if (stops.length > 0) p.tab_stops_twips = stops;
  }
  if (el.getAttribute('data-contextual-spacing') === 'true') p.contextual_spacing = true;

  // Borders & left accent
  if (style.borderLeft && style.borderLeft !== 'none') {
    p.border_edges = { left: true, top: false, bottom: false, right: false };
    p.border = 'left';
    p.border_color = extractBorderColor(style.borderLeft) || style.borderLeftColor || '#185ABD';
    p.border_width_pt = extractBorderWidthPt(style.borderLeft) || 3;
  } else if (style.border && style.border !== 'none') {
    p.border = 'box';
    p.border_edges = { left: true, right: true, top: true, bottom: true };
    p.border_color = extractBorderColor(style.border) || style.borderColor || '#CBD5E1';
    p.border_width_pt = extractBorderWidthPt(style.border) || 1;
  }

  if (style.backgroundColor && style.backgroundColor !== 'transparent') {
    p.background_color = style.backgroundColor;
  } else if (inheritedCellBg && inheritedCellBg !== 'transparent') {
    p.background_color = inheritedCellBg;
  }

  if (style.padding || style.paddingLeft) {
    const pad = parseFloat(style.paddingLeft || style.padding || '0');
    if (!isNaN(pad) && pad > 0) p.padding_pt = Math.round(pad * 0.75);
  }

  const defaultFontSize = p.heading_level === 1 ? 24 : p.heading_level === 2 ? 18 : p.heading_level === 3 ? 14 : 11;
  const initialRunStyle: Partial<Run> = {};
  if (p.heading_level) {
    initialRunStyle.bold = style.fontWeight === 'normal' ? false : true;
    initialRunStyle.font_size_pt = defaultFontSize;
    initialRunStyle.color = style.color || (p.heading_level === 1 ? '#0F172A' : '#185ABD');
  }
  if (style.fontFamily) {
    initialRunStyle.font_family = style.fontFamily.replace(/['"]/g, '').split(',')[0].trim();
  }
  if (style.fontSize) {
    const fs = parseFloat(style.fontSize);
    if (!isNaN(fs) && fs > 0) {
      initialRunStyle.font_size_pt = style.fontSize.includes('px') ? Math.round(fs * 0.75 * 10) / 10 : Math.round(fs * 10) / 10;
    }
  }
  if (style.fontWeight === 'bold' || parseInt(style.fontWeight || '0', 10) >= 600) {
    initialRunStyle.bold = true;
  } else if (style.fontWeight === 'normal') {
    initialRunStyle.bold = false;
  }
  if (style.fontStyle === 'italic') initialRunStyle.italic = true;
  else if (style.fontStyle === 'normal') initialRunStyle.italic = false;
  if (style.color) initialRunStyle.color = style.color;

  if (lineRuleAttr === 'exact' || lineRuleAttr === 'atLeast' || lineRuleAttr === 'auto') p.line_rule = lineRuleAttr;
  if (lineAttr !== null && !isNaN(parseInt(lineAttr, 10))) {
    const lTwips = parseInt(lineAttr, 10);
    p.line_spacing_twips = lTwips;
    if (p.line_rule === 'exact' || p.line_rule === 'atLeast') {
      p.line_spacing_multiplier = Math.max(0.5, lTwips / ((initialRunStyle.font_size_pt || 11) * 20));
    } else {
      p.line_spacing_multiplier = Math.max(0.5, lTwips / 240);
    }
  } else if (style.lineHeight) {
    const lh = parseFloat(style.lineHeight);
    if (!isNaN(lh)) {
      if (style.lineHeight.includes('px')) {
        p.line_rule = 'exact';
        p.line_spacing_twips = Math.round(lh * 15);
        p.line_spacing_multiplier = Math.max(0.5, lh / ((initialRunStyle.font_size_pt || 11) * (96 / 72)));
      } else {
        p.line_spacing_multiplier = Math.max(0.5, lh > 3 ? lh / 16 : lh);
      }
    }
  }

  p.runs = extractRunsFromElement(el, initialRunStyle);
  if (p.runs.length === 0) {
    const emptyR = createDefaultRun('');
    Object.assign(emptyR, initialRunStyle);
    p.runs = [emptyR];
  }
  return p;
}

function parseCellToParagraphs(td: HTMLElement, inheritedCellBg?: string | null): Paragraph[] {
  const paragraphs: Paragraph[] = [];
  const childNodes = Array.from(td.childNodes || []);
  let currentInlineGroup: Node[] = [];

  const flushInline = () => {
    if (currentInlineGroup.length > 0) {
      const hasContent = currentInlineGroup.some(
        (n) => n.nodeType === 1 || (n.textContent && n.textContent.trim().length > 0)
      );
      if (hasContent) {
        const p = createDefaultParagraph('');
        if (inheritedCellBg && inheritedCellBg !== 'transparent') {
          p.background_color = inheritedCellBg;
        }
        p.runs = extractRunsFromNodes(currentInlineGroup);
        if (p.runs.length > 0) {
          paragraphs.push(p);
        }
      }
      currentInlineGroup = [];
    }
  };

  const processNode = (node: Node) => {
    if (node.nodeType === 3) {
      if (node.textContent && node.textContent.trim().length > 0) {
        currentInlineGroup.push(node);
      }
    } else if (node.nodeType === 1) {
      const el = node as HTMLElement;
      const tag = (el.tagName || '').toLowerCase();

      if (
        tag === 'p' ||
        tag === 'h1' ||
        tag === 'h2' ||
        tag === 'h3' ||
        tag === 'h4' ||
        tag === 'h5' ||
        tag === 'h6' ||
        tag === 'blockquote'
      ) {
        flushInline();
        const p = parseBlockToParagraph(el, inheritedCellBg);
        paragraphs.push(p);
      } else if (tag === 'ul' || tag === 'ol') {
        flushInline();
        const listType: 'bullet' | 'number' = tag === 'ol' ? 'number' : 'bullet';
        const lis = Array.from(el.children || []).filter((c: any) => (c.tagName || '').toLowerCase() === 'li');
        for (const li of lis) {
          const liEl = li as HTMLElement;
          const p = createDefaultParagraph('');
          p.list_type = listType;
          p.list_level = 0;
          p.indent_left_twips = 360;
          p.runs = extractRunsFromElement(liEl);
          if (p.runs.length === 0) p.runs = [createDefaultRun('')];
          paragraphs.push(p);
        }
      } else if (tag === 'table') {
        flushInline();
        // Inner nested table (e.g. Callout box or small metadata table)
        const innerTrs = Array.from(el.querySelectorAll('tr'));
        for (const itr of innerTrs) {
          const itds = Array.from(itr.querySelectorAll('th, td'));
          for (const itd of itds) {
            const itdEl = itd as HTMLElement;
            const itdStyle = getElStyle(itdEl);
            const tblStyle = getElStyle(el);
            const calloutBg = itdStyle.backgroundColor || tblStyle.backgroundColor || '#F8FAFC';
            const calloutBorderLeft = itdStyle.borderLeft || tblStyle.borderLeft;

            const p = createDefaultParagraph('');
            p.background_color = calloutBg !== 'transparent' ? calloutBg : '#F8FAFC';
            if (calloutBorderLeft && calloutBorderLeft !== 'none') {
              p.border_edges = { left: true, top: false, bottom: false, right: false };
              p.border = 'left';
              p.border_color = extractBorderColor(calloutBorderLeft) || '#185ABD';
              p.border_width_pt = extractBorderWidthPt(calloutBorderLeft) || 3;
            }
            p.padding_pt = 8;
            p.runs = extractRunsFromElement(itdEl);
            if (p.runs.length > 0) {
              paragraphs.push(p);
            }
          }
        }
      } else if (tag === 'div' || tag === 'section') {
        const subChildren = Array.from(el.childNodes || []);
        const hasSubBlocks = subChildren.some(
          (c: any) =>
            c.nodeType === 1 &&
            ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'table', 'div'].includes(
              (c.tagName || '').toLowerCase()
            )
        );
        if (hasSubBlocks) {
          flushInline();
          for (const sc of subChildren) {
            processNode(sc);
          }
        } else {
          flushInline();
          const p = parseBlockToParagraph(el, inheritedCellBg);
          paragraphs.push(p);
        }
      } else if (tag === 'hr') {
        flushInline();
        const p = createDefaultParagraph('');
        p.border = 'bottom';
        p.border_edges = { top: false, bottom: true, left: false, right: false };
        p.border_color = '#E2E8F0';
        p.border_width_pt = 1;
        p.runs = [createDefaultRun('')];
        paragraphs.push(p);
      } else {
        currentInlineGroup.push(node);
      }
    }
  };

  for (const node of childNodes) {
    processNode(node);
  }
  flushInline();

  if (paragraphs.length === 0) {
    paragraphs.push(createDefaultParagraph(td.textContent || ''));
  }

  return paragraphs;
}

function flattenContainerNodes(nodes: Node[], blockTagNames: Set<string>): Node[] {
  const result: Node[] = [];
  for (const node of nodes) {
    if (node.nodeType === 1) {
      const el = node as HTMLElement;
      const tag = (el.tagName || '').toLowerCase();
      const isIllustration =
        hasCls(el, 'doc-illustration') ||
        hasCls(el, 'smartart-container') ||
        hasCls(el, 'chart-container') ||
        hasCls(el, 'doc-drawing-wrapper') ||
        hasCls(el, 'doc-shape-wrapper') ||
        hasCls(el, 'doc-math-equation') ||
        el.hasAttribute('data-illustration-type') ||
        hasCls(el, 'page-break') ||
        hasCls(el, 'column-break') ||
        hasCls(el, 'docx-page-break-divider') ||
        hasCls(el, 'doc-code-block') ||
        el.hasAttribute('data-code-block') ||
        tag === 'pre' ||
        tag === 'img' ||
        tag === 'table';

      if (
        !isIllustration &&
        (tag === 'div' || tag === 'section' || tag === 'article' || tag === 'main' || tag === 'header' || tag === 'footer')
      ) {
        const children = Array.from(el.childNodes || []);
        const hasBlockChildren = children.some((c: any) => {
          if (c.nodeType !== 1) return false;
          const ct = (c.tagName || '').toLowerCase();
          return (
            blockTagNames.has(ct) ||
            ct === 'table' ||
            ct === 'hr' ||
            ct === 'img' ||
            hasCls(c, 'doc-illustration') ||
            hasCls(c, 'doc-shape-wrapper') ||
            hasCls(c, 'page-break')
          );
        });

        if (hasBlockChildren) {
          const subNodes = flattenContainerNodes(children, blockTagNames);
          result.push(...subNodes);
          continue;
        }
      }
    }
    result.push(node);
  }
  return result;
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
  const usedImageIds = new Set<string>();

  // Group top-level loose text nodes and inline elements into a paragraph element
  const blockTagNames = new Set([
    'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'table', 'ul', 'ol', 'div', 'section',
    'article', 'blockquote', 'hr', 'pre'
  ]);

  const rawNormalizedNodes: Node[] = [];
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
          rawNormalizedNodes.push(p);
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
      if (hasCls(el, 'doc-ref-metadata') || el.hasAttribute('data-citations') || el.hasAttribute('data-footnote-opts')) {
        parseDocRefMetadataEl(el, doc);
        continue;
      }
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
        rawNormalizedNodes.push(node as Node);
      }
    }
  }
  flushInlineGroup();

  // Recursively unwrap top-level containers (like cover-page div wrappers) so inner tables/headings are exposed
  const normalizedNodes = flattenContainerNodes(rawNormalizedNodes, blockTagNames);

  for (const node of normalizedNodes) {
    if (node.nodeType === 1) {
      const el = node as HTMLElement;
      const tag = (el.tagName || '').toLowerCase();

      if (tag === 'table') {
        const rows: TableRow[] = [];
        const tableStyle = getElStyle(el);
        const isBorderless =
          tableStyle.border === 'none' ||
          tableStyle.borderStyle === 'none' ||
          el.getAttribute('border') === '0' ||
          el.getAttribute('border') === 'none' ||
          hasCls(el, 'borderless');

        const directTrs: HTMLElement[] = [];
        for (const child of Array.from(el.children || [])) {
          const cTag = (child as HTMLElement).tagName?.toLowerCase();
          if (cTag === 'tr') {
            directTrs.push(child as HTMLElement);
          } else if (cTag === 'tbody' || cTag === 'thead' || cTag === 'tfoot') {
            for (const subChild of Array.from((child as HTMLElement).children || [])) {
              if ((subChild as HTMLElement).tagName?.toLowerCase() === 'tr') {
                directTrs.push(subChild as HTMLElement);
              }
            }
          }
        }
        const effectiveTrs = directTrs.length > 0 ? directTrs : findAll(el, 'tr');

        // Determine column count across all rows (accounting for colspans & rowspans)
        const totalContentWidthPx = 624;
        let numCols = 1;
        const rowSpanActive: number[] = [];
        const resolvedColWidths: (number | null)[] = [];

        const getRowCells = (tr: HTMLElement) =>
          Array.from(tr.children || []).filter((c: any) => {
            const ct = (c.tagName || '').toLowerCase();
            return ct === 'th' || ct === 'td';
          }) as HTMLElement[];

        for (const tr of effectiveTrs) {
          const rowCells = getRowCells(tr);
          let colCursor = 0;
          for (const td of rowCells) {
            while ((rowSpanActive[colCursor] || 0) > 0) colCursor++;
            const cs = Math.max(1, parseInt(td.getAttribute('colspan') || '1', 10) || 1);
            const rs = Math.max(1, parseInt(td.getAttribute('rowspan') || '1', 10) || 1);
            const cStyle = getElStyle(td);
            const wAttr = cStyle.width || cStyle.minWidth || td.getAttribute('width') || '';
            let pxVal: number | null = null;
            if (wAttr.includes('%')) {
              const pct = parseFloat(wAttr);
              if (!isNaN(pct) && pct > 0) pxVal = Math.round((pct / 100) * totalContentWidthPx);
            } else if (wAttr) {
              const parsed = parseFloat(wAttr);
              if (!isNaN(parsed) && parsed > 0) pxVal = Math.round(parsed);
            }
            if (cs === 1 && pxVal && !resolvedColWidths[colCursor]) {
              resolvedColWidths[colCursor] = pxVal;
            }
            if (rs > 1) {
              for (let k = 0; k < cs; k++) rowSpanActive[colCursor + k] = rs;
            }
            colCursor += cs;
          }
          while ((rowSpanActive[colCursor] || 0) > 0) colCursor++;
          if (colCursor > numCols) numCols = colCursor;
          for (let i = 0; i < rowSpanActive.length; i++) {
            if (rowSpanActive[i] > 0) rowSpanActive[i]--;
          }
        }

        const specifiedSum = resolvedColWidths.slice(0, numCols).reduce<number>((s, w) => s + (w || 0), 0);
        const unspecCount = Array.from({ length: numCols }).filter((_, idx) => !resolvedColWidths[idx]).length;
        const defaultColW = unspecCount > 0
          ? Math.max(40, Math.round(Math.max(unspecCount * 40, totalContentWidthPx - specifiedSum) / unspecCount))
          : Math.round(totalContentWidthPx / numCols);
        const colWidths: number[] = Array.from({ length: numCols }, (_, idx) => resolvedColWidths[idx] || defaultColW);

        // Parse rows tracking vertical spans cleanly
        const occupiedRows: boolean[][] = Array.from({ length: effectiveTrs.length }, () => new Array(numCols).fill(false));
        let explicitHeaderPresent = el.getAttribute('data-header-row') === 'true';

        effectiveTrs.forEach((tr, rIdx) => {
          const cells: TableCell[] = [];
          const directTds = getRowCells(tr);
          const effectiveTds = directTds.length > 0 ? directTds : (findAll(tr, 'th, td') as HTMLElement[]);
          const isRowHeader = tr.getAttribute('data-header-row') === 'true';
          if (isRowHeader) explicitHeaderPresent = true;

          let currentColIdx = 0;
          let rowHeightPx: number | undefined;
          for (const td of effectiveTds) {
            while (currentColIdx < numCols && occupiedRows[rIdx]?.[currentColIdx]) {
              cells.push({
                id: `cell-m-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                paragraphs: [createDefaultParagraph('')],
                width_twips: Math.round((colWidths[currentColIdx] || 80) * 15),
                width_px: colWidths[currentColIdx] || 80,
                is_merged: true,
              });
              currentColIdx++;
            }

            const tdStyle = getElStyle(td);
            const effectiveColSpan = Math.max(1, parseInt(td.getAttribute('colspan') || '1', 10) || 1);
            const effectiveRowSpan = Math.max(1, parseInt(td.getAttribute('rowspan') || '1', 10) || 1);
            const rHAttr = td.getAttribute('data-row-height-px');
            if (rHAttr && !rowHeightPx) {
              const rh = parseInt(rHAttr, 10);
              if (!isNaN(rh) && rh > 0) rowHeightPx = rh;
            }

            if (effectiveRowSpan > 1 || effectiveColSpan > 1) {
              for (let rr = rIdx; rr < Math.min(effectiveTrs.length, rIdx + effectiveRowSpan); rr++) {
                for (let cc = currentColIdx; cc < currentColIdx + effectiveColSpan; cc++) {
                  if (rr === rIdx && cc === currentColIdx) continue;
                  if (occupiedRows[rr]) occupiedRows[rr][cc] = true;
                }
              }
            }

            let cellWidthPx = 0;
            for (let s = 0; s < effectiveColSpan; s++) {
              cellWidthPx += colWidths[currentColIdx + s] || defaultColW;
            }
            currentColIdx += effectiveColSpan;

            const cellShading = tdStyle.backgroundColor || td.getAttribute('bgcolor') || null;
            const shading = cellShading && cellShading !== 'transparent' ? cellShading : null;

            const parseBorderSide = (raw?: string | null) => {
              if (!raw) return undefined;
              if (raw === 'none') return null;
              return {
                style: raw.includes('dotted') ? 'dotted' : raw.includes('dashed') ? 'dashed' : raw.includes('double') ? 'double' : 'solid',
                size_pt: extractBorderWidthPt(raw) || 0.75,
                color: extractBorderColor(raw) || '#CBD5E1',
              };
            };
            const border_top = parseBorderSide(tdStyle.borderTop || tdStyle.border);
            const border_bottom = parseBorderSide(tdStyle.borderBottom || tdStyle.border);
            const border_left = parseBorderSide(tdStyle.borderLeft || tdStyle.border);
            const border_right = parseBorderSide(tdStyle.borderRight || tdStyle.border);

            let border_edges: { top?: boolean; bottom?: boolean; left?: boolean; right?: boolean } | null = null;
            let border_color: string | undefined = undefined;
            let border_width_pt: number | undefined = undefined;

            if (border_top !== undefined || border_bottom !== undefined || border_left !== undefined || border_right !== undefined) {
              border_edges = {
                top: border_top !== null && border_top !== undefined,
                bottom: border_bottom !== null && border_bottom !== undefined,
                left: border_left !== null && border_left !== undefined,
                right: border_right !== null && border_right !== undefined,
              };
              const sampleB = border_left || border_top || border_right || border_bottom;
              if (sampleB) {
                border_color = sampleB.color;
                border_width_pt = sampleB.size_pt;
              }
            } else if (isBorderless) {
              border_edges = { top: false, bottom: false, left: false, right: false };
            }

            const vAlignAttr = td.getAttribute('data-cell-valign') || tdStyle.verticalAlign;
            const vertical_align: TableCell['vertical_align'] =
              vAlignAttr === 'middle' || vAlignAttr === 'center' ? 'center' :
              vAlignAttr === 'bottom' ? 'bottom' : 'top';

            const padAttr = td.getAttribute('data-pad-twips');
            let padding_top_twips: number | undefined;
            let padding_right_twips: number | undefined;
            let padding_bottom_twips: number | undefined;
            let padding_left_twips: number | undefined;
            if (padAttr) {
              const pNums = padAttr.split(',').map((n) => parseInt(n.trim(), 10));
              if (pNums.length === 4 && pNums.every((n) => !isNaN(n))) {
                [padding_top_twips, padding_right_twips, padding_bottom_twips, padding_left_twips] = pNums;
              }
            }

            const cellParagraphs = parseCellToParagraphs(td, shading);

            cells.push({
              id: `cell-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              paragraphs: cellParagraphs,
              width_twips: Math.round(cellWidthPx * 15),
              width_px: cellWidthPx,
              shading,
              border_color,
              border_width_pt,
              border_edges,
              border_top,
              border_bottom,
              border_left,
              border_right,
              vertical_align,
              padding_top_twips,
              padding_bottom_twips,
              padding_left_twips,
              padding_right_twips,
              col_span: effectiveColSpan,
              row_span: effectiveRowSpan,
            });
          }

          while (currentColIdx < numCols && occupiedRows[rIdx]?.[currentColIdx]) {
            cells.push({
              id: `cell-m-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              paragraphs: [createDefaultParagraph('')],
              width_twips: Math.round((colWidths[currentColIdx] || 80) * 15),
              width_px: colWidths[currentColIdx] || 80,
              is_merged: true,
            });
            currentColIdx++;
          }

          if (cells.length > 0) {
            rows.push({
              id: `row-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              cells,
              height_px: rowHeightPx,
              is_header: isRowHeader,
            });
          }
        });

        if (rows.length > 0) {
          let style_preset = 'plain_grid';
          if (isBorderless) style_preset = 'borderless';
          else if (tableStyle.border && tableStyle.border.includes('double')) style_preset = 'double';
          else if (hasCls(el, 'table-dark')) style_preset = 'dark_slate';
          else if (hasCls(el, 'table-light')) style_preset = 'light_grid';

          const tblAlignAttr = el.getAttribute('data-tbl-align') || tableStyle.textAlign || el.getAttribute('align');
          const alignment: 'left' | 'center' | 'right' =
            tblAlignAttr === 'center' || (tableStyle.marginLeft === 'auto' && tableStyle.marginRight === 'auto')
              ? 'center'
              : tblAlignAttr === 'right'
              ? 'right'
              : 'left';

          doc.body.push({
            type: 'table',
            data: {
              id: el.getAttribute('id') || `tbl-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              rows,
              alignment,
              style_preset,
              col_widths_px: colWidths,
              style_options: {
                headerRow: explicitHeaderPresent || hasCls(el, 'table-dark') || hasCls(el, 'table-light'),
                bandedRows: hasCls(el, 'table-dark') || hasCls(el, 'table-light'),
              },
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

      // Detect Illustration Blocks (SmartArt, Chart, Drawing, Icons, Shapes)
      if (
        hasCls(el, 'doc-illustration') ||
        hasCls(el, 'smartart-container') ||
        hasCls(el, 'chart-container') ||
        hasCls(el, 'doc-drawing-wrapper') ||
        hasCls(el, 'doc-shape-wrapper') ||
        el.hasAttribute('data-illustration-type')
      ) {
        const illType = (el.getAttribute('data-illustration-type') ||
          (hasCls(el, 'smartart-container') ? 'smartart' :
           hasCls(el, 'chart-container') ? 'chart' :
           hasCls(el, 'doc-drawing-wrapper') ? 'drawing' :
           hasCls(el, 'doc-shape-wrapper') ? 'shape' : 'smartart')) as 'smartart' | 'chart' | 'drawing' | 'icon' | 'shape';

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
        const relativeH = el.getAttribute('data-relative-h') || undefined;
        const relativeV = el.getAttribute('data-relative-v') || undefined;
        const zIndex = el.getAttribute('data-z-index') ? parseInt(el.getAttribute('data-z-index')!, 10) : undefined;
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
            zIndex,
            position: posX !== undefined || posY !== undefined || alignH || alignV || relativeH || relativeV
              ? { x: posX, y: posY, alignH, alignV, relativeH, relativeV }
              : undefined,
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
          const imgId = createUniqueImageId(
            usedImageIds,
            childImg.getAttribute('data-image-id') || el.getAttribute('data-image-id')
          );
          const imgMeta = extractImageLayoutMeta(childImg, el);
          doc.body.push({
            type: 'image',
            data: {
              id: imgId,
              src: childImg.src,
              width_px: imgMeta.widthPx,
              height_px: imgMeta.heightPx,
              alt: childImg.alt || '',
              wrapMode,
              position: imgMeta.position,
              spacing_before_twips: imgMeta.spacingBeforeTwips,
              spacing_after_twips: imgMeta.spacingAfterTwips,
              rotation: rot,
              flipH,
              flipV,
              styleId: childImg.getAttribute('data-style-preset') || el.getAttribute('data-style-preset') || undefined,
              borderColor: childImg.getAttribute('data-border-color') || el.getAttribute('data-border-color') || undefined,
              borderWidth: (childImg.getAttribute('data-border-width') || el.getAttribute('data-border-width'))
                ? parseFloat((childImg.getAttribute('data-border-width') || el.getAttribute('data-border-width'))!)
                : undefined,
              borderStyle: childImg.getAttribute('data-border-style') || el.getAttribute('data-border-style') || undefined,
              effectId: childImg.getAttribute('data-effect-id') || el.getAttribute('data-effect-id') || undefined,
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

        const imgId = createUniqueImageId(usedImageIds, imgEl.getAttribute('data-image-id'));
        const imgMeta = extractImageLayoutMeta(imgEl);
        doc.body.push({
          type: 'image',
          data: {
            id: imgId,
            src: imgEl.src,
            width_px: imgMeta.widthPx,
            height_px: imgMeta.heightPx,
            alt: imgEl.alt || '',
            wrapMode,
            position: imgMeta.position,
            spacing_before_twips: imgMeta.spacingBeforeTwips,
            spacing_after_twips: imgMeta.spacingAfterTwips,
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
        const listSharedId = el.getAttribute('data-list-id') || `list-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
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
              liP.list_id = liEl.getAttribute('data-list-id') || listSharedId;
              const lsAttr = liEl.getAttribute('data-list-style') as Paragraph['list_style'];
              if (lsAttr) liP.list_style = lsAttr;
              const liStyle = getElStyle(liEl);
              if (liStyle.textAlign === 'center') liP.alignment = 'center';
              else if (liStyle.textAlign === 'right') liP.alignment = 'right';
              else if (liStyle.textAlign === 'justify') liP.alignment = 'justify';
              const liIndL = liEl.getAttribute('data-indent-left-twips');
              liP.indent_left_twips = liIndL && !isNaN(parseInt(liIndL, 10)) ? parseInt(liIndL, 10) : (currentLevel + 1) * 720;
              const liBef = liEl.getAttribute('data-spacing-before-twips');
              if (liBef && !isNaN(parseInt(liBef, 10))) liP.spacing_before_twips = parseInt(liBef, 10);
              const liAft = liEl.getAttribute('data-spacing-after-twips');
              if (liAft && !isNaN(parseInt(liAft, 10))) liP.spacing_after_twips = parseInt(liAft, 10);

              const liDefaults: Partial<Run> = {};
              if (liStyle.fontFamily) liDefaults.font_family = liStyle.fontFamily.replace(/['"]/g, '').split(',')[0].trim();
              if (liStyle.fontSize) {
                const fs = parseFloat(liStyle.fontSize);
                if (!isNaN(fs) && fs > 0) liDefaults.font_size_pt = liStyle.fontSize.includes('px') ? Math.round(fs * 0.75 * 10) / 10 : Math.round(fs * 10) / 10;
              }
              if (liStyle.color) liDefaults.color = liStyle.color;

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
                    if (cTag === 'ul' || cTag === 'ol') return;
                    if (hasCls(cEl, 'doc-list-marker')) return;
                    if (cTag === 'br') {
                      liRuns.push(createDefaultRun('\n'));
                      return;
                    }
                    const cStyle = getElStyle(cEl);
                    const currentStyle: Partial<Run> = { ...(inherited || {}) };
                    if (cTag === 'strong' || cTag === 'b' || cStyle.fontWeight === 'bold' || parseInt(cStyle.fontWeight || '0', 10) >= 600) currentStyle.bold = true;
                    else if (cStyle.fontWeight === 'normal') currentStyle.bold = false;
                    if (cTag === 'em' || cTag === 'i' || cStyle.fontStyle === 'italic') currentStyle.italic = true;
                    else if (cStyle.fontStyle === 'normal') currentStyle.italic = false;
                    if (cTag === 'u' || cStyle.textDecoration?.includes('underline')) currentStyle.underline = true;
                    if (cTag === 'ins' || hasCls(cEl, 'doc-tracked-insert')) {
                      currentStyle.revision_type = 'insert';
                      currentStyle.revision_id = cEl.getAttribute('data-revision-id') || `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
                      currentStyle.revision_author = cEl.getAttribute('data-author') || 'Author';
                      currentStyle.revision_date = cEl.getAttribute('data-date') || '';
                      currentStyle.underline = true;
                      currentStyle.color = '#059669';
                    }
                    if (hasCls(cEl, 'doc-tracked-delete') || (cTag === 'del' && cEl.hasAttribute('data-revision-id'))) {
                      currentStyle.revision_type = 'delete';
                      currentStyle.revision_id = cEl.getAttribute('data-revision-id') || `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
                      currentStyle.revision_author = cEl.getAttribute('data-author') || 'Author';
                      currentStyle.revision_date = cEl.getAttribute('data-date') || '';
                      currentStyle.strikethrough = true;
                      currentStyle.color = '#E11D48';
                    }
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
                      if (!isNaN(fs) && fs > 0) currentStyle.font_size_pt = cStyle.fontSize.includes('px') ? Math.round(fs * 0.75 * 10) / 10 : Math.round(fs * 10) / 10;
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

              walkLiChildren(liEl, Object.keys(liDefaults).length > 0 ? liDefaults : undefined);
              if (liRuns.length === 0) {
                const emptyR = createDefaultRun('');
                Object.assign(emptyR, liDefaults);
                liP.runs = [emptyR];
              } else {
                liP.runs = liRuns;
              }
              doc.body.push({ type: 'paragraph', data: liP });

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
      applyReferenceParagraphAttrs(el, p);
      if (tag === 'h1') p.heading_level = 1;
      else if (tag === 'h2') p.heading_level = 2;
      else if (tag === 'h3') p.heading_level = 3;
      else if (tag === 'h4') p.heading_level = 4;
      else if (tag === 'h5') p.heading_level = 5;
      else if (tag === 'h6') p.heading_level = 6;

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
        listLevel = parseInt(el.getAttribute('data-list-level') || '0', 10) || 0;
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
        const lsAttr = el.getAttribute('data-list-style') as Paragraph['list_style'];
        if (lsAttr) p.list_style = lsAttr;
        const lidAttr = el.getAttribute('data-list-id');
        if (lidAttr) p.list_id = lidAttr;
        const lstartAttr = parseInt(el.getAttribute('data-list-start') || '', 10);
        if (!isNaN(lstartAttr)) p.list_start = lstartAttr;
        const lprefixAttr = el.getAttribute('data-list-prefix');
        if (lprefixAttr) p.list_prefix = lprefixAttr;
        if (!p.indent_left_twips) p.indent_left_twips = (listLevel + 1) * 720;
      }

      const pStyle = getElStyle(el);
      const dropCapAttr = el.getAttribute('data-drop-cap');
      if (dropCapAttr === 'drop' || dropCapAttr === 'margin') {
        p.drop_cap = dropCapAttr;
        p.drop_cap_lines = parseInt(el.getAttribute('data-drop-cap-lines') || '3', 10) || 3;
        p.drop_cap_distance_pt = parseFloat(el.getAttribute('data-drop-cap-distance') || '0') || 0;
        p.drop_cap_font = el.getAttribute('data-drop-cap-font') || null;
      }
      if (pStyle.textAlign === 'center') p.alignment = 'center';
      else if (pStyle.textAlign === 'right') p.alignment = 'right';
      else if (pStyle.textAlign === 'justify') p.alignment = 'justify';

      const beforeTwipsAttr = el.getAttribute('data-spacing-before-twips');
      const afterTwipsAttr = el.getAttribute('data-spacing-after-twips');
      const lineTwipsAttr = el.getAttribute('data-line-twips');
      const lineRuleAttr = el.getAttribute('data-line-rule');
      const indentLeftAttr = el.getAttribute('data-indent-left-twips');
      const indentRightAttr = el.getAttribute('data-indent-right-twips');
      const firstLineAttr = el.getAttribute('data-first-line-twips');
      const tabStopsAttr = el.getAttribute('data-tab-stops');
      const tabSpecsAttr = el.getAttribute('data-tab-specs');

      if (beforeTwipsAttr !== null && !isNaN(parseInt(beforeTwipsAttr, 10))) {
        p.spacing_before_twips = parseInt(beforeTwipsAttr, 10);
      } else {
        const mtTwips = parseCssTwips(pStyle.marginTop);
        if (mtTwips !== undefined) p.spacing_before_twips = mtTwips;
      }

      if (afterTwipsAttr !== null && !isNaN(parseInt(afterTwipsAttr, 10))) {
        p.spacing_after_twips = parseInt(afterTwipsAttr, 10);
      } else {
        const mbTwips = parseCssTwips(pStyle.marginBottom);
        if (mbTwips !== undefined) p.spacing_after_twips = mbTwips;
      }

      if (el.getAttribute('data-contextual-spacing') === 'true') p.contextual_spacing = true;
      if (el.getAttribute('data-page-break-before') === 'true') p.page_break_before = true;
      if (el.getAttribute('data-keep-next') === 'true') p.keep_next = true;
      if (el.getAttribute('data-keep-lines') === 'true') p.keep_lines = true;

      const paraRunDefaults: Partial<Run> = {};
      if (pStyle.fontFamily) {
        paraRunDefaults.font_family = pStyle.fontFamily.replace(/['"]/g, '').split(',')[0].trim();
      }
      if (pStyle.fontSize) {
        const fs = parseFloat(pStyle.fontSize);
        if (!isNaN(fs) && fs > 0) {
          paraRunDefaults.font_size_pt = pStyle.fontSize.includes('px') ? Math.round(fs * 0.75 * 10) / 10 : Math.round(fs * 10) / 10;
        }
      }
      if (pStyle.color) paraRunDefaults.color = pStyle.color;
      if (pStyle.fontWeight === 'bold' || parseInt(pStyle.fontWeight || '0', 10) >= 600) paraRunDefaults.bold = true;
      else if (pStyle.fontWeight === 'normal') paraRunDefaults.bold = false;
      if (pStyle.fontStyle === 'italic') paraRunDefaults.italic = true;
      else if (pStyle.fontStyle === 'normal') paraRunDefaults.italic = false;

      if (lineRuleAttr === 'exact' || lineRuleAttr === 'atLeast' || lineRuleAttr === 'auto') {
        p.line_rule = lineRuleAttr;
      }
      if (lineTwipsAttr !== null && !isNaN(parseInt(lineTwipsAttr, 10))) {
        const lTwips = parseInt(lineTwipsAttr, 10);
        p.line_spacing_twips = lTwips;
        if (p.line_rule === 'exact' || p.line_rule === 'atLeast') {
          const refPt = paraRunDefaults.font_size_pt || 11;
          p.line_spacing_multiplier = Math.max(0.5, lTwips / (refPt * 20));
        } else {
          p.line_spacing_multiplier = Math.max(0.5, lTwips / 240);
        }
      } else if (pStyle.lineHeight) {
        const lh = parseFloat(pStyle.lineHeight);
        if (!isNaN(lh)) {
          if (pStyle.lineHeight.includes('px')) {
            p.line_rule = 'exact';
            p.line_spacing_twips = Math.round(lh * 15);
            const refPt = paraRunDefaults.font_size_pt || 11;
            p.line_spacing_multiplier = Math.max(0.5, lh / (refPt * (96 / 72)));
          } else {
            p.line_spacing_multiplier = Math.max(0.5, lh > 3 ? lh / 16 : lh);
          }
        }
      }

      if (indentLeftAttr !== null && !isNaN(parseInt(indentLeftAttr, 10))) {
        p.indent_left_twips = parseInt(indentLeftAttr, 10);
      } else {
        const plTwips = parseCssTwips(pStyle.paddingLeft || pStyle.marginLeft);
        if (plTwips !== undefined) p.indent_left_twips = plTwips;
      }

      if (indentRightAttr !== null && !isNaN(parseInt(indentRightAttr, 10))) {
        p.indent_right_twips = parseInt(indentRightAttr, 10);
      } else {
        const prTwips = parseCssTwips(pStyle.paddingRight || pStyle.marginRight);
        if (prTwips !== undefined) p.indent_right_twips = prTwips;
      }

      if (firstLineAttr !== null && !isNaN(parseInt(firstLineAttr, 10))) {
        p.first_line_twips = parseInt(firstLineAttr, 10);
      } else {
        const tiTwips = parseCssTwips(pStyle.textIndent);
        if (tiTwips !== undefined) p.first_line_twips = tiTwips;
      }

      const parsedSpecs = parseTabSpecsAttr(tabSpecsAttr);
      if (parsedSpecs) {
        p.tab_stops = parsedSpecs;
        p.tab_stops_twips = parsedSpecs.map((s) => s.pos_twips);
      } else if (tabStopsAttr) {
        const stops = tabStopsAttr.split(',').map((s: string) => parseInt(s.trim(), 10)).filter((n: number) => !isNaN(n) && n > 0);
        if (stops.length > 0) p.tab_stops_twips = stops;
      }
      if (pStyle.borderLeft && pStyle.borderLeft !== 'none') {
        p.border_edges = { left: true, top: false, bottom: false, right: false };
        p.border = 'left';
        p.border_color = extractBorderColor(pStyle.borderLeft) || '#185ABD';
        p.border_width_pt = extractBorderWidthPt(pStyle.borderLeft) || 3;
      } else if (pStyle.border && pStyle.border !== 'none') {
        p.border = 'box';
        p.border_edges = { left: true, right: true, top: true, bottom: true };
        p.border_color = extractBorderColor(pStyle.border) || '#CBD5E1';
        p.border_width_pt = extractBorderWidthPt(pStyle.border) || 1;
      }
      if (pStyle.backgroundColor && pStyle.backgroundColor !== 'transparent') {
        p.background_color = pStyle.backgroundColor;
      }
      if (pStyle.padding || pStyle.paddingLeft) {
        const pad = parseFloat(pStyle.paddingLeft || pStyle.padding || '0');
        if (!isNaN(pad) && pad > 0) p.padding_pt = Math.round(pad * 0.75);
      }

      const runs: Run[] = [];
      const inlineImages: ImageBlock[] = [];
      const walkChildren = (parent: Node, inherited?: Partial<Run>) => {
        Array.from(parent.childNodes || []).forEach((child: any) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const txt = child.textContent || '';
            if (txt) {
              const run = createDefaultRun(txt);
              if (inherited) Object.assign(run, inherited);
              if (p.heading_level) {
                const fallbackPt = p.heading_level === 1 ? 24 : p.heading_level === 2 ? 18 : p.heading_level === 3 ? 14 : 12;
                const fallbackCol = p.heading_level === 2 ? '#2E75B5' : '#1F4E79';
                run.font_size_pt = inherited?.font_size_pt ?? fallbackPt;
                run.bold = inherited?.bold !== undefined ? inherited.bold : true;
                run.color = inherited?.color ?? fallbackCol;
              }
              runs.push(run);
            }
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            const cEl = child as HTMLElement;
            const cTag = cEl.tagName.toLowerCase();

            if (hasCls(cEl, 'doc-list-marker')) {
              return;
            }

            if (cTag === 'img') {
              const imgSrc = cEl.getAttribute('src') || '';
              if (imgSrc) {
                const iw = parseFloat(cEl.getAttribute('width') || cEl.style?.width || '320') || 320;
                const ih = parseFloat(cEl.getAttribute('height') || cEl.style?.height || '200') || 200;
                inlineImages.push({
                  id: cEl.getAttribute('data-image-id') || `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  src: imgSrc,
                  width_px: Math.max(8, iw),
                  height_px: Math.max(8, ih),
                  alt: cEl.getAttribute('alt') || 'Image',
                  wrapMode: (cEl.getAttribute('data-wrap') || 'inline') as ImageBlock['wrapMode'],
                  rotation: cEl.getAttribute('data-rotation') ? parseFloat(cEl.getAttribute('data-rotation')!) : undefined,
                  flipH: cEl.getAttribute('data-flip-h') === 'true',
                  flipV: cEl.getAttribute('data-flip-v') === 'true',
                  position: {
                    x: cEl.getAttribute('data-pos-x') ? parseFloat(cEl.getAttribute('data-pos-x')!) : undefined,
                    y: cEl.getAttribute('data-pos-y') ? parseFloat(cEl.getAttribute('data-pos-y')!) : undefined,
                    alignH: cEl.getAttribute('data-align-h') || (p.alignment !== 'left' ? p.alignment : undefined),
                    alignV: cEl.getAttribute('data-align-v') || undefined,
                    relativeH: cEl.getAttribute('data-relative-h') || undefined,
                    relativeV: cEl.getAttribute('data-relative-v') || undefined,
                  },
                });
              }
              return;
            }

            if (cTag === 'br') {
              runs.push(createDefaultRun('\n'));
              return;
            }

            const cStyle = getElStyle(cEl);
            const currentStyle: Partial<Run> = { ...(inherited || {}) };
            if (cTag === 'strong' || cTag === 'b' || cStyle.fontWeight === 'bold' || parseInt(cStyle.fontWeight || '0', 10) >= 600) {
              currentStyle.bold = true;
            } else if (cStyle.fontWeight === 'normal') {
              currentStyle.bold = false;
            }
            if (cTag === 'em' || cTag === 'i' || cStyle.fontStyle === 'italic') {
              currentStyle.italic = true;
            } else if (cStyle.fontStyle === 'normal') {
              currentStyle.italic = false;
            }
            if (cTag === 'u' || cStyle.textDecoration?.includes('underline')) currentStyle.underline = true;
            if (cTag === 'a') {
              currentStyle.underline = true;
              currentStyle.color = '#185ABD';
              currentStyle.link_url = cEl.getAttribute('href') || '';
            }
            if (hasCls(cEl, 'doc-bookmark') || cEl.hasAttribute('data-bookmark-name')) {
              currentStyle.bookmark_name = cEl.getAttribute('data-bookmark-name') || cEl.id.replace('bookmark-', '') || 'bookmark';
            }
            if (hasCls(cEl, 'doc-date-field') || cEl.hasAttribute('data-date-format')) {
              currentStyle.date_format = cEl.getAttribute('data-date-format') || 'M/d/yyyy';
              currentStyle.date_auto_update = cEl.getAttribute('data-auto-update') === 'true';
            }
            applyReferenceRunAttrs(cEl, currentStyle);
            if (hasCls(cEl, 'doc-comment-highlight') || cEl.hasAttribute('data-comment')) {
              const commentText = cEl.getAttribute('data-comment') || '';
              const author = cEl.getAttribute('data-author') || 'Reviewer';
              const date = cEl.getAttribute('data-date') || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              const timestamp = cEl.getAttribute('data-timestamp') || date;
              const resolved = cEl.getAttribute('data-resolved') === 'true';
              let parsedReplies: any[] = [];
              try {
                const rawReplies = cEl.getAttribute('data-replies');
                if (rawReplies) {
                  const arr = JSON.parse(rawReplies);
                  if (Array.isArray(arr)) parsedReplies = arr;
                }
              } catch {}
              const existingId = cEl.getAttribute('data-comment-id');
              const commentId = existingId || `comment-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
              if (!doc.comments) doc.comments = {};
              doc.comments[commentId] = {
                id: commentId,
                author,
                date,
                timestamp,
                text: commentText,
                selectedText: cEl.textContent?.replace(/💬/g, '').trim() || '',
                replies: parsedReplies,
                resolved,
              };
              currentStyle.comment_id = commentId;
              currentStyle.highlight = '#FEF08A';
            }
            if (cTag === 'ins' || hasCls(cEl, 'doc-tracked-insert')) {
              currentStyle.revision_type = 'insert';
              currentStyle.revision_id = cEl.getAttribute('data-revision-id') || `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
              currentStyle.revision_author = cEl.getAttribute('data-author') || 'Author';
              currentStyle.revision_date = cEl.getAttribute('data-date') || '';
              currentStyle.underline = true;
              currentStyle.color = '#059669';
            }
            if (hasCls(cEl, 'doc-tracked-delete') || (cTag === 'del' && cEl.hasAttribute('data-revision-id'))) {
              currentStyle.revision_type = 'delete';
              currentStyle.revision_id = cEl.getAttribute('data-revision-id') || `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
              currentStyle.revision_author = cEl.getAttribute('data-author') || 'Author';
              currentStyle.revision_date = cEl.getAttribute('data-date') || '';
              currentStyle.strikethrough = true;
              currentStyle.color = '#E11D48';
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
              if (!isNaN(fs) && fs > 0) {
                currentStyle.font_size_pt = cStyle.fontSize.includes('px') ? Math.round(fs * 0.75 * 10) / 10 : Math.round(fs * 10) / 10;
              }
            }

            if (cEl.childNodes.length > 0) {
              walkChildren(cEl, currentStyle);
            } else if (
              cEl.textContent ||
              currentStyle.xe_entry ||
              currentStyle.ta_citation ||
              currentStyle.bookmark_name
            ) {
              const r = createDefaultRun(cEl.textContent || '');
              Object.assign(r, currentStyle);
              runs.push(r);
            }
          }
        });
      };

      walkChildren(el, Object.keys(paraRunDefaults).length > 0 ? paraRunDefaults : undefined);

      if (runs.length === 0 && inlineImages.length > 0) {
        for (const imgData of inlineImages) {
          doc.body.push({ type: 'image', data: imgData });
        }
        continue;
      }

      if (runs.length === 0) {
        const emptyRun = createDefaultRun('');
        Object.assign(emptyRun, paraRunDefaults);
        p.runs = [emptyRun];
      } else if (
        runs.length === 1 &&
        (runs[0].text === '\n' || runs[0].text === '\u00A0' || (runs[0].text !== '\t' && !runs[0].text.includes('\t') && runs[0].text.length === 0))
      ) {
        runs[0].text = '';
        p.runs = runs;
      } else {
        p.runs = runs;
      }
      doc.body.push({ type: 'paragraph', data: p });
      for (const imgData of inlineImages) {
        doc.body.push({ type: 'image', data: imgData });
      }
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
      const altAttr = escapeHtmlAttr(img.alt || '');
      const idAttr = img.id ? ` data-image-id="${escapeHtmlAttr(img.id)}"` : '';
      const alignHAttr = img.position?.alignH ? ` data-align-h="${img.position.alignH}"` : '';
      const alignVAttr = img.position?.alignV ? ` data-align-v="${img.position.alignV}"` : '';
      const posXAttr = img.position?.x !== undefined ? ` data-pos-x="${img.position.x}"` : '';
      const posYAttr = img.position?.y !== undefined ? ` data-pos-y="${img.position.y}"` : '';
      const relHAttr = img.position?.relativeH ? ` data-relative-h="${img.position.relativeH}"` : '';
      const relVAttr = img.position?.relativeV ? ` data-relative-v="${img.position.relativeV}"` : '';
      const beforeAttr = img.spacing_before_twips !== undefined ? ` data-spacing-before-twips="${img.spacing_before_twips}"` : '';
      const afterAttr = img.spacing_after_twips !== undefined ? ` data-spacing-after-twips="${img.spacing_after_twips}"` : '';
      parts.push(
        `<img src="${img.src}" width="${img.width_px}" height="${img.height_px}" alt="${altAttr}"${idAttr}${wrapAttr}${rotAttr}${flipHAttr}${flipVAttr}${styleAttr}${borderAttr}${borderWidthAttr}${effectAttr}${alignHAttr}${alignVAttr}${posXAttr}${posYAttr}${relHAttr}${relVAttr}${beforeAttr}${afterAttr}${vectorSvgAttr} />`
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
          : ill.illustrationType === 'shape'
          ? 'doc-shape-wrapper'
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
      const marginStyle = (ill.wrapMode === 'behind' || ill.wrapMode === 'in_front') ? 'margin: 0;' : 'margin: 16px auto;';
      parts.push(
        `<div class="doc-illustration ${containerClass}" data-illustration-type="${ill.illustrationType}" data-illustration-id="${ill.id}" data-illustration-data="${dataStr}"${wrapAttr}${rotAttr}${flipHAttr}${flipVAttr}${posXAttr}${posYAttr}${alignHAttr}${alignVAttr}${vectorSvgAttr} style="width: ${ill.width_px}px; height: ${ill.height_px}px; ${marginStyle}">${ill.html}</div>`
      );
      continue;
    }

    if (block.type === 'table') {
      const tbl = block.data;
      const isBorderless = tbl.style_preset === 'borderless' || (!tbl.style_preset && !tbl.style_options?.headerRow);
      const borderAttr = isBorderless ? 'border="0"' : 'border="1"';
      const tblMargin =
        tbl.alignment === 'center'
          ? 'margin: 8px auto;'
          : tbl.alignment === 'right'
          ? 'margin: 8px 0 8px auto;'
          : 'margin: 8px 0;';
      const tblStyle = `width: 100%; border-collapse: collapse; table-layout: fixed; ${tblMargin}${isBorderless ? ' border: none;' : ''}`;
      const rowsHtml = tbl.rows
        .map((r) => {
          const rhAttr = r.height_px ? ` data-row-height-px="${r.height_px}"` : '';
          const cellsHtml = r.cells
            .filter((c) => !c.is_merged)
            .map((c) => {
              const innerHtml = c.paragraphs
                .map((cp) => renderParagraphToHtml(cp, doc))
                .join('');
              const cellStyles: string[] = [];
              if (c.shading) cellStyles.push(`background-color: ${c.shading};`);
              if (c.width_px) cellStyles.push(`width: ${c.width_px}px;`);
              if (c.vertical_align) {
                const va = c.vertical_align === 'center' ? 'middle' : c.vertical_align;
                cellStyles.push(`vertical-align: ${va};`);
              }
              const fmtB = (b?: { style?: string; size_pt?: number; color?: string } | null) =>
                b === null ? 'none' : b ? `${Math.max(1, Math.round(((b.size_pt || 0.75) * 4) / 3))}px ${b.style || 'solid'} ${b.color || '#CBD5E1'}` : null;
              const topS = fmtB(c.border_top);
              const btmS = fmtB(c.border_bottom);
              const lftS = fmtB(c.border_left);
              const rgtS = fmtB(c.border_right);
              if (topS) cellStyles.push(`border-top: ${topS};`);
              if (btmS) cellStyles.push(`border-bottom: ${btmS};`);
              if (lftS) cellStyles.push(`border-left: ${lftS};`);
              if (rgtS) cellStyles.push(`border-right: ${rgtS};`);
              if (!topS && !btmS && !lftS && !rgtS) {
                if (c.border_edges?.left && !c.border_edges?.top) {
                  cellStyles.push(`border-left: ${c.border_width_pt || 3}px solid ${c.border_color || '#185ABD'};`);
                } else if (c.border_edges?.right && !c.border_edges?.top) {
                  cellStyles.push(`border-right: ${c.border_width_pt || 2}px solid ${c.border_color || '#E2E8F0'};`);
                } else if (
                  isBorderless &&
                  (!c.border_edges ||
                    (!c.border_edges.top && !c.border_edges.bottom && !c.border_edges.left && !c.border_edges.right))
                ) {
                  cellStyles.push('border: none;');
                }
              }
              const padAttr =
                c.padding_top_twips !== undefined
                  ? ` data-pad-twips="${c.padding_top_twips},${c.padding_right_twips ?? 108},${c.padding_bottom_twips ?? 60},${c.padding_left_twips ?? 108}"`
                  : '';
              const vAlignAttr = c.vertical_align ? ` data-cell-valign="${c.vertical_align}"` : '';
              const styleAttr = cellStyles.length > 0 ? ` style="${cellStyles.join(' ')}"` : '';
              const colSpanAttr = c.col_span && c.col_span > 1 ? ` colspan="${c.col_span}"` : '';
              const rowSpanAttr = c.row_span && c.row_span > 1 ? ` rowspan="${c.row_span}"` : '';
              const tag = r.is_header ? 'th' : 'td';
              return `<${tag}${colSpanAttr}${rowSpanAttr}${vAlignAttr}${padAttr}${rhAttr}${styleAttr}>${innerHtml || '<p><br/></p>'}</${tag}>`;
            })
            .join('');
          return `<tr${r.is_header ? ' data-header-row="true"' : ''}>${cellsHtml}</tr>`;
        })
        .join('');
      const tblHdrAttr = tbl.style_options?.headerRow ? ' data-header-row="true"' : '';
      const tblAlignAttr = tbl.alignment ? ` data-tbl-align="${tbl.alignment}"` : '';
      parts.push(`<table ${borderAttr}${tblAlignAttr}${tblHdrAttr} style="${tblStyle}">${rowsHtml}</table>`);
      continue;
    }

    if (block.type === 'paragraph') {
      parts.push(renderParagraphToHtml(block.data, doc));
    }
  }

  const metaAttrs: string[] = [];
  if (doc.citations && Object.keys(doc.citations).length > 0) {
    metaAttrs.push(`data-citations="${escapeHtmlAttr(JSON.stringify(doc.citations))}"`);
  }
  if (doc.citation_style) {
    metaAttrs.push(`data-citation-style="${escapeHtmlAttr(doc.citation_style)}"`);
  }
  if (doc.footnote_options) {
    metaAttrs.push(`data-footnote-opts="${escapeHtmlAttr(JSON.stringify(doc.footnote_options))}"`);
  }
  if (doc.endnote_options) {
    metaAttrs.push(`data-endnote-opts="${escapeHtmlAttr(JSON.stringify(doc.endnote_options))}"`);
  }
  if (doc.index_entries && doc.index_entries.length > 0) {
    metaAttrs.push(`data-index-entries="${escapeHtmlAttr(JSON.stringify(doc.index_entries))}"`);
  }
  if (doc.authorities && doc.authorities.length > 0) {
    metaAttrs.push(`data-authorities="${escapeHtmlAttr(JSON.stringify(doc.authorities))}"`);
  }
  if (doc.toc_options) {
    metaAttrs.push(`data-toc-opts="${escapeHtmlAttr(JSON.stringify(doc.toc_options))}"`);
  }
  if (doc.tof_options) {
    metaAttrs.push(`data-tof-opts="${escapeHtmlAttr(JSON.stringify(doc.tof_options))}"`);
  }
  if (metaAttrs.length > 0) {
    parts.push(`<div class="doc-ref-metadata" style="display:none;" ${metaAttrs.join(' ')}></div>`);
  }

  return parts.join('');
}

function escapeHtmlText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtmlAttr(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function sanitizeCssFont(font: string): string {
  return font.replace(/["']/g, '').trim();
}

function renderParagraphToHtml(p: Paragraph, doc: DocxDocument): string {
  if (p.is_code_block) {
    const codeText = escapeHtmlText(p.runs.map((r) => r.text).join(''));
    const langAttr = p.code_language ? ` data-language="${escapeHtmlAttr(p.code_language)}"` : '';
    return `<pre class="doc-code-block" data-code-block="true"${langAttr} style="background-color: ${p.background_color || '#F8FAFC'}; border: 1px solid ${p.border_color || '#CBD5E1'}; border-radius: 4px; padding: 10px 14px; font-family: Consolas, monospace; font-size: 10.5pt; color: #0F172A; white-space: pre-wrap; margin: 8px 0;"><code>${codeText}</code></pre>`;
  }

  const tag = p.heading_level ? `h${p.heading_level}` : 'p';
  const listAttrs = p.list_type
    ? ` data-list-type="${p.list_type}" data-list-level="${p.list_level || 0}"${p.list_style ? ` data-list-style="${p.list_style}"` : ''}${p.list_id ? ` data-list-id="${escapeHtmlAttr(p.list_id)}"` : ''}${p.list_start !== undefined ? ` data-list-start="${p.list_start}"` : ''}${p.list_prefix ? ` data-list-prefix="${escapeHtmlAttr(p.list_prefix)}"` : ''}`
    : '';
  const dropCapAttrs = (p.drop_cap === 'drop' || p.drop_cap === 'margin')
    ? ` data-drop-cap="${p.drop_cap}" data-drop-cap-lines="${p.drop_cap_lines || 3}" data-drop-cap-distance="${p.drop_cap_distance_pt || 0}"${p.drop_cap_font ? ` data-drop-cap-font="${escapeHtmlAttr(p.drop_cap_font)}"` : ''}`
    : '';
  const tabSpecAttr = p.tab_stops && p.tab_stops.length > 0
    ? `data-tab-specs="${p.tab_stops.map((s) => `${s.pos_twips}:${s.align}:${s.leader || 'none'}`).join(',')}"`
    : '';
  const refParaAttrs: string[] = [];
  if (p.bookmark) refParaAttrs.push(`data-p-bookmark="${escapeHtmlAttr(p.bookmark)}"`);
  if (p.is_toc_header) {
    refParaAttrs.push('data-ref-type="toc-header"');
    if (p.toc_source) refParaAttrs.push(`data-toc-source="${p.toc_source}"`);
    if (p.toc_style_preset) refParaAttrs.push(`data-toc-style="${p.toc_style_preset}"`);
    if (p.toc_title) refParaAttrs.push(`data-toc-title="${escapeHtmlAttr(p.toc_title)}"`);
    if (p.toc_leader) refParaAttrs.push(`data-toc-leader="${p.toc_leader}"`);
    if (p.toc_show_pages !== undefined) refParaAttrs.push(`data-toc-show-pages="${p.toc_show_pages ? 'true' : 'false'}"`);
    if (p.toc_right_align !== undefined) refParaAttrs.push(`data-toc-right-align="${p.toc_right_align ? 'true' : 'false'}"`);
    if (p.toc_max_levels !== undefined) refParaAttrs.push(`data-toc-max-levels="${p.toc_max_levels}"`);
  } else if (p.is_toc_item) {
    refParaAttrs.push('data-ref-type="toc-item"');
    if (p.toc_source) refParaAttrs.push(`data-toc-source="${p.toc_source}"`);
    if (p.toc_level !== undefined) refParaAttrs.push(`data-toc-level="${p.toc_level}"`);
    if (p.toc_target_block_idx !== undefined) refParaAttrs.push(`data-toc-target-block="${p.toc_target_block_idx}"`);
  } else if (p.is_footnote) {
    refParaAttrs.push('data-ref-type="footnote"');
    if (p.note_id) refParaAttrs.push(`data-note-id="${escapeHtmlAttr(p.note_id)}"`);
    if (p.note_index !== undefined) refParaAttrs.push(`data-note-index="${p.note_index}"`);
  } else if (p.is_endnote) {
    refParaAttrs.push('data-ref-type="endnote"');
    if (p.note_id) refParaAttrs.push(`data-note-id="${escapeHtmlAttr(p.note_id)}"`);
    if (p.note_index !== undefined) refParaAttrs.push(`data-note-index="${p.note_index}"`);
  } else if (p.is_caption) {
    refParaAttrs.push('data-ref-type="caption"');
    if (p.caption_label) refParaAttrs.push(`data-caption-label="${escapeHtmlAttr(p.caption_label)}"`);
    if (p.caption_number !== undefined) refParaAttrs.push(`data-caption-number="${p.caption_number}"`);
  } else if (p.is_tof_header) {
    refParaAttrs.push('data-ref-type="tof-header"');
    if (p.tof_label) refParaAttrs.push(`data-tof-label="${escapeHtmlAttr(p.tof_label)}"`);
    if (p.tof_leader) refParaAttrs.push(`data-tof-leader="${p.tof_leader}"`);
  } else if (p.is_tof_item) {
    refParaAttrs.push('data-ref-type="tof-item"');
    if (p.tof_label) refParaAttrs.push(`data-tof-label="${escapeHtmlAttr(p.tof_label)}"`);
  } else if (p.is_bibliography_header) {
    refParaAttrs.push('data-ref-type="bib-header"');
    if (p.bib_title) refParaAttrs.push(`data-bib-title="${escapeHtmlAttr(p.bib_title)}"`);
  } else if (p.is_bibliography) {
    refParaAttrs.push('data-ref-type="bib-item"');
  } else if (p.is_index_header) {
    refParaAttrs.push('data-ref-type="index-header"');
  } else if (p.is_index_item) {
    refParaAttrs.push('data-ref-type="index-item"');
  } else if (p.is_toa_header) {
    refParaAttrs.push('data-ref-type="toa-header"');
    if (p.toa_category) refParaAttrs.push(`data-toa-category="${escapeHtmlAttr(p.toa_category)}"`);
  } else if (p.is_toa_item) {
    refParaAttrs.push('data-ref-type="toa-item"');
    if (p.toa_category) refParaAttrs.push(`data-toa-category="${escapeHtmlAttr(p.toa_category)}"`);
  }

  const docxMetricAttrs = [
    p.spacing_before_twips !== undefined ? `data-spacing-before-twips="${p.spacing_before_twips}"` : '',
    p.spacing_after_twips !== undefined ? `data-spacing-after-twips="${p.spacing_after_twips}"` : '',
    p.line_spacing_twips !== undefined ? `data-line-twips="${p.line_spacing_twips}"` : '',
    p.line_rule ? `data-line-rule="${p.line_rule}"` : '',
    p.indent_left_twips ? `data-indent-left-twips="${p.indent_left_twips}"` : '',
    p.indent_right_twips ? `data-indent-right-twips="${p.indent_right_twips}"` : '',
    p.first_line_twips ? `data-first-line-twips="${p.first_line_twips}"` : '',
    p.tab_stops_twips && p.tab_stops_twips.length > 0 ? `data-tab-stops="${p.tab_stops_twips.join(',')}"` : '',
    tabSpecAttr,
    p.contextual_spacing ? 'data-contextual-spacing="true"' : '',
    p.page_break_before ? 'data-page-break-before="true"' : '',
    p.keep_next ? 'data-keep-next="true"' : '',
    p.keep_lines ? 'data-keep-lines="true"' : '',
    ...refParaAttrs,
  ].filter(Boolean).join(' ');
  const metricAttrStr = docxMetricAttrs ? ` ${docxMetricAttrs}` : '';

  const pStyles: string[] = [];
  if (p.alignment && p.alignment !== 'left') pStyles.push(`text-align: ${p.alignment};`);
  if (p.spacing_before_twips !== undefined && p.spacing_before_twips > 0) {
    pStyles.push(`margin-top: ${Math.round(p.spacing_before_twips / 15)}px;`);
  }
  if (p.spacing_after_twips !== undefined) {
    pStyles.push(`margin-bottom: ${Math.round(p.spacing_after_twips / 15)}px;`);
  }
  if ((p.line_rule === 'exact' || p.line_rule === 'atLeast') && p.line_spacing_twips) {
    pStyles.push(`line-height: ${Math.round((p.line_spacing_twips / 15) * 10) / 10}px;`);
  } else if (p.line_spacing_multiplier !== undefined) {
    pStyles.push(`line-height: ${Math.round(p.line_spacing_multiplier * 1000) / 1000};`);
  }
  if (p.indent_left_twips && p.indent_left_twips > 0) {
    pStyles.push(`padding-left: ${Math.round(p.indent_left_twips / 15)}px;`);
  }
  if (p.indent_right_twips && p.indent_right_twips > 0) {
    pStyles.push(`padding-right: ${Math.round(p.indent_right_twips / 15)}px;`);
  }
  if (p.first_line_twips && p.first_line_twips !== 0) {
    pStyles.push(`text-indent: ${Math.round(p.first_line_twips / 15)}px;`);
  }
  const firstRun = p.runs[0];
  if (firstRun && !p.runs.some((r) => r.text.length > 0)) {
    const cleanEmptyFont = firstRun.font_family ? sanitizeCssFont(firstRun.font_family) : '';
    if (cleanEmptyFont && cleanEmptyFont !== 'Calibri') pStyles.push(`font-family: '${cleanEmptyFont}';`);
    if (firstRun.font_size_pt && firstRun.font_size_pt !== 11) pStyles.push(`font-size: ${firstRun.font_size_pt}pt;`);
  }
  if (p.heading_level && firstRun) {
    pStyles.push(`font-weight: ${firstRun.bold ? 'bold' : 'normal'};`);
    pStyles.push(`font-style: ${firstRun.italic ? 'italic' : 'normal'};`);
    if (firstRun.color) pStyles.push(`color: ${firstRun.color};`);
  }
  if (p.background_color) {
    pStyles.push(`background-color: ${p.background_color};`);
  }
  if (p.border_edges?.left && !p.border_edges?.top) {
    pStyles.push(`border-left: ${p.border_width_pt || 3}px solid ${p.border_color || '#185ABD'};`);
  }
  const styleAttr = pStyles.length > 0 ? ` style="${pStyles.join(' ')}"` : '';

  const runsHtml = p.runs
    .map((r) => {
      if (!r.text && !r.xe_entry && !r.ta_citation && !r.bookmark_name) return '';
      let t = escapeHtmlText(r.text || '');
      if (r.text) {
        if (r.bold) t = `<strong>${t}</strong>`;
        if (r.italic) t = `<em>${t}</em>`;
        if (r.underline) t = `<u>${t}</u>`;
        if (r.strikethrough) t = `<s>${t}</s>`;
        if (r.subscript) t = `<sub>${t}</sub>`;
        if (r.superscript) t = `<sup>${t}</sup>`;

        const styles: string[] = [];
        const cleanFont = r.font_family ? sanitizeCssFont(r.font_family) : '';
        if (cleanFont && cleanFont !== 'Calibri') styles.push(`font-family: '${cleanFont}';`);
        if (r.font_size_pt && r.font_size_pt !== 11) styles.push(`font-size: ${r.font_size_pt}pt;`);
        if (r.color && r.color !== '#000000') styles.push(`color: ${r.color};`);
        if (r.highlight) styles.push(`background-color: ${r.highlight};`);
        if (r.text.includes('\t') || / {2,}|^ | $/.test(r.text)) styles.push('white-space: pre-wrap;');

        if (styles.length > 0) {
          t = `<span style="${styles.join(' ')}">${t}</span>`;
        }
      }
      if (r.bookmark_name) {
        const bmAttr = escapeHtmlAttr(r.bookmark_name);
        t = `<span id="bookmark-${bmAttr}" data-bookmark-name="${bmAttr}" class="doc-bookmark">${t}</span>`;
      }
      if (r.date_format) {
        t = `<span class="doc-date-field" data-date-format="${escapeHtmlAttr(r.date_format)}" data-auto-update="${r.date_auto_update ? 'true' : 'false'}">${t}</span>`;
      }
      if (r.caption_seq_label) {
        t = `<span class="doc-caption-seq" data-caption-seq="${escapeHtmlAttr(r.caption_seq_label)}">${t}</span>`;
      }
      if (r.citation_id) {
        t = `<span class="doc-citation" data-citation-id="${escapeHtmlAttr(r.citation_id)}" data-citation-style="${escapeHtmlAttr(r.citation_style || 'APA')}">${t}</span>`;
      }
      if (r.footnote_id) {
        t = `<span class="doc-footnote-ref" data-footnote-id="${escapeHtmlAttr(r.footnote_id)}">${t}</span>`;
      }
      if (r.endnote_id) {
        t = `<span class="doc-endnote-ref" data-endnote-id="${escapeHtmlAttr(r.endnote_id)}">${t}</span>`;
      }
      if (r.xe_entry) {
        t = `<span class="doc-xe-marker" data-xe-entry="${escapeHtmlAttr(r.xe_entry)}"${r.xe_subentry ? ` data-xe-subentry="${escapeHtmlAttr(r.xe_subentry)}"` : ''}${r.xe_bold ? ' data-xe-bold="true"' : ''}${r.xe_italic ? ' data-xe-italic="true"' : ''}>${t}</span>`;
      }
      if (r.ta_citation) {
        t = `<span class="doc-ta-marker" data-ta-citation="${escapeHtmlAttr(r.ta_citation)}" data-ta-category="${escapeHtmlAttr(r.ta_category || 'cases')}">${t}</span>`;
      }
      if (r.link_url || r.xref_anchor) {
        const xrefAttrs = r.xref_anchor
          ? ` data-xref-anchor="${escapeHtmlAttr(r.xref_anchor)}" data-xref-type="${escapeHtmlAttr(r.xref_type || 'Heading')}" data-xref-format="${escapeHtmlAttr(r.xref_format || 'text')}"`
          : '';
        if (r.link_url) {
          t = `<a href="${escapeHtmlAttr(r.link_url)}" class="doc-link"${xrefAttrs} style="color: #185ABD; text-decoration: underline;">${t}</a>`;
        } else {
          t = `<span class="doc-xref"${xrefAttrs}>${t}</span>`;
        }
      }
      if (r.comment_id) {
        const cMeta = doc.comments ? doc.comments[r.comment_id] : null;
        const cText = escapeHtmlAttr(cMeta?.text || '');
        const cAuthor = escapeHtmlAttr(cMeta?.author || 'Reviewer');
        const cDate = escapeHtmlAttr(cMeta?.date || '');
        const cTimestamp = escapeHtmlAttr(cMeta?.timestamp || cMeta?.date || '');
        const cResolved = cMeta?.resolved ? 'true' : 'false';
        const cRepliesAttr =
          cMeta?.replies && cMeta.replies.length > 0
            ? ` data-replies="${escapeHtmlAttr(JSON.stringify(cMeta.replies))}"`
            : '';
        t = `<span class="doc-comment-highlight" data-comment-id="${escapeHtmlAttr(r.comment_id)}" data-comment="${cText}" data-author="${cAuthor}" data-date="${cDate}" data-timestamp="${cTimestamp}" data-resolved="${cResolved}"${cRepliesAttr} style="background-color: #FEF08A; border-bottom: 2px solid #EAB308;">${t}</span>`;
      }
      if (r.revision_type === 'insert') {
        t = `<ins class="doc-tracked-insert" data-revision-id="${escapeHtmlAttr(r.revision_id || '')}" data-author="${escapeHtmlAttr(r.revision_author || 'Author')}" data-date="${escapeHtmlAttr(r.revision_date || '')}" style="color: #059669; text-decoration: underline;">${t}</ins>`;
      } else if (r.revision_type === 'delete') {
        t = `<del class="doc-tracked-delete" data-revision-id="${escapeHtmlAttr(r.revision_id || '')}" data-author="${escapeHtmlAttr(r.revision_author || 'Author')}" data-date="${escapeHtmlAttr(r.revision_date || '')}" style="color: #E11D48; text-decoration: line-through;">${t}</del>`;
      }
      return t;
    })
    .join('');

  return `<${tag}${listAttrs}${dropCapAttrs}${metricAttrStr}${styleAttr}>${runsHtml || '<br/>'}</${tag}>`;
}
