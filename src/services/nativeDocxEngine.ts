import katex from 'katex';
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
import { WORDART_CONFIGS } from '../components/canvas/canvasUtils';
import {
  generateSmartArtHtml,
  generateChartHtml,
  DEFAULT_SMARTART_ITEMS,
} from '../lib/graphicsGenerators';
import {
  CitationSource,
  FootnoteItem,
  IndexEntry,
  AuthorityEntry,
} from '../types/document';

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
  isTableCell?: boolean;
}

export interface TableCellRange {
  table_block_idx: number;
  start_row: number;
  start_col: number;
  end_row: number;
  end_col: number;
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
  wordart_preset?: string | null;
  link_url?: string | null;
  bookmark_name?: string | null;
  comment_id?: string | null;
  placeholder?: string | null;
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
  padding_pt?: number | null;
  is_textbox?: boolean;
  textbox_style?: string | null;
  placeholder?: string | null;
  bookmark?: string;
  is_toc_header?: boolean;
  is_toc_item?: boolean;
  toc_source?: 'headings' | 'bookmarks';
  toc_target_block_idx?: number;
  is_footnote?: boolean;
  is_endnote?: boolean;
  note_index?: number;
  is_caption?: boolean;
  caption_label?: string;
  is_bibliography?: boolean;
}

export interface TableCell {
  id: string;
  paragraphs: Paragraph[];
  width_twips: number;
  shading?: string | null;
  border_color?: string;
  border_width_pt?: number;
  border_edges?: { top?: boolean; bottom?: boolean; left?: boolean; right?: boolean } | null;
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
  styleId?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: string;
  effectId?: string;
  brightness?: number;
  contrast?: number;
  colorPreset?: string;
  artisticEffect?: string;
  crop?: any;
  wrapMode?: 'inline' | 'square' | 'tight' | 'top_bottom' | 'behind' | 'in_front';
  position?: { x?: number; y?: number; relativeH?: string; relativeV?: string; alignH?: string; alignV?: string };
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  opacity?: number;
  zIndex?: number;
  vectorSvg?: string;
}

export interface IllustrationBlock {
  id: string;
  illustrationType: 'smartart' | 'chart' | 'drawing' | 'icon' | 'equation';
  html: string;
  width_px: number;
  height_px: number;
  alt?: string;
  data?: any;
  wrapMode?: 'inline' | 'square' | 'tight' | 'top_bottom' | 'behind' | 'in_front';
  position?: { x?: number; y?: number; relativeH?: string; relativeV?: string; alignH?: string; alignV?: string };
  rotation?: number;
  flipH?: boolean;
  flipV?: boolean;
  opacity?: number;
  zIndex?: number;
  vectorSvg?: string;
}

export type BlockElement =
  | { type: 'paragraph'; data: Paragraph }
  | { type: 'table'; data: TableBlock }
  | { type: 'image'; data: ImageBlock }
  | { type: 'illustration'; data: IllustrationBlock }
  | { type: 'page_break'; style?: 'dotted' | 'solid'; breakPage?: boolean }
  | { type: 'column_break' };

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

export interface CommentData {
  id: string;
  author: string;
  date: string;
  text: string;
  selectedText?: string;
  block_idx?: number;
}

export interface DocxDocument {
  id: string;
  title: string;
  author: string;
  created_at: string;
  updated_at: string;
  section: SectionProperties;
  body: BlockElement[];
  comments?: Record<string, CommentData>;
  bookmarks?: Record<string, { id?: string; name: string; block_idx: number; run_idx?: number; text?: string }>;
  citations?: Record<string, CitationSource>;
  citation_style?: string;
  index_entries?: IndexEntry[];
  authorities?: AuthorityEntry[];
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
  measureCtx.font = `${boldStr}${italicStr}${fontSizePx}px "${cleanFamily}", Calibri, "Segoe UI Emoji", "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", "Cambria Math", "Segoe UI", sans-serif`;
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
    comments: {},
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
      comments: [],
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
      if (block.breakPage) {
        currentPage = createNewPage();
        currentColumn = 0;
        cursorY = marginTopPx;
        continue;
      } else {
        // Visual Page Break Divider Line
        const style = block.style || 'dotted';
        if (cursorY + 32 > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
        }
        const colLeft = getColumnLeft(currentColumn);
        const colW = columnWidthPx;
        const lineY = cursorY + 14;
        const badgeW = 130;
        const badgeH = 18;
        const badgeX = Math.round(colLeft + (colW - badgeW) / 2);
        const badgeY = Math.round(lineY - badgeH / 2);

        // Left line segment
        currentPage.items.push({
          type: 'Line',
          x1: colLeft,
          y1: lineY,
          x2: badgeX - 8,
          y2: lineY,
          stroke_color: '#94a3b8',
          stroke_width: style === 'solid' ? 2 : 1.5,
          dashed: style === 'dotted',
        });

        // Centered badge background
        currentPage.items.push({
          type: 'Rect',
          x: badgeX,
          y: badgeY,
          width: badgeW,
          height: badgeH,
          fill_color: '#f8fafc',
          stroke_color: '#cbd5e1',
          stroke_width: 1,
        });

        // Centered badge text
        const badgeText = style === 'solid' ? '— Page Break —' : '··· Page Break ···';
        currentPage.items.push({
          type: 'Text',
          id: `pb_${blockIdx}`,
          x: badgeX + 12,
          y: badgeY + 13,
          text: badgeText,
          font_family: 'monospace',
          font_size_px: 10,
          bold: true,
          italic: false,
          underline: false,
          strikethrough: false,
          color: '#64748b',
          block_idx: blockIdx,
          run_idx: 0,
          char_start: 0,
          width_px: badgeW - 24,
          height_px: badgeH,
        });

        // Right line segment
        currentPage.items.push({
          type: 'Line',
          x1: badgeX + badgeW + 8,
          y1: lineY,
          x2: colLeft + colW,
          y2: lineY,
          stroke_color: '#94a3b8',
          stroke_width: style === 'solid' ? 2 : 1.5,
          dashed: style === 'dotted',
        });

        cursorY = lineY + 18;
        continue;
      }
    }

    if (block.type === 'column_break') {
      if (doc.section.columns < 2) {
        doc.section.columns = 2;
      }
      advanceToNextPageOrColumn();
      continue;
    }

    if (block.type === 'image') {
      const img = block.data;
      const displayW = Math.min(img.width_px, columnWidthPx);
      const displayH = (img.height_px * displayW) / (img.width_px || 1);
      const wrap = img.wrapMode || 'inline';

      let imgX = getColumnLeft(currentColumn);
      let imgY = cursorY;

      if (img.position) {
        if (img.position.alignH === 'left') {
          imgX = marginLeftPx;
        } else if (img.position.alignH === 'center') {
          imgX = Math.round((pageWidthPx - displayW) / 2);
        } else if (img.position.alignH === 'right') {
          imgX = pageWidthPx - marginRightPx - displayW;
        } else if (img.position.x !== undefined) {
          imgX = img.position.x;
        }

        if (img.position.alignV === 'top') {
          imgY = marginTopPx;
        } else if (img.position.alignV === 'middle') {
          imgY = Math.round((pageHeightPx - displayH) / 2);
        } else if (img.position.alignV === 'bottom') {
          imgY = pageHeightPx - marginBottomPx - displayH;
        } else if (img.position.y !== undefined) {
          imgY = img.position.y;
        }
      }

      if (wrap !== 'behind' && wrap !== 'in_front') {
        if (cursorY + displayH > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
          imgY = cursorY;
        }
      }

      currentPage.items.push({
        type: 'Image',
        id: img.id,
        x: imgX,
        y: imgY,
        width: displayW,
        height: displayH,
        src: img.src,
        alt: img.alt || '',
        styleId: img.styleId,
        borderColor: img.borderColor,
        borderWidth: img.borderWidth,
        borderStyle: img.borderStyle,
        effectId: img.effectId,
        brightness: img.brightness,
        contrast: img.contrast,
        colorPreset: img.colorPreset,
        artisticEffect: img.artisticEffect,
        crop: img.crop,
        wrapMode: wrap,
        rotation: img.rotation,
        flipH: img.flipH,
        flipV: img.flipV,
        opacity: img.opacity,
        zIndex: img.zIndex,
        vectorSvg: img.vectorSvg,
      });

      if (wrap !== 'behind' && wrap !== 'in_front') {
        cursorY = Math.max(cursorY, imgY + displayH + 16);
      }
      continue;
    }

    if (block.type === 'illustration') {
      const ill = block.data;
      const displayW = ill.wrapMode === 'inline' && !ill.position?.x
        ? Math.min(ill.width_px || 540, columnWidthPx)
        : (ill.width_px || 540);
      const displayH = ill.height_px || 240;
      const wrap = ill.wrapMode || 'inline';

      let illX = getColumnLeft(currentColumn);
      let illY = cursorY;

      if (ill.position) {
        if (ill.position.alignH === 'left') {
          illX = marginLeftPx;
        } else if (ill.position.alignH === 'center') {
          illX = Math.round((pageWidthPx - displayW) / 2);
        } else if (ill.position.alignH === 'right') {
          illX = pageWidthPx - marginRightPx - displayW;
        } else if (ill.position.x !== undefined) {
          illX = ill.position.x;
        }

        if (ill.position.alignV === 'top') {
          illY = marginTopPx;
        } else if (ill.position.alignV === 'middle') {
          illY = Math.round((pageHeightPx - displayH) / 2);
        } else if (ill.position.alignV === 'bottom') {
          illY = pageHeightPx - marginBottomPx - displayH;
        } else if (ill.position.y !== undefined) {
          illY = ill.position.y;
        }
      }

      if (wrap !== 'behind' && wrap !== 'in_front') {
        if (cursorY + displayH > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
          illY = cursorY;
        }
      }

      currentPage.items.push({
        type: 'Illustration',
        id: ill.id,
        illustrationType: ill.illustrationType,
        x: illX,
        y: illY,
        width: displayW,
        height: displayH,
        html: ill.html,
        data: ill.data,
        wrapMode: wrap,
        rotation: ill.rotation,
        flipH: ill.flipH,
        flipV: ill.flipV,
        opacity: ill.opacity,
        zIndex: ill.zIndex,
        vectorSvg: ill.vectorSvg,
      });

      if (wrap !== 'behind' && wrap !== 'in_front') {
        cursorY = Math.max(cursorY, illY + displayH + 16);
      }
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

          const preset = tbl.style_preset || 'plain_grid';
          const isHeader = (styleOptions.headerRow !== false && rIdx === 0);
          const isTotal = (Boolean(styleOptions.totalRow) && rIdx === tbl.rows.length - 1);
          const isFirstCol = (Boolean(styleOptions.firstColumn) && cIdx === 0);
          const isLastCol = (Boolean(styleOptions.lastColumn) && cIdx === row.cells.length - 1);
          const isBandedRow = (Boolean(styleOptions.bandedRows) && rIdx % 2 === 1 && !isHeader && !isTotal);
          const isBandedCol = (Boolean(styleOptions.bandedColumns) && cIdx % 2 === 1 && !isFirstCol && !isLastCol);

          let cellFill = cell.shading;
          if (!cellFill) {
            if (isHeader) {
              if (preset === 'accent_header' || preset === 'accent_banded') {
                cellFill = themeColor;
              } else if (preset === 'dark_slate') {
                cellFill = '#1E293B';
              } else if (preset === 'light_grid') {
                cellFill = `${themeColor}18`;
              } else if (preset === 'list_table') {
                cellFill = `${themeColor}10`;
              } else if (preset === 'borderless') {
                cellFill = 'transparent';
              } else {
                cellFill = `${themeColor}22`;
              }
            } else if (isTotal) {
              cellFill = `${themeColor}18`;
            } else if (isFirstCol) {
              cellFill = `${themeColor}0F`;
            } else if (isLastCol) {
              cellFill = `${themeColor}14`;
            } else if (isBandedRow) {
              if (preset === 'accent_banded') {
                cellFill = `${themeColor}10`;
              } else if (preset === 'dark_slate') {
                cellFill = '#F1F5F9';
              } else if (preset === 'light_shading') {
                cellFill = `${themeColor}0A`;
              } else {
                cellFill = '#F8FAFC';
              }
            } else if (isBandedCol) {
              cellFill = `${themeColor}0A`;
            } else {
              cellFill = preset === 'borderless' ? 'transparent' : '#FFFFFF';
            }
          }

          let defaultEdges: { top?: boolean; bottom?: boolean; left?: boolean; right?: boolean } | null = null;
          let defaultStroke = cell.border_color || '#CBD5E1';
          let defaultWidth = cell.border_width_pt || 1;

          if (preset === 'borderless') {
            defaultStroke = 'transparent';
            defaultEdges = { top: false, bottom: false, left: false, right: false };
          } else if (preset === 'list_table') {
            defaultEdges = { top: true, bottom: true, left: false, right: false };
          } else if (preset === 'light_grid') {
            defaultStroke = `${themeColor}38`;
          }

          currentPage.items.push({
            type: 'Rect',
            x: cellX,
            y: cursorY,
            width: colWidth,
            height: rowHeight,
            fill_color: cellFill,
            stroke_color: defaultStroke,
            stroke_width: defaultWidth,
            border_edges: cell.border_edges ?? defaultEdges,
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
            const isLastColBold = (cIdx === row.cells.length - 1 && styleOptions.lastColumn);
            const runBold = Boolean(r.bold || isHeaderBold || isTotalBold || isFirstColBold || isLastColBold);

            let runColor = r.color || '#1E293B';
            if (isHeader && (preset === 'accent_header' || preset === 'accent_banded' || preset === 'dark_slate')) {
              runColor = '#FFFFFF';
            }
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
              color: runColor,
              highlight: r.highlight || null,
              text_effect: r.text_effect || null,
              bookmark_name: r.bookmark_name || null,
              link_url: r.link_url || null,
              comment_id: r.comment_id || null,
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

      const isBoxed = Boolean(p.is_textbox || p.background_color || (p.border && p.border !== 'none'));
      const padX = isBoxed ? (p.padding_pt ? ptToPx(p.padding_pt) : (p.is_textbox ? 16 : 8)) : 0;
      const padY = isBoxed ? (p.padding_pt ? ptToPx(p.padding_pt) * 0.75 : (p.is_textbox ? 12 : 4)) : 0;

      const hasAnyText = p.runs.some((r) => r.text.length > 0);
      if (!hasAnyText) {
        const primaryRun = p.runs[0] || createDefaultRun('');
        const fontSizePx = ptToPx(primaryRun.font_size_pt);
        const lineHeight = fontSizePx * lineMultiplier;
        const totalBoxHeight = lineHeight + padY * 2;

        if (cursorY + totalBoxHeight > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
        }

        const colLeft = getColumnLeft(currentColumn);
        const boxLeft = colLeft + indentLeft;
        const boxRight = colLeft + columnWidthPx - indentRight;
        const boxWidth = Math.max(80, boxRight - boxLeft);

        if (isBoxed) {
          const strokeWidth = p.border_width_pt ? ptToPx(p.border_width_pt) : (p.is_textbox ? 1.5 : 1);
          const strokeColor = (p.border && p.border !== 'none') ? (p.border_color || '#CBD5E1') : (p.is_textbox ? '#CBD5E1' : null);
          const fillColor = p.background_color || (p.is_textbox ? '#FFFFFF' : null);

          currentPage.items.push({
            type: 'Rect',
            x: boxLeft,
            y: cursorY,
            width: boxWidth,
            height: totalBoxHeight,
            fill_color: fillColor,
            stroke_color: strokeColor,
            stroke_width: strokeWidth,
            radius: p.is_textbox ? 8 : 4,
            shadow: Boolean(p.is_textbox),
            block_idx: blockIdx,
          });

          // Draw left accent bar if sidebar or quote style
          const edges = p.border_edges;
          if (edges && edges.left && !edges.top && !edges.bottom && !edges.right) {
            const accentColor = p.border_color || '#2563EB';
            const accentWidth = Math.max(3.5, strokeWidth);
            currentPage.items.push({
              type: 'Rect',
              x: boxLeft,
              y: cursorY,
              width: accentWidth,
              height: totalBoxHeight,
              fill_color: accentColor,
              stroke_color: null,
              stroke_width: 0,
              radius: p.is_textbox ? 4 : 0,
              block_idx: blockIdx,
            });
          }
        }

        const startX = boxLeft + padX;
        const baselineY = cursorY + padY + fontSizePx * 0.85;

        if (p.list_type) {
          const bulletStr = p.list_type === 'number' ? `${listNumberCounter}.` : '•';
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

        const placeholderText = primaryRun.placeholder || p.placeholder || (p.is_textbox ? 'Type your text here...' : null);

        currentPage.items.push({
          type: 'Text',
          id: `${p.id}-empty`,
          x: startX,
          y: baselineY,
          text: '',
          placeholder: placeholderText,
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

        cursorY += totalBoxHeight + spaceAfter;
        continue;
      }

      const lines: LayoutLine[] = [];
      let curLineFrags: LineFragment[] = [];
      let curLineWidth = 0;
      let curLineMaxFontSize = 14;

      const isFirstLine = lines.length === 0;
      let effectiveMaxWidth = columnWidthPx - indentLeft - indentRight - padX * 2 - (isFirstLine ? firstLineIndent : 0);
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

        const isBookmarkTag = Boolean(
          run.bookmark_name &&
          run.text &&
          (
            run.text.startsWith('[') ||
            run.text.endsWith(']') ||
            run.text.includes('🔖') ||
            run.text.includes('🏷')
          )
        );
        const words = isBookmarkTag ? [text] : text.split(/(?<=\s)/);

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

      const colLeft = getColumnLeft(currentColumn);
      const boxLeft = colLeft + indentLeft;
      const boxRight = colLeft + columnWidthPx - indentRight;
      const boxWidth = Math.max(80, boxRight - boxLeft);
      const totalLinesHeight = lines.reduce((acc, l) => acc + l.height, 0);
      const totalBoxHeight = isBoxed ? (totalLinesHeight + padY * 2) : totalLinesHeight;

      if (cursorY + totalBoxHeight > marginTopPx + totalContentHeight) {
        advanceToNextPageOrColumn();
      }

      if (isBoxed) {
        const strokeWidth = p.border_width_pt ? ptToPx(p.border_width_pt) : (p.is_textbox ? 1.5 : 1);
        const strokeColor = (p.border && p.border !== 'none') ? (p.border_color || '#CBD5E1') : (p.is_textbox ? '#CBD5E1' : null);
        const fillColor = p.background_color || (p.is_textbox ? '#FFFFFF' : null);

        currentPage.items.push({
          type: 'Rect',
          x: boxLeft,
          y: cursorY,
          width: boxWidth,
          height: totalBoxHeight,
          fill_color: fillColor,
          stroke_color: strokeColor,
          stroke_width: strokeWidth,
          radius: p.is_textbox ? 8 : 4,
          shadow: Boolean(p.is_textbox),
          block_idx: blockIdx,
        });

        // Draw left accent bar if sidebar or quote style
        const edges = p.border_edges;
        if (edges && edges.left && !edges.top && !edges.bottom && !edges.right) {
          const accentColor = p.border_color || '#2563EB';
          const accentWidth = Math.max(3.5, strokeWidth);
          currentPage.items.push({
            type: 'Rect',
            x: boxLeft,
            y: cursorY,
            width: accentWidth,
            height: totalBoxHeight,
            fill_color: accentColor,
            stroke_color: null,
            stroke_width: 0,
            radius: p.is_textbox ? 4 : 0,
            block_idx: blockIdx,
          });
        }
      }

      let lineCursorY = cursorY + padY;
      for (let lIdx = 0; lIdx < lines.length; lIdx++) {
        const line = lines[lIdx];

        let lineX = colLeft + indentLeft + padX + (lIdx === 0 ? firstLineIndent : 0);

        const availWidth = columnWidthPx - indentLeft - indentRight - padX * 2 - (lIdx === 0 ? firstLineIndent : 0);
        if (line.align === 'center') {
          lineX += Math.max(0, (availWidth - line.width) / 2);
        } else if (line.align === 'right') {
          lineX += Math.max(0, availWidth - line.width);
        }

        if (line.isBullet) {
          const bulletStr = p.list_type === 'number' ? `${listNumberCounter}.` : '•';
          const bulletW = measureText(bulletStr, 'Calibri', 11, false, false);
          currentPage.items.push({
            type: 'Bullet',
            x: Math.max(marginLeftPx, lineX - bulletW - 6),
            y: lineCursorY + line.ascent,
            text: bulletStr,
            font_size_px: line.bulletFontSizePx || 14,
            color: '#1E293B',
          });
        }

        let fragX = lineX;
        for (let fIdx = 0; fIdx < line.fragments.length; fIdx++) {
          const frag = line.fragments[fIdx];
          const baselineY = lineCursorY + line.ascent;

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
            bookmark_name: frag.run.bookmark_name || null,
            link_url: frag.run.link_url || null,
            comment_id: frag.run.comment_id || null,
            block_idx: frag.block_idx,
            run_idx: frag.run_idx,
            char_start: frag.char_start,
            width_px: frag.width,
            height_px: line.height,
          });

          if (frag.run.comment_id) {
            const cId = frag.run.comment_id;
            if (!currentPage.comments) currentPage.comments = [];
            const existing = currentPage.comments.find((c) => c.id === cId);
            const anchorX = Math.round(fragX + frag.width + 4);
            const anchorY = Math.round(baselineY - frag.fontSizePx * 0.4);
            if (!existing) {
              const meta = doc.comments ? doc.comments[cId] : null;
              currentPage.comments.push({
                id: cId,
                x: anchorX,
                y: anchorY,
                author: meta?.author || 'Reviewer',
                date: meta?.date || 'Just now',
                text: meta?.text || 'Comment',
                selectedText: meta?.selectedText || (frag.text ? frag.text.trim() : undefined),
              });
            } else {
              existing.x = Math.max(existing.x, anchorX);
              existing.y = anchorY;
            }
          }

          fragX += frag.width;
        }

        lineCursorY += line.height;
      }

      cursorY += totalBoxHeight + spaceAfter;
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
      const p = parsed.createElement('p');
      for (const n of inlineGroup) {
        p.appendChild(n);
      }
      normalizedNodes.push(p);
      inlineGroup = [];
    }
  };

  for (const node of bodyNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent && node.textContent.length > 0) {
        inlineGroup.push(node);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();
      const isBlock =
        blockTagNames.has(tag) ||
        el.classList.contains('page-break') ||
        el.classList.contains('column-break') ||
        el.classList.contains('docx-page-break-divider') ||
        el.classList.contains('smartart-container') ||
        el.classList.contains('chart-container') ||
        el.classList.contains('doc-math-equation') ||
        el.classList.contains('doc-drawing-wrapper') ||
        tag === 'img';

      if (!isBlock) {
        inlineGroup.push(node);
      } else {
        flushInlineGroup();
        normalizedNodes.push(node);
      }
    }
  }
  flushInlineGroup();

  for (const node of normalizedNodes) {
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

      // Detect Breaks (Column Break, Page Break)
      if (el.classList.contains('column-break') || (el as HTMLElement).style.breakAfter === 'column') {
        doc.body.push({ type: 'column_break' });
        continue;
      }
      if (
        el.classList.contains('docx-page-break-divider') ||
        el.hasAttribute('data-page-break') ||
        el.classList.contains('page-break') ||
        (el as HTMLElement).style.breakAfter === 'page' ||
        (el as HTMLElement).style.pageBreakAfter === 'always'
      ) {
        const isDivider = el.classList.contains('docx-page-break-divider') || el.hasAttribute('data-page-break');
        const style = (el.getAttribute('data-style') as 'dotted' | 'solid') || (el.classList.contains('solid') ? 'solid' : 'dotted');
        const breakPage = el.getAttribute('data-break-page') === 'true' || (!isDivider);
        doc.body.push({ type: 'page_break', style, breakPage });
        continue;
      }

      // Detect Equations (doc-math-equation, doc-math-inline, data-latex, katex)
      if (
        el.classList.contains('doc-math-equation') ||
        el.classList.contains('doc-math-inline') ||
        el.hasAttribute('data-latex') ||
        el.classList.contains('katex') ||
        Boolean(el.querySelector('.katex'))
      ) {
        const rawLatex = el.getAttribute('data-latex')
          ? decodeURIComponent(el.getAttribute('data-latex')!)
          : el.textContent?.trim() || 'f(x)';

        let renderedMath = el.innerHTML || el.outerHTML;
        try {
          renderedMath = katex.renderToString(rawLatex, {
            displayMode: !el.classList.contains('doc-math-inline'),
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
        el.classList.contains('doc-illustration') ||
        el.classList.contains('smartart-container') ||
        el.classList.contains('chart-container') ||
        el.classList.contains('doc-drawing-wrapper') ||
        el.hasAttribute('data-illustration-type')
      ) {
        const illType = (el.getAttribute('data-illustration-type') ||
          (el.classList.contains('smartart-container') ? 'smartart' :
           el.classList.contains('chart-container') ? 'chart' :
           el.classList.contains('doc-drawing-wrapper') ? 'drawing' : 'smartart')) as 'smartart' | 'chart' | 'drawing' | 'icon';

        let rawData: any = null;
        const dataAttr = el.getAttribute('data-illustration-data');
        if (dataAttr) {
          try {
            rawData = JSON.parse(decodeURIComponent(dataAttr));
          } catch {}
        }
        if (illType === 'smartart') {
          if (!rawData) rawData = {};
          const themeAttr = el.getAttribute('data-theme') || el.querySelector('[data-theme]')?.getAttribute('data-theme');
          if (themeAttr && !rawData.theme) rawData.theme = themeAttr;
          const layoutAttr = el.getAttribute('data-layout') || el.querySelector('[data-layout]')?.getAttribute('data-layout');
          if (layoutAttr && !rawData.layout) rawData.layout = layoutAttr;
        }
        const w = parseFloat(el.style.width) || (illType === 'chart' ? 560 : 540);
        const h = parseFloat(el.style.height) || (illType === 'chart' ? 280 : 240);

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
      const childImg = el.querySelector('img');
      if (childImg && el.childNodes.length <= 3 && !el.textContent?.trim()) {
        const isDrawing = childImg.alt?.includes('Drawing Canvas') || el.classList.contains('doc-drawing-wrapper');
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

      const p = createDefaultParagraph('');
      if (tag === 'h1') p.heading_level = 1;
      else if (tag === 'h2') p.heading_level = 2;
      else if (tag === 'h3') p.heading_level = 3;

      if (el.style.textAlign === 'center') p.alignment = 'center';
      else if (el.style.textAlign === 'right') p.alignment = 'right';
      else if (el.style.textAlign === 'justify') p.alignment = 'justify';

      if (el.style.marginTop) {
        const mt = parseFloat(el.style.marginTop);
        if (!isNaN(mt)) p.spacing_before_twips = Math.round(mt * 15);
      }
      if (el.style.marginBottom) {
        const mb = parseFloat(el.style.marginBottom);
        if (!isNaN(mb)) p.spacing_after_twips = Math.round(mb * 15);
      }
      if (el.style.lineHeight) {
        const lh = parseFloat(el.style.lineHeight);
        if (!isNaN(lh)) p.line_spacing_multiplier = lh > 3 ? lh / 16 : lh;
      }
      if (el.style.paddingLeft || el.style.marginLeft) {
        const pl = parseFloat(el.style.paddingLeft || el.style.marginLeft);
        if (!isNaN(pl)) p.indent_left_twips = Math.round(pl * 15);
      }
      if (el.style.textIndent) {
        const ti = parseFloat(el.style.textIndent);
        if (!isNaN(ti)) p.first_line_twips = Math.round(ti * 15);
      }
      if (el.style.backgroundColor && el.style.backgroundColor !== 'transparent') {
        p.background_color = el.style.backgroundColor;
      }

      const runs: Run[] = [];
      const walkChildren = (parent: Node, inherited?: Partial<Run>) => {
        parent.childNodes.forEach((child) => {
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

            if (cTag === 'br') {
              runs.push(createDefaultRun('\n'));
              return;
            }

            const currentStyle: Partial<Run> = { ...(inherited || {}) };
            if (cTag === 'strong' || cTag === 'b' || cEl.style.fontWeight === 'bold') currentStyle.bold = true;
            if (cTag === 'em' || cTag === 'i' || cEl.style.fontStyle === 'italic') currentStyle.italic = true;
            if (cTag === 'u' || cEl.style.textDecoration?.includes('underline')) currentStyle.underline = true;
            if (cTag === 'a') {
              currentStyle.underline = true;
              currentStyle.color = '#185ABD';
              currentStyle.link_url = cEl.getAttribute('href') || '';
            }
            if (cEl.classList.contains('doc-bookmark') || cEl.hasAttribute('data-bookmark-name')) {
              currentStyle.bookmark_name = cEl.getAttribute('data-bookmark-name') || cEl.id.replace('bookmark-', '') || 'bookmark';
            }
            if (cEl.classList.contains('doc-comment-highlight') || cEl.hasAttribute('data-comment')) {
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
            if (cTag === 's' || cTag === 'del' || cTag === 'strike' || cEl.style.textDecoration?.includes('line-through')) currentStyle.strikethrough = true;
            if (cTag === 'sub') currentStyle.subscript = true;
            if (cTag === 'sup') currentStyle.superscript = true;
            if (cEl.style.color) currentStyle.color = cEl.style.color;
            if (cEl.style.backgroundColor) currentStyle.highlight = cEl.style.backgroundColor;
            if (cEl.style.fontFamily) {
              currentStyle.font_family = cEl.style.fontFamily.replace(/['"]/g, '').split(',')[0].trim();
            }
            if (cEl.style.fontSize) {
              const fs = parseFloat(cEl.style.fontSize);
              if (!isNaN(fs)) {
                currentStyle.font_size_pt = cEl.style.fontSize.includes('px') ? Math.round(fs * 0.75) : Math.round(fs);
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
      if (block.breakPage) {
        parts.push('<div class="page-break" data-break-page="true" style="page-break-before: always;"></div>');
      } else {
        const borderClass =
          block.style === 'solid'
            ? 'border-t-2 border-solid border-slate-400'
            : 'border-t-2 border-dotted border-slate-400';
        const label = block.style === 'solid' ? '———— Page Break ————' : '···· Page Break ····';
        parts.push(
          `<div class="docx-page-break-divider page-break my-4 flex items-center gap-3 select-none py-1" contenteditable="false" data-page-break="true" data-style="${block.style || 'dotted'}"><div class="flex-1 ${borderClass}"></div><span class="text-[10px] font-mono font-bold tracking-widest uppercase text-slate-500 bg-slate-100 px-3 py-0.5 rounded border border-slate-300 shadow-2xs">${label}</span><div class="flex-1 ${borderClass}"></div></div>`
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
  public tableCellSelection: TableCellRange | null = null;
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
            if (run.bookmark_name || run.link_url) {
              const bm = run.bookmark_name;
              if (bm && this.document.bookmarks) {
                delete this.document.bookmarks[bm];
              }
              block.data.runs.splice(start.run_idx, 1);
              if (block.data.runs.length === 0) {
                block.data.runs.push(createDefaultRun(''));
              }
            } else {
              run.text = run.text.substring(0, start.char_offset) + run.text.substring(end.char_offset);
            }
          }
        } else {
          const firstRun = block.data.runs[start.run_idx];
          if (firstRun) {
            if (firstRun.bookmark_name || firstRun.link_url) {
              const bm = firstRun.bookmark_name;
              if (bm && this.document.bookmarks) delete this.document.bookmarks[bm];
              firstRun.text = '';
            } else {
              firstRun.text = firstRun.text.substring(0, start.char_offset);
            }
          }
          const lastRun = block.data.runs[end.run_idx];
          if (lastRun) {
            if (lastRun.bookmark_name || lastRun.link_url) {
              const bm = lastRun.bookmark_name;
              if (bm && this.document.bookmarks) delete this.document.bookmarks[bm];
              lastRun.text = '';
            } else {
              lastRun.text = lastRun.text.substring(end.char_offset);
            }
          }
          if (end.run_idx > start.run_idx + 1) {
            const removed = block.data.runs.splice(start.run_idx + 1, end.run_idx - start.run_idx - 1);
            for (const r of removed) {
              if (r.bookmark_name && this.document.bookmarks) {
                delete this.document.bookmarks[r.bookmark_name];
              }
            }
          }
          block.data.runs = block.data.runs.filter((r) => r.text.length > 0);
          if (block.data.runs.length === 0) {
            block.data.runs.push(createDefaultRun(''));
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

      if ((run.bookmark_name || run.link_url) && this.caret.char_offset >= run.text.length) {
        const nextRun = block.data.runs[this.caret.run_idx + 1];
        if (nextRun && !nextRun.bookmark_name && !nextRun.link_url) {
          this.caret.run_idx += 1;
          this.caret.char_offset = 0;
          run = nextRun;
        } else {
          const plainRun = createDefaultRun('');
          block.data.runs.splice(this.caret.run_idx + 1, 0, plainRun);
          this.caret.run_idx += 1;
          this.caret.char_offset = 0;
          run = plainRun;
        }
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
          let deleteCount = 1;
          if (offset >= 2) {
            const high = run.text.charCodeAt(offset - 2);
            const low = run.text.charCodeAt(offset - 1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              deleteCount = 2;
            }
          }
          run.text = run.text.substring(0, offset - deleteCount) + run.text.substring(offset);
          this.caret.char_offset = offset - deleteCount;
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
      const isCurrentEmpty =
        block.data.runs.length === 0 || block.data.runs.every((r) => !r.text || r.text.length === 0);

      if (isCurrentEmpty && this.caret.block_idx > 0) {
        const prevBlock = this.document.body[this.caret.block_idx - 1];
        if (prevBlock && prevBlock.type === 'page_break') {
          this.document.body.splice(this.caret.block_idx - 1, 2);
          const targetIdx = Math.max(0, this.caret.block_idx - 2);
          this.caret.block_idx = targetIdx;
          const targetBlock = this.document.body[targetIdx];
          if (targetBlock && targetBlock.type === 'paragraph') {
            const lastRunIdx = Math.max(0, targetBlock.data.runs.length - 1);
            const lastRun = targetBlock.data.runs[lastRunIdx];
            this.caret.run_idx = lastRunIdx;
            this.caret.char_offset = lastRun ? lastRun.text.length : 0;
          } else {
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
          if (this.document.body.length === 0) {
            this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
            this.caret.block_idx = 0;
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
          this.refreshLayout();
          return {
            caret: this.getCaretRect(),
            pages: this.pages,
          };
        }
      }

      const run = block.data.runs[this.caret.run_idx];

      // If the current run is a bookmark tag or a link, delete it at once as an atomic unit
      if (run && (run.bookmark_name || run.link_url)) {
        const bmToRemove = run.bookmark_name;
        block.data.runs.splice(this.caret.run_idx, 1);
        if (bmToRemove && this.document.bookmarks) {
          delete this.document.bookmarks[bmToRemove];
        }
        if (block.data.runs.length === 0) {
          block.data.runs.push(createDefaultRun(''));
          this.caret.run_idx = 0;
          this.caret.char_offset = 0;
        } else {
          this.caret.run_idx = Math.max(0, this.caret.run_idx - 1);
          const prevRun = block.data.runs[this.caret.run_idx];
          this.caret.char_offset = prevRun ? prevRun.text.length : 0;
        }
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      }

      // If at start of current run, check if previous run is a bookmark or link to delete at once
      if (this.caret.char_offset === 0 && this.caret.run_idx > 0) {
        const prevRun = block.data.runs[this.caret.run_idx - 1];
        if (prevRun && (prevRun.bookmark_name || prevRun.link_url)) {
          const bmToRemove = prevRun.bookmark_name;
          block.data.runs.splice(this.caret.run_idx - 1, 1);
          if (bmToRemove && this.document.bookmarks) {
            delete this.document.bookmarks[bmToRemove];
          }
          this.caret.run_idx = Math.max(0, this.caret.run_idx - 1);
          this.caret.char_offset = 0;
          this.refreshLayout();
          return {
            caret: this.getCaretRect(),
            pages: this.pages,
          };
        }
      }

      if (run && this.caret.char_offset > 0) {
        const offset = Math.min(this.caret.char_offset, run.text.length);
        let deleteCount = 1;
        if (offset >= 2) {
          const high = run.text.charCodeAt(offset - 2);
          const low = run.text.charCodeAt(offset - 1);
          if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
            deleteCount = 2;
          }
        }
        run.text = run.text.substring(0, offset - deleteCount) + run.text.substring(offset);
        this.caret.char_offset = offset - deleteCount;
      } else if (this.caret.run_idx > 0) {
        if (run && run.text.length === 0) {
          block.data.runs.splice(this.caret.run_idx, 1);
        }
        this.caret.run_idx -= 1;
        const prevRun = block.data.runs[this.caret.run_idx];
        if (prevRun && prevRun.text.length > 0) {
          let deleteCount = 1;
          const len = prevRun.text.length;
          if (len >= 2) {
            const high = prevRun.text.charCodeAt(len - 2);
            const low = prevRun.text.charCodeAt(len - 1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              deleteCount = 2;
            }
          }
          prevRun.text = prevRun.text.slice(0, -deleteCount);
          this.caret.char_offset = prevRun.text.length;
        } else {
          this.caret.char_offset = 0;
        }
      } else if (this.caret.run_idx === 0 && this.caret.char_offset === 0 && block.data.indent_left_twips && block.data.indent_left_twips > 0) {
        // Backspace at beginning of indented paragraph decreases indent by 720 twips (0.5 in)
        block.data.indent_left_twips = Math.max(0, block.data.indent_left_twips - 720);
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      } else if (this.caret.run_idx === 0 && this.caret.char_offset === 0 && block.data.list_type) {
        // Backspace at beginning of bulleted/numbered paragraph removes list formatting
        block.data.list_type = null;
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      } else if (this.caret.block_idx > 0) {
        const prevBlock = this.document.body[this.caret.block_idx - 1];
        if (prevBlock && prevBlock.type === 'page_break') {
          if (isCurrentEmpty) {
            this.document.body.splice(this.caret.block_idx - 1, 2);
            const targetIdx = Math.max(0, this.caret.block_idx - 2);
            this.caret.block_idx = targetIdx;
            const targetBlock = this.document.body[targetIdx];
            if (targetBlock && targetBlock.type === 'paragraph') {
              const lastRunIdx = Math.max(0, targetBlock.data.runs.length - 1);
              const lastRun = targetBlock.data.runs[lastRunIdx];
              this.caret.run_idx = lastRunIdx;
              this.caret.char_offset = lastRun ? lastRun.text.length : 0;
            } else {
              this.caret.run_idx = 0;
              this.caret.char_offset = 0;
            }
            if (this.document.body.length === 0) {
              this.document.body.push({ type: 'paragraph', data: createDefaultParagraph('') });
              this.caret.block_idx = 0;
              this.caret.run_idx = 0;
              this.caret.char_offset = 0;
            }
          } else {
            this.document.body.splice(this.caret.block_idx - 1, 1);
            this.caret.block_idx -= 1;
            this.caret.run_idx = 0;
            this.caret.char_offset = 0;
          }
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
          let deleteCount = 1;
          if (offset + 1 < run.text.length) {
            const high = run.text.charCodeAt(offset);
            const low = run.text.charCodeAt(offset + 1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              deleteCount = 2;
            }
          }
          run.text = run.text.substring(0, offset) + run.text.substring(offset + deleteCount);
        } else if (this.caret.run_idx + 1 < p.runs.length) {
          const nextRun = p.runs[this.caret.run_idx + 1];
          if (nextRun.text.length > 0) {
            let deleteCount = 1;
            if (nextRun.text.length >= 2) {
              const high = nextRun.text.charCodeAt(0);
              const low = nextRun.text.charCodeAt(1);
              if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
                deleteCount = 2;
              }
            }
            nextRun.text = nextRun.text.substring(deleteCount);
          }
        }
        this.refreshLayout();
      }
    } else if (block && block.type === 'paragraph') {
      const run = block.data.runs[this.caret.run_idx];

      // If current run is a bookmark tag or a link, delete it at once as an atomic unit
      if (run && (run.bookmark_name || run.link_url)) {
        const bmToRemove = run.bookmark_name;
        block.data.runs.splice(this.caret.run_idx, 1);
        if (bmToRemove && this.document.bookmarks) {
          delete this.document.bookmarks[bmToRemove];
        }
        if (block.data.runs.length === 0) {
          block.data.runs.push(createDefaultRun(''));
        }
        this.caret.run_idx = Math.min(this.caret.run_idx, block.data.runs.length - 1);
        this.caret.char_offset = 0;
        this.refreshLayout();
        return {
          caret: this.getCaretRect(),
          pages: this.pages,
        };
      }

      // If at end of current run, check if next run is a bookmark or link to delete at once
      if (run && this.caret.char_offset >= run.text.length && this.caret.run_idx + 1 < block.data.runs.length) {
        const nextRun = block.data.runs[this.caret.run_idx + 1];
        if (nextRun && (nextRun.bookmark_name || nextRun.link_url)) {
          const bmToRemove = nextRun.bookmark_name;
          block.data.runs.splice(this.caret.run_idx + 1, 1);
          if (bmToRemove && this.document.bookmarks) {
            delete this.document.bookmarks[bmToRemove];
          }
          this.refreshLayout();
          return {
            caret: this.getCaretRect(),
            pages: this.pages,
          };
        }
      }

      if (run && this.caret.char_offset < run.text.length) {
        const offset = this.caret.char_offset;
        let deleteCount = 1;
        if (offset + 1 < run.text.length) {
          const high = run.text.charCodeAt(offset);
          const low = run.text.charCodeAt(offset + 1);
          if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
            deleteCount = 2;
          }
        }
        run.text = run.text.substring(0, offset) + run.text.substring(offset + deleteCount);
      } else if (this.caret.run_idx + 1 < block.data.runs.length) {
        const nextRun = block.data.runs[this.caret.run_idx + 1];
        if (nextRun.text.length > 0) {
          let deleteCount = 1;
          if (nextRun.text.length >= 2) {
            const high = nextRun.text.charCodeAt(0);
            const low = nextRun.text.charCodeAt(1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              deleteCount = 2;
            }
          }
          nextRun.text = nextRun.text.substring(deleteCount);
        }
      } else if (this.caret.block_idx + 1 < this.document.body.length) {
        const nextBlock = this.document.body[this.caret.block_idx + 1];
        if (nextBlock && nextBlock.type === 'page_break') {
          const nextNextBlock = this.document.body[this.caret.block_idx + 2];
          const isNextNextEmpty =
            nextNextBlock &&
            nextNextBlock.type === 'paragraph' &&
            (nextNextBlock.data.runs.length === 0 || nextNextBlock.data.runs.every((r) => !r.text || r.text.length === 0));

          if (isNextNextEmpty) {
            this.document.body.splice(this.caret.block_idx + 1, 2);
          } else {
            this.document.body.splice(this.caret.block_idx + 1, 1);
          }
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
        bookmark_name: undefined,
        link_url: offset >= currentRun.text.length ? undefined : currentRun.link_url,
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
        case 'comment':
          run.comment_id = value;
          run.highlight = '#FEF08A';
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

  public insertImage(
    src: string,
    width: number = 350,
    height: number = 220,
    options?: {
      alt?: string;
      wrapMode?: 'inline' | 'square' | 'tight' | 'top_bottom' | 'behind' | 'in_front';
      styleId?: string;
      rotation?: number;
      vectorSvg?: string;
    }
  ): PageDisplayList[] {
    this.pushUndoSnapshot();
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: 'image',
      data: {
        id: `img-${Date.now()}`,
        src,
        width_px: width,
        height_px: height,
        alt: options?.alt || 'Embedded Image',
        wrapMode: options?.wrapMode || 'inline',
        styleId: options?.styleId,
        rotation: options?.rotation,
        vectorSvg: options?.vectorSvg,
      },
    });

    this.caret.block_idx += 1;
    this.refreshLayout();
    return this.pages;
  }

  public insertIllustration(block: IllustrationBlock): PageDisplayList[] {
    this.pushUndoSnapshot();
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: 'illustration',
      data: block,
    });
    this.caret.block_idx += 1;
    this.refreshLayout();
    return this.pages;
  }

  public getIllustration(id: string): IllustrationBlock | undefined {
    for (const b of this.document.body) {
      if (b.type === 'illustration' && b.data.id === id) {
        return b.data;
      }
    }
    return undefined;
  }

  public deleteIllustration(id: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const idx = this.document.body.findIndex(
      (b) => b.type === 'illustration' && b.data.id === id
    );
    if (idx !== -1) {
      this.document.body.splice(idx, 1);
      if (this.caret.block_idx >= this.document.body.length) {
        this.caret.block_idx = Math.max(0, this.document.body.length - 1);
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateIllustration(id: string, updates: Partial<IllustrationBlock>): PageDisplayList[] {
    this.pushUndoSnapshot('Update Illustration');
    const ill = this.getIllustration(id);
    if (ill) {
      Object.assign(ill, updates);
      if (updates.position) {
        ill.position = { ...(ill.position || {}), ...updates.position };
      }
      const w = updates.width_px || ill.width_px || 540;
      const h = updates.height_px || ill.height_px || 240;
      if (ill.illustrationType === 'smartart' && ill.data) {
        ill.html = generateSmartArtHtml(
          ill.data.layout || 'basic_list',
          ill.data.theme || 'colorful',
          ill.data.items || DEFAULT_SMARTART_ITEMS,
          w,
          h
        );
      } else if (ill.illustrationType === 'chart' && ill.data) {
        ill.html = generateChartHtml(
          ill.data.type || 'column',
          ill.data.title,
          ill.data.showLegend,
          ill.data.legendPos,
          ill.data.showDataLabels,
          pxToPt(w),
          pxToPt(h),
          ill.data.data
        );
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateSmartArt(id?: string, layout?: string, theme?: string, items?: any[]): PageDisplayList[] {
    this.pushUndoSnapshot();
    let target: IllustrationBlock | undefined;
    if (id) {
      target = this.getIllustration(id);
    }
    if (!target) {
      target = this.document.body
        .filter((b): b is { type: 'illustration'; data: IllustrationBlock } => b.type === 'illustration' && b.data.illustrationType === 'smartart')
        .map((b) => b.data)
        .pop();
    }
    if (target) {
      const currentData = target.data || {};
      const newLayout = (layout || currentData.layout || 'basic_list') as any;
      const newTheme = theme || currentData.theme || 'colorful';
      const newItems = items || currentData.items || DEFAULT_SMARTART_ITEMS;
      const newHtml = generateSmartArtHtml(newLayout, newTheme, newItems, target.width_px || 540, target.height_px || 240);
      target.html = newHtml;
      target.data = {
        ...currentData,
        layout: newLayout,
        theme: newTheme,
        items: newItems,
      };
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateChart(id?: string, updates?: any): PageDisplayList[] {
    this.pushUndoSnapshot();
    let target: IllustrationBlock | undefined;
    if (id) {
      target = this.getIllustration(id);
    } else {
      target = this.document.body
        .filter((b): b is { type: 'illustration'; data: IllustrationBlock } => b.type === 'illustration' && b.data.illustrationType === 'chart')
        .map((b) => b.data)
        .pop();
    }
    if (target) {
      const currentData = target.data || {};
      const chartType = updates?.type || currentData.type || 'column';
      const title = updates?.title !== undefined ? updates.title : (currentData.title ?? 'Sales Performance');
      const showLegend = updates?.showLegend !== undefined ? updates.showLegend : (currentData.showLegend ?? true);
      const legendPos = updates?.legendPos || currentData.legendPos || 'right';
      const showDataLabels = updates?.showDataLabels !== undefined ? updates.showDataLabels : Boolean(currentData.showDataLabels);
      const categories = updates?.categories || currentData.categories || ['Q1', 'Q2', 'Q3', 'Q4'];
      const series = updates?.series || currentData.series || [
        { name: 'Series 1', values: [4.3, 2.5, 3.5, 4.5], color: '#4472C4' },
        { name: 'Series 2', values: [2.4, 4.4, 1.8, 2.8], color: '#ED7D31' },
        { name: 'Series 3', values: [2.0, 2.0, 3.0, 5.0], color: '#A5A5A5' },
      ];
      const widthPt = (target.width_px || 566) / 1.33;
      const heightPt = (target.height_px || 283) / 1.33;

      const newHtml = generateChartHtml(chartType, title, showLegend, legendPos, showDataLabels, widthPt, heightPt, { categories, series });
      target.html = newHtml;
      target.data = {
        ...currentData,
        type: chartType,
        title,
        showLegend,
        legendPos,
        showDataLabels,
        categories,
        series,
      };
      this.refreshLayout();
    }
    return this.pages;
  }

  public updateDrawing(id?: string, updates?: any): PageDisplayList[] {
    this.pushUndoSnapshot();
    let target: IllustrationBlock | undefined;
    if (id) {
      target = this.getIllustration(id);
    } else {
      target = this.document.body
        .filter((b): b is { type: 'illustration'; data: IllustrationBlock } => b.type === 'illustration' && b.data.illustrationType === 'drawing')
        .map((b) => b.data)
        .pop();
    }
    if (target) {
      const currentData = target.data || {};
      const dataUrl = updates?.dataUrl || currentData.dataUrl;
      const fill = updates?.fill !== undefined ? updates.fill : (currentData.fill || '#FFFFFF');
      const stroke = updates?.stroke !== undefined ? updates.stroke : (currentData.stroke || '#0078D4');
      const strokeWidth = updates?.strokeWidth !== undefined ? updates.strokeWidth : (currentData.strokeWidth || 2);
      const shadow = updates?.shadow !== undefined ? updates.shadow : (currentData.shadow ?? true);

      target.data = {
        ...currentData,
        dataUrl,
        fill,
        stroke,
        strokeWidth,
        shadow,
      };

      const shadowCss = shadow ? 'box-shadow: 0 4px 12px rgba(0,0,0,0.12);' : '';
      const borderCss = `border: ${strokeWidth}px solid ${stroke};`;
      const bgCss = fill ? `background-color: ${fill};` : '';

      target.html = `<div class="doc-drawing-wrapper" style="text-align: center; margin: 8px 0; ${bgCss}"><img src="${dataUrl}" alt="Drawing Canvas" style="max-width: 100%; height: auto; border-radius: 4px; ${borderCss} ${shadowCss}" /></div>`;
      this.refreshLayout();
    }
    return this.pages;
  }

  public insertPageBreak(style: 'dotted' | 'solid' = 'dotted'): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Page Break');
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: 'page_break',
      style,
      breakPage: false,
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
    this.pushUndoSnapshot('Insert Blank Page');
    this.document.body.splice(
      this.caret.block_idx + 1,
      0,
      { type: 'page_break', breakPage: true },
      { type: 'paragraph', data: createDefaultParagraph('') }
    );
    this.caret.block_idx += 2;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }

  public insertColumnBreak(options?: { style?: string; spacing?: string; label?: string }): PageDisplayList[] {
    this.pushUndoSnapshot();
    if (this.document.section.columns < 2) {
      this.document.section.columns = 2;
    }
    this.document.body.splice(this.caret.block_idx + 1, 0, {
      type: 'column_break',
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

  public getImage(id?: string): ImageBlock | undefined {
    if (id) {
      const b = this.document.body.find((item) => item.type === 'image' && item.data.id === id);
      if (b && b.type === 'image') return b.data;
    }
    const images = this.document.body.filter((item): item is { type: 'image'; data: ImageBlock } => item.type === 'image');
    return images.length > 0 ? images[images.length - 1].data : undefined;
  }

  public applyPictureStyle(styleId: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.styleId = styleId;
      if (styleId === 'simple_white') {
        img.borderColor = '#FFFFFF';
        img.borderWidth = 2;
        img.borderStyle = 'solid';
        img.effectId = 'shadow';
      } else if (styleId === 'matte_frame') {
        img.borderColor = '#E2E8F0';
        img.borderWidth = 8;
        img.borderStyle = 'solid';
        img.effectId = 'shadow';
      } else if (styleId === 'compound_black') {
        img.borderColor = '#0F172A';
        img.borderWidth = 4;
        img.borderStyle = 'solid';
        img.effectId = 'shadow';
      } else if (styleId === 'drop_shadow_rect') {
        img.borderColor = '#CBD5E1';
        img.borderWidth = 1;
        img.borderStyle = 'solid';
        img.effectId = 'shadow';
      } else if (styleId === 'soft_edge_rect') {
        img.borderColor = undefined;
        img.borderWidth = 0;
        img.effectId = 'soft_edge';
      } else if (styleId === 'beveled_oval' || styleId === 'circle_photo') {
        img.borderColor = '#FFFFFF';
        img.borderWidth = 3;
        img.effectId = 'shadow';
      } else if (styleId === 'metal_frame') {
        img.borderColor = '#64748B';
        img.borderWidth = 6;
        img.borderStyle = 'solid';
        img.effectId = 'shadow';
      } else if (styleId === 'glow_accent') {
        img.borderColor = '#185ABD';
        img.borderWidth = 2;
        img.effectId = 'glow';
      } else if (styleId === 'double_frame') {
        img.borderColor = '#1E293B';
        img.borderWidth = 4;
        img.borderStyle = 'solid';
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureBorder(color: string, width?: number, style?: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.borderColor = color;
      if (width !== undefined) img.borderWidth = width;
      if (style !== undefined) img.borderStyle = style;
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureEffect(effectId: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.effectId = effectId;
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureCorrection(brightness: number, contrast: number, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.brightness = brightness;
      img.contrast = contrast;
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureColor(preset: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.colorPreset = preset;
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureArtisticEffect(effectId: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.artisticEffect = effectId;
      this.refreshLayout();
    }
    return this.pages;
  }

  public resetPicture(id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.styleId = undefined;
      img.borderColor = undefined;
      img.borderWidth = 0;
      img.borderStyle = 'solid';
      img.effectId = undefined;
      img.brightness = 0;
      img.contrast = 0;
      img.colorPreset = undefined;
      img.artisticEffect = undefined;
      img.crop = undefined;
      this.refreshLayout();
    }
    return this.pages;
  }

  public changePicture(newSrc: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.src = newSrc;
      this.refreshLayout();
    }
    return this.pages;
  }

  public setPictureDimensions(width?: number, height?: number, id?: string, position?: { x: number; y: number }): PageDisplayList[] {
    this.pushUndoSnapshot('Resize Picture');
    const img = this.getImage(id);
    if (img) {
      if (width !== undefined && width > 0) img.width_px = width;
      if (height !== undefined && height > 0) img.height_px = height;
      if (position) {
        img.position = { ...(img.position || {}), ...position };
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public applyPictureCrop(type: string, value?: any, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const img = this.getImage(id);
    if (img) {
      img.crop = { type, value };
      this.refreshLayout();
    }
    return this.pages;
  }

  public deleteImage(id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    let idx = -1;
    if (id) {
      idx = this.document.body.findIndex((b) => b.type === 'image' && b.data.id === id);
    }
    if (idx === -1) {
      const target = this.getImage(id);
      if (target) {
        idx = this.document.body.findIndex((b) => b.type === 'image' && b.data.id === target.id);
      }
    }
    if (idx === -1) {
      for (let i = this.document.body.length - 1; i >= 0; i--) {
        if (this.document.body[i].type === 'image') {
          idx = i;
          break;
        }
      }
    }
    if (idx !== -1) {
      this.document.body.splice(idx, 1);
      if (this.caret.block_idx >= this.document.body.length) {
        this.caret.block_idx = Math.max(0, this.document.body.length - 1);
        this.caret.char_offset = 0;
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public getElement(id?: string): ImageBlock | IllustrationBlock | undefined {
    if (id) {
      for (const b of this.document.body) {
        if ((b.type === 'image' || b.type === 'illustration') && b.data.id === id) {
          return b.data;
        }
      }
    }
    for (let i = this.document.body.length - 1; i >= 0; i--) {
      const b = this.document.body[i];
      if (b.type === 'image' || b.type === 'illustration') {
        return b.data;
      }
    }
    return undefined;
  }

  public wrapElement(mode: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const el = this.getElement(id);
    if (el) {
      el.wrapMode = mode as any;
      this.refreshLayout();
    }
    return this.pages;
  }

  public positionElement(pos: string | { x: number; y: number }, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const el = this.getElement(id);
    if (el) {
      if (typeof pos === 'string') {
        const [v, h] = pos.includes('_') ? pos.split('_') : ['middle', pos];
        el.position = {
          alignV: v === 'top' ? 'top' : v === 'bottom' ? 'bottom' : 'middle',
          alignH: h === 'left' ? 'left' : h === 'right' ? 'right' : 'center',
        };
      } else {
        el.position = { x: pos.x, y: pos.y };
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public rotateElement(deg: number, flip?: 'x' | 'y', id?: string, isAbsolute?: boolean): PageDisplayList[] {
    this.pushUndoSnapshot();
    const el = this.getElement(id);
    if (el) {
      if (flip === 'x') {
        el.flipH = !el.flipH;
      } else if (flip === 'y') {
        el.flipV = !el.flipV;
      } else {
        if (isAbsolute || (deg === 0 && !flip)) {
          el.rotation = ((deg % 360) + 360) % 360;
        } else {
          el.rotation = (((el.rotation || 0) + deg) % 360 + 360) % 360;
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public setElementRotation(deg: number, id?: string): PageDisplayList[] {
    return this.rotateElement(deg, undefined, id, true);
  }

  public alignElement(align: string, id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const el = this.getElement(id);
    if (el) {
      if (!el.position) el.position = {};
      if (['left', 'center', 'right'].includes(align)) {
        el.position.alignH = align;
      } else if (['top', 'middle', 'bottom'].includes(align)) {
        el.position.alignV = align;
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public arrangeElementLayer(direction: 'forward' | 'backward' | 'front' | 'back', id?: string): PageDisplayList[] {
    this.pushUndoSnapshot();
    const idx = this.document.body.findIndex(
      (b) => (b.type === 'image' || b.type === 'illustration') && (!id || b.data.id === id)
    );
    if (idx !== -1) {
      const [item] = this.document.body.splice(idx, 1);
      if (direction === 'front') {
        this.document.body.push(item);
      } else if (direction === 'back') {
        this.document.body.unshift(item);
      } else if (direction === 'forward') {
        this.document.body.splice(Math.min(this.document.body.length, idx + 1), 0, item);
      } else if (direction === 'backward') {
        this.document.body.splice(Math.max(0, idx - 1), 0, item);
      }
      this.refreshLayout();
    }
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
    const applyBorderToBlock = (blockData: Paragraph) => {
      if (typeof borderType === 'string') {
        blockData.border = borderType === 'none' ? null : (borderType as any);
        if (borderType === 'none') {
          blockData.border_edges = null;
        } else {
          blockData.border_color = blockData.border_color || '#185ABD';
          blockData.border_width_pt = blockData.border_width_pt || 1;
          blockData.border_style = blockData.border_style || 'solid';
        }
      } else if (borderType && typeof borderType === 'object') {
        blockData.border = borderType.setting === 'none' ? null : (borderType.setting || 'box');
        blockData.border_color = borderType.color || '#185ABD';
        blockData.border_width_pt = borderType.widthPt || 1;
        blockData.border_style = borderType.lineStyle || 'solid';
        blockData.border_edges = borderType.edges || { top: true, bottom: true, left: true, right: true };
      }
    };

    if (this.selection) {
      const { start, end } = this.selection;
      const startB = Math.min(start.block_idx, end.block_idx);
      const endB = Math.max(start.block_idx, end.block_idx);
      for (let b = startB; b <= endB; b++) {
        const blk = this.document.body[b];
        if (blk && blk.type === 'paragraph') {
          applyBorderToBlock(blk.data);
        }
      }
    } else {
      const block = this.document.body[this.caret.block_idx];
      if (block && block.type === 'paragraph') {
        applyBorderToBlock(block.data);
      }
    }
    this.refreshLayout();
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
    const clean = html.trim();
    if (!clean) return this.pages;

    // If pure text or symbols/emojis without HTML tags, insert inline via insertText
    if (!/<[a-z][\s\S]*>/i.test(clean)) {
      this.insertText(clean);
      return this.pages;
    }

    this.pushUndoSnapshot('Insert HTML');
    const parsed = htmlToDocx(clean, 'Snippet');
    if (!parsed.body || parsed.body.length === 0) {
      return this.pages;
    }

    // If the parsed HTML consists of a single paragraph with runs, insert them inline into current paragraph
    if (parsed.body.length === 1 && parsed.body[0].type === 'paragraph') {
      const incomingRuns = parsed.body[0].data.runs;
      if (incomingRuns && incomingRuns.length > 0) {
        const block = this.document.body[this.caret.block_idx];
        if (block && block.type === 'paragraph') {
          if (block.data.runs.length === 0) {
            block.data.runs.push(createDefaultRun(''));
          }
          const curRun = block.data.runs[this.caret.run_idx] || block.data.runs[0];
          const offset = Math.min(this.caret.char_offset, curRun.text.length);
          const beforeText = curRun.text.substring(0, offset);
          const afterText = curRun.text.substring(offset);

          curRun.text = beforeText;
          const tailRun: Run = {
            ...curRun,
            id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            text: afterText,
          };

          block.data.runs.splice(this.caret.run_idx + 1, 0, ...incomingRuns, tailRun);
          this.caret.run_idx += incomingRuns.length;
          const lastInserted = incomingRuns[incomingRuns.length - 1];
          this.caret.char_offset = lastInserted ? lastInserted.text.length : 0;

          // Remove empty runs except caret
          block.data.runs = block.data.runs.filter((r, idx) => r.text.length > 0 || idx === this.caret.run_idx);
          if (block.data.runs.length === 0) {
            block.data.runs.push(createDefaultRun(''));
          }

          this.refreshLayout();
          return this.pages;
        }
      }
    }

    // Multiple blocks or non-paragraph: insert at block level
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
      const numRows = block.data.rows.length;
      for (let r = 0; r < numRows; r++) {
        const row = block.data.rows[r];
        const numCols = row.cells.length;
        for (let c = 0; c < numCols; c++) {
          const cell = row.cells[c];
          let edges: { top?: boolean; bottom?: boolean; left?: boolean; right?: boolean } | null = null;
          let bColor = '#CBD5E1';
          let bWidth = 1;

          if (borderType === 'none') {
            edges = { top: false, bottom: false, left: false, right: false };
            bColor = 'transparent';
            bWidth = 0;
          } else if (borderType === 'all') {
            edges = { top: true, bottom: true, left: true, right: true };
            bColor = '#CBD5E1';
            bWidth = 1;
          } else if (borderType === 'outside') {
            edges = { top: r === 0, bottom: r === numRows - 1, left: c === 0, right: c === numCols - 1 };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'thick_outside') {
            edges = { top: r === 0, bottom: r === numRows - 1, left: c === 0, right: c === numCols - 1 };
            bColor = '#0F172A';
            bWidth = 2.5;
          } else if (borderType === 'top') {
            edges = { top: r === 0, bottom: false, left: false, right: false };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'bottom') {
            edges = { top: false, bottom: r === numRows - 1, left: false, right: false };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'left') {
            edges = { top: false, bottom: false, left: c === 0, right: false };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'right') {
            edges = { top: false, bottom: false, left: false, right: c === numCols - 1 };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'top_bottom') {
            edges = { top: r === 0, bottom: r === numRows - 1, left: false, right: false };
            bColor = '#0F172A';
            bWidth = 1.5;
          } else if (borderType === 'inside') {
            edges = { top: r > 0, bottom: r < numRows - 1, left: c > 0, right: c < numCols - 1 };
            bColor = '#CBD5E1';
            bWidth = 1;
          } else if (borderType === 'inside_horizontal') {
            edges = { top: r > 0, bottom: r < numRows - 1, left: false, right: false };
            bColor = '#CBD5E1';
            bWidth = 1;
          } else if (borderType === 'inside_vertical') {
            edges = { top: false, bottom: false, left: c > 0, right: c < numCols - 1 };
            bColor = '#CBD5E1';
            bWidth = 1;
          } else {
            edges = { top: true, bottom: true, left: true, right: true };
          }

          cell.border_edges = edges;
          cell.border_color = bColor;
          cell.border_width_pt = bWidth;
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
          let step = 1;
          if (run && this.caret.char_offset >= 2) {
            const high = run.text.charCodeAt(this.caret.char_offset - 2);
            const low = run.text.charCodeAt(this.caret.char_offset - 1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              step = 2;
            }
          }
          this.caret.char_offset -= step;
        } else if (this.caret.run_idx > 0) {
          this.caret.run_idx -= 1;
          const prevRun = block.data.runs[this.caret.run_idx];
          if (prevRun) {
            let offset = prevRun.text.length;
            if (offset >= 2) {
              const high = prevRun.text.charCodeAt(offset - 2);
              const low = prevRun.text.charCodeAt(offset - 1);
              if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
                offset -= 2;
              } else {
                offset -= 1;
              }
            } else {
              offset = Math.max(0, offset - 1);
            }
            this.caret.char_offset = offset;
          } else {
            this.caret.char_offset = 0;
          }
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
          let step = 1;
          if (run && this.caret.char_offset + 1 < run.text.length) {
            const high = run.text.charCodeAt(this.caret.char_offset);
            const low = run.text.charCodeAt(this.caret.char_offset + 1);
            if (high >= 0xd800 && high <= 0xdbff && low >= 0xdc00 && low <= 0xdfff) {
              step = 2;
            }
          }
          this.caret.char_offset += step;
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


  public setHeaderFooter(
    headerText?: string,
    footerText?: string,
    showHeader: boolean = true,
    showFooter: boolean = true
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Header & Footer');
    if (headerText !== undefined) this.document.section.header_text = headerText;
    if (footerText !== undefined) this.document.section.footer_text = footerText;
    this.document.section.show_header = showHeader;
    this.document.section.show_footer = showFooter;
    this.refreshLayout();
    return this.pages;
  }

  public insertTextBox(style: string = 'simple'): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Text Box');

    let borderColor = '#CBD5E1';
    let bgColor = '#FFFFFF';
    let borderWidth = 1.5;
    let borderEdges = { top: true, bottom: true, left: true, right: true };
    let borderType: any = 'box';
    let placeholderText = 'Type your text here...';
    let fontFamily = 'Calibri';
    let fontSizePt = 11;
    let isItalic = false;
    let textColor = '#1E293B';

    if (style === 'sidebar') {
      borderColor = '#2563EB';
      bgColor = '#F0F7FF';
      borderWidth = 4.5;
      borderEdges = { top: false, bottom: false, left: true, right: false };
      borderType = 'custom';
      placeholderText = 'Type sidebar note or callout here...';
      fontFamily = 'Segoe UI';
      textColor = '#1E3A8A';
    } else if (style === 'quote') {
      borderColor = '#475569';
      bgColor = '#F8FAFC';
      borderWidth = 4;
      borderEdges = { top: false, bottom: false, left: true, right: false };
      borderType = 'custom';
      placeholderText = '“Type quotation here…”';
      fontFamily = 'Georgia';
      fontSizePt = 12.5;
      isItalic = true;
      textColor = '#334155';
    } else if (style === 'warning') {
      borderColor = '#F59E0B';
      bgColor = '#FFFBEB';
      borderWidth = 1.5;
      borderEdges = { top: true, bottom: true, left: true, right: true };
      borderType = 'box';
      placeholderText = 'Type notice or warning content here...';
      fontFamily = 'Segoe UI';
      textColor = '#92400E';
    }

    const runs: Run[] = [
      {
        id: `run-${Date.now()}-1`,
        text: '',
        placeholder: placeholderText,
        font_family: fontFamily,
        font_size_pt: fontSizePt,
        bold: false,
        italic: isItalic,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: textColor,
        highlight: null,
        text_effect: null,
        wordart_preset: null,
      },
    ];

    const boxParagraph: BlockElement = {
      type: 'paragraph',
      data: {
        id: `textbox-${Date.now()}`,
        alignment: 'left',
        indent_left_twips: 0,
        indent_right_twips: 0,
        first_line_twips: 0,
        spacing_before_twips: 160,
        spacing_after_twips: 160,
        line_spacing_multiplier: 1.15,
        border: borderType,
        border_color: borderColor,
        border_width_pt: borderWidth,
        border_edges: borderEdges,
        background_color: bgColor,
        padding_pt: 12,
        is_textbox: true,
        textbox_style: style,
        placeholder: placeholderText,
        runs,
      },
    };

    this.document.body.splice(this.caret.block_idx + 1, 0, boxParagraph, {
      type: 'paragraph',
      data: createDefaultParagraph(''),
    });

    this.caret.block_idx += 1;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;
    this.refreshLayout();
    return this.pages;
  }

  public previewWordArt(preset: string = 'blue_gradient'): PageDisplayList[] {
    const cfg = WORDART_CONFIGS[preset] || WORDART_CONFIGS.blue_gradient;
    const selected = this.getSelectedText();
    if (this.selection && selected && selected.trim()) {
      this.formatSelection('fontName', cfg.font);
      this.formatSelection('fontSize', String(cfg.size));
      if (cfg.bold) this.formatSelection('bold');
      if (cfg.italic) this.formatSelection('italic');
      this.formatSelection('foreColor', cfg.color);
      this.refreshLayout();
      return this.pages;
    }

    const wordArtBlock: BlockElement = {
      type: 'paragraph',
      data: {
        id: 'docx-preview-wordart-block',
        alignment: 'center',
        indent_left_twips: 0,
        indent_right_twips: 0,
        first_line_twips: 0,
        spacing_before_twips: 200,
        spacing_after_twips: 200,
        line_spacing_multiplier: 1.15,
        runs: [
          {
            id: 'docx-preview-wordart-run',
            text: 'WordArt',
            font_family: cfg.font,
            font_size_pt: cfg.size,
            bold: cfg.bold,
            italic: Boolean(cfg.italic),
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: cfg.color,
            highlight: null,
            text_effect: cfg.effect,
            wordart_preset: preset,
          },
        ],
      },
    };
    this.document.body.splice(this.caret.block_idx + 1, 0, wordArtBlock);
    this.refreshLayout();
    return this.pages;
  }

  public applyWordArt(preset: string = 'blue_gradient'): PageDisplayList[] {
    const cfg = WORDART_CONFIGS[preset] || WORDART_CONFIGS.blue_gradient;
    const selected = this.getSelectedText();
    if (this.selection && selected && selected.trim()) {
      this.pushUndoSnapshot(`WordArt: ${cfg.label}`);
      this.formatSelection('fontName', cfg.font);
      this.formatSelection('fontSize', String(cfg.size));
      if (cfg.bold) this.formatSelection('bold');
      if (cfg.italic) this.formatSelection('italic');
      this.formatSelection('foreColor', cfg.color);
      this.refreshLayout();
      return this.pages;
    }

    this.pushUndoSnapshot(`Insert WordArt: ${cfg.label}`);
    const wordArtBlock: BlockElement = {
      type: 'paragraph',
      data: {
        id: `wa-${Date.now()}`,
        alignment: 'center',
        indent_left_twips: 0,
        indent_right_twips: 0,
        first_line_twips: 0,
        spacing_before_twips: 240,
        spacing_after_twips: 240,
        line_spacing_multiplier: 1.15,
        runs: [
          {
            id: `run-${Date.now()}`,
            text: 'WordArt',
            font_family: cfg.font,
            font_size_pt: cfg.size,
            bold: cfg.bold,
            italic: Boolean(cfg.italic),
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: cfg.color,
            highlight: null,
            text_effect: cfg.effect,
            wordart_preset: preset,
          },
        ],
      },
    };
    this.document.body.splice(this.caret.block_idx + 1, 0, wordArtBlock);
    this.caret.block_idx += 1;
    this.caret.run_idx = 0;
    this.caret.char_offset = 'WordArt'.length;
    this.refreshLayout();
    return this.pages;
  }

  // -------------------------------------------------------------
  // References Tab Engine Support (Table of Contents, Footnotes, Citations, Captions, Index)
  // -------------------------------------------------------------

  public getPageOfBlock(blockIdx: number): number {
    for (const page of this.pages) {
      if (page.items.some((it) => (it as any).block_idx === blockIdx)) {
        return page.page_index + 1;
      }
    }
    return 1;
  }

  public getBookmarks(): { id: string; name: string; text?: string; block_idx?: number }[] {
    const map = new Map<string, { id: string; name: string; text?: string; block_idx?: number }>();

    // 1. Check document.bookmarks
    if (this.document.bookmarks) {
      for (const [name, bm] of Object.entries(this.document.bookmarks)) {
        if (name && !map.has(name)) {
          map.set(name, { id: bm.id || name, name, text: bm.text, block_idx: bm.block_idx });
        }
      }
    }

    // 2. Scan paragraphs and runs
    for (let bIdx = 0; bIdx < this.document.body.length; bIdx++) {
      const block = this.document.body[bIdx];
      if (block.type === 'paragraph') {
        if (block.data.bookmark && !map.has(block.data.bookmark)) {
          map.set(block.data.bookmark, {
            id: block.data.bookmark,
            name: block.data.bookmark,
            block_idx: bIdx,
          });
        }
        for (const run of block.data.runs) {
          if (run.bookmark_name && !map.has(run.bookmark_name)) {
            map.set(run.bookmark_name, {
              id: run.bookmark_name,
              name: run.bookmark_name,
              text: run.text,
              block_idx: bIdx,
            });
          }
        }
      }
    }

    return Array.from(map.values());
  }

  public insertBookmark(name: string): PageDisplayList[] {
    const clean = name.trim().replace(/\s+/g, '_');
    if (!clean) return this.pages;
    this.pushUndoSnapshot('Insert Bookmark');

    if (!this.document.bookmarks) {
      this.document.bookmarks = {};
    }
    this.document.bookmarks[clean] = {
      id: clean,
      name: clean,
      block_idx: this.caret.block_idx,
      run_idx: this.caret.run_idx,
    };

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      block.data.bookmark = clean;

      if (this.selection) {
        const { start, end } = this.selection;
        const startB = Math.min(start.block_idx, end.block_idx);
        const endB = Math.max(start.block_idx, end.block_idx);
        for (let b = startB; b <= endB; b++) {
          const blk = this.document.body[b];
          if (blk && blk.type === 'paragraph') {
            for (let r = 0; r < blk.data.runs.length; r++) {
              blk.data.runs[r].bookmark_name = clean;
            }
          }
        }
        this.clearSelection();
      } else {
        const tagText = `[🔖 ${clean}]`;
        const tagRun: Run = {
          ...createDefaultRun(tagText),
          font_family: 'monospace',
          font_size_pt: 10,
          bold: true,
          color: '#185ABD',
          bookmark_name: clean,
        };

        const currentRun = block.data.runs[this.caret.run_idx];
        if (currentRun && currentRun.bookmark_name) {
          const oldName = currentRun.bookmark_name;
          if (oldName && this.document.bookmarks && oldName !== clean) {
            delete this.document.bookmarks[oldName];
          }
          currentRun.bookmark_name = clean;
          currentRun.text = tagText;
          this.refreshLayout();
          return this.pages;
        }
        if (currentRun && currentRun.text.length > 0) {
          const beforeText = currentRun.text.substring(0, this.caret.char_offset);
          const afterText = currentRun.text.substring(this.caret.char_offset);
          currentRun.text = beforeText;

          const afterRun: Run = {
            ...currentRun,
            id: `run-${Date.now()}-after`,
            text: afterText,
            bookmark_name: undefined,
          };

          block.data.runs.splice(this.caret.run_idx + 1, 0, tagRun, afterRun);
          this.caret.run_idx += 2;
          this.caret.char_offset = 0;
        } else {
          const afterRun: Run = {
            ...createDefaultRun(''),
            id: `run-${Date.now()}-after`,
          };
          block.data.runs.splice(this.caret.run_idx + 1, 0, tagRun, afterRun);
          this.caret.run_idx += 2;
          this.caret.char_offset = 0;
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public addBookmark(name: string): void {
    this.insertBookmark(name);
  }

  public deleteBookmark(name: string): PageDisplayList[] {
    this.pushUndoSnapshot('Delete Bookmark');
    if (this.document.bookmarks && this.document.bookmarks[name]) {
      delete this.document.bookmarks[name];
    }

    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        if (block.data.bookmark === name) {
          block.data.bookmark = undefined;
        }
        for (let i = block.data.runs.length - 1; i >= 0; i--) {
          const run = block.data.runs[i];
          if (run.bookmark_name === name) {
            run.bookmark_name = undefined;
            if (run.text.includes(name)) {
              block.data.runs.splice(i, 1);
            }
          }
        }
        if (block.data.runs.length === 0) {
          block.data.runs.push(createDefaultRun(''));
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public insertComment(commentText: string, author: string = 'Reviewer'): PageDisplayList[] {
    const cleanText = commentText.trim();
    if (!cleanText) return this.pages;
    this.pushUndoSnapshot('Insert Comment');
    const commentId = `comment-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (!this.document.comments) this.document.comments = {};
    let selectedText = '';

    if (this.selection) {
      selectedText = this.getSelectedText().trim();
      this.formatSelection('comment', commentId);
      this.clearSelection();
    } else {
      const block = this.document.body[this.caret.block_idx];
      if (block && block.type === 'paragraph') {
        const commentRun: Run = {
          ...createDefaultRun('Note'),
          id: `run-${Date.now()}-comment`,
          comment_id: commentId,
          highlight: '#FEF08A',
        };
        selectedText = 'Note';
        const afterRun: Run = { ...createDefaultRun(''), id: `run-${Date.now()}-after` };
        block.data.runs.splice(this.caret.run_idx + 1, 0, commentRun, afterRun);
        this.caret.run_idx += 2;
        this.caret.char_offset = 0;
      }
    }

    this.document.comments[commentId] = {
      id: commentId,
      author: author || 'Reviewer',
      date: now,
      text: cleanText,
      selectedText,
    };

    this.refreshLayout();
    return this.pages;
  }

  public deleteComment(commentId: string): PageDisplayList[] {
    this.pushUndoSnapshot('Delete Comment');
    if (this.document.comments && this.document.comments[commentId]) {
      delete this.document.comments[commentId];
    }
    for (const block of this.document.body) {
      if (block.type === 'paragraph') {
        for (const run of block.data.runs) {
          if (run.comment_id === commentId) {
            run.comment_id = undefined;
            if (run.highlight === '#FEF08A') {
              run.highlight = null;
            }
          }
        }
      }
    }
    this.refreshLayout();
    return this.pages;
  }

  public goToBookmark(name: string): CaretRect {
    for (let bIdx = 0; bIdx < this.document.body.length; bIdx++) {
      const block = this.document.body[bIdx];
      if (block.type === 'paragraph') {
        if (block.data.bookmark === name) {
          this.caret = { block_idx: bIdx, run_idx: 0, char_offset: 0 };
          return this.getCaretRect();
        }
        for (let rIdx = 0; rIdx < block.data.runs.length; rIdx++) {
          if (block.data.runs[rIdx].bookmark_name === name) {
            this.caret = { block_idx: bIdx, run_idx: rIdx, char_offset: 0 };
            return this.getCaretRect();
          }
        }
      }
    }
    return this.getCaretRect();
  }

  public insertLink(url: string, displayText?: string): PageDisplayList[] {
    const cleanUrl = url.trim();
    if (!cleanUrl) return this.pages;
    this.pushUndoSnapshot('Insert Hyperlink');

    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      if (this.selection) {
        const { start, end } = this.selection;
        const startB = Math.min(start.block_idx, end.block_idx);
        const endB = Math.max(start.block_idx, end.block_idx);
        for (let b = startB; b <= endB; b++) {
          const blk = this.document.body[b];
          if (blk && blk.type === 'paragraph') {
            for (let r = 0; r < blk.data.runs.length; r++) {
              blk.data.runs[r].link_url = cleanUrl;
              blk.data.runs[r].color = '#185ABD';
              blk.data.runs[r].underline = true;
            }
          }
        }
        this.clearSelection();
      } else {
        const text = displayText?.trim() || cleanUrl;
        const linkRun: Run = {
          ...createDefaultRun(text),
          font_family: 'Calibri',
          font_size_pt: 11,
          underline: true,
          color: '#185ABD',
          link_url: cleanUrl,
        };

        const currentRun = block.data.runs[this.caret.run_idx];
        if (currentRun && currentRun.link_url) {
          currentRun.link_url = cleanUrl;
          currentRun.text = text;
          currentRun.underline = true;
          currentRun.color = '#185ABD';
          this.refreshLayout();
          return this.pages;
        }
        if (currentRun && currentRun.text.length > 0) {
          const beforeText = currentRun.text.substring(0, this.caret.char_offset);
          const afterText = currentRun.text.substring(this.caret.char_offset);
          currentRun.text = beforeText;

          const afterRun: Run = {
            ...currentRun,
            id: `run-${Date.now()}-after`,
            text: afterText,
            link_url: undefined,
            underline: false,
            color: '#000000',
          };

          block.data.runs.splice(this.caret.run_idx + 1, 0, linkRun, afterRun);
          this.caret.run_idx += 2;
          this.caret.char_offset = 0;
        } else {
          const afterRun: Run = {
            ...createDefaultRun(''),
            id: `run-${Date.now()}-after`,
          };
          block.data.runs.splice(this.caret.run_idx + 1, 0, linkRun, afterRun);
          this.caret.run_idx += 2;
          this.caret.char_offset = 0;
        }
      }
    }

    this.refreshLayout();
    return this.pages;
  }

  public insertTableOfContents(options?: {
    source?: 'headings' | 'bookmarks';
    stylePreset?: 'classic' | 'modern' | 'formal' | 'simple';
    title?: string;
    tabLeader?: 'dots' | 'dashes' | 'line' | 'none';
    showPageNumbers?: boolean;
    rightAlign?: boolean;
    maxLevels?: number;
  }): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Table of Contents');
    const source = options?.source || 'headings';
    const tocTitle = options?.title || (source === 'bookmarks' ? 'Table of Contents' : 'Contents');
    const tabLeader = options?.tabLeader || 'dots';
    const showPageNumbers = options?.showPageNumbers !== false;
    const maxLevels = options?.maxLevels || 3;

    this.removeTableOfContentsInternal();

    interface TocEntryItem {
      title: string;
      level: number;
      page: number;
      targetBlockIdx: number;
    }
    const entries: TocEntryItem[] = [];

    if (source === 'bookmarks') {
      const bmMap = this.document.bookmarks || {};
      for (const [name, bmVal] of Object.entries(bmMap)) {
        const bm = bmVal as { name?: string; block_idx: number };
        const page = this.getPageOfBlock(bm.block_idx);
        entries.push({
          title: bm.name || name,
          level: 1,
          page,
          targetBlockIdx: bm.block_idx,
        });
      }
      this.document.body.forEach((block, idx) => {
        if (block.type === 'paragraph' && block.data.bookmark) {
          if (!entries.some((e) => e.title === block.data.bookmark)) {
            entries.push({
              title: block.data.bookmark,
              level: 1,
              page: this.getPageOfBlock(idx),
              targetBlockIdx: idx,
            });
          }
        }
      });
      if (entries.length === 0) {
        entries.push({ title: 'Bookmark_Introduction', level: 1, page: 1, targetBlockIdx: 0 });
        entries.push({ title: 'Bookmark_Methodology', level: 1, page: 1, targetBlockIdx: 0 });
        entries.push({ title: 'Bookmark_Results', level: 1, page: 1, targetBlockIdx: 0 });
      }
    } else {
      this.document.body.forEach((block, idx) => {
        if (block.type === 'paragraph') {
          const p = block.data;
          const isHeading =
            (p.heading_level && p.heading_level >= 1 && p.heading_level <= maxLevels) ||
            (p.style_name && /^heading\s*[1-3]/i.test(p.style_name));
          if (isHeading) {
            let level = p.heading_level || 1;
            if (p.style_name) {
              const m = p.style_name.match(/heading\s*(\d)/i);
              if (m) level = parseInt(m[1], 10);
            }
            const fullText = p.runs.map((r) => r.text).join('').trim();
            if (fullText) {
              entries.push({
                title: fullText,
                level: Math.min(maxLevels, Math.max(1, level)),
                page: this.getPageOfBlock(idx),
                targetBlockIdx: idx,
              });
            }
          }
        }
      });
      if (entries.length === 0) {
        entries.push({ title: '1. Executive Summary', level: 1, page: 1, targetBlockIdx: 0 });
        entries.push({ title: '    1.1 Background & Objectives', level: 2, page: 1, targetBlockIdx: 0 });
        entries.push({ title: '    1.2 Scope & Methodology', level: 2, page: 1, targetBlockIdx: 0 });
        entries.push({ title: '2. Detailed Findings', level: 1, page: 2, targetBlockIdx: 0 });
        entries.push({ title: '3. Strategic Recommendations', level: 1, page: 2, targetBlockIdx: 0 });
      }
    }

    let leaderChar = '.';
    if (tabLeader === 'dashes') leaderChar = '-';
    else if (tabLeader === 'line') leaderChar = '_';
    else if (tabLeader === 'none') leaderChar = ' ';

    const tocBlocks: BlockElement[] = [];

    const headerP = createDefaultParagraph('');
    headerP.is_toc_header = true;
    headerP.toc_source = source;
    headerP.style_name = 'TOC_Header';
    headerP.spacing_before_twips = 200;
    headerP.spacing_after_twips = 240;
    headerP.runs = [
      {
        id: `run-${Date.now()}-toc-h`,
        text: tocTitle,
        font_family: 'Calibri',
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      },
    ];
    tocBlocks.push({ type: 'paragraph', data: headerP });

    entries.forEach((entry, i) => {
      const p = createDefaultParagraph('');
      p.is_toc_item = true;
      p.toc_source = source;
      p.toc_target_block_idx = entry.targetBlockIdx;
      p.indent_left_twips = (entry.level - 1) * 288;
      p.spacing_before_twips = entry.level === 1 ? 90 : 40;
      p.spacing_after_twips = 50;
      p.line_spacing_multiplier = 1.15;

      const titleRun: Run = {
        id: `run-${Date.now()}-toc-t-${i}`,
        text: entry.title,
        font_family: 'Calibri',
        font_size_pt: entry.level === 1 ? 11 : 10.5,
        bold: entry.level === 1,
        italic: entry.level === 3,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E293B',
      };

      const dotsCount = Math.max(8, 70 - Math.floor(entry.title.length * 1.1) - (entry.level - 1) * 6);
      const dotsStr = tabLeader !== 'none' ? ` ${leaderChar.repeat(dotsCount)} ` : '    ';

      const leaderRun: Run = {
        id: `run-${Date.now()}-toc-l-${i}`,
        text: dotsStr,
        font_family: 'Calibri',
        font_size_pt: 10,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#94A3B8',
      };

      const pageRun: Run = {
        id: `run-${Date.now()}-toc-p-${i}`,
        text: showPageNumbers ? String(entry.page) : '',
        font_family: 'Calibri',
        font_size_pt: entry.level === 1 ? 11 : 10.5,
        bold: entry.level === 1,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      };

      p.runs = [titleRun, leaderRun, pageRun];
      tocBlocks.push({ type: 'paragraph', data: p });
    });

    const spacerP = createDefaultParagraph('');
    spacerP.spacing_after_twips = 260;
    tocBlocks.push({ type: 'paragraph', data: spacerP });

    const insertIdx = Math.min(this.caret.block_idx, this.document.body.length);
    this.document.body.splice(insertIdx, 0, ...tocBlocks);
    this.caret.block_idx = insertIdx + tocBlocks.length;
    this.caret.run_idx = 0;
    this.caret.char_offset = 0;

    this.refreshLayout();
    return this.pages;
  }

  public updateTableOfContents(): PageDisplayList[] {
    const tocHeaderIdx = this.document.body.findIndex(
      (b) => b.type === 'paragraph' && b.data.is_toc_header
    );
    const source =
      tocHeaderIdx !== -1
        ? (this.document.body[tocHeaderIdx] as any).data.toc_source || 'headings'
        : 'headings';
    return this.insertTableOfContents({ source });
  }

  public removeTableOfContents(): PageDisplayList[] {
    this.pushUndoSnapshot('Remove Table of Contents');
    this.removeTableOfContentsInternal();
    this.refreshLayout();
    return this.pages;
  }

  private removeTableOfContentsInternal(): void {
    this.document.body = this.document.body.filter(
      (b) => !(b.type === 'paragraph' && (b.data.is_toc_header || b.data.is_toc_item))
    );
    if (this.document.body.length === 0) {
      this.document.body.push({
        type: 'paragraph',
        data: createDefaultParagraph(''),
      });
    }
  }

  
  public setParagraphIndent(
    type: 'left' | 'right' | 'first_line' | 'hanging',
    inches: number
  ): PageDisplayList[] {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const twips = Math.round(inches * 1440);
      if (type === 'left') {
        block.data.indent_left_twips = Math.max(0, twips);
      } else if (type === 'right') {
        block.data.indent_right_twips = Math.max(0, twips);
      } else if (type === 'first_line') {
        block.data.first_line_twips = twips;
      } else if (type === 'hanging') {
        block.data.first_line_twips = -Math.abs(twips);
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public getCurrentParagraphIndent(): {
    leftInches: number;
    rightInches: number;
    firstLineInches: number;
    hangingInches: number;
  } {
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const fl = (block.data.first_line_twips || 0) / 1440;
      return {
        leftInches: (block.data.indent_left_twips || 0) / 1440,
        rightInches: (block.data.indent_right_twips || 0) / 1440,
        firstLineInches: fl > 0 ? fl : 0,
        hangingInches: fl < 0 ? Math.abs(fl) : 0,
      };
    }
    return { leftInches: 0, rightInches: 0, firstLineInches: 0, hangingInches: 0 };
  }

  public setParagraphHeadingLevel(level: number | null): PageDisplayList[] {
    this.pushUndoSnapshot('Set Heading Level');
    const block = this.document.body[this.caret.block_idx];
    if (block && block.type === 'paragraph') {
      const p = block.data;
      if (level === null || level === 0) {
        p.heading_level = null;
        p.style_name = 'Normal';
        for (const r of p.runs) {
          r.font_size_pt = 11;
          r.bold = false;
          r.color = '#000000';
        }
      } else {
        p.heading_level = level;
        p.style_name = `Heading ${level}`;
        for (const r of p.runs) {
          r.bold = true;
          if (level === 1) {
            r.font_size_pt = 20;
            r.color = '#1E3A8A';
          } else if (level === 2) {
            r.font_size_pt = 16;
            r.color = '#2563EB';
          } else if (level === 3) {
            r.font_size_pt = 13;
            r.color = '#3B82F6';
          }
        }
      }
      this.refreshLayout();
    }
    return this.pages;
  }

  public insertFootnote(noteText?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Footnote');
    let count = 1;
    for (const b of this.document.body) {
      if (b.type === 'paragraph' && b.data.is_footnote) {
        count++;
      }
    }
    const supChars = ['¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰'];
    const supChar = count <= 10 ? supChars[count - 1] : `[${count}]`;

    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph') {
      const p = curBlock.data;
      const refRun: Run = {
        id: `run-fnref-${Date.now()}`,
        text: supChar,
        font_family: 'Calibri',
        font_size_pt: 9,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: true,
        color: '#DC2626',
      };
      p.runs.splice(this.caret.run_idx + 1, 0, refRun);
    }

    const fnP = createDefaultParagraph('');
    fnP.is_footnote = true;
    fnP.note_index = count;
    fnP.spacing_before_twips = count === 1 ? 240 : 80;
    fnP.spacing_after_twips = 80;
    if (count === 1) {
      fnP.border = 'top';
      fnP.border_color = '#CBD5E1';
      fnP.border_width_pt = 1;
      fnP.border_edges = { top: true, bottom: false, left: false, right: false };
    }
    fnP.runs = [
      {
        id: `run-fn-num-${Date.now()}`,
        text: `${supChar} `,
        font_family: 'Calibri',
        font_size_pt: 9,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#DC2626',
      },
      {
        id: `run-fn-txt-${Date.now()}`,
        text: noteText || 'Footnote description or citation...',
        font_family: 'Calibri',
        font_size_pt: 9.5,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#475569',
      },
    ];

    this.document.body.push({ type: 'paragraph', data: fnP });
    this.refreshLayout();

    this.caret = {
      block_idx: this.document.body.length - 1,
      run_idx: 1,
      char_offset: (noteText || 'Footnote description or citation...').length,
    };

    return this.pages;
  }

  public insertEndnote(noteText?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Endnote');
    let count = 1;
    for (const b of this.document.body) {
      if (b.type === 'paragraph' && b.data.is_endnote) {
        count++;
      }
    }
    const romanNumerals = ['ⅰ', 'ⅱ', 'ⅲ', 'ⅳ', 'ⅴ', 'ⅵ', 'ⅶ', 'ⅷ', 'ⅸ', 'ⅹ'];
    const roman = count <= 10 ? romanNumerals[count - 1] : `[${count}]`;

    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph') {
      const p = curBlock.data;
      const refRun: Run = {
        id: `run-enref-${Date.now()}`,
        text: roman,
        font_family: 'Georgia',
        font_size_pt: 9,
        bold: true,
        italic: true,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: true,
        color: '#2563EB',
      };
      p.runs.splice(this.caret.run_idx + 1, 0, refRun);
    }

    const enP = createDefaultParagraph('');
    enP.is_endnote = true;
    enP.note_index = count;
    enP.spacing_before_twips = count === 1 ? 280 : 80;
    enP.spacing_after_twips = 80;
    if (count === 1) {
      enP.border = 'top';
      enP.border_color = '#2563EB';
      enP.border_width_pt = 1.5;
      enP.border_edges = { top: true, bottom: false, left: false, right: false };
    }
    enP.runs = [
      {
        id: `run-en-num-${Date.now()}`,
        text: `[${roman}] `,
        font_family: 'Georgia',
        font_size_pt: 9,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#2563EB',
      },
      {
        id: `run-en-txt-${Date.now()}`,
        text: noteText || 'Endnote text and bibliographic reference...',
        font_family: 'Calibri',
        font_size_pt: 9.5,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#334155',
      },
    ];

    this.document.body.push({ type: 'paragraph', data: enP });
    this.refreshLayout();

    this.caret = {
      block_idx: this.document.body.length - 1,
      run_idx: 1,
      char_offset: (noteText || 'Endnote text and bibliographic reference...').length,
    };

    return this.pages;
  }

  public navigateFootnote(direction: 'next' | 'prev' | 'next_endnote' | 'prev_endnote'): CaretRect {
    const isEndnote = direction.includes('endnote');
    const isNext = direction.startsWith('next');
    const matchingIndices: number[] = [];
    this.document.body.forEach((b, idx) => {
      if (b.type === 'paragraph') {
        if (isEndnote ? b.data.is_endnote : b.data.is_footnote) {
          matchingIndices.push(idx);
        }
      }
    });
    if (matchingIndices.length > 0) {
      let target = matchingIndices[0];
      if (isNext) {
        target = matchingIndices.find((idx) => idx > this.caret.block_idx) ?? matchingIndices[0];
      } else {
        const rev = [...matchingIndices].reverse();
        target = rev.find((idx) => idx < this.caret.block_idx) ?? rev[0];
      }
      this.caret = { block_idx: target, run_idx: 0, char_offset: 0 };
    }
    return this.getCaretRect();
  }

  public showNotes(): CaretRect {
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph' && (curBlock.data.is_footnote || curBlock.data.is_endnote)) {
      this.caret = { block_idx: 0, run_idx: 0, char_offset: 0 };
    } else {
      const fnIdx = this.document.body.findIndex(
        (b) => b.type === 'paragraph' && (b.data.is_footnote || b.data.is_endnote)
      );
      if (fnIdx !== -1) {
        this.caret = { block_idx: fnIdx, run_idx: 0, char_offset: 0 };
      }
    }
    return this.getCaretRect();
  }

  public insertCaption(
    label: string = 'Figure',
    text: string = '',
    position: 'below' | 'above' = 'below'
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Caption');
    let count = 1;
    for (const b of this.document.body) {
      if (b.type === 'paragraph' && b.data.is_caption && b.data.caption_label === label) {
        count++;
      }
    }
    const capP = createDefaultParagraph('');
    capP.is_caption = true;
    capP.caption_label = label;
    capP.alignment = 'center';
    capP.spacing_before_twips = position === 'below' ? 120 : 60;
    capP.spacing_after_twips = position === 'below' ? 180 : 120;
    capP.runs = [
      {
        id: `run-cap-lbl-${Date.now()}`,
        text: `${label} ${count}: `,
        font_family: 'Calibri',
        font_size_pt: 10,
        bold: true,
        italic: true,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#475569',
      },
      {
        id: `run-cap-txt-${Date.now()}`,
        text: text || 'Caption title description',
        font_family: 'Calibri',
        font_size_pt: 10,
        bold: false,
        italic: true,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#475569',
      },
    ];

    const insertIdx = position === 'above' ? this.caret.block_idx : this.caret.block_idx + 1;
    this.document.body.splice(insertIdx, 0, { type: 'paragraph', data: capP });
    this.caret.block_idx = insertIdx;
    this.caret.run_idx = 1;
    this.caret.char_offset = (text || 'Caption title description').length;

    this.refreshLayout();
    return this.pages;
  }

  public insertTableOfFigures(label: string = 'Figure', tabLeader: string = 'dots'): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Table of Figures');
    const entries: { title: string; page: number; targetIdx: number }[] = [];
    this.document.body.forEach((b, idx) => {
      if (b.type === 'paragraph' && b.data.is_caption && (!label || b.data.caption_label === label)) {
        const fullText = b.data.runs.map((r) => r.text).join('').trim();
        entries.push({
          title: fullText,
          page: this.getPageOfBlock(idx),
          targetIdx: idx,
        });
      }
    });

    if (entries.length === 0) {
      entries.push({ title: `${label} 1: Sample Diagram`, page: 1, targetIdx: 0 });
      entries.push({ title: `${label} 2: System Architecture`, page: 1, targetIdx: 0 });
    }

    const leaderChar = tabLeader === 'dashes' ? '-' : tabLeader === 'line' ? '_' : '.';
    const blocks: BlockElement[] = [];

    const hP = createDefaultParagraph('');
    hP.spacing_before_twips = 200;
    hP.spacing_after_twips = 160;
    hP.runs = [
      {
        id: `run-tof-h-${Date.now()}`,
        text: `Table of ${label}s`,
        font_family: 'Calibri',
        font_size_pt: 14,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      },
    ];
    blocks.push({ type: 'paragraph', data: hP });

    entries.forEach((ent: any, i: number) => {
      const p = createDefaultParagraph('');
      p.spacing_after_twips = 60;
      const dotsCount = Math.max(8, 65 - Math.floor(ent.title.length * 1.1));
      p.runs = [
        {
          id: `run-tof-t-${Date.now()}-${i}`,
          text: ent.title,
          font_family: 'Calibri',
          font_size_pt: 10.5,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#1E293B',
        },
        {
          id: `run-tof-l-${Date.now()}-${i}`,
          text: ` ${leaderChar.repeat(dotsCount)} `,
          font_family: 'Calibri',
          font_size_pt: 10,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#94A3B8',
        },
        {
          id: `run-tof-p-${Date.now()}-${i}`,
          text: String(ent.page),
          font_family: 'Calibri',
          font_size_pt: 10.5,
          bold: true,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#1E3A8A',
        },
      ];
      blocks.push({ type: 'paragraph', data: p });
    });

    const insertIdx = this.caret.block_idx + 1;
    this.document.body.splice(insertIdx, 0, ...blocks);
    this.caret.block_idx = insertIdx + blocks.length;
    this.refreshLayout();
    return this.pages;
  }

  public addCitationSource(source: CitationSource): void {
    if (!this.document.citations) {
      this.document.citations = {};
    }
    this.document.citations[source.id] = source;
  }

  public setCitationStyle(style: string): void {
    this.document.citation_style = style;
  }

  public insertCitation(sourceId: string, style?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Citation');
    const st = style || this.document.citation_style || 'APA';
    const source = this.document.citations?.[sourceId] || {
      id: sourceId,
      type: 'book',
      author: 'Smith, John',
      title: 'General Documentation',
      year: '2024',
    };

    let citeStr = `(${source.author || 'Author'}, ${source.year || '2024'})`;
    if (st === 'IEEE') {
      const idx = Object.keys(this.document.citations || {}).indexOf(sourceId);
      citeStr = `[${idx >= 0 ? idx + 1 : 1}]`;
    } else if (st === 'MLA') {
      const surname = (source.author || '').split(',')[0].trim() || 'Author';
      citeStr = `(${surname})`;
    } else if (st === 'Chicago') {
      const surname = (source.author || '').split(',')[0].trim() || 'Author';
      citeStr = `(${surname} ${source.year || '2024'})`;
    }

    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph') {
      const run: Run = {
        id: `run-cite-${Date.now()}`,
        text: ` ${citeStr} `,
        font_family: 'Calibri',
        font_size_pt: 11,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E40AF',
      };
      curBlock.data.runs.splice(this.caret.run_idx + 1, 0, run);
      this.caret.run_idx += 1;
      this.caret.char_offset = citeStr.length + 2;
    }
    this.refreshLayout();
    return this.pages;
  }

  public insertBibliography(
    format: 'bibliography' | 'references' | 'works_cited' = 'bibliography',
    style?: string
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Bibliography');
    const st = style || this.document.citation_style || 'APA';
    const titleText =
      format === 'references'
        ? 'References'
        : format === 'works_cited'
        ? 'Works Cited'
        : 'Bibliography';

    const sources = Object.values(this.document.citations || {});
    if (sources.length === 0) {
      sources.push(
        {
          id: 'smith2024',
          type: 'book',
          author: 'Smith, John',
          title: 'Principles of Modern Document Architecture',
          year: '2024',
          publisher: 'Academic Press',
          city: 'New York',
        },
        {
          id: 'johnson2023',
          type: 'journal',
          author: 'Johnson, Eleanor & Davis, Robert',
          title: 'Advanced Formatting and Typography in Digital Media',
          year: '2023',
          journalName: 'Journal of Computer Typography',
          volume: '42',
          issue: '3',
          pages: '115-132',
        }
      );
    }

    sources.sort((a: any, b: any) => (a.author || '').localeCompare(b.author || ''));

    const blocks: BlockElement[] = [];

    const hP = createDefaultParagraph('');
    hP.spacing_before_twips = 300;
    hP.spacing_after_twips = 200;
    hP.runs = [
      {
        id: `run-bib-h-${Date.now()}`,
        text: titleText,
        font_family: 'Calibri',
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      },
    ];
    blocks.push({ type: 'paragraph', data: hP });

    sources.forEach((src: any, idx: number) => {
      const p = createDefaultParagraph('');
      p.is_bibliography = true;
      p.indent_left_twips = 720;
      p.first_line_twips = -720;
      p.spacing_after_twips = 140;
      p.line_spacing_multiplier = 1.15;

      let formattedText = '';
      if (st === 'APA') {
        formattedText = `${src.author} (${src.year}). ${src.title}. ${
          src.publisher ? `${src.publisher}.` : ''
        } ${
          src.journalName ? `${src.journalName}, ${src.volume}(${src.issue || 1}), ${src.pages}.` : ''
        }`;
      } else if (st === 'MLA') {
        formattedText = `${src.author}. "${src.title}." ${
          src.journalName || src.publisher || 'Print'
        }, ${src.year}.`;
      } else if (st === 'IEEE') {
        formattedText = `[${idx + 1}] ${src.author}, "${src.title}," ${
          src.journalName || src.publisher || ''
        }, ${src.year}.`;
      } else {
        formattedText = `${src.author} (${src.year}). ${src.title}. ${src.publisher || ''}.`;
      }

      p.runs = [
        {
          id: `run-bib-s-${Date.now()}-${idx}`,
          text: formattedText.trim(),
          font_family: 'Calibri',
          font_size_pt: 11,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#1E293B',
        },
      ];
      blocks.push({ type: 'paragraph', data: p });
    });

    this.document.body.push(...blocks);
    this.refreshLayout();
    return this.pages;
  }

  public insertCrossReference(
    refType: string,
    targetText: string,
    displayText?: string
  ): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Cross-reference');
    const label = displayText || `${refType} "${targetText}"`;
    const curBlock = this.document.body[this.caret.block_idx];
    if (curBlock && curBlock.type === 'paragraph') {
      const run: Run = {
        id: `run-xref-${Date.now()}`,
        text: ` [see ${label}] `,
        font_family: 'Calibri',
        font_size_pt: 11,
        bold: false,
        italic: true,
        underline: true,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#185ABD',
      };
      curBlock.data.runs.splice(this.caret.run_idx + 1, 0, run);
      this.caret.run_idx += 1;
      this.caret.char_offset = label.length + 8;
    }
    this.refreshLayout();
    return this.pages;
  }

  public markIndexEntry(mainEntry: string, subentry?: string): void {
    if (!this.document.index_entries) {
      this.document.index_entries = [];
    }
    const page = this.getPageOfBlock(this.caret.block_idx);
    this.document.index_entries.push({
      id: `idx-${Date.now()}`,
      mainEntry,
      subentry,
      page,
    });
  }

  public insertIndex(): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Index');
    const entries = this.document.index_entries || [];
    if (entries.length === 0) {
      entries.push(
        { id: '1', mainEntry: 'Algorithms', subentry: 'sorting', page: 1 },
        { id: '2', mainEntry: 'Data Structures', page: 2 },
        { id: '3', mainEntry: 'Documentation', subentry: 'references', page: 1 },
        { id: '4', mainEntry: 'Network Protocols', page: 3 }
      );
    }
    entries.sort((a: IndexEntry, b: IndexEntry) => a.mainEntry.localeCompare(b.mainEntry));

    const blocks: BlockElement[] = [];
    const hP = createDefaultParagraph('');
    hP.spacing_before_twips = 280;
    hP.spacing_after_twips = 180;
    hP.runs = [
      {
        id: `run-idx-h-${Date.now()}`,
        text: 'Index',
        font_family: 'Calibri',
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      },
    ];
    blocks.push({ type: 'paragraph', data: hP });

    let currentLetter = '';
    entries.forEach((ent, i) => {
      const firstLetter = (ent.mainEntry[0] || 'A').toUpperCase();
      if (firstLetter !== currentLetter) {
        currentLetter = firstLetter;
        const letterP = createDefaultParagraph('');
        letterP.spacing_before_twips = 140;
        letterP.spacing_after_twips = 60;
        letterP.runs = [
          {
            id: `run-idx-l-${Date.now()}-${i}`,
            text: currentLetter,
            font_family: 'Calibri',
            font_size_pt: 13,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#2563EB',
          },
        ];
        blocks.push({ type: 'paragraph', data: letterP });
      }

      const p = createDefaultParagraph('');
      p.indent_left_twips = ent.subentry ? 288 : 0;
      p.spacing_after_twips = 40;
      const text = ent.subentry ? `${ent.subentry}, ${ent.page || 1}` : `${ent.mainEntry}, ${ent.page || 1}`;
      p.runs = [
        {
          id: `run-idx-e-${Date.now()}-${i}`,
          text,
          font_family: 'Calibri',
          font_size_pt: 10.5,
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          subscript: false,
          superscript: false,
          color: '#334155',
        },
      ];
      blocks.push({ type: 'paragraph', data: p });
    });

    this.document.body.push(...blocks);
    this.refreshLayout();
    return this.pages;
  }

  public markCitationAuthority(
    citation: string,
    category: 'cases' | 'statutes' | 'rules' | 'other' = 'cases'
  ): void {
    if (!this.document.authorities) {
      this.document.authorities = [];
    }
    const page = this.getPageOfBlock(this.caret.block_idx);
    this.document.authorities.push({
      id: `auth-${Date.now()}`,
      citation,
      category,
      page,
    });
  }

  public insertTableOfAuthorities(category?: string): PageDisplayList[] {
    this.pushUndoSnapshot('Insert Table of Authorities');
    const auths = this.document.authorities || [];
    if (auths.length === 0) {
      auths.push(
        { id: '1', citation: 'Smith v. Hughes, 123 F.3d 456 (2020)', category: 'cases', page: 1 },
        { id: '2', citation: 'Taylor v. State, 456 U.S. 789 (2018)', category: 'cases', page: 2 },
        { id: '3', citation: '15 U.S.C. § 1125(a) Lanham Act', category: 'statutes', page: 2 }
      );
    }

    const blocks: BlockElement[] = [];
    const hP = createDefaultParagraph('');
    hP.spacing_before_twips = 280;
    hP.spacing_after_twips = 180;
    hP.runs = [
      {
        id: `run-toa-h-${Date.now()}`,
        text: 'Table of Authorities',
        font_family: 'Calibri',
        font_size_pt: 16,
        bold: true,
        italic: false,
        underline: false,
        strikethrough: false,
        subscript: false,
        superscript: false,
        color: '#1E3A8A',
      },
    ];
    blocks.push({ type: 'paragraph', data: hP });

    const categories: ('cases' | 'statutes' | 'rules' | 'other')[] = category
      ? [category as any]
      : ['cases', 'statutes', 'rules', 'other'];
    const catLabels: Record<string, string> = {
      cases: 'Cases',
      statutes: 'Statutes',
      rules: 'Rules and Regulations',
      other: 'Other Authorities',
    };

    categories.forEach((cat) => {
      const items = auths.filter((a: AuthorityEntry) => a.category === cat);
      if (items.length > 0) {
        const catP = createDefaultParagraph('');
        catP.spacing_before_twips = 160;
        catP.spacing_after_twips = 80;
        catP.runs = [
          {
            id: `run-toa-c-${Date.now()}-${cat}`,
            text: catLabels[cat],
            font_family: 'Calibri',
            font_size_pt: 12.5,
            bold: true,
            italic: false,
            underline: false,
            strikethrough: false,
            subscript: false,
            superscript: false,
            color: '#B45309',
          },
        ];
        blocks.push({ type: 'paragraph', data: catP });

        items.forEach((it: AuthorityEntry, i: number) => {
          const p = createDefaultParagraph('');
          p.spacing_after_twips = 60;
          const dotsCount = Math.max(8, 65 - Math.floor(it.citation.length * 1.1));
          p.runs = [
            {
              id: `run-toa-i-${Date.now()}-${i}`,
              text: it.citation,
              font_family: 'Calibri',
              font_size_pt: 10.5,
              bold: false,
              italic: cat === 'cases',
              underline: false,
              strikethrough: false,
              subscript: false,
              superscript: false,
              color: '#334155',
            },
            {
              id: `run-toa-d-${Date.now()}-${i}`,
              text: ` ${'.'.repeat(dotsCount)} `,
              font_family: 'Calibri',
              font_size_pt: 10,
              bold: false,
              italic: false,
              underline: false,
              strikethrough: false,
              subscript: false,
              superscript: false,
              color: '#94A3B8',
            },
            {
              id: `run-toa-p-${Date.now()}-${i}`,
              text: String(it.page || 1),
              font_family: 'Calibri',
              font_size_pt: 10.5,
              bold: true,
              italic: false,
              underline: false,
              strikethrough: false,
              subscript: false,
              superscript: false,
              color: '#B45309',
            },
          ];
          blocks.push({ type: 'paragraph', data: p });
        });
      }
    });

    this.document.body.push(...blocks);
    this.refreshLayout();
    return this.pages;
  }

  public toHtml(): string {
    return docxToHtml(this.document);
  }
}
