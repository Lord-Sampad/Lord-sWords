import {
  PageDisplayList,
  CaretRect,
  TextItem,
  RectItem,
} from '../tauriDocxService';
import {
  DocPosition,
  DocxDocument,
  Paragraph,
  Run,
} from './docxTypes';
import {
  ptToPx,
  pxToPt,
  twipsToPx,
  measureText,
} from './docxUnits';
import { createDefaultRun } from './docxFactory';

function findClosestCharOffset(
  text: string,
  targetX: number,
  totalWidth: number,
  clickX: number,
  fontFamily: string,
  fontSizePt: number,
  bold?: boolean,
  italic?: boolean
): { charOffset: number; caretX: number } {
  const len = text.length;
  if (len === 0 || clickX <= targetX) {
    return { charOffset: 0, caretX: targetX };
  }
  const effectiveWidth = totalWidth > 0 ? totalWidth : measureText(text, fontFamily, fontSizePt, bold, italic);
  if (clickX >= targetX + effectiveWidth) {
    return { charOffset: len, caretX: targetX + effectiveWidth };
  }

  const getCharX = (idx: number): number => {
    if (idx <= 0) return targetX;
    if (idx >= len) return targetX + effectiveWidth;
    const sub = text.substring(0, idx);
    return targetX + measureText(sub, fontFamily, fontSizePt, bold, italic);
  };

  let low = 0;
  let high = len;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const midX = getCharX(mid);
    if (midX < clickX) {
      low = mid + 1;
    } else if (midX > clickX) {
      high = mid - 1;
    } else {
      return { charOffset: mid, caretX: midX };
    }
  }

  const idx1 = Math.max(0, Math.min(len, high));
  const idx2 = Math.max(0, Math.min(len, low));
  const x1 = getCharX(idx1);
  const x2 = getCharX(idx2);

  if (Math.abs(clickX - x1) <= Math.abs(clickX - x2)) {
    return { charOffset: idx1, caretX: x1 };
  } else {
    return { charOffset: idx2, caretX: x2 };
  }
}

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

  // 0. Direct hit-test against page break badge Rects
  const pbRect = page.items.find(
    (it): it is ({ type: 'Rect' } & RectItem) =>
      it.type === 'Rect' &&
      typeof it.id === 'string' &&
      it.id.startsWith('pb_bg_') &&
      clickX >= it.x - 10 &&
      clickX <= it.x + it.width + 10 &&
      clickY >= it.y - 6 &&
      clickY <= it.y + it.height + 6
  );

  if (pbRect && pbRect.block_idx !== undefined) {
    const blockIdx = pbRect.block_idx;
    const pbText = page.items.find(
      (it): it is ({ type: 'Text' } & TextItem) =>
        it.type === 'Text' && it.block_idx === blockIdx
    );
    if (pbText) {
      if (!pbText.text || pbText.text.length === 0) {
        return {
          caret: {
            page_index: pageIdx,
            x: pbText.x,
            y: pbText.y - pbText.font_size_px * 0.85,
            height: pbText.height_px || 18,
            visible: true,
          },
          pos: {
            block_idx: blockIdx,
            run_idx: 0,
            char_offset: 0,
            table_cell: undefined,
          },
        };
      }
      const { charOffset, caretX: bestCaretX } = findClosestCharOffset(
        pbText.text,
        pbText.x,
        pbText.width_px || 0,
        clickX,
        pbText.font_family,
        pxToPt(pbText.font_size_px),
        pbText.bold,
        pbText.italic
      );

      return {
        caret: {
          page_index: pageIdx,
          x: bestCaretX,
          y: pbText.y - pbText.font_size_px * 0.85,
          height: pbText.font_size_px * 1.25,
          visible: true,
        },
        pos: {
          block_idx: blockIdx,
          run_idx: 0,
          char_offset: charOffset,
          table_cell: undefined,
        },
      };
    }
  }

  // 1. Direct hit-test against table cell Rects
  let cellRect = page.items.find(
    (it): it is ({ type: 'Rect' } & RectItem) =>
      it.type === 'Rect' &&
      it.table_cell !== undefined &&
      clickX >= it.x &&
      clickX <= it.x + it.width &&
      clickY >= it.y &&
      clickY <= it.y + it.height
  );

  if (!cellRect) {
    const TOL = 4;
    cellRect = page.items.find(
      (it): it is ({ type: 'Rect' } & RectItem) =>
        it.type === 'Rect' &&
        it.table_cell !== undefined &&
        clickX >= it.x - TOL &&
        clickX <= it.x + it.width + TOL &&
        clickY >= it.y - TOL &&
        clickY <= it.y + it.height + TOL
    );
  }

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

    // Find items on the text line closest to clickY inside the cell
    let bestDistY = Infinity;
    for (const it of cellTexts) {
      const dist = Math.abs(clickY - it.y);
      if (dist < bestDistY) {
        bestDistY = dist;
      }
    }
    const lineTexts = cellTexts.filter((it) => Math.abs(clickY - it.y) <= bestDistY + 8);

    let targetItem = lineTexts[0] || cellTexts[0];
    for (const it of lineTexts) {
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

    const { charOffset, caretX: bestCaretX } = findClosestCharOffset(
      targetItem.text,
      targetItem.x,
      targetItem.width_px || 0,
      clickX,
      targetItem.font_family,
      pxToPt(targetItem.font_size_px),
      targetItem.bold,
      targetItem.italic
    );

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

  const { charOffset, caretX: bestCaretX } = findClosestCharOffset(
    targetItem.text,
    targetItem.x,
    targetItem.width_px || 0,
    clickX,
    targetItem.font_family,
    pxToPt(targetItem.font_size_px),
    targetItem.bold,
    targetItem.italic
  );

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
              if (subLen === it.text.length && it.width_px > 0) {
                subWidth = it.width_px;
              } else {
                subWidth = measureText(
                  it.text.substring(0, subLen),
                  it.font_family,
                  pxToPt(it.font_size_px),
                  it.bold,
                  it.italic
                );
              }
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
              if (subLen === it.text.length && it.width_px > 0) {
                subWidth = it.width_px;
              } else {
                subWidth = measureText(
                  it.text.substring(0, subLen),
                  it.font_family,
                  pxToPt(it.font_size_px),
                  it.bold,
                  it.italic
                );
              }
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
