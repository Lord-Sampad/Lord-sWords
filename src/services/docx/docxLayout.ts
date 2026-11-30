import katex from 'katex';
import {
  PageDisplayList,
  DisplayItem,
  TextItem,
  RectItem,
  LineItem,
  BulletItem,
  ImageItem,
  PageBorderDisplay,
} from '../tauriDocxService';
import {
  DocxDocument,
  Paragraph,
  Run,
  TableCell,
  TableBlock,
  ImageBlock,
  IllustrationBlock,
} from './docxTypes';
import {
  ptToPx,
  pxToPt,
  twipsToPx,
  getPageDimensionsPx,
  measureText,
  cleanFontFamily,
} from './docxUnits';
import { createDefaultRun, createDefaultParagraph } from './docxFactory';
import {
  generateSmartArtHtml,
  generateChartHtml,
} from '../../lib/graphicsGenerators';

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

function isColorDark(hex: string): boolean {
  if (!hex || hex === 'transparent') return false;
  const clean = hex.replace('#', '');
  if (clean.length < 6) return false;
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.65;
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

  function getBulletString(
    listType: 'bullet' | 'number',
    level: number,
    counter: number,
    customStyle?: string | null
  ): string {
    if (listType === 'bullet') {
      if (customStyle === 'circle') return '◦';
      if (customStyle === 'square') return '▪';
      if (customStyle === 'dash') return '–';
      if (customStyle === 'arrow') return '›';
      const bulletGlyphs = ['•', '◦', '▪', '–', '›'];
      return bulletGlyphs[level % bulletGlyphs.length] || '•';
    } else {
      const lvl = level % 5;
      if (lvl === 0) {
        return `${counter}.`;
      } else if (lvl === 1) {
        const letter = String.fromCharCode(97 + ((counter - 1) % 26));
        return `${letter}.`;
      } else if (lvl === 2) {
        const romans = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii'];
        return `${romans[counter - 1] || counter}.`;
      } else if (lvl === 3) {
        const letter = String.fromCharCode(65 + ((counter - 1) % 26));
        return `${letter}.`;
      } else {
        const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
        return `${romans[counter - 1] || counter}.`;
      }
    }
  }

  // Iterate Block Elements
  const listCounters: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  let lastListType: 'bullet' | 'number' | null = null;
  let lastListId: string | null = null;
  const seenImageIds = new Set<string>();
  let layoutImageSeq = 0;

  for (let blockIdx = 0; blockIdx < doc.body.length; blockIdx++) {
    const block = doc.body[blockIdx];

    if (block.type === 'paragraph') {
      const p = block.data;
      if (p.list_type === 'number') {
        const lvl = Math.min(8, Math.max(0, p.list_level || 0));
        const listId = p.list_id || 'default_num_list';
        if (lastListType !== 'number' || (p.list_id && p.list_id !== lastListId)) {
          listCounters.fill(0);
        }
        listCounters[lvl]++;
        for (let k = lvl + 1; k < listCounters.length; k++) {
          listCounters[k] = 0;
        }
        lastListType = 'number';
        lastListId = listId;
      } else if (p.list_type === 'bullet') {
        lastListType = 'bullet';
      } else {
        listCounters.fill(0);
        lastListType = null;
        lastListId = null;
      }
    } else {
      listCounters.fill(0);
      lastListType = null;
      lastListId = null;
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

        // Customizable badge text (can be edited by typing)
        const badgeText = block.label !== undefined ? block.label : (style === 'solid' ? '— Page Break —' : '··· Page Break ···');
        const textFontPt = pxToPt(10);
        const textW = measureText(badgeText || ' ', 'monospace', textFontPt, true, false);
        const badgeW = Math.max(90, Math.round(textW + 20));
        const badgeH = 20;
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
          id: `pb_bg_${blockIdx}`,
          x: badgeX,
          y: badgeY,
          width: badgeW,
          height: badgeH,
          fill_color: '#f8fafc',
          stroke_color: '#cbd5e1',
          stroke_width: 1,
          radius: 4,
          block_idx: blockIdx,
        });

        // Centered badge text
        currentPage.items.push({
          type: 'Text',
          id: `pb_${blockIdx}`,
          x: badgeX + 10,
          y: badgeY + 14,
          text: badgeText,
          placeholder: !badgeText ? 'Page Break' : undefined,
          font_family: 'monospace',
          font_size_px: 10,
          bold: true,
          italic: false,
          underline: false,
          strikethrough: false,
          color: '#475569',
          block_idx: blockIdx,
          run_idx: 0,
          char_start: 0,
          width_px: textW,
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
      if (!img.id || seenImageIds.has(img.id)) {
        let nextId = `img-${Date.now()}-${++layoutImageSeq}-${Math.random().toString(36).slice(2, 6)}`;
        while (seenImageIds.has(nextId)) {
          nextId = `img-${Date.now()}-${++layoutImageSeq}-${Math.random().toString(36).slice(2, 6)}`;
        }
        img.id = nextId;
      }
      seenImageIds.add(img.id);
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
      const themeColor = tbl.theme_color || '#185ABD';
      const styleOptions = tbl.style_options || { headerRow: true, bandedRows: true };
      const startX = getColumnLeft(currentColumn);

      // 1. Determine number of columns and column widths
      let numCols = 1;
      if (tbl.rows.length > 0 && tbl.rows[0].cells.length > 0) {
        numCols = tbl.rows[0].cells.reduce((sum, cell) => sum + (cell.col_span || 1), 0);
      }
      numCols = Math.max(1, numCols);

      let colWidths: number[] = [];
      if (tbl.col_widths_px && tbl.col_widths_px.length === numCols) {
        colWidths = [...tbl.col_widths_px];
      } else if (
        tbl.rows.length > 0 &&
        tbl.rows[0].cells.length === numCols &&
        tbl.rows[0].cells.some((c) => c.width_px || (c.width_twips && c.width_twips !== 2880))
      ) {
        colWidths = tbl.rows[0].cells.map((c) => c.width_px || (c.width_twips ? twipsToPx(c.width_twips) : columnWidthPx / numCols));
        tbl.col_widths_px = [...colWidths];
      } else {
        const defaultColW = columnWidthPx / numCols;
        colWidths = Array(numCols).fill(defaultColW);
        tbl.col_widths_px = [...colWidths];
      }

      // Compute starting X position for each column
      const colX: number[] = [];
      let currentX = startX;
      for (let c = 0; c < numCols; c++) {
        colX[c] = currentX;
        currentX += colWidths[c];
      }

      for (let rIdx = 0; rIdx < tbl.rows.length; rIdx++) {
        const row = tbl.rows[rIdx];

        // 2. First pass: Measure text wrapping for every cell in this row to determine required row height
        interface CellLayoutInfo {
          cell: TableCell;
          cIdx: number;
          cellX: number;
          cellWidth: number;
          lines: {
            fragments: {
              run: Run;
              text: string;
              runIdx: number;
              charStart: number;
              width: number;
              fontPx: number;
              fontPt: number;
              runBold: boolean;
              runColor: string;
            }[];
            lineWidth: number;
            lineHeight: number;
            alignment: 'left' | 'center' | 'right';
          }[];
          cellFill: string;
          defaultStroke: string;
          defaultWidth: number;
          defaultEdges: any;
          requiredHeight: number;
        }

        const rowCellInfos: (CellLayoutInfo | null)[] = [];
        let maxRowHeight = 28; // Base minimum row height
        let gridCol = 0;

        for (let cIdx = 0; cIdx < row.cells.length; cIdx++) {
          const cell = row.cells[cIdx];
          const span = cell.col_span || 1;

          if (cell.is_merged) {
            rowCellInfos.push(null);
            gridCol += span;
            continue;
          }

          const cellX = colX[gridCol] ?? (startX + gridCol * (columnWidthPx / numCols));
          let cellWidth = 0;
          for (let s = 0; s < span; s++) {
            cellWidth += colWidths[gridCol + s] ?? (columnWidthPx / numCols);
          }
          gridCol += span;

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
              if (preset === 'borderless') cellFill = 'transparent';
              else if (preset === 'dark_slate') cellFill = '#1E293B';
              else if (preset === 'list_table') cellFill = 'transparent';
              else cellFill = themeColor;
            } else if (isTotal) {
              cellFill = '#F1F5F9';
            } else if (isFirstCol || isLastCol) {
              cellFill = '#F8FAFC';
            } else if (isBandedRow && isBandedCol) {
              cellFill = '#E2E8F0';
            } else if (isBandedRow || isBandedCol) {
              cellFill = '#F1F5F9';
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

          if (!cell.paragraphs || cell.paragraphs.length === 0) {
            cell.paragraphs = [createDefaultParagraph('')];
          }

          const usableW = Math.max(20, cellWidth - 12); // 6px left and right padding
          const cellLines: CellLayoutInfo['lines'] = [];

          for (const p of cell.paragraphs) {
            const align = (p.alignment || 'left') as 'left' | 'center' | 'right';
            if (!p.runs || p.runs.length === 0) {
              p.runs = [createDefaultRun('')];
            }

            let curLineFrags: CellLayoutInfo['lines'][0]['fragments'] = [];
            let curLineWidth = 0;
            let curLineHeight = 18;

            for (let runIdx = 0; runIdx < p.runs.length; runIdx++) {
              const r = p.runs[runIdx];
              const isHeaderBold = (rIdx === 0 && styleOptions.headerRow !== false);
              const isTotalBold = (rIdx === tbl.rows.length - 1 && styleOptions.totalRow);
              const isFirstColBold = (cIdx === 0 && styleOptions.firstColumn);
              const isLastColBold = (cIdx === row.cells.length - 1 && styleOptions.lastColumn);
              const runBold = Boolean(r.bold || isHeaderBold || isTotalBold || isFirstColBold || isLastColBold);

              let runColor = r.color || '#1E293B';
              if (isHeader && cellFill && cellFill !== 'transparent') {
                runColor = isColorDark(cellFill) ? '#FFFFFF' : '#0F172A';
              }
              const isSub = Boolean(r.subscript);
              const isSuper = Boolean(r.superscript);
              const scale = (isSub || isSuper) ? 0.7 : 1.0;
              const effectiveFontPt = Math.max(6, Math.round((r.font_size_pt || 10.5) * scale));
              const fontPt = effectiveFontPt;
              const fontPx = ptToPx(fontPt);
              const fragLineH = Math.max(18, Math.round(fontPx * 1.3));
              if (fragLineH > curLineHeight) curLineHeight = fragLineH;

              const text = r.text || '';
              if (!text) {
                curLineFrags.push({
                  run: r,
                  text: '',
                  runIdx,
                  charStart: 0,
                  width: 0,
                  fontPx,
                  fontPt,
                  runBold,
                  runColor,
                });
                continue;
              }

              // Word-wrapping logic: split by whitespace while keeping delimiter
              const tokens = text.split(/(\s+)/);
              let runCharOffset = 0;

              for (const token of tokens) {
                if (!token) continue;
                const tokenW = measureText(token, r.font_family || 'Calibri', fontPt, runBold, Boolean(r.italic));

                // If adding this word exceeds usable cell width, wrap to new line
                if (curLineWidth > 0 && curLineWidth + tokenW > usableW) {
                  cellLines.push({
                    fragments: curLineFrags,
                    lineWidth: curLineWidth,
                    lineHeight: curLineHeight,
                    alignment: align,
                  });
                  curLineFrags = [];
                  curLineWidth = 0;
                  curLineHeight = fragLineH;
                }

                curLineFrags.push({
                  run: r,
                  text: token,
                  runIdx,
                  charStart: runCharOffset,
                  width: tokenW,
                  fontPx,
                  fontPt,
                  runBold,
                  runColor,
                });
                curLineWidth += tokenW;
                runCharOffset += token.length;
              }
            }

            if (curLineFrags.length > 0 || cellLines.length === 0) {
              cellLines.push({
                fragments: curLineFrags,
                lineWidth: curLineWidth,
                lineHeight: curLineHeight,
                alignment: align,
              });
            }
          }

          // Calculate height required by this cell: sum of line heights + 10px padding
          const totalTextHeight = cellLines.reduce((sum, l) => sum + l.lineHeight, 0);
          const requiredHeight = Math.max(28, totalTextHeight + 10);
          if (requiredHeight > maxRowHeight) {
            maxRowHeight = requiredHeight;
          }

          rowCellInfos.push({
            cell,
            cIdx,
            cellX,
            cellWidth,
            lines: cellLines,
            cellFill,
            defaultStroke,
            defaultWidth,
            defaultEdges,
            requiredHeight,
          });
        }

        const rowHeight = maxRowHeight;

        // Advance to next page if row exceeds available vertical space
        if (cursorY + rowHeight > marginTopPx + totalContentHeight) {
          advanceToNextPageOrColumn();
        }

        // 3. Second pass: Emit Rect and wrapped Text items with exact rowHeight
        for (const info of rowCellInfos) {
          if (!info) continue;
          const { cell, cIdx, cellX, cellWidth, lines, cellFill, defaultStroke, defaultWidth, defaultEdges } = info;

          // Cell Rect item
          currentPage.items.push({
            type: 'Rect',
            x: cellX,
            y: cursorY,
            width: cellWidth,
            height: rowHeight,
            fill_color: cellFill,
            stroke_color: defaultStroke,
            stroke_width: defaultWidth,
            border_edges: cell.border_edges ?? defaultEdges,
            block_idx: blockIdx,
            table_cell: { row_idx: rIdx, col_idx: cIdx },
          });

          // Text lines placed inside cell
          let lineY = cursorY + 6;
          for (const line of lines) {
            let lineStartX = cellX + 6;
            if (line.alignment === 'center') {
              lineStartX = cellX + Math.max(6, (cellWidth - line.lineWidth) / 2);
            } else if (line.alignment === 'right') {
              lineStartX = cellX + Math.max(6, cellWidth - 6 - line.lineWidth);
            }

            let curX = lineStartX;
            const baselineY = lineY + Math.round(line.lineHeight * 0.72);

            for (const frag of line.fragments) {
              const isSub = Boolean(frag.run.subscript);
              const isSuper = Boolean(frag.run.superscript);
              const vertShift = isSuper ? -ptToPx(frag.run.font_size_pt || 10.5) * 0.35 : (isSub ? ptToPx(frag.run.font_size_pt || 10.5) * 0.20 : 0);
              currentPage.items.push({
                type: 'Text',
                id: `${cell.id}-r${frag.runIdx}-c${frag.charStart}`,
                x: curX,
                y: baselineY + vertShift,
                text: frag.text,
                font_family: frag.run.font_family || 'Calibri',
                font_size_px: frag.fontPx,
                bold: frag.runBold,
                italic: Boolean(frag.run.italic),
                underline: frag.run.revision_type === 'insert' ? true : Boolean(frag.run.underline),
                strikethrough: frag.run.revision_type === 'delete' ? true : Boolean(frag.run.strikethrough),
                subscript: isSub,
                superscript: isSuper,
                color: frag.run.revision_type === 'delete' ? '#E11D48' : frag.run.revision_type === 'insert' ? '#059669' : frag.runColor,
                highlight: frag.run.highlight || null,
                text_effect: frag.run.text_effect || null,
                bookmark_name: frag.run.bookmark_name || null,
                link_url: frag.run.link_url || null,
                comment_id: frag.run.comment_id || null,
                revision_id: frag.run.revision_id || null,
                revision_type: frag.run.revision_type || null,
                revision_author: frag.run.revision_author || null,
                revision_date: frag.run.revision_date || null,
                block_idx: blockIdx,
                run_idx: frag.runIdx,
                char_start: frag.charStart,
                width_px: frag.width,
                height_px: line.lineHeight,
                table_cell: { row_idx: rIdx, col_idx: cIdx },
              });

              curX += frag.width;
            }

            lineY += line.lineHeight;
          }
        }

        cursorY += rowHeight;
      }

      cursorY += 12;
      continue;
    }

    if (block.type === 'paragraph') {
      const p = block.data;
      const level = Math.min(8, Math.max(0, p.list_level || 0));
      let indentLeft = twipsToPx(p.indent_left_twips || 0);
      if (p.list_type && indentLeft < (24 + level * 24)) {
        indentLeft = 24 + level * 24;
      }
      const indentRight = twipsToPx(p.indent_right_twips || 0);
      const firstLineIndent = twipsToPx(p.first_line_twips || 0);
      const prevBlock = blockIdx > 0 ? doc.body[blockIdx - 1] : null;
      const nextBlock = blockIdx + 1 < doc.body.length ? doc.body[blockIdx + 1] : null;
      const isPrevCode = prevBlock && prevBlock.type === 'paragraph' && Boolean(prevBlock.data.is_code_block);
      const isNextCode = nextBlock && nextBlock.type === 'paragraph' && Boolean(nextBlock.data.is_code_block);

      const spaceBefore = twipsToPx(p.spacing_before_twips !== undefined ? p.spacing_before_twips : (isPrevCode ? 0 : 0));
      const spaceAfter = twipsToPx(p.spacing_after_twips !== undefined ? p.spacing_after_twips : (isNextCode ? 0 : 0));
      const lineMultiplier = Math.max(1.0, p.line_spacing_multiplier || (p.is_code_block ? 1.25 : 1.15));

      cursorY += isPrevCode ? 0 : spaceBefore;

      const hasBorderEdges = Boolean(p.border_edges && (p.border_edges.top || p.border_edges.bottom || p.border_edges.left || p.border_edges.right));
      const hasBorder = Boolean(p.border && p.border !== 'none') || hasBorderEdges || Boolean(p.is_code_block);
      const isBoxed = Boolean(p.is_textbox || p.background_color || hasBorder || p.is_code_block);
      const padX = isBoxed ? (p.padding_pt ? ptToPx(p.padding_pt) : (p.is_code_block ? 14 : (p.is_textbox ? 16 : 8))) : 0;
      const padY = isBoxed ? (p.padding_pt ? ptToPx(p.padding_pt) * 0.75 : (p.is_code_block ? 8 : (p.is_textbox ? 12 : 4))) : 0;

      const bulletStr = p.list_type ? getBulletString(p.list_type, level, listCounters[level] || 1, p.list_style) : '';

      const hasAnyText = p.runs.some((r) => r.text.replace(/\r?\n/g, '').length > 0);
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
          const strokeWidth = p.border_width_pt ? ptToPx(p.border_width_pt) : (p.is_code_block ? 1 : (p.is_textbox ? 1.5 : 1));
          const strokeColor = p.is_code_block ? (p.border_color || '#CBD5E1') : (hasBorder ? (p.border_color || '#185ABD') : (p.is_textbox ? '#CBD5E1' : null));
          const fillColor = p.is_code_block ? (p.background_color || '#F8FAFC') : (p.background_color || (p.is_textbox ? '#FFFFFF' : null));
          const boxRadius = p.is_code_block ? ((isPrevCode || isNextCode) ? 0 : 4) : (p.is_textbox ? 8 : 0);

          let effectiveEdges = p.border_edges;
          if (p.is_code_block) {
            effectiveEdges = { top: !isPrevCode, bottom: !isNextCode, left: true, right: true };
          } else if (!effectiveEdges && (p.border && p.border !== 'none')) {
            if (p.border === 'bottom') effectiveEdges = { top: false, bottom: true, left: false, right: false };
            else if (p.border === 'top') effectiveEdges = { top: true, bottom: false, left: false, right: false };
            else if (p.border === 'left') effectiveEdges = { top: false, bottom: false, left: true, right: false };
            else if (p.border === 'right') effectiveEdges = { top: false, bottom: false, left: false, right: true };
            else effectiveEdges = { top: true, bottom: true, left: true, right: true };
          }

          currentPage.items.push({
            type: 'Rect',
            x: boxLeft,
            y: cursorY,
            width: boxWidth,
            height: totalBoxHeight,
            fill_color: fillColor,
            stroke_color: strokeColor,
            stroke_width: strokeWidth,
            radius: boxRadius,
            border_edges: effectiveEdges,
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
          const bulletW = measureText(bulletStr, 'Calibri', 11, false, false);
          currentPage.items.push({
            type: 'Bullet',
            x: Math.max(marginLeftPx, startX - bulletW - 6),
            y: baselineY,
            text: bulletStr,
            font_size_px: fontSizePx,
            color: '#1E293B',
            level: level,
            list_type: p.list_type || undefined,
          });
        }

        const placeholderText = primaryRun.placeholder || p.placeholder || (p.is_textbox ? 'Type your text here...' : (p.is_code_block ? '// Type code here...' : null));
        const defaultFont = p.is_code_block ? 'Consolas' : (primaryRun.font_family || 'Calibri');

        currentPage.items.push({
          type: 'Text',
          id: `${p.id}-empty`,
          x: startX,
          y: baselineY,
          text: '',
          placeholder: placeholderText,
          font_family: defaultFont,
          font_size_px: fontSizePx,
          bold: primaryRun.bold,
          italic: primaryRun.italic,
          underline: primaryRun.underline,
          strikethrough: primaryRun.strikethrough,
          subscript: primaryRun.subscript,
          superscript: primaryRun.superscript,
          is_code_block: Boolean(p.is_code_block),
          color: primaryRun.color,
          highlight: primaryRun.highlight,
          text_effect: primaryRun.text_effect || null,
          block_idx: blockIdx,
          run_idx: 0,
          char_start: 0,
          width_px: 0,
          height_px: lineHeight,
        });

        cursorY += totalBoxHeight + (isNextCode ? 0 : spaceAfter);
        continue;
      }

      const lines: LayoutLine[] = [];
      let curLineFrags: LineFragment[] = [];
      let curLineWidth = 0;
      let curLineMaxFontSize = 14;

      // Drop Cap metrics (ECMA-376 w:framePr Word parity)
      const hasDropCap = (p.drop_cap === 'drop' || p.drop_cap === 'margin') && !p.is_code_block && !p.list_type;
      const dropRunIdx = hasDropCap ? p.runs.findIndex((r) => Boolean(r.text && r.text.length > 0)) : -1;
      const dropChar = (dropRunIdx >= 0 && p.runs[dropRunIdx]?.text) ? (Array.from(p.runs[dropRunIdx].text)[0] || '') : '';
      const dropCharLen = dropChar.length;
      const isDropCapActive = Boolean(hasDropCap && dropRunIdx >= 0 && dropCharLen > 0);
      const linesToDrop = Math.max(2, Math.min(10, p.drop_cap_lines || 3));
      const dropFirstRun = isDropCapActive ? p.runs[dropRunIdx] : null;
      const dropBodyFontPt = dropFirstRun?.font_size_pt || 11;
      const dropBodyLineH = ptToPx(dropBodyFontPt) * lineMultiplier;
      const dropFontPt = Math.max(dropBodyFontPt * 1.5, Math.round(dropBodyFontPt * linesToDrop * 1.05));
      const dropFontPx = ptToPx(dropFontPt);
      const dropFontFamily = p.drop_cap_font || dropFirstRun?.font_family || 'Calibri';
      const dropCharW = isDropCapActive
        ? Math.max(12, measureText(dropChar, dropFontFamily, dropFontPt, dropFirstRun?.bold, dropFirstRun?.italic))
        : 0;
      const dropGapPx = isDropCapActive ? (ptToPx(p.drop_cap_distance_pt || 0) + (p.drop_cap === 'drop' ? 6 : 8)) : 0;
      const dropIndentPx = (isDropCapActive && p.drop_cap === 'drop') ? (dropCharW + dropGapPx) : 0;

      const computeMaxWidthForLine = (lineIdx: number): number => {
        const lineDropOffset = (isDropCapActive && p.drop_cap === 'drop' && lineIdx < linesToDrop) ? dropIndentPx : 0;
        const flIndent = lineIdx === 0 ? firstLineIndent : 0;
        return Math.max(60, columnWidthPx - indentLeft - indentRight - padX * 2 - flIndent - lineDropOffset);
      };

      let effectiveMaxWidth = computeMaxWidthForLine(0);

      for (let rIdx = 0; rIdx < p.runs.length; rIdx++) {
        const run = p.runs[rIdx];
        const isSub = Boolean(run.subscript);
        const isSuper = Boolean(run.superscript);
        const scale = (isSub || isSuper) ? 0.7 : 1.0;
        const effectiveFontSizePt = Math.max(6, Math.round(run.font_size_pt * scale));
        const fontSizePx = ptToPx(effectiveFontSizePt);
        const runFontFamily = p.is_code_block ? (run.font_family || 'Consolas') : (run.font_family || 'Calibri');
        const isDropRun = isDropCapActive && rIdx === dropRunIdx;
        const text = isDropRun ? run.text.slice(dropCharLen) : run.text;
        let charStart = isDropRun ? dropCharLen : 0;

        if (text.length === 0) {
          curLineFrags.push({
            run,
            text: '',
            block_idx: blockIdx,
            run_idx: rIdx,
            char_start: charStart,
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
        const textLines = isBookmarkTag ? [text] : text.split('\n');

        for (let lIdx = 0; lIdx < textLines.length; lIdx++) {
          if (lIdx > 0) {
            // Explicit soft line break: flush current line
            const lineHeight = curLineMaxFontSize * lineMultiplier;
            const isBulletLine = lines.length === 0 && Boolean(p.list_type);
            lines.push({
              fragments: curLineFrags.length > 0 ? curLineFrags : [{
                run,
                text: '',
                block_idx: blockIdx,
                run_idx: rIdx,
                char_start: charStart,
                width: 0,
                fontSizePx,
              }],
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
            curLineMaxFontSize = fontSizePx;
            effectiveMaxWidth = computeMaxWidthForLine(lines.length);
          }

          const lineSegment = textLines[lIdx];
          if (!lineSegment) continue;

          const words = isBookmarkTag ? [lineSegment] : (p.is_code_block ? lineSegment.split(/(?<=\t| )/) : lineSegment.split(/(?<=\s)/));

          for (const word of words) {
            if (!word) continue;
            const wordWidth = measureText(
              word,
              runFontFamily,
              effectiveFontSizePt,
              run.bold,
              run.italic
            );

            if (curLineWidth + wordWidth > effectiveMaxWidth && curLineFrags.length > 0) {
              const lineHeight = curLineMaxFontSize * lineMultiplier;
              const isBulletLine = lines.length === 0 && Boolean(p.list_type);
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
              effectiveMaxWidth = computeMaxWidthForLine(lines.length);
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
      }

      if (curLineFrags.length > 0) {
        const lineHeight = curLineMaxFontSize * lineMultiplier;
        const isBulletLine = lines.length === 0 && Boolean(p.list_type);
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
      const dropMinHeight = isDropCapActive ? (linesToDrop * dropBodyLineH) : 0;
      const totalLinesHeight = Math.max(dropMinHeight, lines.reduce((acc, l) => acc + l.height, 0));
      const totalBoxHeight = isBoxed ? (totalLinesHeight + padY * 2) : totalLinesHeight;

      if (cursorY + totalBoxHeight > marginTopPx + totalContentHeight) {
        advanceToNextPageOrColumn();
      }

      if (isBoxed) {
        const strokeWidth = p.border_width_pt ? ptToPx(p.border_width_pt) : (p.is_code_block ? 1 : (p.is_textbox ? 1.5 : 1));
        const strokeColor = p.is_code_block ? (p.border_color || '#CBD5E1') : (hasBorder ? (p.border_color || '#185ABD') : (p.is_textbox ? '#CBD5E1' : null));
        const fillColor = p.is_code_block ? (p.background_color || '#F8FAFC') : (p.background_color || (p.is_textbox ? '#FFFFFF' : null));
        const boxRadius = p.is_code_block ? ((isPrevCode || isNextCode) ? 0 : 4) : (p.is_textbox ? 8 : 0);

        let effectiveEdges = p.border_edges;
        if (p.is_code_block) {
          effectiveEdges = { top: !isPrevCode, bottom: !isNextCode, left: true, right: true };
        } else if (!effectiveEdges && (p.border && p.border !== 'none')) {
          if (p.border === 'bottom') effectiveEdges = { top: false, bottom: true, left: false, right: false };
          else if (p.border === 'top') effectiveEdges = { top: true, bottom: false, left: false, right: false };
          else if (p.border === 'left') effectiveEdges = { top: false, bottom: false, left: true, right: false };
          else if (p.border === 'right') effectiveEdges = { top: false, bottom: false, left: false, right: true };
          else effectiveEdges = { top: true, bottom: true, left: true, right: true };
        }

        currentPage.items.push({
          type: 'Rect',
          x: boxLeft,
          y: cursorY,
          width: boxWidth,
          height: totalBoxHeight,
          fill_color: fillColor,
          stroke_color: strokeColor,
          stroke_width: strokeWidth,
          radius: boxRadius,
          border_edges: effectiveEdges,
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

      if (isDropCapActive && dropFirstRun && dropChar) {
        const dropColLeft = getColumnLeft(currentColumn);
        const dropX = p.drop_cap === 'margin'
          ? Math.max(12, dropColLeft + indentLeft - dropCharW - dropGapPx)
          : (dropColLeft + indentLeft + padX + firstLineIndent);
        const dropBaselineY = cursorY + padY + dropFontPx * 0.80;
        currentPage.items.push({
          type: 'Text',
          id: `${dropFirstRun.id}-dropcap`,
          x: dropX,
          y: dropBaselineY,
          text: dropChar,
          font_family: dropFontFamily,
          font_size_px: dropFontPx,
          bold: dropFirstRun.bold,
          italic: dropFirstRun.italic,
          underline: dropFirstRun.underline,
          strikethrough: dropFirstRun.strikethrough,
          subscript: false,
          superscript: false,
          is_code_block: Boolean(p.is_code_block),
          color: dropFirstRun.color,
          highlight: dropFirstRun.highlight,
          text_effect: dropFirstRun.text_effect || null,
          block_idx: blockIdx,
          run_idx: dropRunIdx,
          char_start: 0,
          width_px: dropCharW,
          height_px: dropFontPx * 1.1,
        });
      }

      let lineCursorY = cursorY + padY;
      for (let lIdx = 0; lIdx < lines.length; lIdx++) {
        const line = lines[lIdx];

        const lineDropOffset = (isDropCapActive && p.drop_cap === 'drop' && lIdx < linesToDrop) ? dropIndentPx : 0;
        let lineX = getColumnLeft(currentColumn) + indentLeft + padX + (lIdx === 0 ? firstLineIndent : 0) + lineDropOffset;

        const availWidth = columnWidthPx - indentLeft - indentRight - padX * 2 - (lIdx === 0 ? firstLineIndent : 0) - lineDropOffset;
        if (line.align === 'center') {
          lineX += Math.max(0, (availWidth - line.width) / 2);
        } else if (line.align === 'right') {
          lineX += Math.max(0, availWidth - line.width);
        }

        if (line.isBullet) {
          const bulletW = measureText(line.bulletText || bulletStr, 'Calibri', 11, false, false);
          currentPage.items.push({
            type: 'Bullet',
            x: Math.max(marginLeftPx, lineX - bulletW - 6),
            y: lineCursorY + line.ascent,
            text: line.bulletText || bulletStr,
            font_size_px: line.bulletFontSizePx || 14,
            color: '#1E293B',
            level: level,
            list_type: p.list_type || undefined,
          });
        }

        let fragX = lineX;
        for (let fIdx = 0; fIdx < line.fragments.length; fIdx++) {
          const frag = line.fragments[fIdx];
          const isSub = Boolean(frag.run.subscript);
          const isSuper = Boolean(frag.run.superscript);
          const vertShift = isSuper ? -ptToPx(frag.run.font_size_pt) * 0.35 : (isSub ? ptToPx(frag.run.font_size_pt) * 0.20 : 0);
          const baselineY = lineCursorY + line.ascent + vertShift;

          currentPage.items.push({
            type: 'Text',
            id: `${frag.run.id}-${lIdx}-${fIdx}`,
            x: fragX,
            y: baselineY,
            text: frag.text,
            font_family: p.is_code_block ? (frag.run.font_family || 'Consolas') : (frag.run.font_family || 'Calibri'),
            font_size_px: frag.fontSizePx,
            bold: frag.run.bold,
            italic: frag.run.italic,
            underline: frag.run.revision_type === 'insert' ? true : frag.run.underline,
            strikethrough: frag.run.revision_type === 'delete' ? true : frag.run.strikethrough,
            subscript: isSub,
            superscript: isSuper,
            is_code_block: Boolean(p.is_code_block),
            color: frag.run.revision_type === 'delete' ? '#E11D48' : frag.run.revision_type === 'insert' ? '#059669' : frag.run.color,
            highlight: frag.run.highlight,
            text_effect: frag.run.text_effect || null,
            bookmark_name: frag.run.bookmark_name || null,
            link_url: frag.run.link_url || null,
            comment_id: frag.run.comment_id || null,
            revision_id: frag.run.revision_id || null,
            revision_type: frag.run.revision_type || null,
            revision_author: frag.run.revision_author || null,
            revision_date: frag.run.revision_date || null,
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

      cursorY += totalBoxHeight + (isNextCode ? 0 : spaceAfter);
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
