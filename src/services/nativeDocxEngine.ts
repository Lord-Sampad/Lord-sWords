import {
  PageDisplayList,
  CaretRect,
  ActiveFormattingDto,
  DisplayItem,
  TextItem,
  RectItem,
  LineItem,
  BulletItem,
  ImageItem,
  PageBorderDisplay,
} from './tauriDocxService';
import {
  OFFICE_THEMES,
  DOCUMENT_STYLE_SETS,
  COLOR_PALETTES,
  FONT_PAIRINGS,
  PARAGRAPH_SPACING_PRESETS,
  EFFECTS_PRESETS,
} from '../lib/designThemes';

export interface DocPosition {
  block_idx: number;
  run_idx: number;
  char_offset: number;
  table_cell?: {
    row_idx: number;
    col_idx: number;
  };
}

export interface SelectionRange {
  start: DocPosition;
  end: DocPosition;
}

export interface SelectionRect {
  page_index: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Run {
  id: string;
  text: string;
  font_family: string;
  font_size_pt: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  subscript: boolean;
  superscript: boolean;
  color: string;
  highlight?: string | null;
  text_effect?: 'none' | 'shadow' | 'reflection' | 'glow' | 'outline' | null;
}

export interface Paragraph {
  id: string;
  runs: Run[];
  alignment: 'left' | 'center' | 'right' | 'justify';
  indent_left_twips: number;
  indent_right_twips: number;
  first_line_twips: number;
  spacing_before_twips: number;
  spacing_after_twips: number;
  line_spacing_multiplier: number;
  list_type?: 'bullet' | 'number' | null;
  heading_level?: number | null;
  border?: 'none' | 'bottom' | 'top' | 'left' | 'right' | 'box' | 'shadow' | 'custom' | null;
  border_color?: string | null;
  border_width_pt?: number | null;
  border_style?: string | null;
  border_edges?: { top: boolean; bottom: boolean; left: boolean; right: boolean } | null;
  background_color?: string | null;
  style_name?: string | null;
}

export interface TableCell {
  id: string;
  paragraphs: Paragraph[];
  width_twips: number;
  shading?: string | null;
  border_color?: string;
  border_width_pt?: number;
}

export interface TableRow {
  id: string;
  cells: TableCell[];
}

export interface TableBlock {
  id: string;
  rows: TableRow[];
  alignment: 'left' | 'center' | 'right';
  theme_color?: string;
  style_preset?: string;
  style_options?: {
    headerRow?: boolean;
    totalRow?: boolean;
    bandedRows?: boolean;
    firstColumn?: boolean;
    lastColumn?: boolean;
    bandedColumns?: boolean;
  };
}

export interface ImageBlock {
  id: string;
  src: string;
  width_px: number;
  height_px: number;
  alt: string;
}

export type BlockElement =
  | { type: 'paragraph'; data: Paragraph }
  | { type: 'table'; data: TableBlock }
  | { type: 'image'; data: ImageBlock }
  | { type: 'page_break' };

export interface PageMargins {
  top_twips: number;
  bottom_twips: number;
  left_twips: number;
  right_twips: number;
}

export interface SectionProperties {
  page_size: 'a4' | 'letter' | 'legal' | 'executive' | 'a5' | 'a3' | 'b5';
  orientation: 'portrait' | 'landscape';
  margins: PageMargins;
  columns: number;
  column_gap_twips: number;
  header_text: string;
  footer_text: string;
  show_header: boolean;
  show_footer: boolean;
  page_number_format: string;
  page_number_position: string;
  page_color: string;
  watermark?: {
    enabled: boolean;
    text: string;
    font: string;
    fontSize: number;
    color: string;
    layout: 'diagonal' | 'horizontal';
    opacity: number;
  } | null;
  page_border?: {
    enabled: boolean;
    style: string;
    lineStyle: string;
    color: string;
    widthPt: number;
    distancePt: number;
    topDistancePt?: number;
    bottomDistancePt?: number;
    leftDistancePt?: number;
    rightDistancePt?: number;
    measureFrom?: 'edge' | 'text';
    surroundHeader?: boolean;
    surroundFooter?: boolean;
    edges?: { top: boolean; bottom: boolean; left: boolean; right: boolean };
    artStyle?: string;
    applyTo?: string;
  } | null;
  theme: string;
}

export interface DocxDocument {
  id: string;
  title: string;
  author: string;
  created_at: string;
  updated_at: string;
  section: SectionProperties;
  body: BlockElement[];
}

// Measurement Utilities
export const TWIPS_PER_INCH = 1440;
export const PX_PER_INCH = 96;

export function twipsToPx(twips: number): number {
  return (twips * PX_PER_INCH) / TWIPS_PER_INCH;
}

export function pxToTwips(px: number): number {
  return (px * TWIPS_PER_INCH) / PX_PER_INCH;
}

export function ptToPx(pt: number): number {
  return (pt * 96) / 72;
}

export function pxToPt(px: number): number {
  return (px * 72) / 96;
}

export function getPageDimensionsPx(
  size: string,
  orientation: 'portrait' | 'landscape'
): { width: number; height: number } {
  let w_twips = 11906; // A4 default
  let h_twips = 16838;

  switch (size.toLowerCase()) {
    case 'letter':
      w_twips = 12240;
      h_twips = 15840;
      break;
    case 'legal':
      w_twips = 12240;
      h_twips = 20160;
      break;
    case 'executive':
      w_twips = 10440;
      h_twips = 15120;
      break;
    case 'a5':
      w_twips = 8390;
      h_twips = 11906;
      break;
    case 'a3':
      w_twips = 16838;
      h_twips = 23812;
      break;
    case 'b5':
      w_twips = 10006;
      h_twips = 14173;
      break;
    case 'a4':
    default:
      w_twips = 11906;
      h_twips = 16838;
      break;
  }

  if (orientation === 'landscape') {
    const temp = w_twips;
    w_twips = h_twips;
    h_twips = temp;
  }

  return {
    width: Math.round(twipsToPx(w_twips) * 10) / 10,
    height: Math.round(twipsToPx(h_twips) * 10) / 10,
  };
}

let measureCanvas: HTMLCanvasElement | null = null;
let measureCtx: CanvasRenderingContext2D | null = null;

export function cleanFontFamily(font: string): string {
  if (!font) return 'Calibri';
  return font.replace(/\s*\([^)]*\)/g, '').trim() || 'Calibri';
}

export function measureText(
  text: string,
  fontFamily: string,
  fontSizePt: number,
  bold: boolean = false,
  italic: boolean = false
): number {
  if (typeof window === 'undefined') return text.length * 8;
  if (!measureCanvas) {
    measureCanvas = document.createElement('canvas');
    measureCtx = measureCanvas.getContext('2d');
  }
  if (!measureCtx) return text.length * 8;

  const fontSizePx = ptToPx(fontSizePt);
  const boldStr = bold ? 'bold ' : '';
  const italicStr = italic ? 'italic ' : '';
  const cleanFamily = cleanFontFamily(fontFamily);
  measureCtx.font = `${boldStr}${italicStr}${fontSizePx}px "${cleanFamily}", Calibri, sans-serif`;
  return measureCtx.measureText(text).width;
}

export function createDefaultRun(text: string = ''): Run {
  return {
    id: `run-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    text,
    font_family: 'Calibri',
    font_size_pt: 11,
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    subscript: false,
    superscript: false,
    color: '#000000',
    highlight: null,
    text_effect: null,
  };
}

export function createDefaultParagraph(text: string = ''): Paragraph {
  return {
    id: `p-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    runs: [createDefaultRun(text)],
    alignment: 'left',
    indent_left_twips: 0,
    indent_right_twips: 0,
    first_line_twips: 0,
    spacing_before_twips: 0,
    spacing_after_twips: 160,
    line_spacing_multiplier: 1.15,
    list_type: null,
    heading_level: null,
    style_name: 'Normal',
  };
}

export function createCleanDocument(): DocxDocument {
  return {
    id: `doc-${Date.now()}`,
    title: 'Document 1',
    author: 'User',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    section: {
      page_size: 'a4',
      orientation: 'portrait',
      margins: {
        top_twips: 1440,
        bottom_twips: 1440,
        left_twips: 1440,
        right_twips: 1440,
      },
      columns: 1,
      column_gap_twips: 720,
      header_text: '',
      footer_text: '',
      show_header: false,
      show_footer: false,
      page_number_format: 'none',
      page_number_position: 'right',
      page_color: '#FFFFFF',
      watermark: null,
      page_border: null,
      theme: 'office',
    },
    body: [
      {
        type: 'paragraph',
        data: createDefaultParagraph(''),
      },
    ],
  };
}

// -------------------------------------------------------------
// Flow Paginator: Transforms OpenXML DocxDocument into PageDisplayList[]
// -------------------------------------------------------------

interface LineFragment {
  run: Run;
  text: string;
  block_idx: number;
  run_idx: number;
  char_start: number;
  width: number;
  fontSizePx: number;
}

interface LayoutLine {
  fragments: LineFragment[];
  width: number;
  height: number;
  ascent: number;
  block_idx: number;
  align: 'left' | 'center' | 'right' | 'justify';
  isBullet?: boolean;
  bulletText?: string;
  bulletFontSizePx?: number;
}

export function layoutDocxDocument(doc: DocxDocument): PageDisplayList[] {
  const { width: pageWidthPx, height: pageHeightPx } = getPageDimensionsPx(
    doc.section.page_size,
    doc.section.orientation
  );

  const marginLeftPx = Math.max(36, twipsToPx(doc.section.margins.left_twips));
  const marginRightPx = Math.max(36, twipsToPx(doc.section.margins.right_twips));
  const marginTopPx = Math.max(36, twipsToPx(doc.section.margins.top_twips));
  const marginBottomPx = Math.max(36, twipsToPx(doc.section.margins.bottom_twips));

  const totalContentWidth = Math.max(200, pageWidthPx - marginLeftPx - marginRightPx);
  const totalContentHeight = Math.max(200, pageHeightPx - marginTopPx - marginBottomPx);

  const numColumns = Math.max(1, doc.section.columns || 1);
  const columnGapPx = twipsToPx(doc.section.column_gap_twips || 720);
  const columnWidthPx =
    numColumns > 1
      ? (totalContentWidth - columnGapPx * (numColumns - 1)) / numColumns
      : totalContentWidth;

  const pages: PageDisplayList[] = [];

  function createNewPage(): PageDisplayList {
    const pageIndex = pages.length;
    const newPage: PageDisplayList = {
      page_index: pageIndex,
      width_px: pageWidthPx,
      height_px: pageHeightPx,
      bg_color: doc.section.page_color || '#FFFFFF',
      header_text: doc.section.show_header ? doc.section.header_text : '',
      footer_text: doc.section.show_footer ? doc.section.footer_text : '',
      page_number_text: '',
      page_number_x: pageWidthPx - marginRightPx,
      page_number_y: pageHeightPx - marginBottomPx / 2,
      items: [],
    };

    // Watermark
    if (doc.section.watermark && doc.section.watermark.enabled && doc.section.watermark.text) {
      newPage.watermark = {
        text: doc.section.watermark.text,
        font: doc.section.watermark.font || 'Calibri',
        font_size_px: ptToPx(doc.section.watermark.fontSize || 72),
        color: doc.section.watermark.color || '#CBD5E1',
        opacity: doc.section.watermark.opacity ?? 0.15,
        layout: doc.section.watermark.layout || 'diagonal',
        x: pageWidthPx / 2,
        y: pageHeightPx / 2,
        angle_rad: doc.section.watermark.layout === 'diagonal' ? -Math.PI / 4 : 0,
      };
    }

    // Page Border with full options (applyTo, measureFrom, independent margin distances, art frame)
    if (doc.section.page_border && doc.section.page_border.enabled) {
      const pb = doc.section.page_border;
      const applyTo = pb.applyTo || 'all_pages';
      const pageIndex = pages.length; // 0-based index of this new page
      const shouldApply =
        applyTo === 'all_pages' ||
        (applyTo === 'first_page' && pageIndex === 0) ||
        (applyTo === 'except_first' && pageIndex > 0);

      if (shouldApply && pb.style !== 'none') {
        const measureFrom = pb.measureFrom || 'edge';
        const topPt = pb.topDistancePt ?? pb.distancePt ?? 18;
        const btmPt = pb.bottomDistancePt ?? pb.distancePt ?? 18;
        const leftPt = pb.leftDistancePt ?? pb.distancePt ?? 18;
        const rightPt = pb.rightDistancePt ?? pb.distancePt ?? 18;

        let borderX = ptToPx(leftPt);
        let borderY = ptToPx(topPt);
        let borderW = pageWidthPx - borderX - ptToPx(rightPt);
        let borderH = pageHeightPx - borderY - ptToPx(btmPt);

        if (measureFrom === 'text') {
          const marginLPx = twipsToPx(doc.section.margins.left_twips);
          const marginRPx = twipsToPx(doc.section.margins.right_twips);
          const marginTPx = twipsToPx(doc.section.margins.top_twips);
          const marginBPx = twipsToPx(doc.section.margins.bottom_twips);

          borderX = Math.max(12, marginLPx - ptToPx(leftPt));
          borderY = Math.max(12, marginTPx - ptToPx(topPt));
          const rightEdge = Math.min(pageWidthPx - 12, pageWidthPx - marginRPx + ptToPx(rightPt));
          const btmEdge = Math.min(pageHeightPx - 12, pageHeightPx - marginBPx + ptToPx(btmPt));
          borderW = Math.max(50, rightEdge - borderX);
          borderH = Math.max(50, btmEdge - borderY);
        }

        newPage.page_border = {
          x: borderX,
          y: borderY,
          width: borderW,
          height: borderH,
          color: pb.color || '#000000',
          width_px: ptToPx(pb.widthPt || 1.5),
          style: pb.lineStyle || pb.style || 'solid',
          artStyle: pb.style === 'art' ? (pb.artStyle || 'gold_frame') : undefined,
          edges: pb.edges || { top: true, bottom: true, left: true, right: true },
          shadow: pb.style === 'shadow',
          threeD: pb.style === '3d',
        };
      }
    }

    pages.push(newPage);
    return newPage;
  }

  let currentPage = createNewPage();
  let currentColumn = 0;
  let cursorY = marginTopPx;

  function advanceToNextPageOrColumn() {
    if (currentColumn + 1 < numColumns) {
      currentColumn += 1;
      cursorY = marginTopPx;
    } else {
      currentPage = createNewPage();
      currentColumn = 0;
      cursorY = marginTopPx;
    }
  }

  function getColumnLeft(colIdx: number): number {
    return marginLeftPx + colIdx * (columnWidthPx + columnGapPx);
  }

  // Iterate Block Elements
  let listNumberCounter = 0;
  for (let blockIdx = 0; blockIdx < doc.body.length; blockIdx++) {
    const block = doc.body[blockIdx];

    if (block.type === 'paragraph') {
      if (block.data.list_type === 'number') {
        listNumberCounter++;
      } else {
        listNumberCounter = 0;
      }
    } else {
      listNumberCounter = 0;
    }

    if (block.type === 'page_break') {
      currentPage = createNewPage();
      currentColumn = 0;
      cursorY = marginTopPx;
      continue;
    }

    if (block.type === 'image') {
      const img = block.data;
      const displayW = Math.min(img.width_px, columnWidthPx);
      const displayH = (img.height_px * displayW) / (img.width_px || 1);

      if (cursorY + displayH > marginTopPx + totalContentHeight) {
        advanceToNextPageOrColumn();
      }

      const imgX = getColumnLeft(currentColumn);
      currentPage.items.push({
        type: 'Image',
        id: img.id,
        x: imgX,
        y: cursorY,
        width: displayW,
        height: displayH,
        src: img.src,
        alt: img.alt || '',
      });

      cursorY += displayH + 16;
      continue;
    }

    if (block.type === 'table') {
      const tbl = block.data;
      const numCols = Math.max(1, tbl.rows[0]?.cells.length || 1);
      const colWidth = columnWidthPx / numCols;
      const themeColor = tbl.theme_color || '#185ABD';
      const styleOptions = tbl.style_options || { headerRow: true, bandedRows: true };

      for (let rIdx = 0; rIdx < tbl.rows.length; rIdx++) {
        const row = tbl.rows[rIdx];
        const rowHeight = 28;

        if (cursorY + rowHeight > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
        }

        const startX = getColumnLeft(currentColumn);

        for (let cIdx = 0; cIdx < row.cells.length; cIdx++) {
          const cell = row.cells[cIdx];
          const cellX = startX + cIdx * colWidth;

          let cellFill = cell.shading;
          if (!cellFill) {
            if (styleOptions.headerRow !== false && rIdx === 0) {
              cellFill = `${themeColor}22`;
            } else if (styleOptions.totalRow && rIdx === tbl.rows.length - 1) {
              cellFill = `${themeColor}15`;
            } else if (styleOptions.bandedRows && rIdx % 2 === 1) {
              cellFill = '#F8FAFC';
            } else if (styleOptions.firstColumn && cIdx === 0) {
              cellFill = `${themeColor}0D`;
            } else {
              cellFill = '#FFFFFF';
            }
          }

          currentPage.items.push({
            type: 'Rect',
            x: cellX,
            y: cursorY,
            width: colWidth,
            height: rowHeight,
            fill_color: cellFill,
            stroke_color: cell.border_color || '#CBD5E1',
            stroke_width: cell.border_width_pt || 1,
            block_idx: blockIdx,
            table_cell: { row_idx: rIdx, col_idx: cIdx },
          });

          if (!cell.paragraphs || cell.paragraphs.length === 0) {
            cell.paragraphs = [createDefaultParagraph('')];
          }
          const primaryP = cell.paragraphs[0];
          if (!primaryP.runs || primaryP.runs.length === 0) {
            primaryP.runs = [createDefaultRun('')];
          }

          let totalW = 0;
          for (const r of primaryP.runs) {
            if (r.text) {
              totalW += measureText(
                r.text,
                r.font_family || 'Calibri',
                r.font_size_pt || 11,
                Boolean(r.bold || (rIdx === 0 && styleOptions.headerRow !== false)),
                Boolean(r.italic)
              );
            }
          }

          let startRunX = cellX + 6;
          if (primaryP.alignment === 'center') {
            startRunX = cellX + Math.max(6, (colWidth - totalW) / 2);
          } else if (primaryP.alignment === 'right') {
            startRunX = cellX + Math.max(6, colWidth - 6 - totalW);
          }

          let cellCharOffset = 0;
          let currentRunX = startRunX;
          const baselineY = cursorY + 18;

          for (let runIdx = 0; runIdx < primaryP.runs.length; runIdx++) {
            const r = primaryP.runs[runIdx];
            const isHeaderBold = (rIdx === 0 && styleOptions.headerRow !== false);
            const isTotalBold = (rIdx === tbl.rows.length - 1 && styleOptions.totalRow);
            const isFirstColBold = (cIdx === 0 && styleOptions.firstColumn);
            const runBold = Boolean(r.bold || isHeaderBold || isTotalBold || isFirstColBold);
            const fontPt = r.font_size_pt || 10.5;
            const fontPx = ptToPx(fontPt);
            const runW = r.text
              ? measureText(r.text, r.font_family || 'Calibri', fontPt, runBold, Boolean(r.italic))
              : 0;

            currentPage.items.push({
              type: 'Text',
              id: `${cell.id}-r${runIdx}`,
              x: currentRunX,
              y: baselineY,
              text: r.text || '',
              font_family: r.font_family || 'Calibri',
              font_size_px: fontPx,
              bold: runBold,
              italic: Boolean(r.italic),
              underline: Boolean(r.underline),
              strikethrough: Boolean(r.strikethrough),
              color: r.color || '#1E293B',
              highlight: r.highlight || null,
              text_effect: r.text_effect || null,
              block_idx: blockIdx,
              run_idx: runIdx,
              char_start: cellCharOffset,
              width_px: runW,
              height_px: 16,
              table_cell: { row_idx: rIdx, col_idx: cIdx },
            });

            currentRunX += runW;
            cellCharOffset += (r.text || '').length;
          }
        }

        cursorY += rowHeight;
      }

      cursorY += 12;
      continue;
    }

    if (block.type === 'paragraph') {
      const p = block.data;
      let indentLeft = twipsToPx(p.indent_left_twips || 0);
      if (p.list_type && indentLeft < 24) {
        indentLeft = 24;
      }
      const indentRight = twipsToPx(p.indent_right_twips || 0);
      const firstLineIndent = twipsToPx(p.first_line_twips || 0);
      const spaceBefore = twipsToPx(p.spacing_before_twips || 0);
      const spaceAfter = twipsToPx(p.spacing_after_twips || 160);
      const lineMultiplier = Math.max(1.0, p.line_spacing_multiplier || 1.15);

      cursorY += spaceBefore;

      const hasAnyText = p.runs.some((r) => r.text.length > 0);
      if (!hasAnyText) {
        const primaryRun = p.runs[0] || createDefaultRun('');
        const fontSizePx = ptToPx(primaryRun.font_size_pt);
        const lineHeight = fontSizePx * lineMultiplier;

        if (cursorY + lineHeight > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
        }

        const startX = getColumnLeft(currentColumn) + indentLeft;
        const baselineY = cursorY + fontSizePx * 0.85;

        if (p.list_type) {
          const bulletStr = p.list_type === 'number' ? `${listNumberCounter}.` : 'Ã¢â‚¬Â¢';
          const bulletW = measureText(bulletStr, 'Calibri', 11, false, false);
          currentPage.items.push({
            type: 'Bullet',
            x: Math.max(marginLeftPx, startX - bulletW - 6),
            y: baselineY,
            text: bulletStr,
            font_size_px: fontSizePx,
            color: '#1E293B',
          });
        }

        currentPage.items.push({
          type: 'Text',
          id: `${p.id}-empty`,
          x: startX,
          y: baselineY,
          text: '',
          font_family: primaryRun.font_family,
          font_size_px: fontSizePx,
          bold: primaryRun.bold,
          italic: primaryRun.italic,
          underline: primaryRun.underline,
          strikethrough: primaryRun.strikethrough,
          color: primaryRun.color,
          highlight: primaryRun.highlight,
          text_effect: primaryRun.text_effect || null,
          block_idx: blockIdx,
          run_idx: 0,
          char_start: 0,
          width_px: 0,
          height_px: lineHeight,
        });

        cursorY += lineHeight + spaceAfter;
        continue;
      }

      const lines: LayoutLine[] = [];
      let curLineFrags: LineFragment[] = [];
      let curLineWidth = 0;
      let curLineMaxFontSize = 14;

      const isFirstLine = lines.length === 0;
      let effectiveMaxWidth = columnWidthPx - indentLeft - indentRight - (isFirstLine ? firstLineIndent : 0);
      effectiveMaxWidth = Math.max(100, effectiveMaxWidth);

      for (let rIdx = 0; rIdx < p.runs.length; rIdx++) {
        const run = p.runs[rIdx];
        const fontSizePx = ptToPx(run.font_size_pt);
        const text = run.text;
        let charStart = 0;

        if (text.length === 0) {
          curLineFrags.push({
            run,
            text: '',
            block_idx: blockIdx,
            run_idx: rIdx,
            char_start: 0,
            width: 0,
            fontSizePx,
          });
          continue;
        }

        const words = text.split(/(?<=\s)/);

        for (const word of words) {
          if (!word) continue;
          const wordWidth = measureText(
            word,
            run.font_family,
            run.font_size_pt,
            run.bold,
            run.italic
          );

          if (curLineWidth + wordWidth > effectiveMaxWidth && curLineFrags.length > 0) {
            const lineHeight = curLineMaxFontSize * lineMultiplier;
            const isBulletLine = lines.length === 0 && (p.list_type === 'bullet' || p.list_type === 'number');
            const bulletStr = p.list_type === 'number' ? `${listNumberCounter}.` : 'Ã¢â‚¬Â¢';
            lines.push({
              fragments: curLineFrags,
              width: curLineWidth,
              height: lineHeight,
              ascent: curLineMaxFontSize * 0.85,
              block_idx: blockIdx,
              align: p.alignment,
              isBullet: isBulletLine,
              bulletText: bulletStr,
              bulletFontSizePx: curLineMaxFontSize,
            });

            curLineFrags = [];
            curLineWidth = 0;
            curLineMaxFontSize = 14;
            effectiveMaxWidth = Math.max(100, columnWidthPx - indentLeft - indentRight);
          }

          curLineFrags.push({
            run,
            text: word,
            block_idx: blockIdx,
            run_idx: rIdx,
            char_start: charStart,
            width: wordWidth,
            fontSizePx,
          });

          curLineWidth += wordWidth;
          curLineMaxFontSize = Math.max(curLineMaxFontSize, fontSizePx);
          charStart += word.length;
        }
      }

      if (curLineFrags.length > 0) {
        const lineHeight = curLineMaxFontSize * lineMultiplier;
        const isBulletLine = lines.length === 0 && (p.list_type === 'bullet' || p.list_type === 'number');
        const bulletStr = p.list_type === 'number' ? `${listNumberCounter}.` : 'Ã¢â‚¬Â¢';
        lines.push({
          fragments: curLineFrags,
          width: curLineWidth,
          height: lineHeight,
          ascent: curLineMaxFontSize * 0.85,
          block_idx: blockIdx,
          align: p.alignment,
          isBullet: isBulletLine,
          bulletText: bulletStr,
          bulletFontSizePx: curLineMaxFontSize,
        });
      }

      for (let lIdx = 0; lIdx < lines.length; lIdx++) {
        const line = lines[lIdx];

        if (cursorY + line.height > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
        }

        const colLeft = getColumnLeft(currentColumn);
        let lineX = colLeft + indentLeft + (lIdx === 0 ? firstLineIndent : 0);

        const availWidth = columnWidthPx - indentLeft - indentRight - (lIdx === 0 ? firstLineIndent : 0);
        if (line.align === 'center') {
          lineX += Math.max(0, (availWidth - line.width) / 2);
        } else if (line.align === 'right') {
          lineX += Math.max(0, availWidth - line.width);
        }

        if (line.isBullet) {
          const bulletW = measureText(line.bulletText || 'Ã¢â‚¬Â¢', 'Calibri', 11, false, false);
          currentPage.items.push({
            type: 'Bullet',
            x: Math.max(marginLeftPx, lineX - bulletW - 6),
            y: cursorY + line.ascent,
            text: line.bulletText || 'Ã¢â‚¬Â¢',
            font_size_px: line.bulletFontSizePx || 14,
            color: '#1E293B',
          });
        }

        let fragX = lineX;
        for (let fIdx = 0; fIdx < line.fragments.length; fIdx++) {
          const frag = line.fragments[fIdx];
          const baselineY = cursorY + line.ascent;

          currentPage.items.push({
            type: 'Text',
            id: `${frag.run.id}-${lIdx}-${fIdx}`,
            x: fragX,
            y: baselineY,
            text: frag.text,
            font_family: frag.run.font_family,
            font_size_px: frag.fontSizePx,
            bold: frag.run.bold,
            italic: frag.run.italic,
            underline: frag.run.underline,
            strikethrough: frag.run.strikethrough,
            color: frag.run.color,
            highlight: frag.run.highlight,
            text_effect: frag.run.text_effect || null,
            block_idx: frag.block_idx,
            run_idx: frag.run_idx,
            char_start: frag.char_start,
            width_px: frag.width,
            height_px: line.height,
          });

          fragX += frag.width;
        }

        // Paragraph background shading (e.g. for shaded title/heading styles or paragraph shading)
        if (p.background_color) {
          const pLeft = colLeft + indentLeft;
          const pRight = colLeft + columnWidthPx - indentRight;
          currentPage.items.push({
            type: 'Rect',
            x: pLeft - 4,
            y: cursorY - 2,
            width: pRight - pLeft + 8,
            height: line.height + 4,
            fill_color: p.background_color,
            stroke_color: null,
            stroke_width: 0,
          });
        }

        // Paragraph border with full edge and style options
        if (p.border && p.border !== 'none') {
          const pLeft = colLeft + indentLeft;
          const pRight = colLeft + columnWidthPx - indentRight;
          const pTop = cursorY;
          const pBottom = cursorY + line.height;
          const strokeColor = p.border_color || '#185ABD';
          const strokeWidth = p.border_width_pt ? ptToPx(p.border_width_pt) : 1.5;
          const isDashed = p.border_style === 'dashed' || p.border_style === 'dotted';

          const edges = p.border_edges || {
            top: p.border === 'top' || p.border === 'box' || p.border === 'shadow' || p.border === 'custom',
            bottom: p.border === 'bottom' || p.border === 'box' || p.border === 'shadow' || p.border === 'custom',
            left: p.border === 'left' || p.border === 'box' || p.border === 'shadow' || p.border === 'custom',
            right: p.border === 'right' || p.border === 'box' || p.border === 'shadow' || p.border === 'custom',
          };

          if (edges.bottom && lIdx === lines.length - 1) {
            currentPage.items.push({
              type: 'Line',
              x1: pLeft - 4,
              y1: pBottom + 2,
              x2: pRight + 4,
              y2: pBottom + 2,
              stroke_color: strokeColor,
              stroke_width: strokeWidth,
              dashed: isDashed,
            });
            if (p.border === 'shadow') {
              currentPage.items.push({
                type: 'Line',
                x1: pLeft - 2,
                y1: pBottom + 5,
                x2: pRight + 7,
                y2: pBottom + 5,
                stroke_color: 'rgba(100, 116, 139, 0.4)',
                stroke_width: strokeWidth + 1,
                dashed: false,
              });
            }
          }
          if (edges.top && lIdx === 0) {
            currentPage.items.push({
              type: 'Line',
              x1: pLeft - 4,
              y1: pTop - 2,
              x2: pRight + 4,
              y2: pTop - 2,
              stroke_color: strokeColor,
              stroke_width: strokeWidth,
              dashed: isDashed,
            });
          }
          if (edges.left) {
            currentPage.items.push({
              type: 'Line',
              x1: pLeft - 4,
              y1: pTop - (lIdx === 0 ? 2 : 0),
              x2: pLeft - 4,
              y2: pBottom + (lIdx === lines.length - 1 ? 2 : 0),
              stroke_color: strokeColor,
              stroke_width: strokeWidth,
              dashed: isDashed,
            });
          }
          if (edges.right) {
            currentPage.items.push({
              type: 'Line',
              x1: pRight + 4,
              y1: pTop - (lIdx === 0 ? 2 : 0),
              x2: pRight + 4,
              y2: pBottom + (lIdx === lines.length - 1 ? 2 : 0),
              stroke_color: strokeColor,
              stroke_width: strokeWidth,
              dashed: isDashed,
            });
            if (p.border === 'shadow') {
              currentPage.items.push({
                type: 'Line',
                x1: pRight + 7,
                y1: pTop + 2,
                x2: pRight + 7,
                y2: pBottom + (lIdx === lines.length - 1 ? 5 : 0),
                stroke_color: 'rgba(100, 116, 139, 0.4)',
                stroke_width: strokeWidth + 1,
                dashed: false,
              });
            }
          }
        }

        cursorY += line.height;
      }

      cursorY += spaceAfter;
    }
  }

  // Update Page Numbering across all generated pages
  const totalPageCount = pages.length;
  const numFmt = doc.section.page_number_format || 'none';
  const numPos = doc.section.page_number_position || 'right';

  pages.forEach((pg, index) => {
    if (numFmt && numFmt !== 'none') {
      if (numFmt === 'page_x_of_y') {
        pg.page_number_text = `Page ${index + 1} of ${totalPageCount}`;
      } else if (numFmt === 'page_x') {
        pg.page_number_text = `Page ${index + 1}`;
      } else if (numFmt === 'dashes') {
        pg.page_number_text = `- ${index + 1} -`;
      } else if (numFmt === 'roman') {
        const toRoman = (num: number) => {
          const lookup: Record<string, number> = {
            M: 1000, CM: 900, D: 500, CD: 400,
            C: 100, XC: 90, L: 50, XL: 40,
            X: 10, IX: 9, V: 5, IV: 4, I: 1
          };
          let roman = '';
          for (const i in lookup) {
            while (num >= lookup[i]) {
              roman += i;
              num -= lookup[i];
            }
          }
          return roman || 'I';
        };
        pg.page_number_text = `Page ${toRoman(index + 1)} of ${toRoman(totalPageCount)}`;
      } else {
        pg.page_number_text = `${index + 1}`;
      }

      if (numPos === 'left') {
        pg.page_number_x = marginLeftPx;
      } else if (numPos === 'center') {
        pg.page_number_x = pageWidthPx / 2;
      } else {
        pg.page_number_x = pageWidthPx - marginRightPx;
      }
      pg.page_number_y = pageHeightPx - marginBottomPx / 2;
    } else {
      pg.page_number_text = '';
    }
  });

  return pages;
}

// -------------------------------------------------------------
// Spatial Index & Caret Calculation
// -------------------------------------------------------------

export function hitTestLayout(
  pages: PageDisplayList[],
  pageIdx: number,
  clickX: number,
  clickY: number
): { caret: CaretRect; pos: DocPosition } {
  const page = pages[pageIdx] || pages[0];
  if (!page) {
    return {
      caret: { page_index: 0, x: 96, y: 96, height: 18, visible: true },
      pos: { block_idx: 0, run_idx: 0, char_offset: 0 },
    };
  }

  // 1. Direct hit-test against table cell Rects
  const cellRect = page.items.find(
    (it): it is ({ type: 'Rect' } & RectItem) =>
      it.type === 'Rect' &&
      it.table_cell !== undefined &&
      clickX >= it.x &&
      clickX <= it.x + it.width &&
      clickY >= it.y &&
      clickY <= it.y + it.height
  );

  if (cellRect && cellRect.table_cell) {
    const { row_idx, col_idx } = cellRect.table_cell;
    const blockIdx = cellRect.block_idx ?? 0;
    const cellTexts = page.items.filter(
      (it): it is ({ type: 'Text' } & TextItem) =>
        it.type === 'Text' &&
        it.block_idx === blockIdx &&
        it.table_cell?.row_idx === row_idx &&
        it.table_cell?.col_idx === col_idx
    );

    if (cellTexts.length === 0 || (cellTexts.length === 1 && !cellTexts[0].text)) {
      return {
        caret: {
          page_index: pageIdx,
          x: cellRect.x + 6,
          y: cellRect.y + 4,
          height: 18,
          visible: true,
        },
        pos: {
          block_idx: blockIdx,
          run_idx: 0,
          char_offset: 0,
          table_cell: { row_idx, col_idx },
        },
      };
    }

    let targetItem = cellTexts[0];
    for (const it of cellTexts) {
      if (clickX >= it.x && clickX <= it.x + it.width_px) {
        targetItem = it;
        break;
      }
    }

    if (!targetItem.text) {
      return {
        caret: {
          page_index: pageIdx,
          x: targetItem.x,
          y: targetItem.y - targetItem.font_size_px * 0.85,
          height: targetItem.height_px || 18,
          visible: true,
        },
        pos: {
          block_idx: blockIdx,
          run_idx: targetItem.run_idx,
          char_offset: 0,
          table_cell: { row_idx, col_idx },
        },
      };
    }

    let charOffset = 0;
    let bestCaretX = targetItem.x;
    let minHorizDist = Math.abs(clickX - targetItem.x);

    for (let i = 1; i <= targetItem.text.length; i++) {
      const sub = targetItem.text.substring(0, i);
      const subWidth = measureText(
        sub,
        targetItem.font_family,
        pxToPt(targetItem.font_size_px),
        targetItem.bold,
        targetItem.italic
      );
      const charX = targetItem.x + subWidth;
      const dist = Math.abs(clickX - charX);

      if (dist < minHorizDist) {
        minHorizDist = dist;
        charOffset = i;
        bestCaretX = charX;
      }
    }

    return {
      caret: {
        page_index: pageIdx,
        x: bestCaretX,
        y: targetItem.y - targetItem.font_size_px * 0.85,
        height: targetItem.font_size_px * 1.25,
        visible: true,
      },
      pos: {
        block_idx: blockIdx,
        run_idx: targetItem.run_idx,
        char_offset: targetItem.char_start + charOffset,
        table_cell: { row_idx, col_idx },
      },
    };
  }

  // 2. The click was outside all table cells.
  // Filter for non-table text items so table cells are never inadvertently selected when clicking outside a table.
  const nonTableTextItems = page.items.filter(
    (it): it is ({ type: 'Text' } & TextItem) => it.type === 'Text' && it.table_cell === undefined
  );

  if (nonTableTextItems.length === 0) {
    // If no non-table text items exist on this page, check table bounding boxes
    const tableRects = page.items.filter(
      (it): it is ({ type: 'Rect' } & RectItem) => it.type === 'Rect' && it.table_cell !== undefined
    );
    if (tableRects.length > 0) {
      const minTableY = Math.min(...tableRects.map((r) => r.y));
      const maxTableY = Math.max(...tableRects.map((r) => r.y + r.height));
      const tblBlockIdx = tableRects[0].block_idx ?? 0;

      if (clickY < minTableY) {
        // Clicked above the table
        return {
          caret: { page_index: pageIdx, x: 96, y: Math.max(96, minTableY - 24), height: 18, visible: true },
          pos: { block_idx: Math.max(0, tblBlockIdx - 1), run_idx: 0, char_offset: 0, table_cell: undefined },
        };
      } else {
        // Clicked below or to the sides of the table
        return {
          caret: { page_index: pageIdx, x: 96, y: maxTableY + 12, height: 18, visible: true },
          pos: { block_idx: tblBlockIdx + 1, run_idx: 0, char_offset: 0, table_cell: undefined },
        };
      }
    }

    return {
      caret: { page_index: pageIdx, x: 96, y: 96, height: 18, visible: true },
      pos: { block_idx: 0, run_idx: 0, char_offset: 0, table_cell: undefined },
    };
  }

  let closestItem: ({ type: 'Text' } & TextItem) | null = null;
  let minVerticalDist = Infinity;

  for (const item of nonTableTextItems) {
    const itemTop = item.y - item.height_px * 0.85;
    const itemBottom = item.y + item.height_px * 0.25;

    let dist = 0;
    if (clickY < itemTop) {
      dist = itemTop - clickY;
    } else if (clickY > itemBottom) {
      dist = clickY - itemBottom;
    }

    if (dist < minVerticalDist) {
      minVerticalDist = dist;
      closestItem = item;
    }
  }

  if (!closestItem) {
    closestItem = nonTableTextItems[0];
  }

  const lineItems = nonTableTextItems.filter(
    (it) => Math.abs(it.y - closestItem!.y) < closestItem!.height_px * 0.4
  );

  lineItems.sort((a, b) => a.x - b.x);

  let targetItem = closestItem;
  if (lineItems.length > 0) {
    if (clickX <= lineItems[0].x) {
      targetItem = lineItems[0];
    } else if (clickX >= lineItems[lineItems.length - 1].x + lineItems[lineItems.length - 1].width_px) {
      targetItem = lineItems[lineItems.length - 1];
    } else {
      for (const it of lineItems) {
        if (clickX >= it.x && clickX <= it.x + it.width_px) {
          targetItem = it;
          break;
        }
      }
    }
  }

  if (!targetItem.text) {
    return {
      caret: {
        page_index: pageIdx,
        x: targetItem.x,
        y: targetItem.y - targetItem.font_size_px * 0.85,
        height: targetItem.height_px || 18,
        visible: true,
      },
      pos: {
        block_idx: targetItem.block_idx,
        run_idx: targetItem.run_idx,
        char_offset: 0,
        table_cell: undefined,
      },
    };
  }

  let charOffset = 0;
  let bestCaretX = targetItem.x;
  let minHorizDist = Math.abs(clickX - targetItem.x);

  for (let i = 1; i <= targetItem.text.length; i++) {
    const sub = targetItem.text.substring(0, i);
    const subWidth = measureText(
      sub,
      targetItem.font_family,
      pxToPt(targetItem.font_size_px),
      targetItem.bold,
      targetItem.italic
    );
    const charX = targetItem.x + subWidth;
    const dist = Math.abs(clickX - charX);

    if (dist < minHorizDist) {
      minHorizDist = dist;
      charOffset = i;
      bestCaretX = charX;
    }
  }

  return {
    caret: {
      page_index: pageIdx,
      x: bestCaretX,
      y: targetItem.y - targetItem.font_size_px * 0.85,
      height: targetItem.font_size_px * 1.25,
      visible: true,
    },
    pos: {
      block_idx: targetItem.block_idx,
      run_idx: targetItem.run_idx,
      char_offset: targetItem.char_start + charOffset,
      table_cell: undefined,
    },
  };
}

export function getCaretRectFromPos(
  pages: PageDisplayList[],
  pos: DocPosition,
  doc: DocxDocument
): CaretRect {
  for (const page of pages) {
    if (pos.table_cell) {
      const { row_idx, col_idx } = pos.table_cell;
      const matchingItems = page.items.filter(
        (it): it is ({ type: 'Text' } & TextItem) =>
          it.type === 'Text' &&
          it.block_idx === pos.block_idx &&
          it.table_cell?.row_idx === row_idx &&
          it.table_cell?.col_idx === col_idx
      );

      if (matchingItems.length > 0) {
        for (const it of matchingItems) {
          if (
            it.run_idx === pos.run_idx &&
            pos.char_offset >= it.char_start &&
            pos.char_offset <= it.char_start + it.text.length
          ) {
            const subLen = pos.char_offset - it.char_start;
            let subWidth = 0;
            if (subLen > 0) {
              subWidth = measureText(
                it.text.substring(0, subLen),
                it.font_family,
                pxToPt(it.font_size_px),
                it.bold,
                it.italic
              );
            }

            return {
              page_index: page.page_index,
              x: it.x + subWidth,
              y: it.y - it.font_size_px * 0.85,
              height: it.font_size_px * 1.25,
              visible: true,
            };
          }
        }

        const last = matchingItems[matchingItems.length - 1];
        return {
          page_index: page.page_index,
          x: last.x + last.width_px,
          y: last.y - last.font_size_px * 0.85,
          height: last.font_size_px * 1.25,
          visible: true,
        };
      }

      const cellRect = page.items.find(
        (it): it is ({ type: 'Rect' } & RectItem) =>
          it.type === 'Rect' &&
          it.block_idx === pos.block_idx &&
          it.table_cell?.row_idx === row_idx &&
          it.table_cell?.col_idx === col_idx
      );
      if (cellRect) {
        return {
          page_index: page.page_index,
          x: cellRect.x + 6,
          y: cellRect.y + 4,
          height: 18,
          visible: true,
        };
      }
    } else {
      const matchingItems = page.items.filter(
        (it): it is ({ type: 'Text' } & TextItem) =>
          it.type === 'Text' && it.block_idx === pos.block_idx && !it.table_cell
      );

      if (matchingItems.length > 0) {
        for (const it of matchingItems) {
          if (
            it.run_idx === pos.run_idx &&
            pos.char_offset >= it.char_start &&
            pos.char_offset <= it.char_start + it.text.length
          ) {
            const subLen = pos.char_offset - it.char_start;
            let subWidth = 0;
            if (subLen > 0) {
              subWidth = measureText(
                it.text.substring(0, subLen),
                it.font_family,
                pxToPt(it.font_size_px),
                it.bold,
                it.italic
              );
            }

            return {
              page_index: page.page_index,
              x: it.x + subWidth,
              y: it.y - it.font_size_px * 0.85,
              height: it.font_size_px * 1.25,
              visible: true,
            };
          }
        }

        const last = matchingItems[matchingItems.length - 1];
        return {
          page_index: page.page_index,
          x: last.x + last.width_px,
          y: last.y - last.font_size_px * 0.85,
          height: last.font_size_px * 1.25,
          visible: true,
        };
      }
    }
  }

  const marginL = Math.max(36, twipsToPx(doc.section.margins.left_twips));
  const marginT = Math.max(36, twipsToPx(doc.section.margins.top_twips));
  return {
    page_index: 0,
    x: marginL,
    y: marginT,
    height: 18,
    visible: true,
  };
}

// -------------------------------------------------------------
// HTML to DocxDocument & DocxDocument to HTML Converters
// -------------------------------------------------------------

export function htmlToDocx(html: string, title: string = 'Document 1'): DocxDocument {
  const doc = createCleanDocument();
  doc.title = title;

  if (typeof DOMParser === 'undefined') {
    return doc;
  }

  const parser = new DOMParser();
  const parsed = parser.parseFromString(html, 'text/html');
  const bodyNodes = Array.from(parsed.body.childNodes);

  if (bodyNodes.length === 0) {
    return doc;
  }

  doc.body = [];

  for (const node of bodyNodes) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();

      if (tag === 'table') {
        const rows: TableRow[] = [];
        const trs = Array.from(el.querySelectorAll('tr'));
        for (const tr of trs) {
          const cells: TableCell[] = [];
          const tds = Array.from(tr.querySelectorAll('th, td'));
          for (const td of tds) {
            cells.push({
              id: `cell-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              paragraphs: [createDefaultParagraph(td.textContent || '')],
              width_twips: 2880,
              shading: (td as HTMLElement).style.backgroundColor || null,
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

      if (tag === 'img') {
        const imgEl = el as HTMLImageElement;
        doc.body.push({
          type: 'image',
          data: {
            id: `img-${Date.now()}`,
            src: imgEl.src,
            width_px: imgEl.width || 350,
            height_px: imgEl.height || 220,
            alt: imgEl.alt || '',
          },
        });
        continue;
      }

      const p = createDefaultParagraph('');
      if (tag === 'h1') p.heading_level = 1;
      else if (tag === 'h2') p.heading_level = 2;
      else if (tag === 'h3') p.heading_level = 3;

      if (el.style.textAlign === 'center') p.alignment = 'center';
      else if (el.style.textAlign === 'right') p.alignment = 'right';
      else if (el.style.textAlign === 'justify') p.alignment = 'justify';

      const runs: Run[] = [];
      const walkChildren = (parent: Node) => {
        parent.childNodes.forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const txt = child.textContent || '';
            if (txt) {
              const run = createDefaultRun(txt);
              if (p.heading_level === 1) {
                run.font_size_pt = 24;
                run.bold = true;
                run.color = '#1F4E79';
              } else if (p.heading_level === 2) {
                run.font_size_pt = 18;
                run.bold = true;
                run.color = '#2E75B5';
              } else if (p.heading_level === 3) {
                run.font_size_pt = 14;
                run.bold = true;
                run.color = '#1F4E79';
              }
              runs.push(run);
            }
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            const cEl = child as HTMLElement;
            const cTag = cEl.tagName.toLowerCase();
            const childText = cEl.textContent || '';
            if (childText) {
              const run = createDefaultRun(childText);
              if (cTag === 'strong' || cTag === 'b') run.bold = true;
              if (cTag === 'em' || cTag === 'i') run.italic = true;
              if (cTag === 'u') run.underline = true;
              if (cTag === 's' || cTag === 'strike') run.strikethrough = true;
              if (cTag === 'sub') run.subscript = true;
              if (cTag === 'sup') run.superscript = true;
              if (cEl.style.color) run.color = cEl.style.color;
              if (cEl.style.backgroundColor) run.highlight = cEl.style.backgroundColor;
              runs.push(run);
            }
          }
        });
      };

      walkChildren(el);

      if (runs.length > 0) {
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
      parts.push('<div class="page-break" style="page-break-before: always;"></div>');
      continue;
    }

    if (block.type === 'image') {
      parts.push(
        `<img src="${block.data.src}" width="${block.data.width_px}" height="${block.data.height_px}" alt="${block.data.alt}" />`
      );
      continue;
    }

    if (block.type === 'table') {
      const rowsHtml = block.data.rows
        .map((r) => {
          const cellsHtml = r.cells
            .map((c) => {
              const cText = c.paragraphs
                .flatMap((p) => p.runs.map((rn) => rn.text))
                .join(' ');
              const bg = c.shading ? ` style="background-color: ${c.shading};"` : '';
              return `<td${bg}>${cText}</td>`;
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
      const tag = p.heading_level ? `h${p.heading_level}` : 'p';
      const alignStyle = p.alignment !== 'left' ? ` text-align: ${p.alignment};` : '';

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
            return `<span style="${styles.join(' ')}">${t}</span>`;
          }
          return t;
        })
        .join('');

      parts.push(`<${tag}${alignStyle ? ` style="${alignStyle.trim()}"` : ''}>${runsHtml || '<br/>'}</${tag}>`);
    }
  }

  return parts.join('\n');
}

// -------------------------------------------------------------
// Complete NativeDocxEngine Class
// -------------------------------------------------------------

export interface HistoryEntry {
  id: string;
  label: string;
  timestamp: number;
}

export interface HistorySnapshot {
  id: string;
  label: string;
  timestamp: number;
  doc: DocxDocument;
  caret: DocPosition;
}

export class NativeDocxEngine {
  public document: DocxDocument;
  public caret: DocPosition;
  public selection: SelectionRange | null = null;
  public pages: PageDisplayList[] = [];

  private undoStack: HistorySnapshot[] = [];
  private redoStack: HistorySnapshot[] = [];
  private lastTypingTime: number = 0;

  constructor() {
    this.document = createCleanDocument();
    this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    this.refreshLayout();
  }

  public pushUndoSnapshot(label: string = 'Edit', isTyping: boolean = false) {
    const now = Date.now();
    if (isTyping && this.undoStack.length > 0) {
      const last = this.undoStack[this.undoStack.length - 1];
      if (last.label === 'Typing' && now - this.lastTypingTime < 1200) {
        this.lastTypingTime = now;
        return;
      }
    }
    if (isTyping) {
      this.lastTypingTime = now;
    }

    this.undoStack.push({
      id: Math.random().toString(36).substring(2, 9),
      label,
      timestamp: now,
      doc: JSON.parse(JSON.stringify(this.document)),
      caret: JSON.parse(JSON.stringify(this.caret)),
    });
    if (this.undoStack.length > 100) this.undoStack.shift();
    this.redoStack = [];
  }

  public undo(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.undoStack.length > 0) {
      const snap = this.undoStack.pop()!;
      this.redoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret)),
      });
      this.document = snap.doc;
      this.caret = snap.caret;
      this.selection = null;
      this.refreshLayout();
    }
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public redo(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.redoStack.length > 0) {
      const snap = this.redoStack.pop()!;
      this.undoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret)),
      });
      this.document = snap.doc;
      this.caret = snap.caret;
      this.selection = null;
      this.refreshLayout();
    }
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public undoMultiple(count: number): { caret: CaretRect; pages: PageDisplayList[] } {
    if (count <= 0 || this.undoStack.length === 0) {
      return { caret: this.getCaretRect(), pages: this.pages };
    }
    const steps = Math.min(count, this.undoStack.length);
    for (let i = 0; i < steps; i++) {
      if (this.undoStack.length === 0) break;
      const snap = this.undoStack.pop()!;
      this.redoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret)),
      });
      this.document = snap.doc;
      this.caret = snap.caret;
    }
    this.selection = null;
    this.refreshLayout();
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public redoMultiple(count: number): { caret: CaretRect; pages: PageDisplayList[] } {
    if (count <= 0 || this.redoStack.length === 0) {
      return { caret: this.getCaretRect(), pages: this.pages };
    }
    const steps = Math.min(count, this.redoStack.length);
    for (let i = 0; i < steps; i++) {
      if (this.redoStack.length === 0) break;
      const snap = this.redoStack.pop()!;
      this.undoStack.push({
        id: Math.random().toString(36).substring(2, 9),
        label: snap.label,
        timestamp: Date.now(),
        doc: JSON.parse(JSON.stringify(this.document)),
        caret: JSON.parse(JSON.stringify(this.caret)),
      });
      this.document = snap.doc;
      this.caret = snap.caret;
    }
    this.selection = null;
    this.refreshLayout();
    return { caret: this.getCaretRect(), pages: this.pages };
  }

  public getUndoHistory(): HistoryEntry[] {
    return [...this.undoStack].reverse().map((s) => ({
      id: s.id,
      label: s.label,
      timestamp: s.timestamp,
    }));
  }

  public getRedoHistory(): HistoryEntry[] {
    return [...this.redoStack].reverse().map((s) => ({
      id: s.id,
      label: s.label,
      timestamp: s.timestamp,
    }));
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  public setSelection(start: DocPosition, end: DocPosition | null) {
    if (
      !end ||
      (start.block_idx === end.block_idx &&
        start.run_idx === end.run_idx &&
        start.char_offset === end.char_offset &&
        (!start.table_cell ||
          (start.table_cell.row_idx === end.table_cell?.row_idx &&
            start.table_cell.col_idx === end.table_cell?.col_idx)))
    ) {
      this.selection = null;
      return;
    }

    const comparePos = (a: DocPosition, b: DocPosition) => {
      if (a.block_idx !== b.block_idx) return a.block_idx - b.block_idx;
      if (a.table_cell && b.table_cell) {
        if (a.table_cell.row_idx !== b.table_cell.row_idx) {
          return a.table_cell.row_idx - b.table_cell.row_idx;
        }
        if (a.table_cell.col_idx !== b.table_cell.col_idx) {
          return a.table_cell.col_idx - b.table_cell.col_idx;
        }
      }
      if (a.run_idx !== b.run_idx) return a.run_idx - b.run_idx;
      return a.char_offset - b.char_offset;
    };

    if (comparePos(start, end) > 0) {
      this.selection = { start: end, end: start };
    } else {
      this.selection = { start, end };
    }
  }

  public clearSelection() {
    this.selection = null;
  }

  public selectAll() {
    const lastBlock = Math.max(0, this.document.body.length - 1);
    const lastBlockEl = this.document.body[lastBlock];
    let lastRun = 0;
    let lastChar = 0;

    if (lastBlockEl && lastBlockEl.type === 'paragraph') {
      lastRun = Math.max(0, lastBlockEl.data.runs.length - 1);
      lastChar = lastBlockEl.data.runs[lastRun]?.text.length || 0;
    }

    this.selection = {
      start: { block_idx: 0, run_idx: 0, char_offset: 0 },
      end: { block_idx: lastBlock, run_idx: lastRun, char_offset: lastChar },
    };
    this.caret = { ...this.selection.end };
  }

  public getSelectedText(): string {
    if (!this.selection) return '';
    const { start, end } = this.selection;
    let result = '';

    for (let bIdx = start.block_idx; bIdx <= end.block_idx; bIdx++) {
      const block = this.document.body[bIdx];
      if (!block) continue;

      if (block.type === 'table') {
        const tbl = block.data;
        const rStart = (bIdx === start.block_idx && start.table_cell) ? start.table_cell.row_idx : 0;
        const rEnd = (bIdx === end.block_idx && end.table_cell) ? end.table_cell.row_idx : tbl.rows.length - 1;

        for (let r = rStart; r <= rEnd; r++) {
          const row = tbl.rows[r];
          if (!row) continue;
          const cStart = (bIdx === start.block_idx && r === rStart && start.table_cell) ? start.table_cell.col_idx : 0;
          const cEnd = (bIdx === end.block_idx && r === rEnd && end.table_cell) ? end.table_cell.col_idx : row.cells.length - 1;

          for (let c = cStart; c <= cEnd; c++) {
            const cell = row.cells[c];
            if (!cell || !cell.paragraphs[0]) continue;
            const p = cell.paragraphs[0];
            const isStartCell = (bIdx === start.block_idx && r === rStart && c === cStart);
            const isEndCell = (bIdx === end.block_idx && r === rEnd && c === cEnd);
            const runStart = isStartCell ? start.run_idx : 0;
            const runEnd = isEndCell ? end.run_idx : p.runs.length - 1;

            for (let rn = runStart; rn <= runEnd; rn++) {
              const run = p.runs[rn];
              if (!run) continue;
              const chStart = (isStartCell && rn === runStart) ? start.char_offset : 0;
              const chEnd = (isEndCell && rn === runEnd) ? end.char_offset : run.text.length;
              result += run.text.substring(chStart, chEnd);
            }
            result += '\t';
          }
          result += '\n';
        }
        continue;
      }

      if (block.type === 'paragraph') {
        const rStart = bIdx === start.block_idx ? start.run_idx : 0;
        const rEnd = bIdx === end.block_idx ? end.run_idx : block.data.runs.length - 1;

        for (let rIdx = rStart; rIdx <= rEnd; rIdx++) {
          const run = block.data.runs[rIdx];
          if (!run) continue;

          const cStart = (bIdx === start.block_idx && rIdx === start.run_idx) ? start.char_offset : 0;
          const cEnd = (bIdx === end.block_idx && rIdx === end.run_idx) ? end.char_offset : run.text.length;

          result += run.text.substring(cStart, cEnd);
        }

        if (bIdx < end.block_idx) {
          result += '\n';
        }
      }
    }

    return result;
  }

  public deleteSelection(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (!this.selection) return { caret: this.getCaretRect(), pages: this.pages };
    this.pushUndoSnapshot('Delete');

    const { start, end } = this.selection;

    if (start.block_idx === end.block_idx) {
      const block = this.document.body[start.block_idx];
      if (block && block.type === 'table') {
        const rIdx = start.table_cell?.row_idx ?? 0;
        const cIdx = start.table_cell?.col_idx ?? 0;
        const cell = block.data.rows[rIdx]?.cells[cIdx];
        if (cell && cell.paragraphs[0]) {
          const p = cell.paragraphs[0];
          if (start.run_idx === end.run_idx) {
            const run = p.runs[start.run_idx];
            if (run) {
              run.text = run.text.substring(0, start.char_offset) + run.text.substring(end.char_offset);
            }
          } else {
            const firstRun = p.runs[start.run_idx];
            if (firstRun) firstRun.text = firstRun.text.substring(0, start.char_offset);
            const lastRun = p.runs[end.run_idx];
            if (lastRun) lastRun.text = lastRun.text.substring(end.char_offset);
            if (end.run_idx > start.run_idx + 1) {
              p.runs.splice(start.run_idx + 1, end.run_idx - start.run_idx - 1);
            }
          }
        }
      } else if (block && block.type === 'paragraph') {
        if (start.run_idx === end.run_idx) {
          const run = block.data.runs[start.run_idx];
          if (run) {
            run.text = run.text.substring(0, start.char_offset) + run.text.substring(end.char_offset);
          }
        } else {
          const firstRun = block.data.runs[start.run_idx];
          if (firstRun) {
            firstRun.text = firstRun.text.substring(0, start.char_offset);
          }
          const lastRun = block.data.runs[end.run_idx];
          if (lastRun) {
            lastRun.text = lastRun.text.substring(end.char_offset);
          }
          if (end.run_idx > start.run_idx + 1) {
            block.data.runs.splice(start.run_idx + 1, end.run_idx - start.run_idx - 1);
          }
        }
      }
    } else {
      const startBlock = this.document.body[start.block_idx];
      const endBlock = this.document.body[end.block_idx];

      if (startBlock && startBlock.type === 'paragraph' && endBlock && endBlock.type === 'paragraph') {
        const startRun = startBlock.data.runs[start.run_idx];
        if (startRun) startRun.text = startRun.text.substring(0, start.char_offset);
        startBlock.data.runs.splice(start.run_idx + 1);

        const endRun = endBlock.data.runs[end.run_idx];
        if (endRun) endRun.text = endRun.text.substring(end.char_offset);
        const remainingEndRuns = endBlock.data.runs.slice(end.run_idx);

        startBlock.data.runs.push(...remainingEndRuns);
        this.document.body.splice(start.block_idx + 1, end.block_idx - start.block_idx);
      }
    }

    this.caret = { ...start };
    this.selection = null;
    this.refreshLayout();

    return {
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  public getSelectionRects(): SelectionRect[] {
    if (!this.selection) return [];
    const { start, end } = this.selection;
    const rects: SelectionRect[] = [];

    for (const page of this.pages) {
      for (const item of page.items) {
        if (item.type !== 'Text' || !item.text) continue;

        if (item.block_idx < start.block_idx || item.block_idx > end.block_idx) continue;

        if (item.table_cell && (start.table_cell || end.table_cell)) {
          const itemR = item.table_cell.row_idx;
          const itemC = item.table_cell.col_idx;
          if (item.block_idx === start.block_idx && start.table_cell) {
            if (itemR < start.table_cell.row_idx) continue;
            if (itemR === start.table_cell.row_idx && itemC < start.table_cell.col_idx) continue;
          }
          if (item.block_idx === end.block_idx && end.table_cell) {
            if (itemR > end.table_cell.row_idx) continue;
            if (itemR === end.table_cell.row_idx && itemC > end.table_cell.col_idx) continue;
          }
        } else {
          if (item.block_idx === start.block_idx && item.run_idx < start.run_idx) continue;
          if (item.block_idx === end.block_idx && item.run_idx > end.run_idx) continue;
        }

        const isStartItem =
          item.block_idx === start.block_idx &&
          (!item.table_cell ||
            !start.table_cell ||
            (item.table_cell.row_idx === start.table_cell.row_idx &&
              item.table_cell.col_idx === start.table_cell.col_idx)) &&
          item.run_idx === start.run_idx;

        const isEndItem =
          item.block_idx === end.block_idx &&
          (!item.table_cell ||
            !end.table_cell ||
            (item.table_cell.row_idx === end.table_cell.row_idx &&
              item.table_cell.col_idx === end.table_cell.col_idx)) &&
          item.run_idx === end.run_idx;

        const itemCharEnd = item.char_start + item.text.length;

        let selStartChar = 0;
        if (isStartItem) {
          if (start.char_offset >= itemCharEnd) continue;
          selStartChar = Math.max(0, start.char_offset - item.char_start);
        }

        let selEndChar = item.text.length;
        if (isEndItem) {
          if (end.char_offset <= item.char_start) continue;
          selEndChar = Math.min(item.text.length, end.char_offset - item.char_start);
        }

        if (selEndChar <= selStartChar) continue;

        const prefixText = item.text.substring(0, selStartChar);
        const prefixWidth = prefixText
          ? measureText(
              prefixText,
              item.font_family,
              pxToPt(item.font_size_px),
              item.bold,
              item.italic
            )
          : 0;
        const selectedText = item.text.substring(selStartChar, selEndChar);
        const selectedWidth = measureText(
          selectedText,
          item.font_family,
          pxToPt(item.font_size_px),
          item.bold,
          item.italic
        );

        rects.push({
          page_index: page.page_index,
          x: item.x + prefixWidth,
          y: item.y - item.font_size_px * 0.85,
          width: selectedWidth,
          height: item.font_size_px * 1.25,
        });
      }
    }

    return rects;
  }

  public ensureTrailingParagraph(): boolean {
    if (this.document.body.length === 0) {
      this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
      return true;
    }
    const lastBlock = this.document.body[this.document.body.length - 1];
    if (lastBlock.type === 'table') {
      this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
      return true;
    }
    return false;
  }

  public refreshLayout() {
    this.ensureTrailingParagraph();
    this.pages = layoutDocxDocument(this.document);
  }

  public getCaretRect(): CaretRect {
    return getCaretRectFromPos(this.pages, this.caret, this.document);
  }

  public getActiveFormatting(): ActiveFormattingDto {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      const p = cell?.paragraphs[0];
      const run = p?.runs[this.caret.run_idx] || p?.runs[0];
      return {
        font_name: run?.font_family || 'Calibri',
        font_size: String(run?.font_size_pt || 11),
        bold: Boolean(run?.bold),
        italic: Boolean(run?.italic),
        underline: Boolean(run?.underline),
        strikethrough: Boolean(run?.strikethrough),
        subscript: Boolean(run?.subscript),
        superscript: Boolean(run?.superscript),
        color: run?.color || '#000000',
        highlight: run?.highlight || 'transparent',
        align: p?.alignment || 'left',
        is_bullet_list: false,
        is_ordered_list: false,
        line_spacing: String(p?.line_spacing_multiplier || 1.15),
        heading: p?.style_name || 'Normal',
        text_effect: run?.text_effect || null,
        style: p?.style_name || 'Normal',
      };
    }

    if (block && block.type === 'paragraph') {
      const run = block.data.runs[this.caret.run_idx] || block.data.runs[0];
      return {
        font_name: run?.font_family || 'Calibri',
        font_size: String(run?.font_size_pt || 11),
        bold: Boolean(run?.bold),
        italic: Boolean(run?.italic),
        underline: Boolean(run?.underline),
        strikethrough: Boolean(run?.strikethrough),
        subscript: Boolean(run?.subscript),
        superscript: Boolean(run?.superscript),
        color: run?.color || '#000000',
        highlight: run?.highlight || 'transparent',
        align: block.data.alignment || 'left',
        is_bullet_list: block.data.list_type === 'bullet',
        is_ordered_list: block.data.list_type === 'number',
        line_spacing: String(block.data.line_spacing_multiplier || 1.15),
        heading: block.data.style_name || (block.data.heading_level ? `Heading ${block.data.heading_level}` : 'Normal'),
        text_effect: run?.text_effect || null,
        style: block.data.style_name || 'Normal',
      };
    }

    return {
      font_name: 'Calibri',
      font_size: '11',
      bold: false,
      italic: false,
      underline: false,
      strikethrough: false,
      subscript: false,
      superscript: false,
      color: '#000000',
      highlight: 'transparent',
      align: 'left',
      is_bullet_list: false,
      is_ordered_list: false,
      line_spacing: '1.15',
      heading: 'Normal',
      text_effect: null,
      style: 'Normal',
    };
  }

  public insertText(text: string): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.selection) {
      this.deleteSelection();
    }
    this.pushUndoSnapshot('Typing', true);

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const row = block.data.rows[rIdx] || block.data.rows[0];
      if (row) {
        const cell = row.cells[cIdx] || row.cells[0];
        if (cell) {
          if (!cell.paragraphs || cell.paragraphs.length === 0) {
            cell.paragraphs = [createDefaultParagraph('')];
          }
          const p = cell.paragraphs[0];
          if (!p.runs || p.runs.length === 0) {
            p.runs = [createDefaultRun('')];
          }
          let run = p.runs[this.caret.run_idx];
          if (!run) {
            run = p.runs[0];
            this.caret.run_idx = 0;
          }
          const offset = Math.min(this.caret.char_offset, run.text.length);
          run.text = run.text.substring(0, offset) + text + run.text.substring(offset);
          this.caret.char_offset = offset + text.length;
          this.refreshLayout();
        }
      }
    } else if (block && block.type === 'paragraph') {
      if (block.data.runs.length === 0) {
        block.data.runs.push(createDefaultRun(''));
      }

      let run = block.data.runs[this.caret.run_idx];
      if (!run) {
        run = createDefaultRun('');
        block.data.runs.push(run);
        this.caret.run_idx = block.data.runs.length - 1;
      }

      const offset = Math.min(this.caret.char_offset, run.text.length);
      run.text = run.text.substring(0, offset) + text + run.text.substring(offset);
      this.caret.char_offset = offset + text.length;

      this.refreshLayout();
    }

    return {
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  public deleteBackspace(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.selection) {
      return this.deleteSelection();
    }
    this.pushUndoSnapshot('Backspace');

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const run = p.runs[this.caret.run_idx] || p.runs[0];
        if (run && this.caret.char_offset > 0) {
          const offset = Math.min(this.caret.char_offset, run.text.length);
          run.text = run.text.substring(0, offset - 1) + run.text.substring(offset);
          this.caret.char_offset = offset - 1;
        } else if (this.caret.run_idx > 0) {
          if (run && run.text.length === 0) {
            p.runs.splice(this.caret.run_idx, 1);
          }
          this.caret.run_idx -= 1;
          const prevRun = p.runs[this.caret.run_idx];
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        }
        this.refreshLayout();
      }
    } else if (block && block.type === 'paragraph') {
      const run = block.data.runs[this.caret.run_idx];
      if (run && this.caret.char_offset > 0) {
        const offset = Math.min(this.caret.char_offset, run.text.length);
        run.text = run.text.substring(0, offset - 1) + run.text.substring(offset);
        this.caret.char_offset = offset - 1;
      } else if (this.caret.run_idx > 0) {
        if (run && run.text.length === 0) {
          block.data.runs.splice(this.caret.run_idx, 1);
        }
        this.caret.run_idx -= 1;
        const prevRun = block.data.runs[this.caret.run_idx];
        if (prevRun && prevRun.text.length > 0) {
          prevRun.text = prevRun.text.slice(0, -1);
          this.caret.char_offset = prevRun.text.length;
        } else {
          this.caret.char_offset = 0;
        }
      } else if (this.caret.block_idx > 0) {
        const prevBlock = this.document.body[this.caret.block_idx - 1];
        if (prevBlock && prevBlock.type === 'page_break') {
          this.document.body.splice(this.caret.block_idx - 1, 1);
          this.caret.block_idx -= 1;
        } else if (prevBlock && prevBlock.type === 'paragraph') {
          const prevLastRunIdx = Math.max(0, prevBlock.data.runs.length - 1);
          const prevLastRun = prevBlock.data.runs[prevLastRunIdx];
          const prevOffset = prevLastRun ? prevLastRun.text.length : 0;

          prevBlock.data.runs.push(...block.data.runs);
          this.document.body.splice(this.caret.block_idx, 1);

          this.caret.block_idx -= 1;
          this.caret.run_idx = prevLastRunIdx;
          this.caret.char_offset = prevOffset;
        }
      }

      this.refreshLayout();
    }

    return {
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  public deleteForward(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.selection) {
      return this.deleteSelection();
    }
    this.pushUndoSnapshot();

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const run = p.runs[this.caret.run_idx] || p.runs[0];
        if (run && this.caret.char_offset < run.text.length) {
          const offset = this.caret.char_offset;
          run.text = run.text.substring(0, offset) + run.text.substring(offset + 1);
        } else if (this.caret.run_idx + 1 < p.runs.length) {
          const nextRun = p.runs[this.caret.run_idx + 1];
          if (nextRun.text.length > 0) {
            nextRun.text = nextRun.text.substring(1);
          }
        }
        this.refreshLayout();
      }
    } else if (block && block.type === 'paragraph') {
      const run = block.data.runs[this.caret.run_idx];
      if (run && this.caret.char_offset < run.text.length) {
        const offset = this.caret.char_offset;
        run.text = run.text.substring(0, offset) + run.text.substring(offset + 1);
      } else if (this.caret.run_idx + 1 < block.data.runs.length) {
        const nextRun = block.data.runs[this.caret.run_idx + 1];
        if (nextRun.text.length > 0) {
          nextRun.text = nextRun.text.substring(1);
        }
      } else if (this.caret.block_idx + 1 < this.document.body.length) {
        const nextBlock = this.document.body[this.caret.block_idx + 1];
        if (nextBlock && nextBlock.type === 'page_break') {
          this.document.body.splice(this.caret.block_idx + 1, 1);
        } else if (nextBlock && nextBlock.type === 'paragraph') {
          block.data.runs.push(...nextBlock.data.runs);
          this.document.body.splice(this.caret.block_idx + 1, 1);
        }
      }

      this.refreshLayout();
    }

    return {
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  public splitParagraph(): { caret: CaretRect; pages: PageDisplayList[] } {
    if (this.selection) {
      this.deleteSelection();
    }
    this.pushUndoSnapshot('New Paragraph');

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const run = p.runs[this.caret.run_idx] || p.runs[0];
        if (run) {
          const offset = Math.min(this.caret.char_offset, run.text.length);
          run.text = run.text.substring(0, offset) + ' ' + run.text.substring(offset);
          this.caret.char_offset = offset + 1;
        }
        this.refreshLayout();
      }
      return {
        caret: this.getCaretRect(),
        pages: this.pages,
      };
    }

    if (block && block.type === 'paragraph') {
      // If pressing enter on an empty bullet/number list item, exit the list
      if (block.data.list_type && block.data.runs.every((r) => !r.text || r.text.trim() === '')) {
        block.data.list_type = null;
        block.data.indent_left_twips = 0;
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      }
      const currentRun = block.data.runs[this.caret.run_idx] || createDefaultRun('');
      const offset = Math.min(this.caret.char_offset, currentRun.text.length);

      const leftText = currentRun.text.substring(0, offset);
      const rightText = currentRun.text.substring(offset);

      currentRun.text = leftText;

      const newRun: Run = {
        ...currentRun,
        id: `run-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        text: rightText,
      };

      const remainingRuns = block.data.runs.splice(this.caret.run_idx + 1);

      const newParagraph: Paragraph = {
        id: `p-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        runs: [newRun, ...remainingRuns],
        alignment: block.data.alignment,
        indent_left_twips: block.data.indent_left_twips,
        indent_right_twips: block.data.indent_right_twips,
        first_line_twips: block.data.first_line_twips,
        spacing_before_twips: 0,
        spacing_after_twips: block.data.spacing_after_twips,
        line_spacing_multiplier: block.data.line_spacing_multiplier,
        list_type: block.data.list_type,
        heading_level: null,
      };

      this.document.body.splice(this.caret.block_idx + 1, 0, {
        type: 'paragraph',
        data: newParagraph,
      });

      this.caret.block_idx += 1;
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;

      this.refreshLayout();
    }

    return {
      caret: this.getCaretRect(),
      pages: this.pages,
    };
  }

  public formatSelection(command: string, value: string = '') {
    if (!this.selection) return;
    const { start, end } = this.selection;
    let newStartPos: DocPosition | null = null;
    let newEndPos: DocPosition | null = null;

    const applyToRun = (run: Run) => {
      switch (command) {
        case 'bold': run.bold = !run.bold; break;
        case 'italic': run.italic = !run.italic; break;
        case 'underline': run.underline = value === 'none' ? false : !run.underline; break;
        case 'strikethrough':
        case 'strikeThrough': run.strikethrough = !run.strikethrough; break;
        case 'subscript':
          run.subscript = !run.subscript;
          if (run.subscript) run.superscript = false;
          break;
        case 'superscript':
          run.superscript = !run.superscript;
          if (run.superscript) run.subscript = false;
          break;
        case 'fontName': if (value) run.font_family = value; break;
        case 'fontSize':
          if (value) {
            const sz = parseFloat(value);
            if (!isNaN(sz) && sz > 0) run.font_size_pt = sz;
          }
          break;
        case 'growFont':
        case 'increaseFontSize': run.font_size_pt = Math.min(144, run.font_size_pt + 2); break;
        case 'shrinkFont':
        case 'decreaseFontSize': run.font_size_pt = Math.max(6, run.font_size_pt - 2); break;
        case 'foreColor': if (value) run.color = value; break;
        case 'hiliteColor': run.highlight = value === 'transparent' ? null : value; break;
        case 'clearFormatting':
          run.font_family = 'Calibri';
          run.font_size_pt = 11;
          run.bold = false;
          run.italic = false;
          run.underline = false;
          run.strikethrough = false;
          run.subscript = false;
          run.superscript = false;
          run.color = '#000000';
          run.highlight = null;
          break;
        case 'textEffect':
          run.text_effect = value === 'none' ? null : (value as any);
          break;
        case 'changeCase':
          if (run.text) {
            if (value === 'uppercase') run.text = run.text.toUpperCase();
            else if (value === 'lowercase') run.text = run.text.toLowerCase();
            else if (value === 'capitalize') run.text = run.text.replace(/\b\w/g, (c) => c.toUpperCase());
            else if (value === 'sentence') run.text = run.text.charAt(0).toUpperCase() + run.text.slice(1).toLowerCase();
            else if (value === 'toggle') run.text = run.text.split('').map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('');
          }
          break;
      }
    };

    if (start.block_idx === end.block_idx) {
      const block = this.document.body[start.block_idx];
      if (block && block.type === 'table') {
        const rIdx = start.table_cell?.row_idx ?? 0;
        const cIdx = start.table_cell?.col_idx ?? 0;
        const cell = block.data.rows[rIdx]?.cells[cIdx];
        if (cell && cell.paragraphs[0]) {
          const p = cell.paragraphs[0];
          for (let rn = start.run_idx; rn <= Math.min(end.run_idx, p.runs.length - 1); rn++) {
            const run = p.runs[rn];
            if (run) applyToRun(run);
          }
        }
        return;
      }
    }

    for (let bIdx = start.block_idx; bIdx <= end.block_idx; bIdx++) {
      const block = this.document.body[bIdx];
      if (!block || block.type !== 'paragraph') continue;
      const p = block.data;

      if (command === 'justifyLeft') p.alignment = 'left';
      else if (command === 'justifyCenter') p.alignment = 'center';
      else if (command === 'justifyRight') p.alignment = 'right';
      else if (command === 'justifyFull') p.alignment = 'justify';
      else if (command === 'insertUnorderedList') p.list_type = p.list_type === 'bullet' ? null : 'bullet';
      else if (command === 'insertOrderedList') p.list_type = p.list_type === 'number' ? null : 'number';
      else if (command === 'indent') p.indent_left_twips += 720;
      else if (command === 'outdent') p.indent_left_twips = Math.max(0, p.indent_left_twips - 720);
      else if (command === 'lineSpacing' && value) {
        const mult = parseFloat(value);
        if (!isNaN(mult)) p.line_spacing_multiplier = mult;
      }
      else if (command === 'heading' || command === 'style') {
        this.applyStyleToParagraph(p, value);
      }
      else if (command === 'clearFormatting') {
        p.alignment = 'left';
        p.indent_left_twips = 0;
        p.indent_right_twips = 0;
        p.heading_level = null;
        p.list_type = null;
      }

      const isStartBlock = bIdx === start.block_idx;
      const isEndBlock = bIdx === end.block_idx;

      const rStart = isStartBlock ? start.run_idx : 0;
      const rEnd = isEndBlock ? end.run_idx : p.runs.length - 1;

      const newRuns: Run[] = [];

      for (let rIdx = 0; rIdx < p.runs.length; rIdx++) {
        const run = p.runs[rIdx];

        if (rIdx < rStart || rIdx > rEnd) {
          newRuns.push(run);
          continue;
        }

        const isRunStart = isStartBlock && rIdx === start.run_idx;
        const isRunEnd = isEndBlock && rIdx === end.run_idx;

        const charFrom = isRunStart ? start.char_offset : 0;
        const charTo = isRunEnd ? end.char_offset : run.text.length;

        if (charFrom <= 0 && charTo >= run.text.length) {
          applyToRun(run);
          if (isRunStart && !newStartPos) {
            newStartPos = { block_idx: bIdx, run_idx: newRuns.length, char_offset: 0 };
          }
          newRuns.push(run);
          if (isRunEnd) {
            newEndPos = { block_idx: bIdx, run_idx: newRuns.length - 1, char_offset: run.text.length };
          }
        } else {
          const prefix = run.text.slice(0, charFrom);
          const middle = run.text.slice(charFrom, charTo);
          const suffix = run.text.slice(charTo);

          if (prefix) {
            newRuns.push({ ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: prefix });
          }

          if (middle) {
            const middleRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: middle };
            applyToRun(middleRun);
            if (isRunStart && !newStartPos) {
              newStartPos = { block_idx: bIdx, run_idx: newRuns.length, char_offset: 0 };
            }
            newRuns.push(middleRun);
            if (isRunEnd) {
              newEndPos = { block_idx: bIdx, run_idx: newRuns.length - 1, char_offset: middle.length };
            }
          }

          if (suffix) {
            newRuns.push({ ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: suffix });
          }
        }
      }

      p.runs = newRuns.length > 0 ? newRuns : [createDefaultRun('')];
    }

    if (newStartPos && newEndPos) {
      this.selection = { start: newStartPos, end: newEndPos };
      this.caret = { ...newEndPos };
    }
  }

  public applyFormat(
    command: string,
    value: string = ''
  ): { formatting: ActiveFormattingDto; pages: PageDisplayList[] } {
    const formatLabel = (() => {
      switch (command.toLowerCase()) {
        case 'bold': return 'Bold';
        case 'italic': return 'Italic';
        case 'underline': return 'Underline';
        case 'strikethrough': return 'Strikethrough';
        case 'subscript': return 'Subscript';
        case 'superscript': return 'Superscript';
        case 'fontname': return `Font: ${value || 'Change'}`;
        case 'fontsize': return `Font Size: ${value || 'Change'}pt`;
        case 'forecolor': return 'Font Color';
        case 'hilitecolor': return 'Highlight Color';
        case 'justifyleft': return 'Align Left';
        case 'justifycenter': return 'Align Center';
        case 'justifyright': return 'Align Right';
        case 'justifyfull': return 'Justify';
        case 'insertunorderedlist': return 'Bullets';
        case 'insertorderedlist': return 'Numbering';
        case 'linespacing': return `Line Spacing: ${value || 'Change'}`;
        default: return `Format: ${command}`;
      }
    })();
    this.pushUndoSnapshot(formatLabel);

    if (this.selection) {
      this.formatSelection(command, value);
      this.refreshLayout();
      return {
        formatting: this.getActiveFormatting(),
        pages: this.pages,
      };
    }

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        let run = p.runs[this.caret.run_idx] || p.runs[0];
        if (!run) {
          run = createDefaultRun('');
          p.runs.push(run);
        }

        const applyToRun = (r: Run) => {
          switch (command) {
            case 'bold': r.bold = !r.bold; break;
            case 'italic': r.italic = !r.italic; break;
            case 'underline': r.underline = value === 'none' ? false : !r.underline; break;
            case 'strikethrough':
            case 'strikeThrough': r.strikethrough = !r.strikethrough; break;
            case 'subscript':
              r.subscript = !r.subscript;
              if (r.subscript) r.superscript = false;
              break;
            case 'superscript':
              r.superscript = !r.superscript;
              if (r.superscript) r.subscript = false;
              break;
            case 'fontName': if (value) r.font_family = value; break;
            case 'fontSize':
              if (value) {
                const sz = parseFloat(value);
                if (!isNaN(sz) && sz > 0) r.font_size_pt = sz;
              }
              break;
            case 'growFont':
            case 'increaseFontSize': r.font_size_pt = Math.min(144, r.font_size_pt + 2); break;
            case 'shrinkFont':
            case 'decreaseFontSize': r.font_size_pt = Math.max(6, r.font_size_pt - 2); break;
            case 'foreColor': if (value) r.color = value; break;
            case 'hiliteColor': r.highlight = value === 'transparent' ? null : value; break;
            case 'clearFormatting':
              r.font_family = 'Calibri';
              r.font_size_pt = 11;
              r.bold = false;
              r.italic = false;
              r.underline = false;
              r.strikethrough = false;
              r.subscript = false;
              r.superscript = false;
              r.color = '#000000';
              r.highlight = null;
              break;
          }
        };

        switch (command) {
          case 'justifyLeft': p.alignment = 'left'; break;
          case 'justifyCenter': p.alignment = 'center'; break;
          case 'justifyRight': p.alignment = 'right'; break;
          case 'justifyFull': p.alignment = 'justify'; break;
          case 'clearFormatting':
            p.alignment = 'left';
            if (run) applyToRun(run);
            break;
          default:
            applyToRun(run);
            break;
        }
        this.refreshLayout();
      }
      return {
        formatting: this.getActiveFormatting(),
        pages: this.pages,
      };
    }

    if (block && block.type === 'paragraph') {
      const p = block.data;
      let run = p.runs[this.caret.run_idx] || p.runs[0];

      const applyToRun = (r: Run) => {
        switch (command) {
          case 'bold': r.bold = !r.bold; break;
          case 'italic': r.italic = !r.italic; break;
          case 'underline': r.underline = value === 'none' ? false : !r.underline; break;
          case 'strikethrough':
          case 'strikeThrough': r.strikethrough = !r.strikethrough; break;
          case 'subscript':
            r.subscript = !r.subscript;
            if (r.subscript) r.superscript = false;
            break;
          case 'superscript':
            r.superscript = !r.superscript;
            if (r.superscript) r.subscript = false;
            break;
          case 'fontName': if (value) r.font_family = value; break;
          case 'fontSize':
            if (value) {
              const sz = parseFloat(value);
              if (!isNaN(sz) && sz > 0) r.font_size_pt = sz;
            }
            break;
          case 'growFont':
          case 'increaseFontSize': r.font_size_pt = Math.min(144, r.font_size_pt + 2); break;
          case 'shrinkFont':
          case 'decreaseFontSize': r.font_size_pt = Math.max(6, r.font_size_pt - 2); break;
          case 'foreColor': if (value) r.color = value; break;
          case 'hiliteColor': r.highlight = value === 'transparent' ? null : value; break;
          case 'clearFormatting':
            r.font_family = 'Calibri';
            r.font_size_pt = 11;
            r.bold = false;
            r.italic = false;
            r.underline = false;
            r.strikethrough = false;
            r.subscript = false;
            r.superscript = false;
            r.color = '#000000';
            r.highlight = null;
            break;
        }
      };

      switch (command) {
        case 'justifyLeft': p.alignment = 'left'; break;
        case 'justifyCenter': p.alignment = 'center'; break;
        case 'justifyRight': p.alignment = 'right'; break;
        case 'justifyFull': p.alignment = 'justify'; break;
        case 'insertUnorderedList': p.list_type = p.list_type === 'bullet' ? null : 'bullet'; break;
        case 'insertOrderedList': p.list_type = p.list_type === 'number' ? null : 'number'; break;
        case 'indent': p.indent_left_twips += 720; break;
        case 'outdent': p.indent_left_twips = Math.max(0, p.indent_left_twips - 720); break;
        case 'lineSpacing':
          if (value) {
            const mult = parseFloat(value);
            if (!isNaN(mult)) p.line_spacing_multiplier = mult;
          }
          break;
        case 'style':
        case 'heading':
          if (value) {
            this.applyStyleToParagraph(p, value);
          }
          break;
        case 'textEffect':
          if (run) {
            run.text_effect = value === 'none' ? null : (value as any);
          }
          break;
        case 'clearFormatting':
          p.alignment = 'left';
          p.indent_left_twips = 0;
          p.indent_right_twips = 0;
          p.heading_level = null;
          p.list_type = null;
          if (run) applyToRun(run);
          break;
        default:
          if (run) {
            if (run.text.length === 0) {
              applyToRun(run);
            } else if (this.caret.char_offset >= run.text.length) {
              const newRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: '' };
              applyToRun(newRun);
              p.runs.splice(this.caret.run_idx + 1, 0, newRun);
              this.caret.run_idx += 1;
              this.caret.char_offset = 0;
            } else if (this.caret.char_offset === 0) {
              const newRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: '' };
              applyToRun(newRun);
              p.runs.splice(this.caret.run_idx, 0, newRun);
              this.caret.char_offset = 0;
            } else {
              const prefix = run.text.slice(0, this.caret.char_offset);
              const suffix = run.text.slice(this.caret.char_offset);
              run.text = prefix;
              const newRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: '' };
              applyToRun(newRun);
              const suffixRun = { ...run, id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: suffix };
              p.runs.splice(this.caret.run_idx + 1, 0, newRun, suffixRun);
              this.caret.run_idx += 1;
              this.caret.char_offset = 0;
            }
          }
          break;
      }

      this.refreshLayout();
    }

    return {
      formatting: this.getActiveFormatting(),
      pages: this.pages,
    };
  }

  public hitTest(pageIdx: number, x: number, y: number): CaretRect {
    this.ensureTrailingParagraph();
    const res = hitTestLayout(this.pages, pageIdx, x, y);

    // If pos points beyond existing blocks:
    if (res.pos.block_idx >= this.document.body.length) {
      this.document.body.push({
        type: 'paragraph',
        data: createDefaultParagraph(''),
      });
      this.refreshLayout();
      res.pos.block_idx = this.document.body.length - 1;
      res.pos.run_idx = 0;
      res.pos.char_offset = 0;
      res.pos.table_cell = undefined;
      this.caret = res.pos;
      return this.getCaretRect();
    }

    // If pos has no table_cell, but landed on a table block (e.g. clicked outside the cells):
    const block = this.document.body[res.pos.block_idx];
    if (!res.pos.table_cell && block && block.type === 'table') {
      if (res.pos.block_idx + 1 < this.document.body.length && this.document.body[res.pos.block_idx + 1].type === 'paragraph') {
        res.pos.block_idx += 1;
      } else if (res.pos.block_idx > 0 && this.document.body[res.pos.block_idx - 1].type === 'paragraph') {
        res.pos.block_idx -= 1;
      } else {
        this.document.body.splice(res.pos.block_idx + 1, 0, {
          type: 'paragraph',
          data: createDefaultParagraph(''),
        });
        this.refreshLayout();
        res.pos.block_idx += 1;
      }
      res.pos.run_idx = 0;
      res.pos.char_offset = 0;
      res.pos.table_cell = undefined;
      this.caret = res.pos;
      return this.getCaretRect();
    }

    this.caret = res.pos;
    return res.caret;
  }

  public insertTable(
    rows: number,
    cols: number,
    preset: string = 'plain_grid',
    themeColor: string = '#185ABD'
  ): PageDisplayList[] {
    this.pushUndoSnapshot();
    const tableRows: TableRow[] = [];
    for (let r = 0; r < rows; r++) {
      const cells: TableCell[] = [];
      for (let c = 0; c < cols; c++) {
        cells.push({
          id: `cell-${Date.now()}-${r}-${c}`,
          paragraphs: [createDefaultParagraph('')],
          width_twips: 2880,
          border_color: '#CBD5E1',
          border_width_pt: 1,
        });
      }
      tableRows.push({
        id: `row-${Date.now()}-${r}`,
        cells,
      });
    }

    const targetIdx = this.caret.block_idx + 1;
    this.document.body.splice(targetIdx, 0, {
      type: 'table',
      data: {
        id: `tbl-${Date.now()}`,
        rows: tableRows,
        alignment: 'left',
        theme_color: themeColor,
        style_preset: preset,
        style_options: {
          headerRow: true,
          bandedRows: true,
          firstColumn: false,
          totalRow: false,
          lastColumn: false,
          bandedColumns: false,
        },
      },
    });

    if (targetIdx + 1 >= this.document.body.length) {
      this.document.body.splice(targetIdx + 1, 0, {
        type: 'paragraph',
        data: createDefaultParagraph(''),
      });
    }

    this.caret = {
      block_idx: targetIdx,
      run_idx: 0,
      char_offset: 0,
      table_cell: { row_idx: 0, col_idx: 0 },
    };
    this.refreshLayout();
    return this.pages;
  }

  public insertImage(src: string, width: number = 350, height: number = 220): PageDisplayList[] {
    this.pushUndoSnapshot();
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: 'image',
      data: {
        id: `img-${Date.now()}`,
        src,
        width_px: width,
        height_px: height,
        alt: 'Embedded Image',
      },
    });

    this.caret.block_idx += 1;
    this.refreshLayout();
    return this.pages;
  }

  public insertPageBreak(): PageDisplayList[] {
    this.pushUndoSnapshot();
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: 'page_break',
    });
    this.document.body.splice(this.caret.block_idx + 2, 0, {
      type: 'paragraph',
      data: createDefaultParagraph(''),
    });

    this.caret.block_idx += 2;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }

  public insertBlankPage(): PageDisplayList[] {
    this.pushUndoSnapshot();
    this.document.body.splice(
      this.caret.block_idx + 1,
      0,
      { type: 'page_break' },
      { type: 'paragraph', data: createDefaultParagraph('') },
      { type: 'page_break' },
      { type: 'paragraph', data: createDefaultParagraph('') }
    );
    this.caret.block_idx += 4;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }

  public setPageSetup(
    pageSize: string,
    orientation: string,
    marginsOrTop: number | { top_twips: number; bottom_twips: number; left_twips: number; right_twips: number },
    bottomTwipsOrColumns?: number,
    leftTwips?: number,
    rightTwips?: number,
    columns: number = 1
  ): PageDisplayList[] {
    this.document.section.page_size = pageSize as any;
    this.document.section.orientation = orientation as any;
    if (typeof marginsOrTop === 'object') {
      this.document.section.margins = {
        top_twips: marginsOrTop.top_twips ?? 1440,
        bottom_twips: marginsOrTop.bottom_twips ?? 1440,
        left_twips: marginsOrTop.left_twips ?? 1440,
        right_twips: marginsOrTop.right_twips ?? 1440,
      };
      this.document.section.columns = typeof bottomTwipsOrColumns === 'number' ? bottomTwipsOrColumns : 1;
    } else {
      this.document.section.margins = {
        top_twips: marginsOrTop ?? 1440,
        bottom_twips: bottomTwipsOrColumns ?? 1440,
        left_twips: leftTwips ?? 1440,
        right_twips: rightTwips ?? 1440,
      };
      this.document.section.columns = columns ?? 1;
    }

    this.refreshLayout();
    return this.pages;
  }

  public setParagraphBorder(borderType: string | any): PageDisplayList[] {
    this.pushUndoSnapshot();
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      if (typeof borderType === 'string') {
        block.data.border = borderType === 'none' ? null : (borderType as any);
        if (borderType === 'none') {
          block.data.border_edges = null;
        } else {
          block.data.border_color = block.data.border_color || '#185ABD';
          block.data.border_width_pt = block.data.border_width_pt || 1;
          block.data.border_style = block.data.border_style || 'solid';
        }
      } else if (borderType && typeof borderType === 'object') {
        block.data.border = borderType.setting === 'none' ? null : (borderType.setting || 'box');
        block.data.border_color = borderType.color || '#185ABD';
        block.data.border_width_pt = borderType.widthPt || 1;
        block.data.border_style = borderType.lineStyle || 'solid';
        block.data.border_edges = borderType.edges || { top: true, bottom: true, left: true, right: true };
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public setParagraphShading(color: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      block.data.background_color = color === 'transparent' || color === '#FFFFFF' ? null : color;
      this.refreshLayout();
    }
    return this.pages;
  }

  public selectCurrentBlock() {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const p = block.data;
      if (p.runs.length === 0) return;
      const lastRun = p.runs[p.runs.length - 1];
      this.setSelection(
        { block_idx: this.caret.block_idx, run_idx: 0, char_offset: 0 },
        { block_idx: this.caret.block_idx, run_idx: p.runs.length - 1, char_offset: lastRun.text.length }
      );
    } else if (block && block.type === 'table') {
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell && cell.paragraphs[0]) {
        const p = cell.paragraphs[0];
        const lastRun = p.runs[p.runs.length - 1];
        this.setSelection(
          { block_idx: this.caret.block_idx, run_idx: 0, char_offset: 0, table_cell: { row_idx: rIdx, col_idx: cIdx } },
          { block_idx: this.caret.block_idx, run_idx: p.runs.length - 1, char_offset: lastRun.text.length, table_cell: { row_idx: rIdx, col_idx: cIdx } }
        );
      }
    }
  }

  public selectWordAtCaret() {
    const block = this.document.body[this.caret.block_idx];
    const p = block && block.type === 'paragraph' ? block.data : (block && block.type === 'table' ? block.data.rows[this.caret.table_cell?.row_idx ?? 0]?.cells[this.caret.table_cell?.col_idx ?? 0]?.paragraphs[0] : null);
    if (!p) return;
    const run = p.runs[this.caret.run_idx];
    if (!run || !run.text) return;

    const offset = Math.min(this.caret.char_offset, run.text.length);
    const text = run.text;

    let start = offset;
    while (start > 0 && /\w/.test(text[start - 1])) {
      start--;
    }
    let end = offset;
    while (end < text.length && /\w/.test(text[end])) {
      end++;
    }

    if (start < end) {
      this.setSelection(
        { block_idx: this.caret.block_idx, run_idx: this.caret.run_idx, char_offset: start, table_cell: this.caret.table_cell },
        { block_idx: this.caret.block_idx, run_idx: this.caret.run_idx, char_offset: end, table_cell: this.caret.table_cell }
      );
      this.caret = { block_idx: this.caret.block_idx, run_idx: this.caret.run_idx, char_offset: end, table_cell: this.caret.table_cell };
    }
  }

  public findText(query: string, matchCase: boolean = false, forward: boolean = true): { found: boolean; caret?: CaretRect } {
    if (!query) return { found: false };

    const q = matchCase ? query : query.toLowerCase();
    const startBlock = this.caret.block_idx;
    const startRun = this.caret.run_idx;
    const startOffset = this.caret.char_offset;
    const blocksCount = this.document.body.length;

    const searchInParagraph = (p: Paragraph, bIdx: number, fromOffset: number, tableCell?: { row_idx: number; col_idx: number }): boolean => {
      for (let rIdx = 0; rIdx < p.runs.length; rIdx++) {
        const run = p.runs[rIdx];
        const textToSearch = matchCase ? run.text : run.text.toLowerCase();
        const searchFrom = (bIdx === startBlock && rIdx === startRun) ? fromOffset : 0;
        const foundIdx = textToSearch.indexOf(q, searchFrom);
        if (foundIdx !== -1) {
          const matchStart: DocPosition = {
            block_idx: bIdx,
            run_idx: rIdx,
            char_offset: foundIdx,
            table_cell: tableCell,
          };
          const matchEnd: DocPosition = {
            block_idx: bIdx,
            run_idx: rIdx,
            char_offset: foundIdx + query.length,
            table_cell: tableCell,
          };
          this.setSelection(matchStart, matchEnd);
          this.caret = { ...matchEnd };
          this.refreshLayout();
          return true;
        }
      }
      return false;
    };

    for (let i = 0; i < blocksCount; i++) {
      const bIdx = (startBlock + i) % blocksCount;
      const block = this.document.body[bIdx];
      const fromOffset = (i === 0) ? startOffset : 0;

      if (block.type === 'paragraph') {
        if (searchInParagraph(block.data, bIdx, fromOffset)) {
          return { found: true, caret: this.getCaretRect() };
        }
      } else if (block.type === 'table') {
        for (let r = 0; r < block.data.rows.length; r++) {
          const row = block.data.rows[r];
          for (let c = 0; c < row.cells.length; c++) {
            const cell = row.cells[c];
            for (const p of cell.paragraphs) {
              if (searchInParagraph(p, bIdx, fromOffset, { row_idx: r, col_idx: c })) {
                return { found: true, caret: this.getCaretRect() };
              }
            }
          }
        }
      }
    }

    return { found: false };
  }

  public replaceText(findText: string, replaceText: string, replaceAll: boolean = false, matchCase: boolean = false): { count: number; pages: PageDisplayList[] } {
    if (!findText) return { count: 0, pages: this.pages };
    this.pushUndoSnapshot();

    let count = 0;
    const flags = matchCase ? (replaceAll ? 'g' : '') : (replaceAll ? 'gi' : 'i');
    const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, flags);

    const replaceInParagraph = (p: Paragraph): boolean => {
      let replaced = false;
      for (const run of p.runs) {
        if (regex.test(run.text)) {
          run.text = run.text.replace(regex, replaceText);
          count++;
          replaced = true;
          if (!replaceAll) return true;
        }
      }
      return replaced;
    };

    if (replaceAll) {
      for (const block of this.document.body) {
        if (block.type === 'paragraph') {
          replaceInParagraph(block.data);
        } else if (block.type === 'table') {
          for (const row of block.data.rows) {
            for (const cell of row.cells) {
              for (const p of cell.paragraphs) {
                replaceInParagraph(p);
              }
            }
          }
        }
      }
    } else {
      const selText = this.getSelectedText();
      const isMatch = matchCase ? selText === findText : selText.toLowerCase() === findText.toLowerCase();
      if (isMatch) {
        this.insertText(replaceText);
        count = 1;
      }
      this.findText(findText, matchCase, true);
    }

    this.refreshLayout();
    return { count, pages: this.pages };
  }

  public replaceWord(oldWord: string, newWord: string, replaceAll: boolean = false): PageDisplayList[] {
    this.pushUndoSnapshot();
    const flags = replaceAll ? 'gi' : 'i';
    const escaped = oldWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, flags);

    let replaced = false;
    const replaceInParagraph = (p: Paragraph) => {
      for (const run of p.runs) {
        if (regex.test(run.text)) {
          run.text = run.text.replace(regex, newWord);
          replaced = true;
          if (!replaceAll) return;
        }
      }
    };

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        replaceInParagraph(block.data);
        if (replaced && !replaceAll) break;
      } else if (block.type === 'table') {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const p of cell.paragraphs) {
              replaceInParagraph(p);
              if (replaced && !replaceAll) break;
            }
            if (replaced && !replaceAll) break;
          }
          if (replaced && !replaceAll) break;
        }
        if (replaced && !replaceAll) break;
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setPageNumber(format: string, position: string = 'right'): PageDisplayList[] {
    this.document.section.page_number_format = format;
    this.document.section.page_number_position = position;
    this.refreshLayout();
    return this.pages;
  }

  public setWatermark(watermark: any): PageDisplayList[] {
    this.document.section.watermark = watermark;
    this.refreshLayout();
    return this.pages;
  }

  public setPageBorder(pageBorder: any): PageDisplayList[] {
    this.document.section.page_border = pageBorder;
    this.refreshLayout();
    return this.pages;
  }

  public setTheme(themeId: string, pushUndo: boolean = true): PageDisplayList[] {
    if (pushUndo) this.pushUndoSnapshot();
    const theme = OFFICE_THEMES.find((t) => t.id === themeId) || OFFICE_THEMES[0];
    this.document.section.theme = theme.id;

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const p = block.data;
        const isHeading =
          (p.heading_level !== null && p.heading_level !== undefined) ||
          (p.style_name && /heading|title|subtitle/i.test(p.style_name));

        if (isHeading) {
          for (const run of p.runs) {
            run.font_family = theme.headingFont;
            if (p.heading_level === 1 || p.style_name === 'Title' || p.style_name === 'Heading 1') {
              run.color = theme.primaryColor;
            } else if (p.heading_level === 2 || p.style_name === 'Heading 2') {
              run.color = theme.colors[0] || theme.primaryColor;
            } else if (p.heading_level === 3 || p.style_name === 'Heading 3') {
              run.color = theme.colors[1] || theme.primaryColor;
            } else if (p.style_name === 'Subtitle') {
              run.color = theme.colors[2] || '#64748B';
            }
          }
          if (p.border && p.border !== 'none') {
            p.border_color = theme.primaryColor;
          }
        } else {
          for (const run of p.runs) {
            run.font_family = theme.bodyFont;
          }
        }
      } else if (block.type === 'table') {
        block.data.theme_color = theme.primaryColor;
        if (block.data.rows && block.data.rows.length > 0) {
          for (const cell of block.data.rows[0].cells) {
            cell.shading = theme.primaryColor;
            for (const p of cell.paragraphs) {
              for (const run of p.runs) {
                run.color = '#FFFFFF';
                run.bold = true;
              }
            }
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setStyleSet(styleSetId: string, pushUndo: boolean = true): PageDisplayList[] {
    if (pushUndo) this.pushUndoSnapshot();
    const styleSet = DOCUMENT_STYLE_SETS.find((s) => s.id === styleSetId) || DOCUMENT_STYLE_SETS[0];
    const currentTheme = OFFICE_THEMES.find((t) => t.id === this.document.section.theme) || OFFICE_THEMES[0];

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const p = block.data;
        const sName = (p.style_name || '').toLowerCase();

        if (sName === 'title' || (p.heading_level === 1 && sName !== 'heading 1')) {
          p.alignment = styleSet.isCentered ? 'center' : 'left';
          for (const run of p.runs) {
            run.font_family = styleSet.titleFont || currentTheme.headingFont;
            run.bold = styleSet.titleWeight.includes('bold') || styleSet.titleWeight.includes('semibold');
            run.color =
              styleSet.titleColorType === 'primary'
                ? currentTheme.primaryColor
                : styleSet.titleColorType === 'white'
                ? '#FFFFFF'
                : '#1E293B';
            if (styleSet.titleCase === 'uppercase' && run.text) {
              run.text = run.text.toUpperCase();
            }
          }
          if (styleSet.hasTitleBanner) {
            p.border = 'box';
            p.border_color = currentTheme.primaryColor;
            p.background_color = styleSet.titleBannerBg || 'rgba(24, 90, 189, 0.1)';
          } else if (styleSet.hasHeadingUnderline || styleSet.hasRulesAboveBelow) {
            p.border = 'bottom';
            p.border_color = currentTheme.primaryColor;
            p.background_color = null;
          } else {
            p.border = null;
            p.background_color = null;
          }
        } else if (p.heading_level === 1 || sName === 'heading 1') {
          p.alignment = styleSet.isCentered ? 'center' : 'left';
          for (const run of p.runs) {
            run.font_family = styleSet.heading1Font || currentTheme.headingFont;
            run.bold = styleSet.heading1Weight.includes('bold') || styleSet.heading1Weight.includes('semibold');
            run.italic = Boolean(styleSet.isItalicHeading);
            run.color =
              styleSet.heading1ColorType === 'primary'
                ? currentTheme.primaryColor
                : styleSet.heading1ColorType === 'accent'
                ? currentTheme.colors[0]
                : '#1E293B';
          }
          if (styleSet.hasHeadingLeftBar) {
            p.border = 'left';
            p.border_color = currentTheme.primaryColor;
          } else if (styleSet.hasHeadingUnderline || styleSet.hasRulesAboveBelow) {
            p.border = 'bottom';
            p.border_color = currentTheme.primaryColor;
          } else {
            p.border = null;
          }
        } else if (p.heading_level === 2 || sName === 'heading 2') {
          p.alignment = styleSet.isCentered ? 'center' : 'left';
          for (const run of p.runs) {
            run.font_family = styleSet.heading1Font || currentTheme.headingFont;
            run.color = currentTheme.colors[0] || currentTheme.primaryColor;
          }
          p.border = null;
        } else if (p.heading_level === 3 || sName === 'heading 3') {
          p.alignment = styleSet.isCentered ? 'center' : 'left';
          for (const run of p.runs) {
            run.font_family = styleSet.heading1Font || currentTheme.headingFont;
            run.color = currentTheme.colors[1] || currentTheme.primaryColor;
          }
          p.border = null;
        } else {
          // Normal body paragraph
          if (styleSet.id === 'formal') {
            p.alignment = 'justify';
          } else if (styleSet.isCentered) {
            p.alignment = 'center';
          } else {
            p.alignment = 'left';
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setColorPalette(paletteId: string, pushUndo: boolean = true): PageDisplayList[] {
    if (pushUndo) this.pushUndoSnapshot();
    const pal = COLOR_PALETTES.find((p) => p.id === paletteId) || COLOR_PALETTES[0];
    const primary = pal.colors[0];

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const p = block.data;
        const sName = (p.style_name || '').toLowerCase();
        if (p.heading_level === 1 || sName === 'title' || sName === 'heading 1') {
          for (const run of p.runs) {
            run.color = primary;
          }
          if (p.border && p.border !== 'none') {
            p.border_color = primary;
          }
        } else if (p.heading_level === 2 || sName === 'heading 2') {
          for (const run of p.runs) {
            run.color = pal.colors[1] || primary;
          }
        } else if (p.heading_level === 3 || sName === 'heading 3') {
          for (const run of p.runs) {
            run.color = pal.colors[2] || primary;
          }
        } else if (sName === 'subtitle') {
          for (const run of p.runs) {
            run.color = pal.colors[2] || '#64748B';
          }
        }
      } else if (block.type === 'table') {
        block.data.theme_color = primary;
        if (block.data.rows && block.data.rows.length > 0) {
          for (const cell of block.data.rows[0].cells) {
            cell.shading = primary;
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setFontPairing(fontPairingId: string, pushUndo: boolean = true): PageDisplayList[] {
    if (pushUndo) this.pushUndoSnapshot();
    const fp = FONT_PAIRINGS.find((p) => p.id === fontPairingId) || FONT_PAIRINGS[0];

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const p = block.data;
        const isHeading =
          (p.heading_level !== null && p.heading_level !== undefined) ||
          (p.style_name && /heading|title|subtitle/i.test(p.style_name));
        const targetFont = isHeading ? fp.headingFont : fp.bodyFont;
        for (const run of p.runs) {
          run.font_family = targetFont;
        }
      } else if (block.type === 'table') {
        for (const row of block.data.rows) {
          for (const cell of row.cells) {
            for (const p of cell.paragraphs) {
              for (const run of p.runs) {
                run.font_family = fp.bodyFont;
              }
            }
          }
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setDocParagraphSpacing(spacingId: string, pushUndo: boolean = true): PageDisplayList[] {
    if (pushUndo) this.pushUndoSnapshot();
    const sp = PARAGRAPH_SPACING_PRESETS.find((p) => p.id === spacingId) || PARAGRAPH_SPACING_PRESETS[3];
    const beforeTwips = Math.round(sp.beforePt * 20);
    const afterTwips = Math.round(sp.afterPt * 20);
    const lineMult = sp.lineHeight;

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        const p = block.data;
        const isHeading =
          (p.heading_level !== null && p.heading_level !== undefined) ||
          (p.style_name && /heading|title/i.test(p.style_name));
        if (!isHeading) {
          p.spacing_before_twips = beforeTwips;
          p.spacing_after_twips = afterTwips;
          p.line_spacing_multiplier = lineMult;
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public setEffectsTheme(effectsId: string, pushUndo: boolean = true): PageDisplayList[] {
    if (pushUndo) this.pushUndoSnapshot();
    this.refreshLayout();
    return this.pages;
  }

  public insertSampleDesignDocument(): PageDisplayList[] {
    this.pushUndoSnapshot();
    const currentTheme = OFFICE_THEMES.find((t) => t.id === this.document.section.theme) || OFFICE_THEMES[0];

    this.document.body = [
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-1`,
          runs: [{
            id: `r-${Date.now()}-1`,
            text: 'The Art of Document Design',
            font_family: currentTheme.headingFont,
            font_size_pt: 26,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: currentTheme.primaryColor,
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 0,
          spacing_after_twips: 120,
          line_spacing_multiplier: 1.15,
          heading_level: 1,
          style_name: 'Title',
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-2`,
          runs: [{
            id: `r-${Date.now()}-2`,
            text: 'A Comprehensive Demonstration of Coordinated Office Themes and Style Sets',
            font_family: currentTheme.headingFont,
            font_size_pt: 12,
            bold: false,
            italic: true,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#64748B',
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 0,
          spacing_after_twips: 240,
          line_spacing_multiplier: 1.15,
          heading_level: null,
          style_name: 'Subtitle',
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-3`,
          runs: [{
            id: `r-${Date.now()}-3`,
            text: '1. Overview of Document Formatting',
            font_family: currentTheme.headingFont,
            font_size_pt: 16,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: currentTheme.primaryColor,
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 240,
          spacing_after_twips: 100,
          line_spacing_multiplier: 1.15,
          heading_level: 1,
          style_name: 'Heading 1',
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-4`,
          runs: [{
            id: `r-${Date.now()}-4`,
            text: 'Themes in Word combine coordinated color palettes, heading and body font pairings, and graphical effects to give your document an immediate, polished personality. When you apply a theme, every heading, table, and body paragraph transforms harmoniously to present a cohesive brand aesthetic.',
            font_family: currentTheme.bodyFont,
            font_size_pt: 11,
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#1E293B',
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 0,
          spacing_after_twips: 160,
          line_spacing_multiplier: 1.15,
          heading_level: null,
          style_name: 'Normal',
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-5`,
          runs: [{
            id: `r-${Date.now()}-5`,
            text: '“Good design is obvious. Great design is transparent.” — Joe Sparano',
            font_family: currentTheme.bodyFont,
            font_size_pt: 11,
            bold: false,
            italic: true,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#475569',
          }],
          alignment: 'left',
          indent_left_twips: 720,
          indent_right_twips: 720,
          first_line_twips: 0,
          spacing_before_twips: 140,
          spacing_after_twips: 140,
          line_spacing_multiplier: 1.2,
          border: 'left',
          border_color: currentTheme.primaryColor,
          heading_level: null,
          style_name: 'Quote',
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-6`,
          runs: [{
            id: `r-${Date.now()}-6`,
            text: 'Key Elements of a Cohesive Style Set',
            font_family: currentTheme.headingFont,
            font_size_pt: 13,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: currentTheme.colors[0] || currentTheme.primaryColor,
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 200,
          spacing_after_twips: 80,
          line_spacing_multiplier: 1.15,
          heading_level: 2,
          style_name: 'Heading 2',
        },
      },
      {
        type: 'table',
        data: {
          id: `tbl-${Date.now()}-1`,
          alignment: 'left',
          theme_color: currentTheme.primaryColor,
          style_preset: 'Table Grid',
          style_options: { headerRow: true, bandedRows: true },
          rows: [
            {
              id: `row-${Date.now()}-1`,
              cells: [
                {
                  id: `c-1`,
                  width_twips: 2800,
                  shading: currentTheme.primaryColor,
                  paragraphs: [{
                    id: `tp-1`,
                    runs: [{ id: `tr-1`, text: 'Feature', font_family: currentTheme.headingFont, font_size_pt: 10, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#FFFFFF' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-2`,
                  width_twips: 3200,
                  shading: currentTheme.primaryColor,
                  paragraphs: [{
                    id: `tp-2`,
                    runs: [{ id: `tr-2`, text: 'Theme Scope', font_family: currentTheme.headingFont, font_size_pt: 10, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#FFFFFF' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-3`,
                  width_twips: 3200,
                  shading: currentTheme.primaryColor,
                  paragraphs: [{
                    id: `tp-3`,
                    runs: [{ id: `tr-3`, text: 'Style Set Effect', font_family: currentTheme.headingFont, font_size_pt: 10, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#FFFFFF' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
              ],
            },
            {
              id: `row-${Date.now()}-2`,
              cells: [
                {
                  id: `c-4`,
                  width_twips: 2800,
                  paragraphs: [{
                    id: `tp-4`,
                    runs: [{ id: `tr-4`, text: 'Typography', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#1E293B' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-5`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-5`,
                    runs: [{ id: `tr-5`, text: 'Heading & Body font pairs', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#475569' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-6`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-6`,
                    runs: [{ id: `tr-6`, text: 'Weight, case, and size scale', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#475569' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
              ],
            },
            {
              id: `row-${Date.now()}-3`,
              cells: [
                {
                  id: `c-7`,
                  width_twips: 2800,
                  paragraphs: [{
                    id: `tp-7`,
                    runs: [{ id: `tr-7`, text: 'Color Accents', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: true, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#1E293B' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-8`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-8`,
                    runs: [{ id: `tr-8`, text: '6-color palette + primary', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#475569' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
                {
                  id: `c-9`,
                  width_twips: 3200,
                  paragraphs: [{
                    id: `tp-9`,
                    runs: [{ id: `tr-9`, text: 'Borders, banners & rules', font_family: currentTheme.bodyFont, font_size_pt: 9.5, bold: false, italic: false, underline: false, strikethrough: false, subscript: false, superscript: false, color: '#475569' }],
                    alignment: 'left', indent_left_twips: 0, indent_right_twips: 0, first_line_twips: 0, spacing_before_twips: 40, spacing_after_twips: 40, line_spacing_multiplier: 1.0,
                  }],
                },
              ],
            },
          ],
        },
      },
      {
        type: 'paragraph',
        data: {
          id: `p-${Date.now()}-7`,
          runs: [{
            id: `r-${Date.now()}-7`,
            text: 'Try selecting different themes, style sets, color palettes, and font pairings in the ribbon above to see how this document dynamically transforms.',
            font_family: currentTheme.bodyFont,
            font_size_pt: 11,
            bold: false,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#475569',
          }],
          alignment: 'left',
          indent_left_twips: 0,
          indent_right_twips: 0,
          first_line_twips: 0,
          spacing_before_twips: 160,
          spacing_after_twips: 160,
          line_spacing_multiplier: 1.15,
          heading_level: null,
          style_name: 'Normal',
        },
      },
    ];

    this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    this.refreshLayout();
    return this.pages;
  }

  public setPageColor(color: string): PageDisplayList[] {
    this.document.section.page_color = color;
    this.refreshLayout();
    return this.pages;
  }

  public loadHtml(html: string, title: string = 'Document 1'): PageDisplayList[] {
    this.pushUndoSnapshot();
    this.document = htmlToDocx(html, title);
    this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    this.selection = null;
    this.refreshLayout();
    return this.pages;
  }

  public insertHtml(html: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const parsed = htmlToDocx(html, 'Snippet');
    this.document.body.splice(this.caret.block_idx + 1, 0, ...parsed.body);
    this.caret.block_idx += parsed.body.length;
    this.refreshLayout();
    return this.pages;
  }
  public isCaretInTable(): boolean {
    const block = this.document.body[this.caret.block_idx];
    return Boolean(block && block.type === 'table' && this.caret.table_cell !== undefined);
  }

  public deselectTable(): CaretRect {
    if (!this.isCaretInTable()) {
      return this.getCaretRect();
    }
    const currentBlockIdx = this.caret.block_idx;
    let targetBlockIdx = -1;
    for (let i = currentBlockIdx + 1; i < this.document.body.length; i++) {
      if (this.document.body[i].type === 'paragraph') {
        targetBlockIdx = i;
        break;
      }
    }
    if (targetBlockIdx === -1) {
      for (let i = currentBlockIdx - 1; i >= 0; i--) {
        if (this.document.body[i].type === 'paragraph') {
          targetBlockIdx = i;
          break;
        }
      }
    }
    if (targetBlockIdx === -1) {
      this.document.body.splice(currentBlockIdx + 1, 0, {
        type: 'paragraph',
        data: createDefaultParagraph(''),
      });
      this.refreshLayout();
      targetBlockIdx = currentBlockIdx + 1;
    }

    this.caret = {
      block_idx: targetBlockIdx,
      run_idx: 0,
      char_offset: 0,
      table_cell: undefined,
    };
    this.clearSelection();
    return this.getCaretRect();
  }

  public navigateTableCell(direction: 'next' | 'prev'): CaretRect {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const rows = block.data.rows;
      let rIdx = this.caret.table_cell?.row_idx ?? 0;
      let cIdx = this.caret.table_cell?.col_idx ?? 0;

      if (direction === 'next') {
        if (cIdx + 1 < (rows[rIdx]?.cells.length ?? 0)) {
          cIdx += 1;
        } else if (rIdx + 1 < rows.length) {
          rIdx += 1;
          cIdx = 0;
        } else {
          this.insertTableRow('below');
          rIdx += 1;
          cIdx = 0;
        }
      } else {
        if (cIdx > 0) {
          cIdx -= 1;
        } else if (rIdx > 0) {
          rIdx -= 1;
          cIdx = Math.max(0, rows[rIdx].cells.length - 1);
        }
      }

      this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      this.refreshLayout();
    }
    return this.getCaretRect();
  }

  public getActiveTableBlock(): { block: { type: 'table'; data: TableBlock }; blockIdx: number } | null {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      if (!this.caret.table_cell && block.data.rows.length > 0 && block.data.rows[0].cells.length > 0) {
        this.caret.table_cell = { row_idx: 0, col_idx: 0 };
      }
      return { block: block as { type: 'table'; data: TableBlock }, blockIdx: this.caret.block_idx };
    }
    if (this.caret.table_cell !== undefined) {
      for (let i = 0; i < this.document.body.length; i++) {
        const b = this.document.body[i];
        if (b && b.type === 'table') {
          this.caret.block_idx = i;
          return { block: b as { type: 'table'; data: TableBlock }, blockIdx: i };
        }
      }
    }
    // Search nearest table in document
    for (let i = 0; i < this.document.body.length; i++) {
      const b = this.document.body[i];
      if (b && b.type === 'table') {
        this.caret.block_idx = i;
        if (!this.caret.table_cell && b.data.rows.length > 0 && b.data.rows[0].cells.length > 0) {
          this.caret.table_cell = { row_idx: 0, col_idx: 0 };
        }
        return { block: b as { type: 'table'; data: TableBlock }, blockIdx: i };
      }
    }
    return null;
  }

  public insertTableRow(position: 'above' | 'below' = 'below'): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo && tableInfo.block.data.rows.length > 0) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const colCount = block.data.rows[0].cells.length;
      const currentRIdx = this.caret.table_cell?.row_idx ?? (position === 'above' ? 0 : block.data.rows.length - 1);
      const newCells: TableCell[] = Array.from({ length: colCount }, (_, i) => ({
        id: `cell-${Date.now()}-${i}`,
        paragraphs: [createDefaultParagraph('')],
        width_twips: 2880,
        border_color: '#CBD5E1',
        border_width_pt: 1,
      }));

      const newRow: TableRow = {
        id: `row-${Date.now()}`,
        cells: newCells,
      };

      const targetIdx = position === 'above' ? currentRIdx : currentRIdx + 1;
      block.data.rows.splice(targetIdx, 0, newRow);
      this.caret.table_cell = {
        row_idx: targetIdx,
        col_idx: this.caret.table_cell?.col_idx ?? 0,
      };
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      this.refreshLayout();
    }
    return this.pages;
  }

  public insertTableColumn(position: 'left' | 'right' = 'right'): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo && tableInfo.block.data.rows.length > 0) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const currentCIdx = this.caret.table_cell?.col_idx ?? (position === 'left' ? 0 : block.data.rows[0].cells.length - 1);
      const targetCIdx = position === 'left' ? currentCIdx : currentCIdx + 1;

      for (let r = 0; r < block.data.rows.length; r++) {
        const newCell: TableCell = {
          id: `cell-${Date.now()}-${r}`,
          paragraphs: [createDefaultParagraph('')],
          width_twips: 2880,
          border_color: '#CBD5E1',
          border_width_pt: 1,
        };
        block.data.rows[r].cells.splice(targetCIdx, 0, newCell);
      }

      this.caret.table_cell = {
        row_idx: this.caret.table_cell?.row_idx ?? 0,
        col_idx: targetCIdx,
      };
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      this.refreshLayout();
    }
    return this.pages;
  }

  public deleteTableRow(): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      if (block.data.rows.length > 1) {
        this.pushUndoSnapshot();
        const currentRIdx = this.caret.table_cell?.row_idx ?? (block.data.rows.length - 1);
        block.data.rows.splice(currentRIdx, 1);
        const newRIdx = Math.min(currentRIdx, block.data.rows.length - 1);
        this.caret.table_cell = {
          row_idx: newRIdx,
          col_idx: Math.min(this.caret.table_cell?.col_idx ?? 0, block.data.rows[newRIdx].cells.length - 1),
        };
        this.caret.run_idx = 0;
        this.caret.char_offset = 0;
        this.refreshLayout();
      } else {
        return this.deleteTable();
      }
    }
    return this.pages;
  }

  public deleteTableColumn(): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo && tableInfo.block.data.rows.length > 0) {
      const block = tableInfo.block;
      if (block.data.rows[0].cells.length > 1) {
        this.pushUndoSnapshot();
        const currentCIdx = this.caret.table_cell?.col_idx ?? (block.data.rows[0].cells.length - 1);
        for (const row of block.data.rows) {
          row.cells.splice(currentCIdx, 1);
        }
        const newCIdx = Math.min(currentCIdx, block.data.rows[0].cells.length - 1);
        this.caret.table_cell = {
          row_idx: Math.min(this.caret.table_cell?.row_idx ?? 0, block.data.rows.length - 1),
          col_idx: newCIdx,
        };
        this.caret.run_idx = 0;
        this.caret.char_offset = 0;
        this.refreshLayout();
      } else {
        return this.deleteTable();
      }
    }
    return this.pages;
  }

  public deleteTable(): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      this.pushUndoSnapshot();
      this.document.body.splice(tableInfo.blockIdx, 1);
      this.caret.table_cell = undefined;
      this.caret.block_idx = Math.max(0, tableInfo.blockIdx - 1);
      this.caret.run_idx = 0;
      this.caret.char_offset = 0;
      if (this.document.body.length === 0) {
        this.document.body.push({
          type: 'paragraph',
          data: createDefaultParagraph(''),
        });
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public setTableCellShading(color: string): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell) {
        cell.shading = color === 'transparent' ? null : color;
        this.refreshLayout();
      }
    }
    return this.pages;
  }

  public setTableCellAlignment(align: 'left' | 'center' | 'right'): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      const rIdx = this.caret.table_cell?.row_idx ?? 0;
      const cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = block.data.rows[rIdx]?.cells[cIdx];
      if (cell) {
        for (const p of cell.paragraphs) {
          p.alignment = align;
        }
        this.refreshLayout();
      }
    }
    return this.pages;
  }

  public setTableBorders(borderType: string): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      for (const row of block.data.rows) {
        for (const cell of row.cells) {
          cell.border_color = borderType === 'none' ? 'transparent' : (borderType === 'box' ? '#000000' : '#CBD5E1');
          cell.border_width_pt = borderType === 'thick' ? 2 : 1;
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public formatTable(preset: string, themeColor?: string): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      block.data.style_preset = preset;
      if (themeColor) block.data.theme_color = themeColor;
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateTableStyleOptions(options: any, themeColor?: string): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      block.data.style_options = {
        ...(block.data.style_options || {}),
        ...options,
      };
      if (themeColor) block.data.theme_color = themeColor;
      this.refreshLayout();
    }
    return this.pages;
  }

  public setTableThemeColor(color: string): PageDisplayList[] {
    const tableInfo = this.getActiveTableBlock();
    if (tableInfo) {
      const block = tableInfo.block;
      this.pushUndoSnapshot();
      block.data.theme_color = color;
      this.refreshLayout();
    }
    return this.pages;
  }

  public moveCaret(direction: 'left' | 'right' | 'up' | 'down' | 'home' | 'end'): CaretRect {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'table') {
      const tbl = block.data;
      let rIdx = this.caret.table_cell?.row_idx ?? 0;
      let cIdx = this.caret.table_cell?.col_idx ?? 0;
      const cell = tbl.rows[rIdx]?.cells[cIdx];
      const p = cell?.paragraphs[0];
      const run = p?.runs[this.caret.run_idx] || p?.runs[0];
      const runLen = run ? run.text.length : 0;

      if (direction === 'left') {
        if (this.caret.char_offset > 0) {
          this.caret.char_offset -= 1;
        } else if (cIdx > 0) {
          cIdx -= 1;
          const prevCell = tbl.rows[rIdx].cells[cIdx];
          const prevRun = prevCell?.paragraphs[0]?.runs[0];
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        } else if (rIdx > 0) {
          rIdx -= 1;
          cIdx = tbl.rows[rIdx].cells.length - 1;
          const prevCell = tbl.rows[rIdx].cells[cIdx];
          const prevRun = prevCell?.paragraphs[0]?.runs[0];
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        } else if (this.caret.block_idx > 0) {
          this.caret.block_idx -= 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.unshift({
            type: 'paragraph',
            data: createDefaultParagraph(''),
          });
          this.refreshLayout();
          this.caret.block_idx = 0;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'right') {
        if (this.caret.char_offset < runLen) {
          this.caret.char_offset += 1;
        } else if (cIdx + 1 < (tbl.rows[rIdx]?.cells.length ?? 0)) {
          cIdx += 1;
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else if (rIdx + 1 < tbl.rows.length) {
          rIdx += 1;
          cIdx = 0;
          this.caret.table_cell = { row_idx: rIdx, col_idx: cIdx };
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else if (this.caret.block_idx + 1 < this.document.body.length) {
          this.caret.block_idx += 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.push({
            type: 'paragraph',
            data: createDefaultParagraph(''),
          });
          this.refreshLayout();
          this.caret.block_idx = this.document.body.length - 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'up') {
        if (rIdx > 0) {
          this.caret.table_cell = { row_idx: rIdx - 1, col_idx: cIdx };
        } else if (this.caret.block_idx > 0) {
          this.caret.block_idx -= 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.unshift({
            type: 'paragraph',
            data: createDefaultParagraph(''),
          });
          this.refreshLayout();
          this.caret.block_idx = 0;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'down') {
        if (rIdx + 1 < tbl.rows.length) {
          this.caret.table_cell = { row_idx: rIdx + 1, col_idx: cIdx };
        } else if (this.caret.block_idx + 1 < this.document.body.length) {
          this.caret.block_idx += 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.document.body.push({
            type: 'paragraph',
            data: createDefaultParagraph(''),
          });
          this.refreshLayout();
          this.caret.block_idx = this.document.body.length - 1;
          this.caret.table_cell = undefined;
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'home') {
        this.caret.char_offset = 0;
      } else if (direction === 'end') {
        this.caret.char_offset = runLen;
      }

      return this.getCaretRect();
    }

    if (block && block.type === 'paragraph') {
      const run = block.data.runs[this.caret.run_idx];
      const runLen = run ? run.text.length : 0;

      if (direction === 'left') {
        if (this.caret.char_offset > 0) {
          this.caret.char_offset -= 1;
        } else if (this.caret.run_idx > 0) {
          this.caret.run_idx -= 1;
          const prevRun = block.data.runs[this.caret.run_idx];
          this.caret.char_offset = prevRun ? Math.max(0, prevRun.text.length - 1) : 0;
        } else if (this.caret.block_idx > 0) {
          this.caret.block_idx -= 1;
          const prevBlock = this.document.body[this.caret.block_idx];
          if (prevBlock && prevBlock.type === 'paragraph') {
            this.caret.run_idx = Math.max(0, prevBlock.data.runs.length - 1);
            const prevRun = prevBlock.data.runs[this.caret.run_idx];
            this.caret.char_offset = prevRun ? prevRun.text.length : 0;
          } else if (prevBlock && prevBlock.type === 'table') {
            const lastRow = prevBlock.data.rows.length - 1;
            const lastCol = prevBlock.data.rows[lastRow].cells.length - 1;
            this.caret.table_cell = { row_idx: lastRow, col_idx: lastCol };
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
        }
      } else if (direction === 'right') {
        if (this.caret.char_offset < runLen) {
          this.caret.char_offset += 1;
        } else if (this.caret.run_idx + 1 < block.data.runs.length) {
          this.caret.run_idx += 1;
          this.caret.char_offset = 0;
        } else if (this.caret.block_idx + 1 < this.document.body.length) {
          this.caret.block_idx += 1;
          const nextBlock = this.document.body[this.caret.block_idx];
          if (nextBlock && nextBlock.type === 'table') {
            this.caret.table_cell = { row_idx: 0, col_idx: 0 };
          }
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        }
      } else if (direction === 'home') {
        this.caret.run_idx = 0;
        this.caret.char_offset = 0;
      } else if (direction === 'end') {
        this.caret.run_idx = Math.max(0, block.data.runs.length - 1);
        const lastRun = block.data.runs[this.caret.run_idx];
        this.caret.char_offset = lastRun ? lastRun.text.length : 0;
      } else if (direction === 'up') {
        const curRect = this.getCaretRect();
        return this.hitTest(curRect.page_index, curRect.x, curRect.y - 18);
      } else if (direction === 'down') {
        const curRect = this.getCaretRect();
        return this.hitTest(curRect.page_index, curRect.x, curRect.y + curRect.height + 8);
      }
    }
    return this.getCaretRect();
  }

  public applyStyleToParagraph(p: Paragraph, styleName: string): void {
    if (!p.runs || p.runs.length === 0) {
      p.runs = [createDefaultRun('')];
    }
    const s = styleName.toLowerCase().trim();
    if (s === 'normal') {
      p.heading_level = null;
      p.alignment = 'left';
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 160;
      p.line_spacing_multiplier = 1.15;
      p.indent_left_twips = 0;
      p.indent_right_twips = 0;
      p.border = null;
      p.style_name = 'Normal';
      for (const r of p.runs) {
        r.font_size_pt = 11;
        r.bold = false;
        r.italic = false;
        r.color = '#000000';
      }
    } else if (s === 'no spacing' || s === 'no_spacing') {
      p.heading_level = null;
      p.alignment = 'left';
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 0;
      p.line_spacing_multiplier = 1.0;
      p.indent_left_twips = 0;
      p.indent_right_twips = 0;
      p.border = null;
      p.style_name = 'No Spacing';
      for (const r of p.runs) {
        r.font_size_pt = 11;
        r.bold = false;
        r.italic = false;
        r.color = '#000000';
      }
    } else if (s === 'heading 1' || s === 'heading1' || s === 'h1') {
      p.heading_level = 1;
      p.spacing_before_twips = 240;
      p.spacing_after_twips = 120;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = 'Heading 1';
      for (const r of p.runs) {
        r.font_size_pt = 20;
        r.bold = true;
        r.italic = false;
        r.color = '#185ABD';
      }
    } else if (s === 'heading 2' || s === 'heading2' || s === 'h2') {
      p.heading_level = 2;
      p.spacing_before_twips = 200;
      p.spacing_after_twips = 80;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = 'Heading 2';
      for (const r of p.runs) {
        r.font_size_pt = 15;
        r.bold = true;
        r.italic = false;
        r.color = '#2B579A';
      }
    } else if (s === 'heading 3' || s === 'heading3' || s === 'h3') {
      p.heading_level = 3;
      p.spacing_before_twips = 160;
      p.spacing_after_twips = 60;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = 'Heading 3';
      for (const r of p.runs) {
        r.font_size_pt = 13;
        r.bold = true;
        r.italic = false;
        r.color = '#1F4E79';
      }
    } else if (s === 'title') {
      p.heading_level = 1;
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 200;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = 'Title';
      for (const r of p.runs) {
        r.font_size_pt = 28;
        r.bold = true;
        r.italic = false;
        r.color = '#185ABD';
      }
    } else if (s === 'subtitle') {
      p.heading_level = null;
      p.spacing_before_twips = 0;
      p.spacing_after_twips = 160;
      p.line_spacing_multiplier = 1.15;
      p.border = null;
      p.style_name = 'Subtitle';
      for (const r of p.runs) {
        r.font_size_pt = 12;
        r.bold = false;
        r.italic = true;
        r.color = '#64748B';
      }
    } else if (s === 'quote') {
      p.heading_level = null;
      p.indent_left_twips = 720;
      p.indent_right_twips = 720;
      p.spacing_before_twips = 160;
      p.spacing_after_twips = 160;
      p.line_spacing_multiplier = 1.2;
      p.border = 'left';
      p.style_name = 'Quote';
      for (const r of p.runs) {
        r.font_size_pt = 11;
        r.bold = false;
        r.italic = true;
        r.color = '#334155';
      }
    } else if (s === 'emphasis') {
      p.style_name = 'Emphasis';
      for (const r of p.runs) {
        r.italic = true;
        r.color = '#185ABD';
      }
    } else if (s === 'strong') {
      p.style_name = 'Strong';
      for (const r of p.runs) {
        r.bold = true;
        r.color = '#0F172A';
      }
    }
  }

  public applyStyle(
    styleName: string,
    pushUndo: boolean = true
  ): { caret: CaretRect; pages: PageDisplayList[]; formatting: ActiveFormattingDto } {
    if (pushUndo) {
      this.pushUndoSnapshot();
    }
    const s = styleName.toLowerCase().trim();

    if (this.selection) {
      if (s === 'emphasis' || s === 'strong') {
        const { start, end } = this.selection;
        const startB = Math.min(start.block_idx, end.block_idx);
        const endB = Math.max(start.block_idx, end.block_idx);
        for (let bIdx = startB; bIdx <= endB; bIdx++) {
          const block = this.document.body[bIdx];
          if (!block || block.type !== 'paragraph') continue;
          const isStartBlock = bIdx === start.block_idx;
          const isEndBlock = bIdx === end.block_idx;
          const rStart = isStartBlock ? start.run_idx : 0;
          const rEnd = isEndBlock ? end.run_idx : block.data.runs.length - 1;
          for (let rIdx = rStart; rIdx <= rEnd; rIdx++) {
            const run = block.data.runs[rIdx];
            if (run) {
              if (s === 'emphasis') { run.italic = true; run.color = '#185ABD'; }
              if (s === 'strong') { run.bold = true; run.color = '#0F172A'; }
            }
          }
        }
      } else {
        const { start, end } = this.selection;
        const startB = Math.min(start.block_idx, end.block_idx);
        const endB = Math.max(start.block_idx, end.block_idx);
        for (let bIdx = startB; bIdx <= endB; bIdx++) {
          const block = this.document.body[bIdx];
          if (block && block.type === 'paragraph') {
            this.applyStyleToParagraph(block.data, styleName);
          } else if (block && block.type === 'table') {
            for (const row of block.data.rows) {
              for (const cell of row.cells) {
                for (const p of cell.paragraphs) {
                  this.applyStyleToParagraph(p, styleName);
                }
              }
            }
          }
        }
      }
    } else {
      const block = this.document.body[this.caret.block_idx];
      if (block && block.type === 'paragraph') {
        this.applyStyleToParagraph(block.data, styleName);
      } else if (block && block.type === 'table') {
        const rIdx = this.caret.table_cell?.row_idx ?? 0;
        const cIdx = this.caret.table_cell?.col_idx ?? 0;
        const p = block.data.rows[rIdx]?.cells[cIdx]?.paragraphs[0];
        if (p) {
          this.applyStyleToParagraph(p, styleName);
        }
      }
    }

    this.refreshLayout();
    return {
      caret: this.getCaretRect(),
      pages: this.pages,
      formatting: this.getActiveFormatting(),
    };
  }

  public setTextEffect(effectType: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const eff = effectType === 'none' ? null : (effectType as 'shadow' | 'reflection' | 'glow' | 'outline');

    if (this.selection) {
      const { start, end } = this.selection;
      const startB = Math.min(start.block_idx, end.block_idx);
      const endB = Math.max(start.block_idx, end.block_idx);

      for (let bIdx = startB; bIdx <= endB; bIdx++) {
        const block = this.document.body[bIdx];
        if (!block) continue;
        if (block.type === 'paragraph') {
          const isStartBlock = bIdx === start.block_idx;
          const isEndBlock = bIdx === end.block_idx;
          const rStart = isStartBlock ? start.run_idx : 0;
          const rEnd = isEndBlock ? end.run_idx : block.data.runs.length - 1;

          for (let rIdx = rStart; rIdx <= rEnd; rIdx++) {
            const run = block.data.runs[rIdx];
            if (run) run.text_effect = eff;
          }
        } else if (block.type === 'table') {
          for (const row of block.data.rows) {
            for (const cell of row.cells) {
              for (const p of cell.paragraphs) {
                for (const run of p.runs) {
                  run.text_effect = eff;
                }
              }
            }
          }
        }
      }
    } else {
      const block = this.document.body[this.caret.block_idx];
      if (block && block.type === 'paragraph') {
        const run = block.data.runs[this.caret.run_idx] || block.data.runs[0];
        if (run) {
          run.text_effect = eff;
        }
      } else if (block && block.type === 'table') {
        const rIdx = this.caret.table_cell?.row_idx ?? 0;
        const cIdx = this.caret.table_cell?.col_idx ?? 0;
        const cell = block.data.rows[rIdx]?.cells[cIdx];
        const run = cell?.paragraphs[0]?.runs[this.caret.run_idx] || cell?.paragraphs[0]?.runs[0];
        if (run) {
          run.text_effect = eff;
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public toHtml(): string {
    return docxToHtml(this.document);
  }
}
